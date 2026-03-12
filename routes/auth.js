const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// @route   POST /api/auth/register
// @desc    Register user
// @access  Public
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please include a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['patient', 'doctor']).withMessage('Role must be patient or doctor')
], async (req, res) => {
  try {
    console.log('Registration attempt:', { 
      name: req.body.name, 
      email: req.body.email, 
      role: req.body.role,
      gender: req.body.gender,
      bloodGroup: req.body.bloodGroup
    });
    console.log('Full request body:', req.body);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, role, bloodGroup, gender, dateOfBirth, phone, address, specialization, licenseNumber } = req.body;

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      console.log('User already exists:', email);
      return res.status(400).json({ message: 'User already exists' });
    }

    // Generate patient ID for patients only
    let patientId = undefined; // Use undefined instead of null
    if (role === 'patient') {
      const patientCount = await User.countDocuments({ role: 'patient' });
      patientId = `MED${String(patientCount + 1).padStart(6, '0')}`;
      console.log('Generated patient ID:', patientId);
    }

    console.log('Creating user with role:', role);
    console.log('Gender field value:', gender);
    console.log('Gender field type:', typeof gender);
    
    // Filter out empty strings for optional fields and handle patientId properly
    const userData = {
      name,
      email,
      password,
      role,
      ...(phone && { phone }),
      ...(address && { address }),
      ...(dateOfBirth && { dateOfBirth }),
      ...(bloodGroup && { bloodGroup }),
      ...(gender && { gender }),
      ...(specialization && { specialization }),
      ...(licenseNumber && { licenseNumber })
    };

    console.log('User data before saving:', userData);

    // Only add patientId for patients
    if (role === 'patient' && patientId) {
      userData.patientId = patientId;
    }

    user = new User(userData);

    console.log('Saving user to database...');
    await user.save();
    console.log('User saved successfully');

    console.log('Generating JWT token...');
    const token = generateToken(user._id);
    console.log('Token generated successfully');

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        patientId: user.patientId
      }
    });
  } catch (error) {
    console.error('Registration error details:', error);
    res.status(500).json({ 
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  body('email').isEmail().withMessage('Please include a valid email'),
  body('password').exists().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        patientId: user.patientId
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json({
      id: user._id,
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      patientId: user.patientId,
      phone: user.phone,
      address: user.address,
      bloodGroup: user.bloodGroup,
      gender: user.gender,
      dateOfBirth: user.dateOfBirth,
      specialization: user.specialization,
      licenseNumber: user.licenseNumber
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;