const express = require('express');
const {
  getDashboard,
  updateCompanyProfile,
  listMyDrives,
  createDrive,
  updateDrive,
  listApplicants,
  updateApplicantStatus,
  downloadApplicantResume,
} = require('../controllers/recruiterController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('recruiter'));

router.get('/dashboard', getDashboard);
router.put('/company', updateCompanyProfile);
router.get('/drives', listMyDrives);
router.post('/drives', createDrive);
router.patch('/drives/:id', updateDrive);
router.get('/applicants', listApplicants);
router.patch('/applicants/:id/status', updateApplicantStatus);
router.get('/applicants/:applicationId/resume', downloadApplicantResume);

module.exports = router;
