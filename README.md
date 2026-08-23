# SkillBridge — Career Path Explorer

A graph-powered web application that helps you plan career transitions by analyzing skill gaps, discovering learning paths, and recommending courses — all backed by [CognoDB](https://cognodb.com), a managed graph database.

![SkillBridge UI](./docs/screenshot.png)

## Why a graph database?

Career transitions are fundamentally about **relationships**, not isolated records:

- A **Role** *requires* multiple **Skills**
- Skills *build on* other skills (prerequisites form chains)
- Skills are *related to* adjacent skills (React ↔ Vue, Docker ↔ Kubernetes)
- **Courses** *teach* specific skills

The questions SkillBridge answers are naturally graph queries:

| Question | Graph approach | Relational pain |
|----------|---------------|-----------------|
| "What skills am I missing for Role B?" | Pattern match across `REQUIRES` edges | JOIN roles → skills, subtract with NOT EXISTS |
| "What's the prerequisite chain?" | Traverse `BUILDS_ON*1..3` (multi-hop) | Recursive CTEs with self-joins |
| "How do my skills connect to the target?" | `shortestPath` over `RELATED_TO*1..4` | Multiple self-joins on a skills table |
| "Which roles share 50%+ of my skills?" | Graph pattern `(Role)-[:REQUIRES]->(Skill)<-[:REQUIRES]-(Role)` | Correlated subqueries or pivot tables |

A graph database stores these relationships as first-class citizens, making traversals declarative in Cypher rather than fighting recursive SQL.

## Data Model

```
┌─────────┐   REQUIRES    ┌─────────┐
│  Role   │──────────────▶│  Skill  │
└─────────┘               └────┬────┘
                                 │
                    BUILDS_ON    │    RELATED_TO
                         ◀───────┼───────▶
                                 │
                            ┌────▼────┐   TEACHES   ┌─────────┐
                            │  Skill  │◀────────────│ Course  │
                            └─────────┘             └─────────┘
```

### Node types

| Label | Properties | Count (seed) |
|-------|-----------|--------------|
| `Role` | id, name, description, category | 12 |
| `Skill` | id, name, category | 40 |
| `Course` | id, title, provider, url, durationHours | 15 |

### Relationship types

| Type | From → To | Meaning |
|------|-----------|---------|
| `REQUIRES` | Role → Skill | Role needs this skill |
| `BUILDS_ON` | Skill → Skill | Prerequisite dependency |
| `RELATED_TO` | Skill ↔ Skill | Adjacent/transferable skill |
| `TEACHES` | Course → Skill | Course covers this skill |

## Key Cypher Queries

All queries use **parameterized** Cypher via the official Neo4j driver — no string concatenation.

### 1. Skill gap analysis

Finds skills required by the target role that the current role doesn't have:

```cypher
MATCH (target:Role {id: $toRoleId})-[:REQUIRES]->(needed:Skill)
WHERE NOT EXISTS {
  MATCH (:Role {id: $fromRoleId})-[:REQUIRES]->(needed)
}
RETURN needed.id, needed.name, needed.category
```

### 2. Prerequisite chain (multi-hop, 2+ hops)

Traverses `BUILDS_ON` up to 3 hops deep — awkward in SQL without recursive CTEs:

```cypher
MATCH (target:Role {id: $toRoleId})-[:REQUIRES]->(needed:Skill)
WHERE NOT EXISTS {
  MATCH (:Role {id: $fromRoleId})-[:REQUIRES]->(needed)
}
MATCH path = (needed)-[:BUILDS_ON*1..3]->(prereq:Skill)
RETURN DISTINCT prereq, min(length(path)) AS depth
```

### 3. Shortest skill bridge (multi-hop traversal)

Finds the shortest path between a current skill and a target skill via `RELATED_TO`:

```cypher
MATCH (from:Role {id: $fromRoleId})-[:REQUIRES]->(fromSkill:Skill)
MATCH (to:Role {id: $toRoleId})-[:REQUIRES]->(toSkill:Skill)
MATCH path = shortestPath((fromSkill)-[:RELATED_TO*1..4]-(toSkill))
WHERE length(path) >= 2
RETURN [s IN nodes(path) | s] AS pathSkills
```

### 4. Similar roles (relational-awkward)

Finds roles sharing skills via graph pattern matching with overlap percentage:

```cypher
MATCH (source:Role {id: $roleId})-[:REQUIRES]->(shared:Skill)<-[:REQUIRES]-(other:Role)
WHERE source <> other
WITH other, count(DISTINCT shared) AS sharedCount
MATCH (other)-[:REQUIRES]->(total:Skill)
WITH other, sharedCount, count(DISTINCT total) AS totalRequired,
     toFloat(sharedCount) / totalRequired * 100 AS overlapPercent
WHERE overlapPercent >= $minOverlap
RETURN other, overlapPercent
ORDER BY overlapPercent DESC
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| Backend | Express, TypeScript |
| Database | CognoDB Cloud (Bolt + Cypher) |
| Driver | neo4j-driver (official Neo4j JavaScript driver) |

## Project Structure

```
├── client/                 # React frontend (Vite)
│   └── src/
│       ├── api/            # API client
│       ├── components/     # UI components
│       └── App.tsx         # Main page
├── server/                 # Express API
│   └── src/
│       ├── db.ts           # Neo4j driver singleton
│       ├── env.ts          # Zod-validated env vars
│       ├── queries.ts      # Parameterized Cypher queries
│       ├── seed.ts         # Data seeding script
│       └── routes/         # API route handlers
├── .env.example
└── README.md
```

## Setup

### 1. Create a CognoDB instance

1. Sign up at [console.cognodb.com/signup](https://console.cognodb.com/signup) (free, no credit card)
2. Create a free **c0** instance and pick a region
3. Copy the connection URI (`bolt+s://<instance-id>.databases.cognodb.cloud`) and password
   - The password is shown **exactly once** — save it immediately

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your CognoDB credentials:

```env
COGNODB_URI=bolt+s://your-instance-id.databases.cognodb.cloud
COGNODB_USER=cognodb
COGNODB_PASSWORD=your-password-here
PORT=3001
CLIENT_URL=http://localhost:5173
VITE_API_URL=http://localhost:3001
```

### 3. Install and seed

```bash
npm install
npm run seed
```

### 4. Run locally

```bash
npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- API: [http://localhost:3001](http://localhost:3001)

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Database connectivity + graph stats |
| GET | `/api/roles` | List all roles |
| GET | `/api/path?from=&to=` | Skill gap analysis + path + courses |
| GET | `/api/roles/:id/similar` | Roles with skill overlap ≥ 50% |

## Deployment

### Backend (Render)

1. Create a new **Web Service** on [render.com](https://render.com)
2. Set build command: `cd server && npm install && npm run build`
3. Set start command: `cd server && npm start`
4. Add environment variables: `COGNODB_URI`, `COGNODB_USER`, `COGNODB_PASSWORD`, `CLIENT_URL`

### Frontend (Vercel)

1. Import the repo on [vercel.com](https://vercel.com)
2. Set root directory to `client`
3. Add environment variable: `VITE_API_URL=https://your-api.onrender.com`

## Screenshots

> Add screenshots to `docs/screenshot.png` after running the app locally.

## License

MIT
