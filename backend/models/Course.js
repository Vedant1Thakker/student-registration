const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  courseCode: {
    type: String,
    required: [true, 'Course code is required'],
    unique: true,
    uppercase: true,
    trim: true
  },
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  instructor: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    department: { type: String, required: true }
  },
  credits: {
    type: Number,
    required: [true, 'Credits are required'],
    min: [1, 'Credits must be at least 1'],
    max: [6, 'Credits cannot exceed 6']
  },
  department: {
    type: String,
    required: [true, 'Department is required']
  },
  schedule: {
    days: [{ type: String, enum: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] }],
    startTime: String,
    endTime: String,
    room: String
  },
  semester: {
    type: String,
    required: true,
    enum: ['Fall 2024', 'Spring 2025', 'Summer 2025', 'Fall 2025']
  },
  capacity: {
    type: Number,
    required: true,
    min: [1, 'Capacity must be at least 1']
  },
  enrolled: {
    type: Number,
    default: 0
  },
  prerequisites: [{ type: String }],
  category: {
    type: String,
    enum: ['Core', 'Elective', 'Lab', 'Seminar', 'Project'],
    default: 'Core'
  },
  level: {
    type: String,
    enum: ['100', '200', '300', '400', '500', '600'],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  tags: [{ type: String }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual for available seats
courseSchema.virtual('availableSeats').get(function() {
  return this.capacity - this.enrolled;
});

// Virtual for enrollment percentage
courseSchema.virtual('enrollmentPercentage').get(function() {
  return Math.round((this.enrolled / this.capacity) * 100);
});

courseSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Course', courseSchema);
