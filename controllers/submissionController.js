const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const ErrorHandler = require('../utils/errorHandler');
const cloudinary = require('../config/cloudinary');

// @route   POST /api/submissions
// @desc    Submit assignment (Student only, with file upload)
// @access  Private/Student
exports.submitAssignment = async (req, res, next) => {
  try {
    const { assignmentId } = req.body;
    const studentId = req.user.id;

    // Validate assignment exists
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return next(new ErrorHandler('Assignment not found', 404));
    }

    // Check if file is uploaded
    if (!req.file) {
      return next(new ErrorHandler('Please upload a file', 400));
    }

    // Check if student already submitted
    const existingSubmission = await Submission.findOne({
      assignment: assignmentId,
      student: studentId,
    });

    if (existingSubmission) {
      return next(
        new ErrorHandler('You have already submitted this assignment', 400)
      );
    }

    // Upload file to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: 'auto',
      folder: 'beacon/submissions',
      public_id: `${assignmentId}_${studentId}_${Date.now()}`,
    });

    // Determine submission status (on-time or late)
    const submissionTime = new Date();
    const deadline = new Date(assignment.deadline);
    const status = submissionTime > deadline ? 'late' : 'submitted';

    // Create submission record
    const submission = await Submission.create({
      assignment: assignmentId,
      student: studentId,
      fileUrl: result.secure_url,
      status,
      submittedAt: submissionTime,
    });

    const populatedSubmission = await submission.populate([
      { path: 'assignment', select: 'title deadline' },
      { path: 'student', select: 'name email' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully',
      data: populatedSubmission,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/submissions/assignment/:assignmentId
// @desc    Get all submissions for an assignment (Teacher only)
// @access  Private/Teacher
exports.getSubmissionsForAssignment = async (req, res, next) => {
  try {
    const { assignmentId } = req.params;
    const teacherId = req.user.id;

    // Verify assignment belongs to this teacher
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return next(new ErrorHandler('Assignment not found', 404));
    }

    if (assignment.teacher.toString() !== teacherId) {
      return next(
        new ErrorHandler('You can only view submissions for your assignments', 403)
      );
    }

    const submissions = await Submission.find({ assignment: assignmentId })
      .populate('student', '_id name email')
      .populate('assignment', 'title deadline')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/submissions/my
// @desc    Get current student's submissions (Student only)
// @access  Private/Student
exports.getMySubmissions = async (req, res, next) => {
  try {
    const studentId = req.user.id;

    const submissions = await Submission.find({ student: studentId })
      .populate('assignment', 'title deadline')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  } catch (error) {
    next(error);
  }
};

