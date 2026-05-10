const express = require('express');
const { body } = require('express-validator');
const noticeController = require('../controllers/noticeController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// @route   POST /api/notices
// @desc    Post a new notice (Teacher only)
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
  ],
  noticeController.createNotice
);

// @route   GET /api/notices
// @desc    Get all notices (All users, latest first)
// @access  Private
router.get('/', noticeController.getNotices);

module.exports = router;

