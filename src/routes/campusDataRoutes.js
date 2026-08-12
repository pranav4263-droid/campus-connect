const express = require('express');
const { getOverviewData, getCampusStatus, createCampusDataItem } = require('../controllers/campusDataController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/overview', authMiddleware, getOverviewData);
router.get('/status', authMiddleware, getCampusStatus);
router.post('/', authMiddleware, checkRole('admin', 'manager'), createCampusDataItem);

module.exports = router;
