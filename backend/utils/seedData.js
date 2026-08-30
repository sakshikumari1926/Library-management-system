const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Category = require('../models/Category');
const Book = require('../models/Book');

async function seedData() {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('Admin@123', 10);
      await User.create({
        name: 'System Administrator',
        email: 'admin@library.com',
        password: hashedPassword,
        role: 'admin',
        studentId: 'ADM001',
        department: 'Administration',
        phone: '9999999999',
      });
    }

    const categoriesCount = await Category.countDocuments();
    if (categoriesCount === 0) {
      const categories = [
        { name: 'Fiction', description: 'Story-driven novels and fiction works' },
        { name: 'Science', description: 'Science and technology books' },
        { name: 'History', description: 'Historical studies and biographies' },
        { name: 'Technology', description: 'Programming and computing' },
        { name: 'Business', description: 'Entrepreneurship, leadership, and management' },
        { name: 'Science Fiction', description: 'Futuristic and speculative fiction' },
      ];
      await Category.insertMany(categories);
    }

    const booksCount = await Book.countDocuments();
    if (booksCount === 0) {
      const categories = await Category.find();
      await Book.insertMany([
        {
          bookId: 'BK1001',
          isbn: '9780134685991',
          title: 'Clean Code',
          author: 'Robert C. Martin',
          publisher: 'Prentice Hall',
          category: categories.find((c) => c.name === 'Technology')?.name || 'Technology',
          language: 'English',
          edition: '1st',
          publicationYear: 2008,
          pages: 464,
          totalCopies: 5,
          availableCopies: 4,
          coverImage: 'https://via.placeholder.com/220x320.png?text=Clean+Code',
          description: 'A handbook for writing maintainable code.',
          status: 'Available',
          ratings: 4.8,
          reviews: 120,
        },
        {
          bookId: 'BK1002',
          isbn: '9781408855652',
          title: 'Harry Potter and the Philosopher\'s Stone',
          author: 'J.K. Rowling',
          publisher: 'Bloomsbury',
          category: categories.find((c) => c.name === 'Fiction')?.name || 'Fiction',
          language: 'English',
          edition: '1st',
          publicationYear: 1997,
          pages: 223,
          totalCopies: 3,
          availableCopies: 2,
          coverImage: 'https://via.placeholder.com/220x320.png?text=Harry+Potter',
          description: 'A young wizard discovers the magical world.',
          status: 'Available',
          ratings: 4.9,
          reviews: 90,
        },
        {
          bookId: 'BK1003',
          isbn: '9780525434414',
          title: 'A Brief History of Time',
          author: 'Stephen Hawking',
          publisher: 'Bantam',
          category: categories.find((c) => c.name === 'Science')?.name || 'Science',
          language: 'English',
          edition: '1st',
          publicationYear: 1988,
          pages: 256,
          totalCopies: 4,
          availableCopies: 3,
          coverImage: 'https://via.placeholder.com/220x320.png?text=Time',
          description: 'Exploration of the universe and time.',
          status: 'Available',
          ratings: 4.7,
          reviews: 75,
        },
        {
          bookId: 'BK1004',
          isbn: '9780262033848',
          title: 'Introduction to Algorithms',
          author: 'Thomas H. Cormen',
          publisher: 'MIT Press',
          category: categories.find((c) => c.name === 'Technology')?.name || 'Technology',
          language: 'English',
          edition: '3rd',
          publicationYear: 2009,
          pages: 1312,
          totalCopies: 6,
          availableCopies: 5,
          coverImage: 'https://via.placeholder.com/220x320.png?text=Algorithms',
          description: 'The definitive textbook on algorithms and data structures.',
          status: 'Available',
          ratings: 4.5,
          reviews: 200,
        },
        {
          bookId: 'BK1005',
          isbn: '9780307887894',
          title: 'The Lean Startup',
          author: 'Eric Ries',
          publisher: 'Crown Business',
          category: categories.find((c) => c.name === 'Business')?.name || 'Business',
          language: 'English',
          edition: '1st',
          publicationYear: 2011,
          pages: 336,
          totalCopies: 4,
          availableCopies: 4,
          coverImage: 'https://via.placeholder.com/220x320.png?text=Lean+Startup',
          description: 'A practical guide for building innovative, iterative products.',
          status: 'Available',
          ratings: 4.3,
          reviews: 145,
        },
        {
          bookId: 'BK1006',
          isbn: '9780099590088',
          title: 'Sapiens: A Brief History of Humankind',
          author: 'Yuval Noah Harari',
          publisher: 'Harper',
          category: categories.find((c) => c.name === 'History')?.name || 'History',
          language: 'English',
          edition: '1st',
          publicationYear: 2015,
          pages: 443,
          totalCopies: 5,
          availableCopies: 3,
          coverImage: 'https://via.placeholder.com/220x320.png?text=Sapiens',
          description: 'A sweeping narrative of human evolution and civilization.',
          status: 'Available',
          ratings: 4.6,
          reviews: 180,
        },
        {
          bookId: 'BK1007',
          isbn: '9780553418026',
          title: 'The Martian',
          author: 'Andy Weir',
          publisher: 'Crown',
          category: categories.find((c) => c.name === 'Science Fiction')?.name || 'Science Fiction',
          language: 'English',
          edition: '1st',
          publicationYear: 2014,
          pages: 369,
          totalCopies: 3,
          availableCopies: 1,
          coverImage: 'https://via.placeholder.com/220x320.png?text=The+Martian',
          description: 'A stranded astronaut fights to survive on Mars.',
          status: 'Available',
          ratings: 4.8,
          reviews: 160,
        },
      ]);
    }
  } catch (error) {
    console.error('Seed data error', error);
  }
}

module.exports = seedData;
