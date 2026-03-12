const express = require('express');
const User = require('../models/User');
const MedicalRecord = require('../models/MedicalRecord');

const router = express.Router();

// @route   DELETE /api/dev/reset-db
// @desc    Reset database (development only)
// @access  Public (only in development)
router.delete('/reset-db', async (req, res) => {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ message: 'This endpoint is only available in development' });
  }

  try {
    // Delete all users and medical records
    await User.deleteMany({});
    await MedicalRecord.deleteMany({});
    
    console.log('Database reset successfully');
    res.json({ message: 'Database reset successfully' });
  } catch (error) {
    console.error('Error resetting database:', error);
    res.status(500).json({ message: 'Error resetting database' });
  }
});

// @route   GET /api/dev/users
// @desc    Get all users (development only)
// @access  Public (only in development)
router.get('/users', async (req, res) => {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ message: 'This endpoint is only available in development' });
  }

  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Error fetching users' });
  }
});

module.exports = router;