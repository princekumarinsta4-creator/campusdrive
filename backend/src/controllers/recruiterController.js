const fs = require('fs');
const path = require('path');
const CompanyProfile = require('../models/CompanyProfile');
const PlacementDrive = require('../models/PlacementDrive');
const Application = require('../models/Application');
const StudentProfile = require('../models/StudentProfile');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const { env } = require('../config/env');
const { assertObjectId, asyncHandler } = require('../middleware/validate');

async function getRecruiterCompany(userId) {
  const company = await CompanyProfile.findOne({ user: userId });
  if (!company) throw new ApiError(404, 'Company profile not found.');
  return company;
}

const getDashboard = asyncHandler(async (req, res) => {
  const company = await getRecruiterCompany(req.user._id);
  const [drives, applications] = await Promise.all([
    PlacementDrive.find({ recruiter: req.user._id }).sort({ createdAt: -1 }),
    Application.find({ company: company._id, status: { $ne: 'withdrawn' } })
      .populate('student', 'name email avatarColor')
      .populate('studentProfile', 'rollNumber department cgpa activeBacklogs skills resume')
      .populate('drive', 'title jobType')
      .sort({ createdAt: -1 }),
  ]);

  const countByStatus = (status) => applications.filter((a) => a.status === status).length;

  res.status(200).json({
    success: true,
    dashboard: {
      company,
      stats: {
        totalDrives: drives.length,
        approvedDrives: drives.filter((d) => d.status === 'approved').length,
        pendingDrives: drives.filter((d) => d.status === 'pending').length,
        totalApplicants: applications.length,
        shortlisted: countByStatus('shortlisted'),
        interviews: countByStatus('interview'),
        selected: countByStatus('selected'),
      },
      recentDrives: drives.slice(0, 5),
      recentApplicants: applications.slice(0, 6),
    },
  });
});

const updateCompanyProfile = asyncHandler(async (req, res) => {
  const company = await getRecruiterCompany(req.user._id);
  const { companyName, industry, website, location, companySize, description } = req.body || {};

  if (companyName) company.companyName = String(companyName).trim().slice(0, 120);
  if (industry) company.industry = String(industry).trim().slice(0, 80);
  if (website !== undefined) company.website = String(website).trim().slice(0, 200);
  if (location) company.location = String(location).trim().slice(0, 120);
  if (companySize) company.companySize = String(companySize).trim().slice(0, 40);
  if (description !== undefined) company.description = String(description).trim().slice(0, 1000);

  await company.save();
  res.status(200).json({ success: true, message: 'Company profile updated.', company });
});

const listMyDrives = asyncHandler(async (req, res) => {
  const drives = await PlacementDrive.find({ recruiter: req.user._id }).sort({ createdAt: -1 });
  const counts = await Application.aggregate([
    { $match: { drive: { $in: drives.map((d) => d._id) }, status: { $ne: 'withdrawn' } } },
    { $group: { _id: '$drive', total: { $sum: 1 }, selected: { $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] } } } },
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c]));

  res.status(200).json({
    success: true,
    drives: drives.map((d) => {
      const obj = d.toObject();
      obj.applicantCount = map.get(String(d._id))?.total || 0;
      obj.selectedCount = map.get(String(d._id))?.selected || 0;
      return obj;
    }),
  });
});

