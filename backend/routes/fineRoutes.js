const express = require('express');
const FineRecord = require('../models/FineRecord');
const { authMiddleware, roleMiddleware } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { student: req.user._id };
    const fines = await FineRecord.find(query).populate('student').sort({ createdAt: -1 });
    res.json(fines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', authMiddleware, roleMiddleware('admin'), async (req, res) => {
  try {
    const fine = await FineRecord.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(fine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
