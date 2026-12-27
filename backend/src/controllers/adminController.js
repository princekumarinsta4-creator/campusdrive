const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const PlacementDrive = require('../models/PlacementDrive');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');
const { assertObjectId, asyncHandler } = require('../middleware/validate');
const { buildCsv } = require('../utils/csv');

const getAnalytics = asyncHandler(async (_req, res) => {
  const [
    totalStudents,
    placedStudents,
    totalCompanies,
    verifiedCompanies,
    totalDrives,
    pendingDrives,
    approvedDrives,
    totalApplications,
    deptAgg,
    statusAgg,
    packageAgg,
    topCompaniesAgg,
  ] = await Promise.all([
    StudentProfile.countDocuments(),
    StudentProfile.countDocuments({ isPlaced: true }),
    CompanyProfile.countDocuments(),
    CompanyProfile.countDocuments({ isVerified: true }),
    PlacementDrive.countDocuments(),
    PlacementDrive.countDocuments({ status: 'pending' }),
    PlacementDrive.countDocuments({ status: 'approved' }),
    Application.countDocuments({ status: { $ne: 'withdrawn' } }),
    StudentProfile.aggregate([
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          placed: { $sum: { $cond: ['$isPlaced', 1, 0] } },
          avgPackage: {
            $avg: { $cond: [{ $and: ['$isPlaced', { $gt: ['$placedPackageLpa', 0] }] }, '$placedPackageLpa', null] },
          },
        },
      },
      { $sort: { total: -1 } },
    ]),
    Application.aggregate([
      { $match: { status: { $ne: 'withdrawn' } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    StudentProfile.aggregate([
      { $match: { isPlaced: true, placedPackageLpa: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          highest: { $max: '$placedPackageLpa' },
          average: { $avg: '$placedPackageLpa' },
        },
      },
    ]),
    Application.aggregate([
      { $match: { status: 'selected' } },
      { $group: { _id: '$company', hires: { $sum: 1 }, avgOffer: { $avg: '$offerPackageLpa' } } },
      { $sort: { hires: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'companyprofiles',
          localField: '_id',
          foreignField: '_id',
          as: 'company',
        },
      },
      { $unwind: '$company' },
      {
        $project: {
          companyName: '$company.companyName',
          brandColor: '$company.brandColor',
          hires: 1,
          avgOffer: { $round: ['$avgOffer', 1] },
        },
      },
    ]),
  ]);

  const placementRate = totalStudents > 0 ? Number(((placedStudents / totalStudents) * 100).toFixed(1)) : 0;

  res.status(200).json({
    success: true,
    analytics: {
      summary: {
        totalStudents,
        placedStudents,
        unplacedStudents: Math.max(0, totalStudents - placedStudents),
        placementRate,
        totalCompanies,
        verifiedCompanies,
        totalDrives,
        pendingDrives,
        approvedDrives,
        totalApplications,
        highestPackageLpa: packageAgg[0]?.highest || 0,
        averagePackageLpa: packageAgg[0]?.average ? Number(packageAgg[0].average.toFixed(1)) : 0,
      },
      departmentStats: deptAgg.map((d) => ({
        department: d._id,
        total: d.total,
        placed: d.placed,
        rate: d.total > 0 ? Number(((d.placed / d.total) * 100).toFixed(0)) : 0,
        avgPackage: d.avgPackage ? Number(d.avgPackage.toFixed(1)) : 0,
      })),
      applicationStatusBreakdown: statusAgg.map((s) => ({
        status: s._id,
        count: s.count,
      })),
      topRecruiters: topCompaniesAgg,
    },
  });
});

const listAllDrives = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'all') filter.status = status;

  const drives = await PlacementDrive.find(filter)
    .populate('company', 'companyName industry location isVerified brandColor')
    .populate('recruiter', 'name email')
    .sort({ createdAt: -1 });

  const counts = await Application.aggregate([
    { $match: { drive: { $in: drives.map((d) => d._id) }, status: { $ne: 'withdrawn' } } },
    { $group: { _id: '$drive', count: { $sum: 1 } } },
  ]);
  const map = new Map(counts.map((c) => [String(c._id), c.count]));

  res.status(200).json({
    success: true,
    drives: drives.map((d) => ({
      ...d.toObject(),
      applicantCount: map.get(String(d._id)) || 0,
    })),
  });
});

