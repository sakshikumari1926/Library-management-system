const Book = require('../models/Book');
const IssueRecord = require('../models/IssueRecord');
const User = require('../models/User');
const PDFDocument = require('pdfkit');
const XLSX = require('xlsx');

exports.analytics = async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const availableBooks = await Book.countDocuments({ availableCopies: { $gt: 0 } });

    const registeredStudents = await User.countDocuments({ role: 'student' });
    const recentIssues = req.user.role === 'admin'
      ? await IssueRecord.find().populate('book').populate('student').sort({ createdAt: -1 }).limit(5)
      : await IssueRecord.find({ student: req.user._id }).populate('book').populate('student').sort({ createdAt: -1 }).limit(5);

    if (req.user.role === 'admin') {
      const issuedBooks = await IssueRecord.countDocuments({ status: 'Issued' });
      const pendingRequests = await IssueRecord.countDocuments({ status: 'Pending' });
      const returnedBooks = await IssueRecord.countDocuments({ status: 'Returned' });
      const totalRequests = await IssueRecord.countDocuments();
      return res.json({ totalBooks, availableBooks, issuedBooks, registeredStudents, pendingRequests, returnedBooks, totalRequests, recentIssues });
    }

    const issuedBooks = await IssueRecord.countDocuments({ student: req.user._id, status: 'Issued' });
    const pendingRequests = await IssueRecord.countDocuments({ student: req.user._id, status: 'Pending' });
    const returnedBooks = await IssueRecord.countDocuments({ student: req.user._id, status: 'Returned' });
    const totalRequests = await IssueRecord.countDocuments({ student: req.user._id });
    res.json({ totalBooks, availableBooks, issuedBooks, registeredStudents, pendingRequests, returnedBooks, totalRequests, recentIssues });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.exportPdf = async (req, res) => {
  try {
    const books = await Book.find();
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=library-report.pdf');
    doc.pipe(res);
    doc.fontSize(18).text('Library Report', { align: 'center' });
    doc.moveDown();
    books.forEach((book, index) => {
      doc.fontSize(12).text(`${index + 1}. ${book.title} - ${book.author} - ${book.category}`);
    });
    doc.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.exportXlsx = async (req, res) => {
  try {
    const books = await Book.find();
    const worksheet = XLSX.utils.json_to_sheet(books);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Books');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=library-report.xlsx');
    res.end(Buffer.from(XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
