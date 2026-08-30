const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  bookId: { type: String, required: true, unique: true },
  isbn: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  publisher: { type: String, default: '' },
  category: { type: String, required: true },
  language: { type: String, default: 'English' },
  edition: { type: String, default: '' },
  publicationYear: { type: Number, default: 2024 },
  pages: { type: Number, default: 0 },
  totalCopies: { type: Number, required: true, min: 1 },
  availableCopies: { type: Number, required: true, min: 0 },
  coverImage: { type: String, default: '' },
  previewLink: { type: String, default: '' },
  externalId: { type: String, unique: true, sparse: true },
  description: { type: String, default: '' },
  status: { type: String, enum: ['Available', 'Issued', 'Reserved'], default: 'Available' },
  ratings: { type: Number, default: 0 },
  reviews: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Book', bookSchema);
