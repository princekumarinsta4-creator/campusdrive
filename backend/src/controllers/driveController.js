const PlacementDrive = require('../models/PlacementDrive');
const StudentProfile = require('../models/StudentProfile');
const CompanyProfile = require('../models/CompanyProfile');
const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const { assertObjectId, escapeRegex, asyncHandler } = require('../middleware/validate');
const { checkEligibility } = require('../utils/eligibility');

const getPublicStats = asyncHandler(async (_req, res) => {
  const [totalStudents, placedStudents, totalCompanies, activeDrives, packageAgg] = await Promise.all([
    StudentProfile.countDocuments(),
    StudentProfile.countDocuments({ isPlaced: true }),
    CompanyProfile.countDocuments(),
    PlacementDrive.countDocuments({ status: 'approved' }),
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
  ]);

  const placementRate =
    totalStudents > 0 ? Number(((placedStudents / totalStudents) * 100).toFixed(1)) : 0;

  const recentCompanies = await CompanyProfile.find({ isVerified: true })
    .select('companyName industry brandColor')
    .limit(8);

  res.status(200).json({
    success: true,
    stats: {
      totalStudents,
      placedStudents,
      placementRate,
      totalCompanies,
      activeDrives,
      highestPackageLpa: packageAgg[0]?.highest || 0,
      averagePackageLpa: packageAgg[0]?.average ? Number(packageAgg[0].average.toFixed(1)) : 0,
      partnerCompanies: recentCompanies,
    },
  });
});

const listDrives = asyncHandler(async (req, res) => {
  const { search, jobType, workMode, department, eligibleOnly } = req.query;
  const filter = { status: 'approved' };

  if (jobType && jobType !== 'all') filter.jobType = jobType;
  if (workMode && workMode !== 'all') filter.workMode = workMode;
  if (department && department !== 'all') {
    filter.$or = [
      { 'eligibility.allowedDepartments': { $size: 0 } },
      { 'eligibility.allowedDepartments': department },
    ];
  }
  if (search && String(search).trim()) {
    const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
    const matchingCompanies = await CompanyProfile.find({ companyName: regex }).select('_id');
    const companyIds = matchingCompanies.map((c) => c._id);
    const searchOr = [
      { title: regex },
      { location: regex },
      { description: regex },
      { company: { $in: companyIds } },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
      delete filter.$or;
    } else {
      filter.$or = searchOr;
    }
  }

  const drives = await PlacementDrive.find(filter)
    .populate('company', 'companyName industry location website companySize description brandColor isVerified')
    .sort({ driveDate: 1 });

  let studentProfile = null;
  const applicationMap = new Map();
  if (req.user?.role === 'student') {
    studentProfile = await StudentProfile.findOne({ user: req.user._id });
    const apps = await Application.find({ student: req.user._id }).select('drive status');
    apps.forEach((a) => applicationMap.set(String(a.drive), a.status));
  }

  const applicantCounts = await Application.aggregate([
    { $match: { drive: { $in: drives.map((d) => d._id) }, status: { $ne: 'withdrawn' } } },
    { $group: { _id: '$drive', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(applicantCounts.map((c) => [String(c._id), c.count]));

  let results = drives.map((drive) => {
    const obj = drive.toObject();
    obj.id = obj._id;
    obj.applicantCount = countMap.get(String(drive._id)) || 0;
    obj.myApplicationStatus = applicationMap.get(String(drive._id)) || null;
    if (studentProfile) {
      obj.eligibilityCheck = checkEligibility(studentProfile, drive);
    }
    return obj;
  });

  if (eligibleOnly === 'true' && studentProfile) {
    results = results.filter((d) => d.eligibilityCheck?.eligible);
  }

  res.status(200).json({ success: true, drives: results });
});

const getDriveById = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'drive');
  const drive = await PlacementDrive.findById(req.params.id).populate(
    'company',
    'companyName industry location website companySize description brandColor isVerified'
  );
  if (!drive) throw new ApiError(404, 'Placement drive not found.');

  if (
    drive.status !== 'approved' &&
    (!req.user || (req.user.role !== 'admin' && String(drive.recruiter) !== String(req.user._id)))
  ) {
    throw new ApiError(404, 'Placement drive not found.');
  }

  const obj = drive.toObject();
  obj.id = obj._id;
  if (req.user?.role === 'student') {
    const profile = await StudentProfile.findOne({ user: req.user._id });
    obj.eligibilityCheck = checkEligibility(profile, drive);
    const existing = await Application.findOne({ drive: drive._id, student: req.user._id });
    obj.myApplication = existing || null;
  }

  res.status(200).json({ success: true, drive: obj });
});

module.exports = { getPublicStats, listDrives, getDriveById };
