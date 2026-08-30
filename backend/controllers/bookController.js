const Book = require('../models/Book');

exports.listBooks = async (req, res) => {
  try {
    const { search, category, author } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) query.category = { $regex: category, $options: 'i' };
    if (author) query.author = { $regex: author, $options: 'i' };
    const books = await Book.find(query).sort({ createdAt: -1 });
    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.searchExternalBooks = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query || !query.trim()) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const externalQuery = encodeURIComponent(query);
    const openLibraryUrl = `https://openlibrary.org/search.json?q=${externalQuery}&limit=12`;
    const response = await fetch(openLibraryUrl);
    if (!response.ok) {
      throw new Error('Failed to fetch external book data');
    }

    const data = await response.json();
    const books = (data.docs || []).map((doc) => {
      const isbn = Array.isArray(doc.isbn) ? doc.isbn.find((id) => id.length === 13) || doc.isbn[0] : doc.isbn;
      const coverId = doc.cover_i;
      return {
        externalId: doc.key || `${doc.title}-${isbn || Math.random().toString(36).slice(2)}`,
        title: doc.title || 'Untitled',
        author: (doc.author_name || []).join(', '),
        publisher: (doc.publisher || []).slice(0, 1).join(', '),
        category: (doc.subject || []).slice(0, 2).join(', '),
        language: (doc.language || []).slice(0, 1).join(', ') || 'English',
        edition: doc.edition_name || '',
        publicationYear: doc.first_publish_year || undefined,
        pages: doc.number_of_pages_median || 0,
        isbn: isbn || '',
        description: doc.first_sentence ? (typeof doc.first_sentence === 'string' ? doc.first_sentence : doc.first_sentence.join(' ')) : '',
        coverImage: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : '',
        previewLink: doc.key ? `https://openlibrary.org${doc.key}` : '',
      };
    });

    res.json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.importAndRequestBook = async (req, res) => {
  try {
    const { externalId, title, author, publisher, category, language, edition, publicationYear, pages, isbn, description, coverImage, previewLink } = req.body;
    if (!externalId || !title) {
      return res.status(400).json({ message: 'External book data is required' });
    }

    let book = await Book.findOne({ externalId });
    if (!book) {
      const bookPayload = {
        externalId,
        bookId: `EXT-${externalId.replace(/\//g, '-')}`,
        isbn: isbn || `EXT-${externalId.replace(/\//g, '-')}`,
        title,
        author: author || 'Unknown',
        publisher: publisher || '',
        category: category || 'General',
        language: language || 'English',
        edition: edition || '',
        publicationYear: Number(publicationYear) || new Date().getFullYear(),
        pages: Number(pages) || 0,
        coverImage: coverImage || '',
        previewLink: previewLink || '',
        description: description || '',
        totalCopies: 1,
        availableCopies: 1,
        status: 'Available',
      };
      book = await Book.create(bookPayload);
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({ message: 'Book unavailable' });
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);
    const issue = await require('../models/IssueRecord').create({ book: book._id, student: req.user._id, dueDate, status: 'Pending', requestType: 'Issue' });
    await require('../models/Notification').create({ user: req.user._id, title: 'Issue request received', message: 'Your online book issue request is pending approval.' });

    res.status(201).json(issue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createBook = async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteBook = async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
