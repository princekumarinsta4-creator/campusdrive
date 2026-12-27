const express = require('express');
const {
  getDashboard,
  getProfile,
  updateProfile,
  uploadResume,
  downloadOwnResume,
  deleteOwnResume,
  applyToDrive,
  getMyApplications,
  withdrawApplication,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const { resumeUpload } = require('../middleware/upload');

const router = express.Router();

router.use(protect, authorize('student'));

router.get('/dashboard', getDashboard);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/resume', resumeUpload.single('resume'), uploadResume);
router.get('/resume', downloadOwnResume);
router.delete('/resume', deleteOwnResume);
router.post('/applications', applyToDrive);
router.get('/applications', getMyApplications);
router.patch('/applications/:id/withdraw', withdrawApplication);

module.exports = router;