const createDrive = asyncHandler(async (req, res) => {
  const company = await getRecruiterCompany(req.user._id);
  const {
    title,
    jobType = 'full_time',
    packageLpa = 0,
    stipendMonthly = 0,
    location,
    workMode = 'hybrid',
    description,
    requirements = [],
    eligibility = {},
    requireResume = false,
    driveDate,
    applicationDeadline,
    openPositions = 1,
    rounds,
  } = req.body || {};

  if (!title || !location || !description || !driveDate || !applicationDeadline) {
    throw new ApiError(400, 'Title, location, description, drive date, and deadline are required.');
  }

  const parsedRounds = Array.isArray(rounds)
    ? rounds.map((r) => String(r).trim()).filter(Boolean)
    : typeof rounds === 'string'
    ? rounds.split(',').map((r) => r.trim()).filter(Boolean)
    : ['Online Assessment', 'Technical Interview', 'HR Interview'];

  const parsedReqs = Array.isArray(requirements)
    ? requirements.map((r) => String(r).trim()).filter(Boolean)
    : typeof requirements === 'string'
    ? requirements.split('\n').map((r) => r.trim()).filter(Boolean)
    : [];

  const drive = await PlacementDrive.create({
    company: company._id,
    recruiter: req.user._id,
    title: String(title).trim(),
    jobType: ['full_time', 'internship'].includes(jobType) ? jobType : 'full_time',
    packageLpa: Number(packageLpa) || 0,
    stipendMonthly: Number(stipendMonthly) || 0,
    location: String(location).trim(),
    workMode: ['onsite', 'hybrid', 'remote'].includes(workMode) ? workMode : 'hybrid',
    description: String(description).trim(),
    requirements: parsedReqs,
    eligibility: {
      minCgpa: Math.min(10, Math.max(0, Number(eligibility.minCgpa) || 0)),
      maxBacklogs: Math.max(0, Number(eligibility.maxBacklogs) || 0),
      allowedDepartments: Array.isArray(eligibility.allowedDepartments)
        ? eligibility.allowedDepartments
        : [],
      graduationYear: eligibility.graduationYear ? Number(eligibility.graduationYear) : null,
    },
    requireResume: Boolean(requireResume),
    driveDate: new Date(driveDate),
    applicationDeadline: new Date(applicationDeadline),
    openPositions: Math.max(1, Number(openPositions) || 1),
    rounds: parsedRounds.length ? parsedRounds : ['Technical Interview', 'HR Interview'],
    status: 'pending',
  });

  await Notification.create({
    targetRole: 'admin',
    title: 'New Drive Pending Approval',
    message: `${company.companyName} submitted "${drive.title}" for campus placement approval.`,
    type: 'drive',
    link: '/admin/drives',
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Placement drive submitted for admin approval.',
    drive,
  });
});

const updateDrive = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'drive');
  const drive = await PlacementDrive.findOne({ _id: req.params.id, recruiter: req.user._id });
  if (!drive) throw new ApiError(404, 'Drive not found.');

  const allowed = [
    'title', 'location', 'workMode', 'description', 'packageLpa',
    'stipendMonthly', 'driveDate', 'applicationDeadline', 'openPositions', 'status',
  ];
  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      if (field === 'status' && !['closed'].includes(req.body.status)) continue;
      drive[field] = req.body[field];
    }
  }
  await drive.save();
  res.status(200).json({ success: true, message: 'Drive updated.', drive });
});

const listApplicants = asyncHandler(async (req, res) => {
  const company = await getRecruiterCompany(req.user._id);
  const { driveId, status } = req.query;

  const filter = { company: company._id, status: { $ne: 'withdrawn' } };
  if (driveId && driveId !== 'all') {
    assertObjectId(driveId, 'drive');
    filter.drive = driveId;
  }
  if (status && status !== 'all') {
    filter.status = status;
  }

  const applications = await Application.find(filter)
    .populate('student', 'name email avatarColor')
    .populate(
      'studentProfile',
      'rollNumber department graduationYear cgpa activeBacklogs phone skills bio linkedinUrl githubUrl resume isPlaced placedCompany'
    )
    .populate('drive', 'title jobType packageLpa stipendMonthly rounds driveDate')
    .sort({ updatedAt: -1 });

  res.status(200).json({ success: true, applicants: applications });
});

