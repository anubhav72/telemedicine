import express from "express";
import {
  createAppointment,
  getAppointments,
  getAppointment,
  updateAppointmentStatus,
  getAvailableSlots,
} from "../controllers/appointmentController.js";
import { auth, requireRole } from "../middleware/authMiddleware.js";
import { createAppointmentValidation } from "../validators/appointmentValidator.js";
import { validateMiddleware } from "../middleware/validateMiddleware.js";

const router = express.Router();

router.post(
  "/",
  auth,
  requireRole(["patient"]),
  // createAppointmentValidation,
  // validateMiddleware,
  createAppointment
);
router.get("/", auth, getAppointments);
router.get("/:id", auth, getAppointment);
router.put(
  "/:id/status",
  auth,
  requireRole(["doctor"]),
  updateAppointmentStatus
);
router.get("/slots/:doctor_id/:date", auth, getAvailableSlots);

export default router;
