const express = require('express');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/enrollments/my - Get logged-in student's enrollments
router.get('/my', protect, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.student._id, status: { $ne: 'dropped' } })
      .populate('course')
      .sort({ enrolledAt: -1 });
    res.json({ success: true, enrollments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/enrollments/enroll
router.post('/enroll', protect, async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);

    if (!course) return res.status(404).json({ success: false, message: 'Course not found' });
    if (!course.isActive) return res.status(400).json({ success: false, message: 'Course is not active' });
    if (course.enrolled >= course.capacity) {
      return res.status(400).json({ success: false, message: 'Course is full. No seats available.' });
    }

    const existingEnrollment = await Enrollment.findOne({ student: req.student._id, course: courseId });
    if (existingEnrollment) {
      if (existingEnrollment.status === 'active') {
        return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
      }
      existingEnrollment.status = 'active';
      await existingEnrollment.save();
      await Course.findByIdAndUpdate(courseId, { $inc: { enrolled: 1 } });
      return res.json({ success: true, message: 'Re-enrolled successfully', enrollment: existingEnrollment });
    }

    const enrollment = await Enrollment.create({ student: req.student._id, course: courseId });
    await Course.findByIdAndUpdate(courseId, { $inc: { enrolled: 1 } });

    const populated = await enrollment.populate('course');
    res.status(201).json({ success: true, message: `Successfully enrolled in ${course.title}`, enrollment: populated });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Already enrolled in this course' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/enrollments/drop/:courseId
router.delete('/drop/:courseId', protect, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.student._id,
      course: req.params.courseId,
      status: 'active'
    });

    if (!enrollment) return res.status(404).json({ success: false, message: 'Enrollment not found' });

    enrollment.status = 'dropped';
    await enrollment.save();
    await Course.findByIdAndUpdate(req.params.courseId, { $inc: { enrolled: -1 } });

    res.json({ success: true, message: 'Course dropped successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/enrollments/check/:courseId
router.get('/check/:courseId', protect, async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.student._id,
      course: req.params.courseId,
      status: 'active'
    });
    res.json({ success: true, enrolled: !!enrollment, enrollment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/enrollments/all (admin)
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const enrollments = await Enrollment.find()
      .populate('student', 'firstName lastName email studentId')
      .populate('course', 'title courseCode')
      .sort({ enrolledAt: -1 });
    res.json({ success: true, enrollments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