const updateApplicantStatus = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'application');
  const company = await getRecruiterCompany(req.user._id);

  const application = await Application.findOne({ _id: req.params.id, company: company._id })
    .populate('drive', 'title packageLpa jobType')
    .populate('student', 'name');

  if (!application) throw new ApiError(404, 'Application not found.');

  const { status, currentRound, interviewDate, interviewLink, interviewNotes, offerPackageLpa, note } = req.body || {};
  const validStatuses = ['applied', 'shortlisted', 'interview', 'selected', 'rejected'];
  if (!validStatuses.includes(status)) {
    throw new ApiError(400, 'Invalid candidate status.');
  }

  application.status = status;
  if (currentRound !== undefined) application.currentRound = String(currentRound).trim();
  if (interviewDate) application.interviewDate = new Date(interviewDate);
  if (interviewLink !== undefined) application.interviewLink = String(interviewLink).trim();
  if (interviewNotes !== undefined) application.interviewNotes = String(interviewNotes).trim();
  if (offerPackageLpa !== undefined) application.offerPackageLpa = Number(offerPackageLpa) || 0;

  application.history.push({
    status,
    note: note || `Status updated to ${status} by ${company.companyName}`,
    updatedBy: req.user._id,
  });
  await application.save();

  // If selected, mark student as placed (keeping highest package)
  if (status === 'selected') {
    const offerLpa = application.offerPackageLpa || application.drive?.packageLpa || 0;
    const studentProfile = await StudentProfile.findOne({ user: application.student._id });
    if (studentProfile) {
      studentProfile.isPlaced = true;
      if (offerLpa >= (studentProfile.placedPackageLpa || 0)) {
        studentProfile.placedCompany = company.companyName;
        studentProfile.placedRole = application.drive?.title || '';
        studentProfile.placedPackageLpa = offerLpa;
      }
      await studentProfile.save();
    }
  }

  const labelMap = {
    shortlisted: 'Shortlisted',
    interview: 'Interview Scheduled',
    selected: 'Selected — Congratulations!',
    rejected: 'Application Update',
    applied: 'Under Review',
  };

  await Notification.create({
    recipient: application.student._id,
    targetRole: 'student',
    title: `${company.companyName}: ${labelMap[status]}`,
    message:
      status === 'selected'
        ? `You have been selected for ${application.drive.title} at ${company.companyName}!`
        : status === 'interview'
        ? `Your interview for ${application.drive.title} is scheduled${interviewDate ? ` on ${new Date(interviewDate).toLocaleString()}` : ''}.`
        : `Your application status for ${application.drive.title} was updated to "${status}".`,
    type: status === 'selected' ? 'result' : 'application',
    link: '/student/applications',
    createdBy: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: `Candidate status updated to ${status}.`,
    application,
  });
});

const downloadApplicantResume = asyncHandler(async (req, res) => {
  assertObjectId(req.params.applicationId, 'application');
  const company = await getRecruiterCompany(req.user._id);

  // Recruiters can ONLY access resumes of students who applied to their company's drives
  const app = await Application.findOne({ _id: req.params.applicationId, company: company._id }).populate(
    'studentProfile',
    'resume'
  );
  if (!app || !app.studentProfile?.resume?.storedName) {
    throw new ApiError(404, 'Resume not available for this applicant.');
  }

  const safeBase = path.basename(app.studentProfile.resume.storedName);
  const fullPath = path.join(env.uploadDir, safeBase);
  if (!fs.existsSync(fullPath)) {
    throw new ApiError(404, 'Resume file missing on server.');
  }

  res.setHeader('Content-Type', app.studentProfile.resume.mimeType || 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${app.studentProfile.resume.originalName.replace(/[^a-zA-Z0-9._-]/g, '_')}"`
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  fs.createReadStream(fullPath).pipe(res);
});

module.exports = {
  getDashboard,
  updateCompanyProfile,
  listMyDrives,
  createDrive,
  updateDrive,
  listApplicants,
  updateApplicantStatus,
  downloadApplicantResume,
};
