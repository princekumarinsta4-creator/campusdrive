const express = require('express');
const { getPublicStats, listDrives, getDriveById } = require('../controllers/driveController');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/stats', getPublicStats);
router.get('/', optionalAuth, listDrives);
router.get('/:id', optionalAuth, getDriveById);

module.exports = router;
