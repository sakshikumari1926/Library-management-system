const IssueRecord = require('../models/IssueRecord');
const Book = require('../models/Book');
const FineRecord = require('../models/FineRecord');
const Notification = require('../models/Notification');

exports.listIssues = async (req, res) => {
  try {
    const query = req.user.role === 'admin' ? {} : { student: req.user._id };
    const issues = await IssueRecord.find(query).populate('book').populate('student').sort({ createdAt: -1 });
    res.json(issues);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.requestIssue = async (req, res) => {
  try {
    const { bookId } = req.body;
    const book = await Book.findById(bookId);
    if (!book || book.availableCopies < 1) return res.status(400).json({ message: 'Book unavailable' });
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    const issue = await IssueRecord.create({ book: book._id, student: req.user._id, dueDate, status: 'Pending', requestType: 'Issue' });
    await Notification.create({ user: req.user._id, title: 'Issue request received', message: 'Your book issue request is pending approval.' });
    res.status(201).json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.approveIssue = async (req, res) => {
  try {
    const issue = await IssueRecord.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue record not found' });
    const book = await Book.findById(issue.book);
    if (book.availableCopies < 1) return res.status(400).json({ message: 'No copies available' });
    issue.status = 'Issued';
    issue.approvedBy = req.user._id;
    await issue.save();
    book.availableCopies -= 1;
    book.status = book.availableCopies > 0 ? 'Available' : 'Issued';
    await book.save();
    await Notification.create({ user: issue.student, title: 'Request approved', message: 'Your book issue request has been approved.' });
    res.json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.rejectIssue = async (req, res) => {
  try {
    const issue = await IssueRecord.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue record not found' });
    issue.status = 'Rejected';
    await issue.save();
    await Notification.create({ user: issue.student, title: 'Request rejected', message: 'Your book issue request was rejected.' });
    res.json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.returnIssue = async (req, res) => {
  try {
    const issue = await IssueRecord.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue record not found' });
    const book = await Book.findById(issue.book);
    issue.returnDate = new Date();
    issue.status = 'Returned';
    await issue.save();
    book.availableCopies += 1;
    book.status = 'Available';
    await book.save();
    res.json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.renewIssue = async (req, res) => {
  try {
    const issue = await IssueRecord.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue record not found' });
    const newDueDate = new Date(issue.dueDate);
    newDueDate.setDate(newDueDate.getDate() + 7);
    issue.dueDate = newDueDate;
    issue.status = 'Renewed';
    await issue.save();
    res.json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createFine = async (req, res) => {
  try {
    const { studentId, issueId, amount, reason } = req.body;
    const fine = await FineRecord.create({ student: studentId, issue: issueId, amount, reason });
    res.status(201).json(fine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
