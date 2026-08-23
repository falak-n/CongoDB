import { Router } from "express";
import { withSession } from "../db.js";
import { getSkillPath, NotFoundError } from "../queries.js";

export const pathsRouter = Router();

pathsRouter.get("/", async (req, res, next) => {
  try {
    const { from, to } = req.query;

    if (!from || !to || typeof from !== "string" || typeof to !== "string") {
      return res.status(400).json({
        error: "Both 'from' and 'to' role IDs are required query parameters.",
      });
    }

    if (from === to) {
      return res.status(400).json({
        error: "Source and target roles must be different.",
      });
    }

    const path = await withSession((session) =>
      getSkillPath(session, from, to)
    );

    if (!path) {
      throw new NotFoundError("One or both roles were not found.");
    }

    res.json(path);
  } catch (error) {
    next(error);
  }
});
