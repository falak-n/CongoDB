import { Router } from "express";
import { verifyConnection, withSession } from "../db.js";
import { getGraphStats } from "../queries.js";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  try {
    const connected = await verifyConnection();

    if (!connected) {
      return res.status(503).json({
        status: "error",
        message: "Unable to connect to CognoDB. Check your connection settings.",
      });
    }

    const stats = await withSession(getGraphStats);

    res.json({
      status: "ok",
      database: "connected",
      stats,
    });
  } catch (error) {
    res.status(503).json({
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Database connection failed",
    });
  }
});
