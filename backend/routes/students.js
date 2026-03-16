const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// GET /api/students - Admin: get all students
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { search, department, page = 1, limit = 20 } = req.query;
    const query = {};
    if (department) query.department = department;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const [students, total] = await Promise.all([
      Student.find(query).skip(skip).limit(Number(limit)).sort({ createdAt: -1 }),
      Student.countDocuments(query)
    ]);

    res.json({ success: true, students, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/students/stats
router.get('/stats', protect, async (req, res) => {
  try {
    const studentId = req.student._id;
    const [enrollments, totalCourses] = await Promise.all([
      Enrollment.find({ student: studentId, status: 'active' }).populate('course', 'credits title'),
      Enrollment.countDocuments({ student: studentId, status: 'active' })
    ]);

    const totalCredits = enrollments.reduce((sum, e) => sum + (e.course?.credits || 0), 0);

    res.json({
      success: true,
      stats: {
        enrolledCourses: totalCourses,
        totalCredits,
        enrollments: enrollments.map(e => ({
          courseTitle: e.course?.title,
          credits: e.course?.credits,
          enrolledAt: e.enrolledAt
        }))
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/students/:id (admin)
router.get('/:id', protect, adminOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, student });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/students/:id (admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student updated', student });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
