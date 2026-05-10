const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      const error = new Error('User not authenticated.');
      error.statusCode = 401;
      return next(error);
    }

    if (!allowedRoles.includes(req.user.role)) {
      const error = new Error(
        `Access denied. Only ${allowedRoles.join(', ')} can access this route.`
      );
      error.statusCode = 403;
      return next(error);
    }

    next();
  };
};

module.exports = roleMiddleware;