const moderateDrive = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'drive');
  const { status, approvalNote = '' } = req.body || {};
  if (!['approved', 'rejected', 'closed', 'pending'].includes(status)) {
    throw new ApiError(400, 'Invalid drive status.');
  }

  const drive = await PlacementDrive.findById(req.params.id).populate('company', 'companyName');
  if (!drive) throw new ApiError(404, 'Drive not found.');

  drive.status = status;
  drive.approvalNote = String(approvalNote || '').trim();
  await drive.save();

  await Notification.create({
    recipient: drive.recruiter,
    targetRole: 'recruiter',
    title: `Drive ${status.charAt(0).toUpperCase() + status.slice(1)}`,
    message: `Your drive "${drive.title}" has been ${status} by the placement cell.${
      drive.approvalNote ? ` Note: ${drive.approvalNote}` : ''
    }`,
    type: 'drive',
    link: '/recruiter/drives',
    createdBy: req.user._id,
  });

  if (status === 'approved') {
    await Notification.create({
      targetRole: 'student',
      title: `New Drive: ${drive.company.companyName}`,
      message: `${drive.company.companyName} is hiring for "${drive.title}". Check eligibility and apply before ${new Date(
        drive.applicationDeadline
      ).toLocaleDateString()}.`,
      type: 'drive',
      link: '/student/drives',
      createdBy: req.user._id,
    });
  }

  res.status(200).json({ success: true, message: `Drive marked as ${status}.`, drive });
});

const listUsers = asyncHandler(async (_req, res) => {
  const [students, companies] = await Promise.all([
    StudentProfile.find()
      .populate('user', 'name email isActive avatarColor createdAt')
      .sort({ cgpa: -1 }),
    CompanyProfile.find()
      .populate('user', 'name email isActive avatarColor createdAt')
      .sort({ createdAt: -1 }),
  ]);

  res.status(200).json({ success: true, students, companies });
});

const toggleUserActive = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'user');
  if (String(req.params.id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot deactivate your own admin account.');
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  user.isActive = !user.isActive;
  await user.save();
  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'}.`,
    user: user.toSafeJSON(),
  });
});

const toggleVerifyCompany = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'company');
  const company = await CompanyProfile.findById(req.params.id);
  if (!company) throw new ApiError(404, 'Company not found.');
  company.isVerified = !company.isVerified;
  await company.save();
  res.status(200).json({
    success: true,
    message: company.isVerified ? 'Company verified.' : 'Verification removed.',
    company,
  });
});

const getReportData = asyncHandler(async (req, res) => {
  const type = req.query.type || 'placements';

  if (type === 'departments') {
    const rows = await StudentProfile.aggregate([
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          placed: { $sum: { $cond: ['$isPlaced', 1, 0] } },
          avgCgpa: { $avg: '$cgpa' },
          highestPackage: { $max: '$placedPackageLpa' },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    return res.status(200).json({
      success: true,
      type,
      rows: rows.map((r) => ({
        department: r._id,
        totalStudents: r.total,
        placedStudents: r.placed,
        placementRate: r.total ? Number(((r.placed / r.total) * 100).toFixed(1)) : 0,
        avgCgpa: Number((r.avgCgpa || 0).toFixed(2)),
        highestPackageLpa: r.highestPackage || 0,
      })),
    });
  }

  if (type === 'drives') {
    const drives = await PlacementDrive.find()
      .populate('company', 'companyName')
      .sort({ driveDate: -1 });
    const counts = await Application.aggregate([
      { $match: { status: { $ne: 'withdrawn' } } },
      {
        $group: {
          _id: '$drive',
          applicants: { $sum: 1 },
          selected: { $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] } },
        },
      },
    ]);
    const map = new Map(counts.map((c) => [String(c._id), c]));
    return res.status(200).json({
      success: true,
      type,
      rows: drives.map((d) => ({
        company: d.company?.companyName || '—',
        role: d.title,
        jobType: d.jobType,
        packageLpa: d.packageLpa || 0,
        status: d.status,
        driveDate: d.driveDate,
        applicants: map.get(String(d._id))?.applicants || 0,
        selected: map.get(String(d._id))?.selected || 0,
      })),
    });
  }

  const students = await StudentProfile.find()
    .populate('user', 'name email')
    .sort({ isPlaced: -1, placedPackageLpa: -1 });

  res.status(200).json({
    success: true,
    type: 'placements',
    rows: students.map((s) => ({
      rollNumber: s.rollNumber,
      name: s.user?.name || '—',
      email: s.user?.email || '—',
      department: s.department,
      graduationYear: s.graduationYear,
      cgpa: s.cgpa,
      status: s.isPlaced ? 'Placed' : 'Unplaced',
      placedCompany: s.placedCompany || '—',
      placedRole: s.placedRole || '—',
      packageLpa: s.placedPackageLpa || 0,
    })),
  });
});

