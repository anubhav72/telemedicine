import { body } from "express-validator";

export const createAppointmentValidation = [
  body("doctor_id")
    .notEmpty().withMessage("doctor_id is required")
    .isInt({ min: 1 }).withMessage("doctor_id must be a positive integer"),

  body("appointment_date")
    .notEmpty().withMessage("appointment_date is required")
    .isISO8601().withMessage("appointment_date must be a valid date (YYYY-MM-DD)"),

  body("appointment_time")
    .notEmpty().withMessage("appointment_time is required")
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/)
    .withMessage("appointment_time must be in HH:mm 24-hour format"),

  body("symptoms")
    .optional()
    .isString().withMessage("symptoms must be a string"),
];
