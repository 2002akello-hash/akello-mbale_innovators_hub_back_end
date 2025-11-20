const express = require('express');
const multer = require('multer');
const path = require('path');
const Project = require('../models/Project');
const { auth, roleAuth } = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({ storage });

// Submit project
router.post('/', auth, upload.single('document'), async (req, res) => {
  const { title, description, category, technologies, githubLink, faculty, department, year, teamMembers } = req.body;
  try {
    const project = new Project({
      title, description, category, technologies: technologies.split(','), githubLink,
      document: req.file ? req.file.path : null,
      submittedBy: req.user.id,
      faculty, department, year, teamMembers: teamMembers.split(',')
    });
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all projects (public, approved)
router.get('/', async (req, res) => {
  const { category, technology, faculty, department, year } = req.query;
  let filter = { status: 'approved' };
  if (category) filter.category = category;
  if (technology) filter.technologies = { $in: [technology] };
  if (faculty) filter.faculty = faculty;
  if (department) filter.department = department;
  if (year) filter.year = year;
  try {
    const projects = await Project.find(filter).populate('submittedBy', 'name').populate('approvedBy', 'name');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get pending projects for supervisors
router.get('/pending', auth, roleAuth(['supervisor', 'admin']), async (req, res) => {
  try {
    const projects = await Project.find({ status: 'pending' }).populate('submittedBy', 'name');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get user's projects
router.get('/my', auth, async (req, res) => {
  try {
    const projects = await Project.find({ submittedBy: req.user.id });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single project by ID
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('submittedBy', 'name')
      .populate('approvedBy', 'name')
      .populate('comments.user', 'name');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Approve/reject project
router.put('/:id/status', auth, roleAuth(['supervisor', 'admin']), async (req, res) => {
  const { status } = req.body;
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, { status, approvedBy: req.user.id }, { new: true });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add comment
router.post('/:id/comment', auth, async (req, res) => {
  const { text } = req.body;
  try {
    const project = await Project.findById(req.params.id);
    project.comments.push({ user: req.user.id, text, date: new Date() });
    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update project (for pending projects by students, or approved projects under moderation)
router.put('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    // Only allow updates by the project owner
    if (project.submittedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this project' });
    }

    // Allow updates for pending projects (by students) or approved projects (by anyone)
    if (project.status !== 'pending' && project.status !== 'approved') {
      return res.status(400).json({ message: 'Can only update pending or approved projects' });
    }

    const { title, description, category, technologies, githubLink, faculty, department, year, teamMembers } = req.body;
    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (category !== undefined) project.category = category;
    if (technologies !== undefined) project.technologies = technologies.split(',');
    if (githubLink !== undefined) project.githubLink = githubLink;
    if (faculty !== undefined) project.faculty = faculty;
    if (department !== undefined) project.department = department;
    if (year !== undefined) project.year = year;
    if (teamMembers !== undefined) project.teamMembers = teamMembers.split(',');

    await project.save();
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;