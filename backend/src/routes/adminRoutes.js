const express = require('express');
const {
  getAnalytics,
  listAllDrives,
  moderateDrive,
  listUsers,
  toggleUserActive,
  toggleVerifyCompany,
  getReportData,
  exportReportCsv,
  sendAnnouncement,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/drives', listAllDrives);
router.patch('/drives/:id/status', moderateDrive);
router.get('/users', listUsers);
router.patch('/users/:id/toggle-active', toggleUserActive);
router.patch('/companies/:id/toggle-verify', toggleVerifyCompany);
router.get('/reports', getReportData);
router.get('/reports/export', exportReportCsv);
router.post('/announcements', sendAnnouncement);

module.exports = router;
