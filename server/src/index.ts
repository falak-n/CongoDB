import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { env } from "./env.js";
import { closeDriver } from "./db.js";
import { NotFoundError } from "./queries.js";
import { healthRouter } from "./routes/health.js";
import { rolesRouter } from "./routes/roles.js";
import { pathsRouter } from "./routes/paths.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// server/dist/index.js -> ../../client/dist
const clientDistPath = path.resolve(__dirname, "../../client/dist");

const app = express();

app.use(cors({ origin: env.CLIENT_URL }));
app.use(express.json());

app.use("/api/health", healthRouter);
app.use("/api/roles", rolesRouter);
app.use("/api/path", pathsRouter);

// Serve the built React app
app.use(express.static(clientDistPath));

// SPA fallback: any non-API route returns index.html so client-side
// routing (if any) and direct URL loads both work.
app.get(/^(?!\/api).*/, (_req, res) => {
  res.sendFile(path.join(clientDistPath, "index.html"));
});

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    if (err instanceof NotFoundError) {
      return res.status(404).json({ error: err.message });
    }

    const isDbError =
      err.message.includes("connect") ||
      err.message.includes("ECONNREFUSED") ||
      err.message.includes("ServiceUnavailable");

    if (isDbError) {
      return res.status(503).json({
        error: "Database is currently unreachable. Please try again later.",
      });
    }

    console.error("Unhandled error:", err);
    res.status(500).json({ error: "An unexpected error occurred." });
  }
);

const server = app.listen(env.PORT, () => {
  console.log(`SkillBridge API running on http://localhost:${env.PORT}`);
});

process.on("SIGINT", async () => {
  await closeDriver();
  server.close();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await closeDriver();
  server.close();
  process.exit(0);
});