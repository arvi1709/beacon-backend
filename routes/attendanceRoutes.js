const express = require('express');
const { body } = require('express-validator');
const attendanceController = require('../controllers/attendanceController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// @route   POST /api/attendance
// @desc    Mark attendance (Teacher only)
// @access  Private/Teacher
router.post(
  '/',
  roleMiddleware('teacher'),
  [
    body('date')
      .notEmpty()
      .withMessage('Date is required')
      .isISO8601()
      .withMessage('Please provide a valid date (YYYY-MM-DD)'),
    body('records')
      .isArray()
      .withMessage('Records must be an array')
      .notEmpty()
      .withMessage('At least one attendance record is required'),
    body('records.*.student')
      .notEmpty()
      .withMessage('Student ID is required for each record'),
    body('records.*.status')
      .isIn(['present', 'absent'])
      .withMessage('Status must be either present or absent'),
  ],
  attendanceController.markAttendance
);

// @route   GET /api/attendance?date=YYYY-MM-DD
// @desc    Get attendance for a date
//          Teacher: all records | Student: own record
// @access  Private
router.get('/', attendanceController.getAttendance);

// @route   GET /api/attendance/summary
// @desc    Get attendance percentage (Student only)
// @access  Private/Student
router.get('/summary', roleMiddleware('student'), attendanceController.getAttendanceSummary);

module.exports = router;

