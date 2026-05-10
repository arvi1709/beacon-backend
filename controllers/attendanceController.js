const Attendance = require('../models/Attendance');
const User = require('../models/User');
const ErrorHandler = require('../utils/errorHandler');
const { validationResult } = require('express-validator');

// @route   POST /api/attendance
// @desc    Mark attendance for a specific date (Teacher only)
// @access  Private/Teacher
exports.markAttendance = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map((err) => err.msg);
      return next(new ErrorHandler(errorMessages.join(', '), 400));
    }

    const { date, records } = req.body;
    const teacherId = req.user.id;

    // Check if attendance already exists for this date and teacher
    const existingAttendance = await Attendance.findOne({
      date: new Date(date),
      teacher: teacherId,
    });

    if (existingAttendance) {
      return next(
        new ErrorHandler(
          'Attendance already marked for this date. Update not supported yet.',
          400
        )
      );
    }

    // Create attendance record
    const attendance = await Attendance.create({
      date: new Date(date),
      teacher: teacherId,
      records,
    });

    const populatedAttendance = await attendance.populate([
      { path: 'teacher', select: 'name email' },
      { path: 'records.student', select: 'name email' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Attendance marked successfully',
      data: populatedAttendance,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/attendance?date=YYYY-MM-DD
// @desc    Get attendance for a specific date
//          Teacher: all records | Student: own record
// @access  Private
exports.getAttendance = async (req, res, next) => {
  try {
    const { date } = req.query;
    const userId = req.user.id;
    const userRole = req.user.role;

    if (!date) {
      return next(new ErrorHandler('Please provide a date (YYYY-MM-DD)', 400));
    }

    // Parse date (ensure it's the start of the day in UTC)
    const startDate = new Date(date);
    startDate.setUTCHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setUTCHours(23, 59, 59, 999);

    let query = {
      date: { $gte: startDate, $lte: endDate },
    };

    // Teachers see all records for their created attendance
    if (userRole === 'teacher') {
      query.teacher = userId;
    }

    const attendance = await Attendance.findOne(query).populate([
      { path: 'teacher', select: 'name email' },
      { path: 'records.student', select: '_id name email' },
    ]);

    if (!attendance) {
      return res.status(200).json({
        success: true,
        message: 'No attendance record found for this date',
        data: null,
      });
    }

    // If student, filter to show only their record
    if (userRole === 'student') {
      const studentRecord = attendance.records.find(
        (rec) => rec.student._id.toString() === userId
      );
      if (!studentRecord) {
        return res.status(200).json({
          success: true,
          message: 'You have no attendance record for this date',
          data: null,
        });
      }
      // Return only student's record
      attendance.records = [studentRecord];
    }

    res.status(200).json({
      success: true,
      data: attendance,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/attendance/summary
// @desc    Get attendance percentage for logged-in student
// @access  Private/Student
exports.getAttendanceSummary = async (req, res, next) => {
  try {
    const studentId = req.user.id;

    // Get all attendance records where this student appears
    const allAttendances = await Attendance.find({
      'records.student': studentId,
    });

    if (allAttendances.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No attendance records found',
        data: {
          presentCount: 0,
          absentCount: 0,
          totalClasses: 0,
          attendancePercentage: 0,
        },
      });
    }

    let presentCount = 0;
    let absentCount = 0;

    allAttendances.forEach((attendance) => {
      const record = attendance.records.find(
        (rec) => rec.student.toString() === studentId
      );
      if (record) {
        if (record.status === 'present') {
          presentCount += 1;
        } else {
          absentCount += 1;
        }
      }
    });

    const totalClasses = presentCount + absentCount;
    const attendancePercentage =
      totalClasses > 0 ? ((presentCount / totalClasses) * 100).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        presentCount,
        absentCount,
        totalClasses,
        attendancePercentage: parseFloat(attendancePercentage),
      },
    });
  } catch (error) {
    next(error);
  }
};

