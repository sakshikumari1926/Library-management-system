const express = require('express');
const bookController = require('../controllers/bookController');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', bookController.listBooks);
router.get('/external', bookController.searchExternalBooks);
router.post('/import-and-request', authMiddleware, bookController.importAndRequestBook);
router.get('/:id', bookController.getBook);
router.post('/', authMiddleware, roleMiddleware('admin'), bookController.createBook);
router.put('/:id', authMiddleware, roleMiddleware('admin'), bookController.updateBook);
router.delete('/:id', authMiddleware, roleMiddleware('admin'), bookController.deleteBook);

module.exports = router;
