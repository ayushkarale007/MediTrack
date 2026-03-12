const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/doctors', require('./routes/doctors'));
app.use('/api/records', require('./routes/records'));
app.use('/api/images', require('./routes/images'));
app.use('/api/dev', require('./routes/dev'));

// Serve static assets in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('client/build'));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'client', 'build', 'index.html'));
  });
}

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/meditrack', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('MongoDB connected successfully');
  console.log('Database URI:', process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/meditrack');
})
.catch(err => {
  console.error('MongoDB connection error:', err.message);
  console.log('Server will continue running without database connection');
  console.log('You can install MongoDB later or use MongoDB Atlas');
});

const PORT = process.env.PORT || 5000;

console.log('Starting Meditrack server...');
console.log('Environment:', process.env.NODE_ENV);
console.log('JWT Secret configured:', !!process.env.JWT_SECRET);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Frontend should connect to: http://localhost:${PORT}`);
});