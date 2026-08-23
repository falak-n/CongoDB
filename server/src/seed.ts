import { getDriver, closeDriver } from "./db.js";

interface SkillSeed {
  id: string;
  name: string;
  category: string;
}

interface RoleSeed {
  id: string;
  name: string;
  description: string;
  category: string;
  skills: string[];
}

interface CourseSeed {
  id: string;
  title: string;
  provider: string;
  url: string;
  durationHours: number;
  teaches: string[];
}

const skills: SkillSeed[] = [
  { id: "javascript", name: "JavaScript", category: "Programming" },
  { id: "typescript", name: "TypeScript", category: "Programming" },
  { id: "python", name: "Python", category: "Programming" },
  { id: "java", name: "Java", category: "Programming" },
  { id: "react", name: "React", category: "Frontend" },
  { id: "vue", name: "Vue.js", category: "Frontend" },
  { id: "css", name: "CSS & Layout", category: "Frontend" },
  { id: "html", name: "HTML", category: "Frontend" },
  { id: "nodejs", name: "Node.js", category: "Backend" },
  { id: "express", name: "Express.js", category: "Backend" },
  { id: "graphql", name: "GraphQL", category: "Backend" },
  { id: "rest-api", name: "REST API Design", category: "Backend" },
  { id: "sql", name: "SQL", category: "Data" },
  { id: "postgresql", name: "PostgreSQL", category: "Data" },
  { id: "mongodb", name: "MongoDB", category: "Data" },
  { id: "data-analysis", name: "Data Analysis", category: "Data" },
  { id: "statistics", name: "Statistics", category: "Data" },
  { id: "machine-learning", name: "Machine Learning", category: "AI/ML" },
  { id: "deep-learning", name: "Deep Learning", category: "AI/ML" },
  { id: "nlp", name: "Natural Language Processing", category: "AI/ML" },
  { id: "docker", name: "Docker", category: "DevOps" },
  { id: "kubernetes", name: "Kubernetes", category: "DevOps" },
  { id: "aws", name: "AWS", category: "Cloud" },
  { id: "ci-cd", name: "CI/CD Pipelines", category: "DevOps" },
  { id: "linux", name: "Linux Administration", category: "DevOps" },
  { id: "networking", name: "Networking", category: "Infrastructure" },
  { id: "security", name: "Security Fundamentals", category: "Security" },
  { id: "pen-testing", name: "Penetration Testing", category: "Security" },
  { id: "ui-design", name: "UI Design", category: "Design" },
  { id: "ux-research", name: "UX Research", category: "Design" },
  { id: "figma", name: "Figma", category: "Design" },
  { id: "agile", name: "Agile Methodology", category: "Management" },
  { id: "product-strategy", name: "Product Strategy", category: "Management" },
  { id: "swift", name: "Swift", category: "Mobile" },
  { id: "kotlin", name: "Kotlin", category: "Mobile" },
  { id: "react-native", name: "React Native", category: "Mobile" },
  { id: "tensorflow", name: "TensorFlow", category: "AI/ML" },
  { id: "pytorch", name: "PyTorch", category: "AI/ML" },
  { id: "pandas", name: "Pandas", category: "Data" },
  { id: "spark", name: "Apache Spark", category: "Data" },
];

const buildsOn: [string, string][] = [
  ["typescript", "javascript"],
  ["react", "javascript"],
  ["react", "html"],
  ["react", "css"],
  ["vue", "javascript"],
  ["vue", "html"],
  ["nodejs", "javascript"],
  ["express", "nodejs"],
  ["graphql", "rest-api"],
  ["postgresql", "sql"],
  ["mongodb", "javascript"],
  ["data-analysis", "statistics"],
  ["data-analysis", "python"],
  ["machine-learning", "python"],
  ["machine-learning", "statistics"],
  ["deep-learning", "machine-learning"],
  ["nlp", "machine-learning"],
  ["tensorflow", "python"],
  ["pytorch", "python"],
  ["deep-learning", "tensorflow"],
  ["kubernetes", "docker"],
  ["ci-cd", "docker"],
  ["aws", "networking"],
  ["pen-testing", "security"],
  ["pen-testing", "networking"],
  ["react-native", "react"],
  ["react-native", "javascript"],
  ["swift", "html"],
  ["kotlin", "java"],
  ["pandas", "python"],
  ["spark", "python"],
  ["spark", "sql"],
  ["product-strategy", "agile"],
  ["ux-research", "ui-design"],
];

const relatedTo: [string, string][] = [
  ["javascript", "typescript"],
  ["javascript", "python"],
  ["react", "vue"],
  ["nodejs", "python"],
  ["graphql", "rest-api"],
  ["sql", "mongodb"],
  ["machine-learning", "data-analysis"],
  ["docker", "kubernetes"],
  ["aws", "docker"],
  ["ui-design", "css"],
  ["react", "react-native"],
  ["java", "kotlin"],
  ["tensorflow", "pytorch"],
  ["statistics", "data-analysis"],
  ["security", "networking"],
  ["agile", "product-strategy"],
  ["figma", "ui-design"],
  ["express", "graphql"],
  ["postgresql", "mongodb"],
  ["python", "java"],
];

