import { Appointment } from "../models/appointmentModel.js";
import { Availability } from "../models/availabilityModel.js";
import { Audit } from "../models/auditModel.js";

export const createAppointment = async (req, res) => {
  try {
    const { doctor_id, appointment_date, appointment_time, symptoms } =
      req.body;
    const patient_id = req.user.userId;

    // Check if slot is available
    const isAvailable = await Appointment.checkAvailability(
      doctor_id,
      appointment_date,
      appointment_time
    );
    if (!isAvailable) {
      return res
        .status(400)
        .json({ message: "Selected time slot is not available" });
    }

    const appointment = await Appointment.create({
      patient_id,
      doctor_id,
      appointment_date,
      appointment_time,
      symptoms,
    });

    // Create audit log
    await Audit.create({
      user_id: patient_id,
      action: "APPOINTMENT_CREATE",
      resource_type: "appointment",
      resource_id: appointment.id,
      new_values: appointment,
      ip_address: req.ip,
      user_agent: req.get("User-Agent"),
    });

    res.status(201).json({
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    console.error("Create appointment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAppointments = async (req, res) => {
  try {
    const user = req.user;
    const appointments = await Appointment.findByUser(user.userId, user.role);

    res.json({ appointments });
  } catch (error) {
    console.error("Get appointments error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await Appointment.findById(id);

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Check if user has access to this appointment
    if (
      req.user.role === "patient" &&
      appointment.patient_id !== req.user.userId
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (
      req.user.role === "doctor" &&
      appointment.doctor_id !== req.user.userId
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({ appointment });
  } catch (error) {
    console.error("Get appointment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, diagnosis, notes } = req.body;

    const oldAppointment = await Appointment.findById(id);

    const appointment = await Appointment.updateStatus(
      id,
      status,
      diagnosis,
      notes
    );

    // Create audit log
    await Audit.create({
      user_id: req.user.userId,
      action: "APPOINTMENT_UPDATE",
      resource_type: "appointment",
      resource_id: id,
      old_values: oldAppointment,
      new_values: appointment,
      ip_address: req.ip,
      user_agent: req.get("User-Agent"),
    });

    res.json({
      message: "Appointment updated successfully",
      appointment,
    });
  } catch (error) {
    console.error("Update appointment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAvailableSlots = async (req, res) => {
  try {
    const { doctor_id, date } = req.params;

    const slots = await Availability.getAvailableSlots(doctor_id, date);

    res.json({ slots });
  } catch (error) {
    console.error("Get available slots error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
