const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const ApiError = require('../utils/ApiError');
const { signToken } = require('../utils/tokens');
const { asyncHandler } = require('../middleware/validate');

async function attachProfile(user) {
  let profile = null;
  if (user.role === 'student') {
    profile = await StudentProfile.findOne({ user: user._id });
  } else if (user.role === 'recruiter') {
    profile = await CompanyProfile.findOne({ user: user._id });
  }
  return { ...user.toSafeJSON(), profile };
}

const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role = 'student',
    // Student fields
    rollNumber,
    department,
    graduationYear,
    cgpa,
    // Recruiter fields
    companyName,
    industry,
    location,
    website,
  } = req.body || {};

  if (!['student', 'recruiter'].includes(role)) {
    throw new ApiError(400, 'Public registration is available for students and recruiters only.');
  }
  if (!name || String(name).trim().length < 2) {
    throw new ApiError(400, 'Full name is required.');
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(String(email).trim())) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }
  if (!password || String(password).length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters.');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  if (role === 'student') {
    if (!rollNumber || !department || !graduationYear) {
      throw new ApiError(400, 'Roll number, department, and graduation year are required.');
    }
    const existingRoll = await StudentProfile.findOne({
      rollNumber: String(rollNumber).trim().toUpperCase(),
    });
    if (existingRoll) {
      throw new ApiError(409, 'This roll number is already registered.');
    }
  } else if (role === 'recruiter' && (!companyName || !String(companyName).trim())) {
    throw new ApiError(400, 'Company name is required for recruiter registration.');
  }

  const user = await User.create({
    name: String(name).trim(),
    email: normalizedEmail,
    password: String(password),
    role,
  });

  try {
    if (role === 'student') {
      await StudentProfile.create({
        user: user._id,
        rollNumber: String(rollNumber).trim().toUpperCase(),
        department: String(department),
        graduationYear: Number(graduationYear),
        cgpa: cgpa !== undefined ? Math.min(10, Math.max(0, Number(cgpa) || 0)) : 7.0,
      });
    } else {
      await CompanyProfile.create({
        user: user._id,
        companyName: String(companyName).trim(),
        industry: industry ? String(industry).trim() : 'Technology',
        location: location ? String(location).trim() : 'India',
        website: website ? String(website).trim() : '',
      });
    }
  } catch (err) {
    await User.deleteOne({ _id: user._id });
    throw err;
  }

  const token = signToken(user._id, user.role);
  const fullUser = await attachProfile(user);

  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: fullUser,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Contact the placement cell.');
  }

  const isMatch = await user.comparePassword(String(password));
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user._id, user.role);
  const fullUser = await attachProfile(user);

  res.status(200).json({
    success: true,
    message: 'Signed in successfully.',
    token,
    user: fullUser,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const fullUser = await attachProfile(req.user);
  res.status(200).json({
    success: true,
    user: fullUser,
  });
});

const logout = asyncHandler(async (_req, res) => {
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

module.exports = { register, login, getMe, logout };
