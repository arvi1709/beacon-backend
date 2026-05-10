const Notice = require('../models/Notice');
const ErrorHandler = require('../utils/errorHandler');
const { validationResult } = require('express-validator');

// @route   POST /api/notices
// @desc    Post a new notice (Teacher only)
// @access  Private/Teacher
exports.createNotice = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map((err) => err.msg);
      return next(new ErrorHandler(errorMessages.join(', '), 400));
    }

    const { title, description } = req.body;
    const teacherId = req.user.id;

    const notice = await Notice.create({
      title,
      description,
      teacher: teacherId,
    });

    const populatedNotice = await notice.populate('teacher', 'name email');

    res.status(201).json({
      success: true,
      message: 'Notice posted successfully',
      data: populatedNotice,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/notices
// @desc    Get all notices (All users, latest first)
// @access  Private
exports.getNotices = async (req, res, next) => {
  try {
    const notices = await Notice.find()
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notices.length,
      data: notices,
    });
  } catch (error) {
    next(error);
  }
};

