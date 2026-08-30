const express = require('express');
const studentController = require('../controllers/studentController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', authMiddleware, roleMiddleware('admin'), studentController.listStudents);
router.put('/:id', authMiddleware, studentController.updateStudent);

module.exports = router;
