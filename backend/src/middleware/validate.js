const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');

function assertObjectId(id, label = 'resource') {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid ${label} ID.`);
  }
}

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { assertObjectId, escapeRegex, asyncHandler };
