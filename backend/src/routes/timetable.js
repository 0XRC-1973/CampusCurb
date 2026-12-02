import express from 'express';
import prisma from '../prisma.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// 1. GET MY WEEKLY TIMETABLE
router.get('/', protect, async (req, res) => {
  try {
    const slots = await prisma.timetable.findMany({
      where: {
        subject: { userId: req.user.userId }
      },
      include: {
        subject: { select: { id: true, name: true } }
      },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
    });

    res.json({ success: true, slots });
  } catch (error) {
    console.error('Timetable fetch error:', error);
    res.status(500).json({ success: false, message: 'Timetable load nahi ho paaya' });
  }
});

// 2. ADD CLASS SLOT TO TIMETABLE
router.post('/', protect, async (req, res) => {
  try {
    const { subjectId, dayOfWeek, startTime, endTime, room } = req.body;

    if (!subjectId || dayOfWeek === undefined || !startTime || !endTime) {
      return res.status(400).json({ success: false, message: 'Saari class details zaroori hain' });
    }

    const subject = await prisma.subject.findFirst({
      where: { id: subjectId, userId: req.user.userId }
    });

    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject nahi mila' });
    }

    const slot = await prisma.timetable.create({
      data: {
        subjectId,
        dayOfWeek: Number(dayOfWeek), // 1 = Mon ... 6 = Sat
        startTime,
        endTime,
        room: room?.trim() || ''
      },
      include: {
        subject: { select: { id: true, name: true } }
      }
    });

    res.status(201).json({ success: true, message: 'Class schedule mein add ho gayi!', slot });
  } catch (error) {
    console.error('Add timetable slot error:', error);
    res.status(500).json({ success: false, message: 'Slot add nahi ho paaya' });
  }
});

// 3. DELETE TIMETABLE SLOT
router.delete('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const slot = await prisma.timetable.findFirst({
      where: { id, subject: { userId: req.user.userId } }
    });

    if (!slot) {
      return res.status(404).json({ success: false, message: 'Slot nahi mila' });
    }

    await prisma.timetable.delete({ where: { id } });
    res.json({ success: true, message: 'Slot delete ho gaya' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Delete error' });
  }
});

export default router;