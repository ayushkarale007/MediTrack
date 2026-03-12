const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const MedicalRecord = require('../models/MedicalRecord');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/doctors
// @desc    Get all doctors
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor' })
      .select('-password')
      .sort({ name: 1 });

    res.json(doctors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/doctors/:id
// @desc    Get doctor profile
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    const doctor = await User.findById(id).select('-password');
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Get doctor's patient count
    const patientsCount = await MedicalRecord.distinct('patientId', { doctorId: id }).then(ids => ids.length);

    res.json({
      ...doctor.toObject(),
      patientsCount
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/doctors/:id
// @desc    Update doctor profile
// @access  Private (Doctor only - own profile)
router.put('/:id', [auth, [
  body('name').optional().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Please include a valid email'),
  body('phone').optional().notEmpty().withMessage('Phone cannot be empty'),
  body('specialization').optional().notEmpty().withMessage('Specialization cannot be empty')
]], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const user = await User.findById(req.user.userId);
    const { id } = req.params;

    // Check authorization - only doctor can update their own profile
    if (user.role !== 'doctor' || user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, email, phone, address, specialization, licenseNumber } = req.body;

    // Check if email is already taken by another user
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: id } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }

    const updatedDoctor = await User.findByIdAndUpdate(
      id,
      {
        ...(name && { name }),
        ...(email && { email }),
        ...(phone && { phone }),
        ...(address && { address }),
        ...(specialization && { specialization }),
        ...(licenseNumber && { licenseNumber })
      },
      { new: true }
    ).select('-password');

    if (!updatedDoctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json(updatedDoctor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/doctors/:id/patients
// @desc    Get all patients treated by a doctor
// @access  Private (Doctor only - own patients)
router.get('/:id/patients', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    const { id } = req.params;

    // Check authorization
    if (user.role !== 'doctor' || user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get unique patient IDs from medical records
    const patientIds = await MedicalRecord.distinct('patientId', { doctorId: id });
    
    const patients = await User.find({ 
      _id: { $in: patientIds },
      role: 'patient' 
    }).select('-password');

    // Add last visit date for each patient
    const patientsWithLastVisit = await Promise.all(
      patients.map(async (patient) => {
        const lastRecord = await MedicalRecord.findOne({ 
          patientId: patient._id, 
          doctorId: id 
        }).sort({ createdAt: -1 });

        return {
          ...patient.toObject(),
          lastVisit: lastRecord ? lastRecord.createdAt : null
        };
      })
    );

    res.json(patientsWithLastVisit);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/doctors/:id/records
// @desc    Get all records created by a doctor
// @access  Private (Doctor only - own records)
router.get('/:id/records', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    const { id } = req.params;

    // Check authorization
    if (user.role !== 'doctor' || user._id.toString() !== id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const records = await MedicalRecord.find({ doctorId: id })
      .populate('patientId', 'name patientId')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;