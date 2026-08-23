import { Router } from "express";
import { withSession } from "../db.js";
import { getAllRoles, getSimilarRoles } from "../queries.js";

export const rolesRouter = Router();

rolesRouter.get("/", async (_req, res, next) => {
  try {
    const roles = await withSession(getAllRoles);
    res.json({ roles });
  } catch (error) {
    next(error);
  }
});

rolesRouter.get("/:roleId/similar", async (req, res, next) => {
  try {
    const minOverlap = parseInt(req.query.minOverlap as string) || 50;
    const similar = await withSession((session) =>
      getSimilarRoles(session, req.params.roleId, minOverlap)
    );
    res.json({ similar });
  } catch (error) {
    next(error);
  }
});
