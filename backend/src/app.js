require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const roomRoutes = require('./routes/rooms');
const recordingRoutes = require('./routes/recordings');
const sessionRoutes = require('./routes/sessions');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve recordings
app.use('/recordings', express.static(path.join(__dirname, '../recordings')));

// API Routes
app.use('/api/rooms', roomRoutes);
app.use('/api/recordings', recordingRoutes);
app.use('/api/sessions', sessionRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Error handler
app.use(errorHandler);

module.exports = app;
