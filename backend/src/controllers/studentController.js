const fs = require('fs');
const path = require('path');
const StudentProfile = require('../models/StudentProfile');
const PlacementDrive = require('../models/PlacementDrive');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { env } = require('../config/env');
const { assertObjectId, asyncHandler } = require('../middleware/validate');
const { removeStoredResume } = require('../middleware/upload');
const { checkEligibility } = require('../utils/eligibility');

const getDashboard = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  const [applications, approvedDrives, notifications] = await Promise.all([
    Application.find({ student: req.user._id })
      .populate({
        path: 'drive',
        select: 'title jobType packageLpa stipendMonthly driveDate location',
        populate: { path: 'company', select: 'companyName brandColor' },
      })
      .sort({ updatedAt: -1 }),
    PlacementDrive.find({ status: 'approved', driveDate: { $gte: new Date(Date.now() - 86400000) } })
      .populate('company', 'companyName industry brandColor isVerified')
      .sort({ driveDate: 1 })
      .limit(8),
    Notification.find({
      $or: [{ recipient: req.user._id }, { recipient: null, targetRole: { $in: ['all', 'student'] } }],
    })
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(6),
  ]);

  const activeApps = applications.filter((a) => a.status !== 'withdrawn');
  const shortlistedCount = activeApps.filter((a) => a.status === 'shortlisted' || a.status === 'interview').length;
  const selectedCount = activeApps.filter((a) => a.status === 'selected').length;
  const upcomingDrives = approvedDrives.map((d) => {
    const obj = d.toObject();
    obj.eligibilityCheck = checkEligibility(profile, d);
    obj.hasApplied = applications.some((a) => String(a.drive?._id) === String(d._id) && a.status !== 'withdrawn');
    return obj;
  });

  res.status(200).json({
    success: true,
    dashboard: {
      profile,
      stats: {
        totalApplied: activeApps.length,
        shortlisted: shortlistedCount,
        interviews: activeApps.filter((a) => a.status === 'interview').length,
        selected: selectedCount,
        eligibleUpcoming: upcomingDrives.filter((d) => d.eligibilityCheck?.eligible).length,
      },
      upcomingDrives,
      recentApplications: applications.slice(0, 5),
      notifications: notifications.map((n) => ({
        ...n.toObject(),
        isRead: n.readBy.some((id) => String(id) === String(req.user._id)),
      })),
    },
  });
});

const getProfile = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Student profile not found.');
  res.status(200).json({ success: true, profile });
});

const updateProfile = asyncHandler(async (req, res) => {
  const {
    name,
    department,
    graduationYear,
    cgpa,
    activeBacklogs,
    phone,
    skills,
    bio,
    linkedinUrl,
    githubUrl,
    portfolioUrl,
  } = req.body || {};

  if (name && String(name).trim().length >= 2) {
    await User.findByIdAndUpdate(req.user._id, { name: String(name).trim().slice(0, 80) });
  }

  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Student profile not found.');

  if (department && StudentProfile.DEPARTMENTS.includes(department)) {
    profile.department = department;
  }
  if (graduationYear !== undefined) {
    const yr = Number(graduationYear);
    if (yr >= 2024 && yr <= 2032) profile.graduationYear = yr;
  }
  if (cgpa !== undefined) {
    const val = Number(cgpa);
    if (!Number.isFinite(val) || val < 0 || val > 10) {
      throw new ApiError(400, 'CGPA must be between 0 and 10.');
    }
    profile.cgpa = Number(val.toFixed(2));
  }
  if (activeBacklogs !== undefined) {
    const b = Number(activeBacklogs);
    if (!Number.isInteger(b) || b < 0 || b > 20) {
      throw new ApiError(400, 'Active backlogs must be a non-negative integer.');
    }
    profile.activeBacklogs = b;
  }
  if (phone !== undefined) profile.phone = String(phone).trim().slice(0, 25);
  if (bio !== undefined) profile.bio = String(bio).trim().slice(0, 600);
  if (linkedinUrl !== undefined) profile.linkedinUrl = String(linkedinUrl).trim().slice(0, 250);
  if (githubUrl !== undefined) profile.githubUrl = String(githubUrl).trim().slice(0, 250);
  if (portfolioUrl !== undefined) profile.portfolioUrl = String(portfolioUrl).trim().slice(0, 250);

  if (Array.isArray(skills)) {
    profile.skills = skills
      .map((s) => String(s).trim())
      .filter(Boolean)
      .slice(0, 25);
  } else if (typeof skills === 'string') {
    profile.skills = skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 25);
  }

  await profile.save();
  res.status(200).json({ success: true, message: 'Profile updated successfully.', profile });
});

const uploadResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please choose a PDF, DOC, or DOCX resume file.');
  }

  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile) {
    removeStoredResume(req.file.filename);
    throw new ApiError(404, 'Student profile not found.');
  }

  const previousStored = profile.resume?.storedName;
  profile.resume = {
    originalName: req.file.originalname,
    storedName: req.file.filename,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedAt: new Date(),
  };
  await profile.save();

  if (previousStored) removeStoredResume(previousStored);

  res.status(200).json({
    success: true,
    message: 'Resume uploaded securely.',
    resume: profile.resume,
  });
});

const downloadOwnResume = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile?.resume?.storedName) {
    throw new ApiError(404, 'No resume uploaded yet.');
  }

  const safeBase = path.basename(profile.resume.storedName);
  const fullPath = path.join(env.uploadDir, safeBase);
  if (!fs.existsSync(fullPath)) {
    throw new ApiError(404, 'Resume file could not be found on the server.');
  }

  res.setHeader('Content-Type', profile.resume.mimeType || 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${profile.resume.originalName.replace(/[^a-zA-Z0-9._-]/g, '_')}"`
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  fs.createReadStream(fullPath).pipe(res);
});

const deleteOwnResume = asyncHandler(async (req, res) => {
  const profile = await StudentProfile.findOne({ user: req.user._id });
  if (!profile?.resume?.storedName) {
    throw new ApiError(404, 'No resume to delete.');
  }
  removeStoredResume(profile.resume.storedName);
  profile.resume = { originalName: '', storedName: '', mimeType: '', size: 0, uploadedAt: null };
  await profile.save();
  res.status(200).json({ success: true, message: 'Resume deleted.' });
});

const applyToDrive = asyncHandler(async (req, res) => {
  const { driveId, coverNote = '' } = req.body || {};
  assertObjectId(driveId, 'drive');

  const [drive, profile] = await Promise.all([
    PlacementDrive.findById(driveId).populate('company', 'companyName'),
    StudentProfile.findOne({ user: req.user._id }),
  ]);

  if (!drive || drive.status !== 'approved') {
    throw new ApiError(404, 'This placement drive is not open for applications.');
  }
  if (new Date(drive.applicationDeadline).getTime() < Date.now() - 86400000) {
    throw new ApiError(400, 'The application deadline for this drive has passed.');
  }

  const eligibility = checkEligibility(profile, drive);
  if (!eligibility.eligible) {
    throw new ApiError(400, `Not eligible to apply: ${eligibility.reasons[0]}`);
  }

  const existing = await Application.findOne({ drive: drive._id, student: req.user._id });
  if (existing && existing.status !== 'withdrawn') {
    throw new ApiError(409, 'You have already applied to this drive.');
  }

  let application;
  if (existing && existing.status === 'withdrawn') {
    existing.status = 'applied';
    existing.coverNote = String(coverNote || '').trim().slice(0, 800);
    existing.currentRound = 'Application Review';
    existing.history.push({ status: 'applied', note: 'Re-submitted application', updatedBy: req.user._id });
    application = await existing.save();
  } else {
    application = await Application.create({
      drive: drive._id,
      student: req.user._id,
      studentProfile: profile._id,
      company: drive.company._id,
      coverNote: String(coverNote || '').trim().slice(0, 800),
      currentRound: drive.rounds?.[0] || 'Application Review',
      history: [{ status: 'applied', note: 'Application submitted', updatedBy: req.user._id }],
    });
  }

  await Notification.create({
    recipient: drive.recruiter,
    targetRole: 'recruiter',
    title: 'New Eligible Applicant',
    message: `${req.user.name} (${profile.department}, CGPA ${profile.cgpa}) applied for ${drive.title}.`,
    type: 'application',
    link: '/recruiter/applicants',
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: `Successfully applied to ${drive.company.companyName} — ${drive.title}.`,
    application,
  });
});

const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ student: req.user._id })
    .populate({
      path: 'drive',
      select: 'title jobType packageLpa stipendMonthly location workMode driveDate rounds status',
      populate: { path: 'company', select: 'companyName industry brandColor isVerified' },
    })
    .sort({ updatedAt: -1 });

  res.status(200).json({ success: true, applications });
});

const withdrawApplication = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'application');
  const application = await Application.findOne({ _id: req.params.id, student: req.user._id });
  if (!application) throw new ApiError(404, 'Application not found.');
  if (application.status === 'selected') {
    throw new ApiError(400, 'Cannot withdraw a selected offer from here. Contact the placement cell.');
  }
  application.status = 'withdrawn';
  application.history.push({ status: 'withdrawn', note: 'Withdrawn by student', updatedBy: req.user._id });
  await application.save();
  res.status(200).json({ success: true, message: 'Application withdrawn.', application });
});

module.exports = {
  getDashboard,
  getProfile,
  updateProfile,
  uploadResume,
  downloadOwnResume,
  deleteOwnResume,
  applyToDrive,
  getMyApplications,
  withdrawApplication,
};
