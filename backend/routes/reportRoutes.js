const express = require('express');
const reportController = require('../controllers/reportController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/analytics', authMiddleware, reportController.analytics);
router.get('/export/pdf', authMiddleware, roleMiddleware('admin'), reportController.exportPdf);
router.get('/export/xlsx', authMiddleware, roleMiddleware('admin'), reportController.exportXlsx);

module.exports = router;
