const express = require('express');
const router = express.Router();

router.post('/', (req, res) => {
  const { message } = req.body;
  const lower = (message || '').toLowerCase();
  if (lower.includes('book')) return res.json({ reply: 'You can browse, search, and request books from the catalog section.' });
  if (lower.includes('fine')) return res.json({ reply: 'Overdue fines are calculated after the due date and can be viewed in your account.' });
  if (lower.includes('issue')) return res.json({ reply: 'Use the request button on a book card to submit an issue request.' });
  res.json({ reply: 'I can help with books, issue requests, fines, and account questions.' });
});

module.exports = router;