const exportReportCsv = asyncHandler(async (req, res) => {
  const type = req.query.type || 'placements';
  let csv = '';
  let filename = `campusdrive-${type}-report.csv`;

  if (type === 'departments') {
    const rows = await StudentProfile.aggregate([
      {
        $group: {
          _id: '$department',
          total: { $sum: 1 },
          placed: { $sum: { $cond: ['$isPlaced', 1, 0] } },
          avgCgpa: { $avg: '$cgpa' },
          highestPackage: { $max: '$placedPackageLpa' },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    csv = buildCsv(
      [
        { label: 'Department', key: '_id' },
        { label: 'Total Students', key: 'total' },
        { label: 'Placed Students', key: 'placed' },
        { label: 'Placement Rate (%)', value: (r) => (r.total ? ((r.placed / r.total) * 100).toFixed(1) : '0') },
        { label: 'Avg CGPA', value: (r) => (r.avgCgpa || 0).toFixed(2) },
        { label: 'Highest Package (LPA)', key: 'highestPackage' },
      ],
      rows
    );
  } else if (type === 'drives') {
    const drives = await PlacementDrive.find().populate('company', 'companyName').sort({ driveDate: -1 });
    const counts = await Application.aggregate([
      { $match: { status: { $ne: 'withdrawn' } } },
      {
        $group: {
          _id: '$drive',
          applicants: { $sum: 1 },
          selected: { $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] } },
        },
      },
    ]);
    const map = new Map(counts.map((c) => [String(c._id), c]));
    csv = buildCsv(
      [
        { label: 'Company', value: (d) => d.company?.companyName || '' },
        { label: 'Role', key: 'title' },
        { label: 'Type', key: 'jobType' },
        { label: 'Package (LPA)', key: 'packageLpa' },
        { label: 'Status', key: 'status' },
        { label: 'Drive Date', value: (d) => new Date(d.driveDate).toISOString().slice(0, 10) },
        { label: 'Applicants', value: (d) => map.get(String(d._id))?.applicants || 0 },
        { label: 'Selected', value: (d) => map.get(String(d._id))?.selected || 0 },
      ],
      drives
    );
  } else {
    const students = await StudentProfile.find().populate('user', 'name email').sort({ isPlaced: -1, placedPackageLpa: -1 });
    csv = buildCsv(
      [
        { label: 'Roll Number', key: 'rollNumber' },
        { label: 'Name', value: (s) => s.user?.name || '' },
        { label: 'Email', value: (s) => s.user?.email || '' },
        { label: 'Department', key: 'department' },
        { label: 'Batch', key: 'graduationYear' },
        { label: 'CGPA', key: 'cgpa' },
        { label: 'Status', value: (s) => (s.isPlaced ? 'Placed' : 'Unplaced') },
        { label: 'Company', key: 'placedCompany' },
        { label: 'Role', key: 'placedRole' },
        { label: 'Package (LPA)', key: 'placedPackageLpa' },
      ],
      students
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.status(200).send(csv);
});

const sendAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, targetRole = 'all', isPinned = false } = req.body || {};
  if (!title || !message) {
    throw new ApiError(400, 'Title and message are required.');
  }
  const notification = await Notification.create({
    recipient: null,
    targetRole: ['all', 'student', 'recruiter'].includes(targetRole) ? targetRole : 'all',
    title: String(title).trim().slice(0, 140),
    message: String(message).trim().slice(0, 1000),
    type: 'announcement',
    isPinned: Boolean(isPinned),
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Announcement broadcast successfully.',
    notification,
  });
});

module.exports = {
  getAnalytics,
  listAllDrives,
  moderateDrive,
  listUsers,
  toggleUserActive,
  toggleVerifyCompany,
  getReportData,
  exportReportCsv,
  sendAnnouncement,
};
