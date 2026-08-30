const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const path = require('path');
const seedData = require('./backend/utils/seedData');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => res.json({ ok: true, message: 'Library API is running' }));

app.use('/api/auth', require('./backend/routes/authRoutes'));
app.use('/api/books', require('./backend/routes/bookRoutes'));
app.use('/api/categories', require('./backend/routes/categoryRoutes'));
app.use('/api/issues', require('./backend/routes/issueRoutes'));
app.use('/api/fines', require('./backend/routes/fineRoutes'));
app.use('/api/students', require('./backend/routes/studentRoutes'));
app.use('/api/notifications', require('./backend/routes/notificationRoutes'));
app.use('/api/reports', require('./backend/routes/reportRoutes'));
app.use('/api/chatbot', require('./backend/routes/chatbotRoutes'));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/library-management');
    console.log('MongoDB connected');
    await seedData();
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  } catch (error) {
    console.error('MongoDB connection failed', error);
    process.exit(1);
  }
}

start();
