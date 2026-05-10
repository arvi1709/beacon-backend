const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const ErrorHandler = require('../utils/errorHandler');
const { validationResult } = require('express-validator');

// @route   POST /api/assignments
// @desc    Create a new assignment (Teacher only)
// @access  Private/Teacher
exports.createAssignment = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map((err) => err.msg);
      return next(new ErrorHandler(errorMessages.join(', '), 400));
    }

    const { title, description, deadline } = req.body;
    const teacherId = req.user.id;

    const assignment = await Assignment.create({
      title,
      description,
      deadline: new Date(deadline),
      teacher: teacherId,
    });

    const populatedAssignment = await assignment.populate(
      'teacher',
      'name email'
    );

    res.status(201).json({
      success: true,
      message: 'Assignment created successfully',
      data: populatedAssignment,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/assignments
// @desc    Get all assignments (All users)
// @access  Private
exports.getAssignments = async (req, res, next) => {
  try {
    const assignments = await Assignment.find()
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/assignments/:id
// @desc    Get single assignment with submission details for teacher
// @access  Private
exports.getAssignmentDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const assignment = await Assignment.findById(id).populate(
      'teacher',
      'name email'
    );

    if (!assignment) {
      return next(new ErrorHandler('Assignment not found', 404));
    }

    // If teacher, get all submissions for this assignment
    let response = { success: true, data: assignment };

    if (userRole === 'teacher' && assignment.teacher._id.toString() === userId) {
      const submissions = await Submission.find({ assignment: id })
        .populate('student', '_id name email')
        .select('student fileUrl status submittedAt');

      response.submissions = submissions;
    }

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

