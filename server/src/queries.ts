import { Session } from "neo4j-driver";

export class DatabaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseError";
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export interface Role {
  id: string;
  name: string;
  description: string;
  category: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
}

export interface Course {
  id: string;
  title: string;
  provider: string;
  url: string;
  durationHours: number;
}

export interface SkillPathStep {
  skill: Skill;
  depth: number;
  isGap: boolean;
}

export interface SkillPathResult {
  fromRole: Role;
  toRole: Role;
  missingSkills: Skill[];
  prerequisiteChain: Skill[];
  pathSteps: SkillPathStep[];
  recommendedCourses: (Course & { skillsCovered: string[] })[];
}

export interface SimilarRole {
  role: Role;
  sharedSkills: number;
  totalRequired: number;
  overlapPercent: number;
}

export async function getAllRoles(session: Session): Promise<Role[]> {
  const result = await session.run(`
    MATCH (r:Role)
    RETURN r.id AS id, r.name AS name, r.description AS description, r.category AS category
    ORDER BY r.category, r.name
  `);

  return result.records.map((record) => ({
    id: record.get("id"),
    name: record.get("name"),
    description: record.get("description"),
    category: record.get("category"),
  }));
}

export async function getRoleById(
  session: Session,
  roleId: string
): Promise<Role | null> {
  const result = await session.run(
    `
    MATCH (r:Role {id: $roleId})
    RETURN r.id AS id, r.name AS name, r.description AS description, r.category AS category
  `,
    { roleId }
  );

  if (result.records.length === 0) return null;

  const record = result.records[0];
  return {
    id: record.get("id"),
    name: record.get("name"),
    description: record.get("description"),
    category: record.get("category"),
  };
}

/**
 * Multi-hop traversal: find skills missing for a role transition,
 * including prerequisite chains (BUILDS_ON, 2+ hops).
 */
export async function getSkillPath(
  session: Session,
  fromRoleId: string,
  toRoleId: string
): Promise<SkillPathResult | null> {
  const fromRole = await getRoleById(session, fromRoleId);
  const toRole = await getRoleById(session, toRoleId);

  if (!fromRole || !toRole) return null;

  const missingResult = await session.run(
    `
    MATCH (target:Role {id: $toRoleId})-[:REQUIRES]->(needed:Skill)
    WHERE NOT EXISTS {
      MATCH (:Role {id: $fromRoleId})-[:REQUIRES]->(needed)
    }
    RETURN needed.id AS id, needed.name AS name, needed.category AS category
    ORDER BY needed.category, needed.name
  `,
    { fromRoleId, toRoleId }
  );

  const missingSkills: Skill[] = missingResult.records.map((record) => ({
    id: record.get("id"),
    name: record.get("name"),
    category: record.get("category"),
  }));

  const prerequisiteResult = await session.run(
    `
    MATCH (target:Role {id: $toRoleId})-[:REQUIRES]->(needed:Skill)
    WHERE NOT EXISTS {
      MATCH (:Role {id: $fromRoleId})-[:REQUIRES]->(needed)
    }
    MATCH path = (needed)-[:BUILDS_ON*1..3]->(prereq:Skill)
    RETURN DISTINCT prereq.id AS id, prereq.name AS name, prereq.category AS category,
           min(length(path)) AS depth
    ORDER BY depth, prereq.name
  `,
    { fromRoleId, toRoleId }
  );

  const prerequisiteChain: Skill[] = prerequisiteResult.records.map(
    (record) => ({
      id: record.get("id"),
      name: record.get("name"),
      category: record.get("category"),
    })
  );

  const pathResult = await session.run(
    `
    MATCH (from:Role {id: $fromRoleId}), (to:Role {id: $toRoleId})
    MATCH (from)-[:REQUIRES]->(fromSkill:Skill)
    MATCH (to)-[:REQUIRES]->(toSkill:Skill)
    WHERE fromSkill <> toSkill
    MATCH path = shortestPath((fromSkill)-[:RELATED_TO*1..4]-(toSkill))
    WITH path, nodes(path) AS skills, length(path) AS hops
    WHERE hops >= 2
    RETURN [s IN skills | {id: s.id, name: s.name, category: s.category}] AS pathSkills, hops
    ORDER BY hops
    LIMIT 1
  `,
    { fromRoleId, toRoleId }
  );

  const pathSteps: SkillPathStep[] = [];
  if (pathResult.records.length > 0) {
    const skills = pathResult.records[0].get("pathSkills") as Skill[];
    const missingIds = new Set(missingSkills.map((s) => s.id));
    skills.forEach((skill, index) => {
      pathSteps.push({
        skill,
        depth: index,
        isGap: missingIds.has(skill.id),
      });
    });
  }

  const missingIds = missingSkills.map((s) => s.id);
  let recommendedCourses: (Course & { skillsCovered: string[] })[] = [];

  if (missingIds.length > 0) {
    const coursesResult = await session.run(
      `
      UNWIND $skillIds AS skillId
      MATCH (c:Course)-[:TEACHES]->(s:Skill {id: skillId})
      WITH c, collect(DISTINCT s.name) AS skillsCovered, count(DISTINCT s) AS coverage
      RETURN c.id AS id, c.title AS title, c.provider AS provider, c.url AS url,
             c.durationHours AS durationHours, skillsCovered, coverage
      ORDER BY coverage DESC, c.durationHours ASC
      LIMIT 5
    `,
      { skillIds: missingIds }
    );

    recommendedCourses = coursesResult.records.map((record) => ({
      id: record.get("id"),
      title: record.get("title"),
      provider: record.get("provider"),
      url: record.get("url"),
      durationHours: record.get("durationHours").toNumber?.() ?? record.get("durationHours"),
      skillsCovered: record.get("skillsCovered"),
    }));
  }

  return {
    fromRole,
    toRole,
    missingSkills,
    prerequisiteChain,
    pathSteps,
    recommendedCourses,
  };
}

