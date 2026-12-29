import { Router } from "express";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMemberToProject,
  removeMemberFromProject
} from "../controllers/project.controller.js";
import { verifyJWT } from "../utils/auth.middleware.js";
import { checkProjectParam, requireProjectOwner } from "../utils/access.js";

const router = Router();

router.use(verifyJWT);
router.param("projectId", checkProjectParam);

router.route("/").post(createProject).get(getProjects);
router.route("/:projectId").get(getProjectById).patch(updateProject).delete(requireProjectOwner, deleteProject);
router.route("/:projectId/members").post(addMemberToProject);
router.route("/:projectId/members/:userId").delete(removeMemberFromProject);

export default router;
