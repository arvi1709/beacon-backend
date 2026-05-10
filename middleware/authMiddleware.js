const jwt = require('jsonwebtoken');
const ErrorHandler = require('../utils/errorHandler');

const authMiddleware = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // Extract "Bearer <token>"

    if (!token) {
      return next(new ErrorHandler('No token provided. Please login first.', 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user data to request
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ErrorHandler('Token has expired. Please login again.', 401));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new ErrorHandler('Invalid token.', 401));
    }
    next(error);
  }
};

module.exports = authMiddleware;

