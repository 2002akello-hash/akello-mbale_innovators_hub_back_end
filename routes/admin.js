const express = require('express');
const Project = require('../models/Project');
const User = require('../models/User');
const { auth, roleAuth } = require('../middleware/auth');

const router = express.Router();

// Get analytics
router.get('/analytics', auth, roleAuth(['admin']), async (req, res) => {
  try {
    const totalProjects = await Project.countDocuments();
    const approvedProjects = await Project.countDocuments({ status: 'approved' });
    const pendingProjects = await Project.countDocuments({ status: 'pending' });
    const projectsByFaculty = await Project.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$faculty', count: { $sum: 1 } } }
    ]);
    const technologies = await Project.aggregate([
      { $match: { status: 'approved' } },
      { $unwind: '$technologies' },
      { $group: { _id: '$technologies', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    res.json({
      totalProjects,
      approvedProjects,
      pendingProjects,
      projectsByFaculty,
      trendingTechnologies: technologies
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manage users
router.get('/users', auth, roleAuth(['admin']), async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update user role
router.put('/users/:id/role', auth, roleAuth(['admin']), async (req, res) => {
  const { role } = req.body;
  try {
    // Prevent admin from changing their own role
    if (req.params.id === req.user.id) {
      return res.status(403).json({ message: 'Cannot change your own role' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;