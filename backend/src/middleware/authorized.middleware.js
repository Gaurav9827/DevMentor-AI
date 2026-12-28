import { AppError } from '../utils/AppError.js';

export const authorize = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    throw new AppError(401, 'Authentication required');
  }
  if (!allowedRoles.includes(req.user.role)) {
    throw new AppError(403, 'You do not have access');
  }
  next();
};  