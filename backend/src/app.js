import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import attendanceRoutes from './routes/attendance.js';
import pgRoutes from './routes/pg.js';
import roommateRoutes from './routes/roommates.js';
import timetableRoutes from './routes/timetable.js';
import notificationRoutes from './routes/notifications.js';
import adminRoutes from './routes/admin.js';
import chatbotRoutes from './routes/chatbot.js';

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'CampusCurb backend is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/api', (_req, res) => {
  res.json({ name: 'CampusCurb API', version: '1.0.0' });
});

app.use('/api/auth', authRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/pg', pgRoutes);
app.use('/api/roommates', roommateRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chatbot', chatbotRoutes);

export default app;