const roles: RoleSeed[] = [
  {
    id: "frontend-dev",
    name: "Frontend Developer",
    description: "Builds user interfaces and client-side applications",
    category: "Engineering",
    skills: ["javascript", "typescript", "react", "css", "html", "rest-api"],
  },
  {
    id: "backend-dev",
    name: "Backend Developer",
    description: "Develops server-side logic, APIs, and databases",
    category: "Engineering",
    skills: ["javascript", "nodejs", "express", "sql", "postgresql", "rest-api", "docker"],
  },
  {
    id: "fullstack-dev",
    name: "Full Stack Developer",
    description: "Works across frontend and backend systems",
    category: "Engineering",
    skills: ["javascript", "typescript", "react", "nodejs", "express", "sql", "postgresql", "docker", "aws"],
  },
  {
    id: "devops-engineer",
    name: "DevOps Engineer",
    description: "Manages infrastructure, deployment, and CI/CD pipelines",
    category: "Infrastructure",
    skills: ["linux", "docker", "kubernetes", "aws", "ci-cd", "networking", "python"],
  },
  {
    id: "data-analyst",
    name: "Data Analyst",
    description: "Analyzes data to drive business decisions",
    category: "Data",
    skills: ["python", "sql", "statistics", "data-analysis", "pandas"],
  },
  {
    id: "ml-engineer",
    name: "ML Engineer",
    description: "Builds and deploys machine learning models",
    category: "AI/ML",
    skills: ["python", "machine-learning", "deep-learning", "tensorflow", "statistics", "sql", "docker"],
  },
  {
    id: "data-engineer",
    name: "Data Engineer",
    description: "Designs and maintains data pipelines and infrastructure",
    category: "Data",
    skills: ["python", "sql", "spark", "aws", "docker", "postgresql"],
  },
  {
    id: "security-engineer",
    name: "Security Engineer",
    description: "Protects systems and identifies vulnerabilities",
    category: "Security",
    skills: ["security", "networking", "linux", "python", "pen-testing"],
  },
  {
    id: "ux-designer",
    name: "UX Designer",
    description: "Designs user experiences and interfaces",
    category: "Design",
    skills: ["ui-design", "ux-research", "figma", "css", "html"],
  },
  {
    id: "product-manager",
    name: "Product Manager",
    description: "Defines product vision and coordinates teams",
    category: "Management",
    skills: ["agile", "product-strategy", "ux-research", "data-analysis"],
  },
  {
    id: "mobile-dev",
    name: "Mobile Developer",
    description: "Builds native and cross-platform mobile apps",
    category: "Engineering",
    skills: ["javascript", "react-native", "swift", "kotlin", "rest-api"],
  },
  {
    id: "cloud-architect",
    name: "Cloud Architect",
    description: "Designs scalable cloud infrastructure",
    category: "Infrastructure",
    skills: ["aws", "docker", "kubernetes", "networking", "security", "linux"],
  },
];

