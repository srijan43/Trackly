import mongoose from "mongoose";
import { Project } from "../models/project.model.js";
import { Task } from "../models/task.model.js";
import { Attachment } from "../models/attachment.model.js";

// A project, and everything inside it, is open to its owner, its members and Admins.
const isAllowed = (user, project) =>
  user.role === "Admin" ||
  [project.owner, ...project.members].some((id) => id?.equals(user._id));

// Ids can come from request bodies and socket payloads. String() stops query
// objects such as { $ne: null } from reaching MongoDB.
const findById = async (Model, id, fields) =>
  mongoose.isValidObjectId(String(id)) ? Model.findById(String(id)).select(fields) : null;

const findProject = (id) => findById(Project, id, "owner members");

const findTaskProject = async (id) => {
  const task = await findById(Task, id, "project");
  return task && findProject(task.project);
};

const findAttachmentProject = async (id) => {
  const attachment = await findById(Attachment, id, "project task");
  if (!attachment) return null;
  return attachment.project ? findProject(attachment.project) : findTaskProject(attachment.task);
};

export const canAccessProject = async (user, projectId) => {
  const project = await findProject(projectId);
  return Boolean(project && isAllowed(user, project));
};

export const canAccessTask = async (user, taskId) => {
  const project = await findTaskProject(taskId);
  return Boolean(project && isAllowed(user, project));
};

// Handlers for router.param(). They run before any route that uses the parameter.
const checkParam = (label, resolveProject) => async (req, res, next, id) => {
  const project = await resolveProject(id);
  if (!project) return res.status(404).json({ message: `${label} not found` });
  if (!isAllowed(req.user, project)) {
    return res.status(403).json({ message: "You do not have access to this project" });
  }
  req.accessProject = project;
  next();
};

export const checkProjectParam = checkParam("Project", findProject);
export const checkTaskParam = checkParam("Task", findTaskProject);
export const checkAttachmentParam = checkParam("Attachment", findAttachmentProject);

// Use on routes with :projectId, after checkProjectParam has set req.accessProject.
export const requireProjectOwner = (req, res, next) => {
  if (req.user.role === "Admin" || req.accessProject.owner.equals(req.user._id)) return next();
  return res.status(403).json({ message: "Only the project owner can do this" });
};
