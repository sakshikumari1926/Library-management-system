const mongoose = require('mongoose');

const fineRecordSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  issue: { type: mongoose.Schema.Types.ObjectId, ref: 'IssueRecord' },
  amount: { type: Number, required: true },
  reason: { type: String, default: 'Overdue fine' },
  status: { type: String, enum: ['Pending', 'Paid', 'Waived'], default: 'Pending' },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('FineRecord', fineRecordSchema);
