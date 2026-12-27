const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { verifyToken } = require('../utils/tokens');

async function protect(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication required. Please sign in.');
    }
    const token = authHeader.slice(7).trim();
    if (!token) throw new ApiError(401, 'Missing authentication token.');

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new ApiError(401, 'Invalid or expired session. Please sign in again.');
    }

    const user = await User.findById(payload.sub);
    if (!user) throw new ApiError(401, 'Account not found.');
    if (!user.isActive) {
      throw new ApiError(403, 'Your account has been deactivated by the placement cell.');
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission to perform this action.'));
    }
    return next();
  };
}

async function optionalAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      const payload = verifyToken(token);
      const user = await User.findById(payload.sub);
      if (user && user.isActive) req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens
  }
  next();
}

module.exports = { protect, authorize, optionalAuth };
