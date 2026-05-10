const express = require('express');
const submissionController = require('../controllers/submissionController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// @route   POST /api/submissions
// @desc    Submit assignment with file (Student only)
// @access  Private/Student
// @note    Multipart form-data with file field
router.post(
  '/',
  roleMiddleware('student'),
  upload.single('file'),
  submissionController.submitAssignment
);

// @route   GET /api/submissions/assignment/:assignmentId
// @desc    Get all submissions for an assignment (Teacher only)
// @access  Private/Teacher
router.get(
  '/assignment/:assignmentId',
  roleMiddleware('teacher'),
  submissionController.getSubmissionsForAssignment
);

// @route   GET /api/submissions/my
// @desc    Get current student's submissions (Student only)
// @access  Private/Student
router.get('/my', roleMiddleware('student'), submissionController.getMySubmissions);

module.exports = router;

