import express from 'express';
import prisma from '../prisma.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user.userId;

    const stored = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 15
    });

    const subjects = await prisma.subject.findMany({
      where: { userId },
      include: { attendance: true }
    });

    const smartAlerts = [];

    subjects.forEach((sub) => {
      const present = sub.attendance.filter((a) => a.status === 'PRESENT').length;
      const total = sub.attendance.filter((a) => a.status !== 'CANCELLED').length;
      const pct = total > 0 ? (present / total) * 100 : 0;
      const safeBunks = total > 0 ? Math.max(0, Math.floor(present / (sub.targetPercent / 100) - total)) : 0;
      const marks = sub.marksPercent;

      // Case 1: High Attendance + Good Marks => Smart Safe Bunk Notification!
      if (total > 0 && pct >= 80 && safeBunks >= 1 && (marks === null || marks >= 75)) {
        smartAlerts.push({
          id: `bunk-${sub.id}`,
          type: 'BUNK',
          title: `🎉 Safe Bunk Alert: ${sub.name}`,
          message: `Tumhari ${sub.name} attendance ${pct.toFixed(1)}% hai${
            marks !== null ? ` aur marks bhi ${marks}% hain` : ''
          }! Tum aaj ka lecture safely bunk maar sakte ho (${safeBunks} safe skips available).`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }

      // Case 2: Low Attendance OR Low Marks => Motivation + Study Roadmap Notification!
      if ((total > 0 && pct < sub.targetPercent) || (marks !== null && marks < 60)) {
        const reqClasses =
          total > 0 && pct < sub.targetPercent
            ? Math.ceil((sub.targetPercent * total - 100 * present) / (100 - sub.targetPercent))
            : 0;

        let advice = `Har roz 30 minute ${sub.name} ke core concepts revise karo, previous year questions (PYQs) solve karo aur teacher se doubts clear karo. Tum aaram se comeback kar loge!`;
        if (reqClasses > 0) {
          advice = `SafeZone mein wapas aane ke liye agli ${reqClasses} classes zaroor attend karo. ${advice}`;
        }

        smartAlerts.push({
          id: `motivate-${sub.id}`,
          type: 'MOTIVATE',
          title: `💪 Focus & Comeback Boost: ${sub.name}`,
          message: `${
            total > 0 && pct < sub.targetPercent ? `Attendance ${pct.toFixed(1)}% hai` : 'Attendance theek hai'
          }${marks !== null && marks < 60 ? ` aur marks ${marks}% hain` : ''}. ${advice}`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
      }
    });

    const allNotifications = [...smartAlerts, ...stored];
    const unreadCount = allNotifications.filter((n) => !n.isRead).length;

    res.json({
      success: true,
      unreadCount,
      notifications: allNotifications
    });
  } catch (error) {
    console.error('Notifications error:', error);
    res.status(500).json({ success: false, message: 'Notifications load nahi ho paayin' });
  }
});

router.patch('/read-all', protect, async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user.userId, isRead: false },
      data: { isRead: true }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

export default router;