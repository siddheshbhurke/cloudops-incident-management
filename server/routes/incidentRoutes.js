import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validationMiddleware.js";
import {
  assignIncident,
  createIncident,
  deleteIncident,
  getIncidentById,
  getIncidentStats,
  getIncidents,
  updateIncident,
} from "../controllers/incidentController.js";
import {
  assignmentValidator,
  createIncidentValidator,
  incidentIdValidator,
  listIncidentsValidator,
  updateIncidentValidator,
} from "../utils/incidentValidators.js";

const router = express.Router();

router.use(protect);
router.get("/stats", getIncidentStats);
router.get("/", listIncidentsValidator, validateRequest, getIncidents);
router.post("/", createIncidentValidator, validateRequest, createIncident);
router.get("/:id", incidentIdValidator, validateRequest, getIncidentById);
router.patch("/:id", updateIncidentValidator, validateRequest, updateIncident);
router.patch(
  "/:id/assign",
  authorize("Admin"),
  assignmentValidator,
  validateRequest,
  assignIncident
);
router.delete(
  "/:id",
  authorize("Admin"),
  incidentIdValidator,
  validateRequest,
  deleteIncident
);

export default router;
