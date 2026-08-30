const express = require('express');
const issueController = require('../controllers/issueController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', authMiddleware, issueController.listIssues);
router.post('/request', authMiddleware, issueController.requestIssue);
router.put('/:id/approve', authMiddleware, roleMiddleware('admin'), issueController.approveIssue);
router.put('/:id/reject', authMiddleware, roleMiddleware('admin'), issueController.rejectIssue);
router.put('/:id/return', authMiddleware, issueController.returnIssue);
router.put('/:id/renew', authMiddleware, issueController.renewIssue);
router.post('/fine', authMiddleware, roleMiddleware('admin'), issueController.createFine);

module.exports = router;