const courses: CourseSeed[] = [
  {
    id: "course-js-fundamentals",
    title: "JavaScript Fundamentals",
    provider: "freeCodeCamp",
    url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/",
    durationHours: 40,
    teaches: ["javascript", "html"],
  },
  {
    id: "course-ts-deep-dive",
    title: "TypeScript Deep Dive",
    provider: "Frontend Masters",
    url: "https://frontendmasters.com/courses/typescript/",
    durationHours: 8,
    teaches: ["typescript", "javascript"],
  },
  {
    id: "course-react-complete",
    title: "Complete React Developer",
    provider: "Udemy",
    url: "https://www.udemy.com/course/react-complete-guide/",
    durationHours: 50,
    teaches: ["react", "javascript", "css"],
  },
  {
    id: "course-node-api",
    title: "Node.js API Masterclass",
    provider: "Udemy",
    url: "https://www.udemy.com/course/nodejs-api-masterclass/",
    durationHours: 35,
    teaches: ["nodejs", "express", "rest-api"],
  },
  {
    id: "course-docker-k8s",
    title: "Docker & Kubernetes",
    provider: "Coursera",
    url: "https://www.coursera.org/specializations/cloud-devops",
    durationHours: 30,
    teaches: ["docker", "kubernetes"],
  },
  {
    id: "course-aws-practitioner",
    title: "AWS Cloud Practitioner",
    provider: "A Cloud Guru",
    url: "https://acloudguru.com/course/aws-certified-cloud-practitioner",
    durationHours: 20,
    teaches: ["aws", "networking"],
  },
  {
    id: "course-ml-stanford",
    title: "Machine Learning Specialization",
    provider: "Coursera",
    url: "https://www.coursera.org/specializations/machine-learning",
    durationHours: 80,
    teaches: ["machine-learning", "python", "statistics"],
  },
  {
    id: "course-deep-learning",
    title: "Deep Learning Specialization",
    provider: "Coursera",
    url: "https://www.coursera.org/specializations/deep-learning",
    durationHours: 60,
    teaches: ["deep-learning", "tensorflow", "machine-learning"],
  },
  {
    id: "course-sql-bootcamp",
    title: "SQL Bootcamp",
    provider: "Udemy",
    url: "https://www.udemy.com/course/sql-bootcamp/",
    durationHours: 15,
    teaches: ["sql", "postgresql"],
  },
  {
    id: "course-python-data",
    title: "Python for Data Science",
    provider: "DataCamp",
    url: "https://www.datacamp.com/tracks/data-scientist-with-python",
    durationHours: 45,
    teaches: ["python", "pandas", "data-analysis"],
  },
  {
    id: "course-security-plus",
    title: "CompTIA Security+ Prep",
    provider: "Cybrary",
    url: "https://www.cybrary.it/course/comptia-security-plus/",
    durationHours: 25,
    teaches: ["security", "networking"],
  },
  {
    id: "course-ux-design",
    title: "Google UX Design Certificate",
    provider: "Coursera",
    url: "https://www.coursera.org/professional-certificates/google-ux-design",
    durationHours: 120,
    teaches: ["ui-design", "ux-research", "figma"],
  },
  {
    id: "course-agile-pm",
    title: "Agile Project Management",
    provider: "Google",
    url: "https://www.coursera.org/professional-certificates/google-project-management",
    durationHours: 40,
    teaches: ["agile", "product-strategy"],
  },
  {
    id: "course-react-native",
    title: "React Native Complete Guide",
    provider: "Udemy",
    url: "https://www.udemy.com/course/react-native-the-practical-guide/",
    durationHours: 30,
    teaches: ["react-native", "react", "javascript"],
  },
  {
    id: "course-spark-big-data",
    title: "Apache Spark for Big Data",
    provider: "Udemy",
    url: "https://www.udemy.com/course/spark-and-python-for-big-data/",
    durationHours: 12,
    teaches: ["spark", "python", "sql"],
  },
];

async function seed() {
  const driver = getDriver();
  const session = driver.session();

  try {
    console.log("Clearing existing data...");
    await session.run("MATCH (n) DETACH DELETE n");

    console.log("Creating skills...");
    for (const skill of skills) {
      await session.run(
        `
        MERGE (s:Skill {id: $id})
        SET s.name = $name, s.category = $category
      `,
        skill
      );
    }

    console.log("Creating BUILDS_ON relationships...");
    for (const [child, parent] of buildsOn) {
      await session.run(
        `
        MATCH (child:Skill {id: $child}), (parent:Skill {id: $parent})
        MERGE (child)-[:BUILDS_ON]->(parent)
      `,
        { child, parent }
      );
    }

    console.log("Creating RELATED_TO relationships...");
    for (const [a, b] of relatedTo) {
      await session.run(
        `
        MATCH (a:Skill {id: $a}), (b:Skill {id: $b})
        MERGE (a)-[:RELATED_TO]-(b)
      `,
        { a, b }
      );
    }

    console.log("Creating roles...");
    for (const role of roles) {
      await session.run(
        `
        MERGE (r:Role {id: $id})
        SET r.name = $name, r.description = $description, r.category = $category
      `,
        { id: role.id, name: role.name, description: role.description, category: role.category }
      );

      for (const skillId of role.skills) {
        await session.run(
          `
          MATCH (r:Role {id: $roleId}), (s:Skill {id: $skillId})
          MERGE (r)-[:REQUIRES]->(s)
        `,
          { roleId: role.id, skillId }
        );
      }
    }

    console.log("Creating courses...");
    for (const course of courses) {
      await session.run(
        `
        MERGE (c:Course {id: $id})
        SET c.title = $title, c.provider = $provider, c.url = $url, c.durationHours = $durationHours
      `,
        {
          id: course.id,
          title: course.title,
          provider: course.provider,
          url: course.url,
          durationHours: course.durationHours,
        }
      );

      for (const skillId of course.teaches) {
        await session.run(
          `
          MATCH (c:Course {id: $courseId}), (s:Skill {id: $skillId})
          MERGE (c)-[:TEACHES]->(s)
        `,
          { courseId: course.id, skillId }
        );
      }
    }

    const stats = await session.run(`
      MATCH (n)
      WITH labels(n)[0] AS label, count(n) AS count
      RETURN label, count
      ORDER BY label
    `);

    console.log("\nSeed complete! Graph stats:");
    for (const record of stats.records) {
      console.log(`  ${record.get("label")}: ${record.get("count")}`);
    }
  } finally {
    await session.close();
    await closeDriver();
  }
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
