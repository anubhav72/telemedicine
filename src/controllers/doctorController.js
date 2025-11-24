import { User } from '../models/userModel.js';
import { Availability } from '../models/availabilityModel.js';
import { Audit } from '../models/auditModel.js';

export const getDoctors = async (req, res) => {
  try {
    const { specialization, experience } = req.query;
    const filters = {};

    if (specialization) filters.specialization = specialization;
    if (experience) filters.experience = parseInt(experience);

    const doctors = await User.findDoctors(filters);

    res.json({ doctors });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const setAvailability = async (req, res) => {
  try {
    const doctor_id = req.user.userId;
    const { day_of_week, start_time, end_time, is_available = true } = req.body;

    const availability = await Availability.setAvailability({
      doctor_id,
      day_of_week,
      start_time,
      end_time,
      is_available
    });

    // Create audit log
    await Audit.create({
      user_id: doctor_id,
      action: 'AVAILABILITY_UPDATE',
      resource_type: 'availability',
      resource_id: availability.id,
      new_values: availability,
      ip_address: req.ip,
      user_agent: req.get('User-Agent')
    });

    res.json({ 
      message: 'Availability updated successfully', 
      availability 
    });
  } catch (error) {
    console.error('Set availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAvailability = async (req, res) => {
  try {
    const { doctor_id } = req.params;
    const availability = await Availability.getByDoctor(doctor_id);

    res.json({ availability });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};