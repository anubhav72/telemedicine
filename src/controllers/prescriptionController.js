import { Prescription } from '../models/prescriptionModel.js';
import { Appointment } from '../models/appointmentModel.js';
import { Audit } from '../models/auditModel.js';

export const createPrescription = async (req, res) => {
  try {
    const { appointment_id, medication_name, dosage, frequency, duration, instructions } = req.body;

    // Verify appointment exists and belongs to doctor
    const appointment = await Appointment.findById(appointment_id);
    if (!appointment || appointment.doctor_id !== req.user.userId) {
      return res.status(404).json({ message: 'Appointment not found or access denied' });
    }

    const prescription = await Prescription.create({
      appointment_id,
      medication_name,
      dosage,
      frequency,
      duration,
      instructions
    });

    // Create audit log
    await Audit.create({
      user_id: req.user.userId,
      action: 'PRESCRIPTION_CREATE',
      resource_type: 'prescription',
      resource_id: prescription.id,
      new_values: prescription,
      ip_address: req.ip,
      user_agent: req.get('User-Agent')
    });

    res.status(201).json({
      message: 'Prescription created successfully',
      prescription
    });
  } catch (error) {
    console.error('Create prescription error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAppointmentPrescriptions = async (req, res) => {
  try {
    const { appointment_id } = req.params;
    
    // Verify access
    const appointment = await Appointment.findById(appointment_id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (req.user.role === 'patient' && appointment.patient_id !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    if (req.user.role === 'doctor' && appointment.doctor_id !== req.user.userId) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const prescriptions = await Prescription.findByAppointment(appointment_id);

    res.json({ prescriptions });
  } catch (error) {
    console.error('Get prescriptions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getPatientPrescriptions = async (req, res) => {
  try {
    let patient_id;
    
    // If patient_id is provided in params (for doctors/admins)
    if (req.params.patient_id) {
      if (req.user.role !== 'doctor' && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied' });
      }
      patient_id = req.params.patient_id;
    } else {
      // For patients, use their own ID
      if (req.user.role !== 'patient') {
        return res.status(403).json({ message: 'Access denied' });
      }
      patient_id = req.user.userId;
    }
    
    const prescriptions = await Prescription.findByPatient(patient_id);

    res.json({ prescriptions });
  } catch (error) {
    console.error('Get patient prescriptions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};