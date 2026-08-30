const mongoose = require('mongoose');

const issueRecordSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: { type: Date, default: null },
  status: { type: String, enum: ['Pending', 'Approved', 'Issued', 'Returned', 'Rejected', 'Renewed'], default: 'Pending' },
  requestType: { type: String, enum: ['Issue', 'Renew', 'Return'], default: 'Issue' },
  fineAmount: { type: Number, default: 0 },
  notes: { type: String, default: '' },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

module.exports = mongoose.model('IssueRecord', issueRecordSchema);
