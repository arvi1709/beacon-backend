const express = require('express');
const { body } = require('express-validator');
const assignmentController = require('../controllers/assignmentController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// @route   POST /api/assignments
// @desc    Create a new assignment (Teacher only)
// @access  Private/Teacher
router.post(
  '/',
  roleMiddleware('teacher'),
  [
    body('title')
      .trim()
      .notEmpty()
      .withMessage('Title is required')
      .isLength({ min: 3, max: 200 })
      .withMessage('Title must be between 3 and 200 characters'),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Description is required')
      .isLength({ min: 10, max: 5000 })
      .withMessage('Description must be between 10 and 5000 characters'),
    body('deadline')
      .notEmpty()
      .withMessage('Deadline is required')
      .isISO8601()
      .withMessage('Please provide a valid deadline (YYYY-MM-DD)'),
  ],
  assignmentController.createAssignment
);

// @route   GET /api/assignments
// @desc    Get all assignments (All users)
// @access  Private
router.get('/', assignmentController.getAssignments);

// @route   GET /api/assignments/:id
// @desc    Get assignment detail with submissions (if teacher)
// @access  Private
router.get('/:id', assignmentController.getAssignmentDetail);

module.exports = router;

