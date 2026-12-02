import express from 'express';
import prisma from '../prisma.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Helper: Calculate weighted compatibility score (0 - 100%)
function computeCompatibility(me, other) {
  let score = 0;

  // 1. Sleep Schedule (25%)
  if (me.sleepSchedule && other.sleepSchedule) {
    if (me.sleepSchedule === other.sleepSchedule) score += 25;
    else if (me.sleepSchedule === 'Flexible' || other.sleepSchedule === 'Flexible') score += 15;
  }

  // 2. Study Habits (25%)
  if (me.studyHabits && other.studyHabits) {
    if (me.studyHabits === other.studyHabits) score += 25;
    else if (me.studyHabits === 'Balanced' || other.studyHabits === 'Balanced') score += 15;
  }

  // 3. Noise Tolerance (20%)
  if (me.noiseTolerance && other.noiseTolerance) {
    if (me.noiseTolerance === other.noiseTolerance) score += 20;
    else if (me.noiseTolerance === 'Moderate' || other.noiseTolerance === 'Moderate') score += 10;
  }

  // 4. Food Preference (15%)
  if (me.foodPreference && other.foodPreference) {
    if (me.foodPreference === other.foodPreference) score += 15;
    else if (me.foodPreference === 'Any' || other.foodPreference === 'Any') score += 10;
  }

  // 5. Budget Overlap (15%)
  const myMin = me.budgetMin || 3000;
  const myMax = me.budgetMax || 15000;
  const otMin = other.budgetMin || 3000;
  const otMax = other.budgetMax || 15000;

  if (myMin <= otMax && otMin <= myMax) {
    score += 15;
  } else if (Math.abs(myMax - otMin) <= 2000 || Math.abs(otMax - myMin) <= 2000) {
    score += 7;
  }

  return Math.min(100, score);
}

// 1. GET MY PREFERENCES + MATCHES + REQUESTS
router.get('/', protect, async (req, res) => {
  try {
    const userId = req.user.userId;

    const myPref = await prisma.roommatePreference.findUnique({
      where: { userId }
    });

    // Fetch all other students who have set preferences
    const otherUsers = await prisma.user.findMany({
      where: {
        id: { not: userId },
        role: 'STUDENT',
        roommatePreferences: { isNot: null }
      },
      include: {
        studentProfile: true,
        roommatePreferences: true
      }
    });

    // Fetch sent & received requests
    const requests = await prisma.roommateRequest.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }]
      },
      include: {
        sender: { select: { id: true, name: true, email: true, studentProfile: true } },
        receiver: { select: { id: true, name: true, email: true, studentProfile: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const matches = myPref
      ? otherUsers
          .map((u) => {
            const compatibility = computeCompatibility(myPref, u.roommatePreferences);
            const existingReq = requests.find(
              (r) =>
                (r.senderId === userId && r.receiverId === u.id) ||
                (r.receiverId === userId && r.senderId === u.id)
            );

            return {
              id: u.id,
              name: u.name,
              email: existingReq?.status === 'ACCEPTED' ? u.email : null,
              college: u.studentProfile?.college || 'College Student',
              course: u.studentProfile?.course || '',
              phone: existingReq?.status === 'ACCEPTED' ? u.studentProfile?.phone : null,
              preferences: u.roommatePreferences,
              compatibility,
              requestStatus: existingReq ? existingReq.status : null,
              requestDirection: existingReq
                ? existingReq.senderId === userId
                  ? 'SENT'
                  : 'RECEIVED'
                : null,
              requestId: existingReq?.id || null
            };
          })
          .sort((a, b) => b.compatibility - a.compatibility)
      : [];

    res.json({
      success: true,
      myPreferences: myPref,
      matches,
      incomingRequests: requests.filter((r) => r.receiverId === userId && r.status === 'PENDING')
    });
  } catch (error) {
    console.error('Roommate fetch error:', error);
    res.status(500).json({ success: false, message: 'Roommate data load nahi ho paaya' });
  }
});

// 2. SAVE / UPDATE MY LIFESTYLE PREFERENCES
router.post('/preferences', protect, async (req, res) => {
  try {
    const {
      sleepSchedule,
      studyHabits,
      noiseTolerance,
      foodPreference,
      budgetMin,
      budgetMax
    } = req.body;

    const saved = await prisma.roommatePreference.upsert({
      where: { userId: req.user.userId },
      update: {
        sleepSchedule,
        studyHabits,
        noiseTolerance,
        foodPreference,
        budgetMin: Number(budgetMin) || 4000,
        budgetMax: Number(budgetMax) || 10000
      },
      create: {
        userId: req.user.userId,
        sleepSchedule,
        studyHabits,
        noiseTolerance,
        foodPreference,
        budgetMin: Number(budgetMin) || 4000,
        budgetMax: Number(budgetMax) || 10000
      }
    });

    res.json({ success: true, message: 'Lifestyle preferences save ho gayi!', preferences: saved });
  } catch (error) {
    console.error('Save preferences error:', error);
    res.status(500).json({ success: false, message: 'Preferences save nahi ho paayin' });
  }
});

// 3. SEND CONNECTION REQUEST
router.post('/requests', protect, async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user.userId;

    if (!receiverId || receiverId === senderId) {
      return res.status(400).json({ success: false, message: 'Invalid roommate selection' });
    }

    const request = await prisma.roommateRequest.upsert({
      where: {
        senderId_receiverId: { senderId, receiverId }
      },
      update: { status: 'PENDING' },
      create: {
        senderId,
        receiverId,
        status: 'PENDING'
      }
    });

    res.status(201).json({ success: true, message: 'Connection request bhej di gayi!', request });
  } catch (error) {
    console.error('Send request error:', error);
    res.status(500).json({ success: false, message: 'Request bhejne mein error aaya' });
  }
});

// 4. ACCEPT OR REJECT REQUEST
router.patch('/requests/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'ACCEPTED' or 'REJECTED'

    if (!['ACCEPTED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const existing = await prisma.roommateRequest.findFirst({
      where: { id, receiverId: req.user.userId }
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: 'Request nahi mili' });
    }

    const updated = await prisma.roommateRequest.update({
      where: { id },
      data: { status }
    });

    res.json({ success: true, message: `Request ${status.toLowerCase()}!`, request: updated });
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({ success: false, message: 'Request update nahi ho paayi' });
  }
});

export default router;