/**
 * Relational-awkward query: find roles sharing skills via graph pattern matching
 * with overlap percentage — hard to express cleanly in SQL without many self-joins.
 */
export async function getSimilarRoles(
  session: Session,
  roleId: string,
  minOverlap: number = 50
): Promise<SimilarRole[]> {
  const result = await session.run(
    `
    MATCH (source:Role {id: $roleId})-[:REQUIRES]->(shared:Skill)<-[:REQUIRES]-(other:Role)
    WHERE source <> other
    WITH other, count(DISTINCT shared) AS sharedCount
    MATCH (other)-[:REQUIRES]->(total:Skill)
    WITH other, sharedCount, count(DISTINCT total) AS totalRequired
    WITH other, sharedCount, totalRequired,
         toFloat(sharedCount) / totalRequired * 100 AS overlapPercent
    WHERE overlapPercent >= $minOverlap
    RETURN other.id AS id, other.name AS name, other.description AS description,
           other.category AS category, sharedCount, totalRequired, overlapPercent
    ORDER BY overlapPercent DESC, other.name
    LIMIT 10
  `,
    { roleId, minOverlap }
  );

  return result.records.map((record) => ({
    role: {
      id: record.get("id"),
      name: record.get("name"),
      description: record.get("description"),
      category: record.get("category"),
    },
    sharedSkills: record.get("sharedCount").toNumber?.() ?? record.get("sharedCount"),
    totalRequired: record.get("totalRequired").toNumber?.() ?? record.get("totalRequired"),
    overlapPercent: Math.round(record.get("overlapPercent") * 10) / 10,
  }));
}

export async function getGraphStats(session: Session) {
  const result = await session.run(`
    MATCH (n)
    WITH labels(n)[0] AS label, count(n) AS count
    RETURN label, count
    ORDER BY label
  `);

  const stats: Record<string, number> = {};
  for (const record of result.records) {
    const count = record.get("count");
    stats[record.get("label")] = count.toNumber?.() ?? count;
  }
  return stats;
}
