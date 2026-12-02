import express from 'express';
import prisma from '../prisma.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

function calculateStats(present, total, target = 75, marksPercent = null) {
  const percentage = total > 0 ? Number(((present / total) * 100).toFixed(1)) : 0;
  const safeBunks = total > 0 ? Math.max(0, Math.floor(present / (target / 100) - total)) : 0;
  const required =
    percentage >= target || total === 0
      ? 0
      : Math.ceil((target * total - 100 * present) / (100 - target));

  // Smart Bunk vs Motivation Status
  const hasGoodMarks = marksPercent !== null && marksPercent >= 75;
  const hasLowMarks = marksPercent !== null && marksPercent < 60;

  let coachStatus = 'NEUTRAL';
  let coachAdvice = 'Regular classes attend karte raho aur notes revise karo.';

  if (total > 0 && percentage >= 80 && safeBunks >= 1 && (marksPercent === null || hasGoodMarks)) {
    coachStatus = 'BUNK_READY';
    coachAdvice = `Attendance (${percentage}%) aur performance dono strong hain! Tum ${safeBunks} class safely bunk maar sakte ho.`;
  } else if ((total > 0 && percentage < target) || hasLowMarks) {
    coachStatus = 'NEEDS_BOOST';
    coachAdvice =
      percentage < target && hasLowMarks
        ? `Attendance (${percentage}%) aur Marks (${marksPercent}%) dono low hain. Har roz 30 min PYQs solve karo aur agli ${required} classes miss mat karna!`
        : percentage < target
        ? `Attendance ${percentage}% hai. SafeZone (75%) mein aane ke liye agli ${required} classes zaroor attend karo—tum kar loge!`
        : `Marks (${marksPercent}%) thode kam hain. Weak topics ke short notes banao, previous year papers solve karo aur teacher se 1-on-1 doubt poochho!`;
  }

  return { percentage, safeBunks, required, coachStatus, coachAdvice };
}

// 1. GET ALL SUBJECTS + OVERALL STATS
router.get('/', protect, async (req, res) => {
  try {
    const subjects = await prisma.subject.findMany({
      where: { userId: req.user.userId },
      include: { attendance: true },
      orderBy: { createdAt: 'asc' }
    });

    let overallPresent = 0;
    let overallTotal = 0;

    const formatted = subjects.map((sub) => {
      const present = sub.attendance.filter((a) => a.status === 'PRESENT').length;
      const absent = sub.attendance.filter((a) => a.status === 'ABSENT').length;
      const total = present + absent;

      overallPresent += present;
      overallTotal += total;

      const stats = calculateStats(present, total, sub.targetPercent, sub.marksPercent);

      return {
        id: sub.id,
        name: sub.name,
        targetPercent: sub.targetPercent,
        marksPercent: sub.marksPercent,
        notes: sub.notes,
        present,
        total,
        ...stats
      };
    });

    const overallPercentage =
      overallTotal > 0 ? Number(((overallPresent / overallTotal) * 100).toFixed(1)) : 0;

    res.json({
      success: true,
      overall: {
        present: overallPresent,
        total: overallTotal,
        percentage: overallPercentage
      },
      subjects: formatted
    });
  } catch (error) {
    console.error('Fetch attendance error:', error);
    res.status(500).json({ success: false, message: 'Attendance load nahi ho paayi' });
  }
});

// 2. GET MONTHLY ATTENDANCE HISTORY
router.get('/history', protect, async (req, res) => {
  try {
    const { month, subjectId } = req.query;
    const now = new Date();
    const [yearStr, monthStr] = (month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`).split('-');
    const year = Number(yearStr);
    const mon = Number(monthStr) - 1;

    const startDate = new Date(year, mon, 1, 0, 0, 0);
    const endDate = new Date(year, mon + 1, 0, 23, 59, 59, 999);

    const records = await prisma.attendance.findMany({
      where: {
        subject: {
          userId: req.user.userId,
          ...(subjectId && subjectId !== 'ALL' ? { id: subjectId } : {})
        },
        date: { gte: startDate, lte: endDate }
      },
      include: { subject: { select: { id: true, name: true } } },
      orderBy: { date: 'desc' }
    });

    const presentCount = records.filter((r) => r.status === 'PRESENT').length;
    const absentCount = records.filter((r) => r.status === 'ABSENT').length;

    res.json({
      success: true,
      summary: { present: presentCount, absent: absentCount, total: presentCount + absentCount },
      records: records.map((r) => ({
        id: r.id,
        date: r.date,
        status: r.status,
        latitude: r.latitude,
        longitude: r.longitude,
        locationLabel: r.locationLabel,
        subjectId: r.subject.id,
        subjectName: r.subject.name
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Monthly history load nahi ho paayi' });
  }
});

// 3. ADD NEW SUBJECT (With optional Marks %)
router.post('/subjects', protect, async (req, res) => {
  try {
    const { name, targetPercent = 75, initialPresent = 0, initialTotal = 0, marksPercent } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Subject ka naam zaroori hai' });
    }

    const presentCount = Math.max(0, Number(initialPresent) || 0);
    const totalCount = Math.max(presentCount, Number(initialTotal) || 0);
    const absentCount = totalCount - presentCount;

    const now = Date.now();
    const initialRecords = [];
    for (let i = 0; i < presentCount; i++) {
      initialRecords.push({ date: new Date(now - (totalCount - i) * 60000), status: 'PRESENT' });
    }
    for (let i = 0; i < absentCount; i++) {
      initialRecords.push({ date: new Date(now - (absentCount - i) * 60000), status: 'ABSENT' });
    }

    const parsedMarks =
      marksPercent !== undefined && marksPercent !== '' && marksPercent !== null
        ? Math.min(100, Math.max(0, Number(marksPercent)))
        : null;

    const subject = await prisma.subject.create({
      data: {
        userId: req.user.userId,
        name: name.trim(),
        targetPercent: Number(targetPercent) || 75,
        marksPercent: parsedMarks,
        attendance: { create: initialRecords }
      }
    });

    res.status(201).json({ success: true, message: `${subject.name} add ho gaya!`, subject });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Subject add karne mein error aaya' });
  }
});

// 4. UPDATE SUBJECT MARKS / PERFORMANCE
router.patch('/subjects/:id/marks', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { marksPercent } = req.body;

    const subject = await prisma.subject.findFirst({
      where: { id, userId: req.user.userId }
    });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject nahi mila' });

    const updated = await prisma.subject.update({
      where: { id },
      data: {
        marksPercent: marksPercent === '' || marksPercent === null ? null : Math.min(100, Math.max(0, Number(marksPercent)))
      }
    });

    res.json({ success: true, subject: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Marks update nahi ho paaye' });
  }
});

// 5. MARK PRESENT OR ABSENT
router.post('/subjects/:id/mark', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, date } = req.body;

    if (!['PRESENT', 'ABSENT'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const subject = await prisma.subject.findFirst({ where: { id, userId: req.user.userId } });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject nahi mila' });

    let recordDate = new Date();
    if (date) {
      const [y, m, d] = date.split('-').map(Number);
      const now = new Date();
      recordDate = new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds());
    }

    await prisma.attendance.create({
      data: { subjectId: id, date: recordDate, status }
    });

    res.json({ success: true, message: `Marked ${status}` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Attendance mark nahi ho paayi' });
  }
});

// 6. DELETE SINGLE RECORD
router.delete('/records/:recordId', protect, async (req, res) => {
  try {
    const record = await prisma.attendance.findFirst({
      where: { id: req.params.recordId, subject: { userId: req.user.userId } }
    });
    if (!record) return res.status(404).json({ success: false, message: 'Record nahi mila' });
    await prisma.attendance.delete({ where: { id: req.params.recordId } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// 7. DELETE SUBJECT
router.delete('/subjects/:id', protect, async (req, res) => {
  try {
    const subject = await prisma.subject.findFirst({ where: { id: req.params.id, userId: req.user.userId } });
    if (!subject) return res.status(404).json({ success: false, message: 'Subject nahi mila' });
    await prisma.subject.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

// 8. QR CODE CHECK-IN ATTENDANCE (WITH AUTO LOCATION)
router.post('/qr-checkin', protect, async (req, res) => {
  try {
    const { qrPayload, latitude, longitude } = req.body;
    if (!qrPayload) return res.status(400).json({ success: false, message: 'Invalid QR Code' });

    let parsed;
    try {
      parsed = typeof qrPayload === 'string' ? JSON.parse(qrPayload) : qrPayload;
    } catch {
      return res.status(400).json({ success: false, message: 'Ye CampusCurb ka valid QR code nahi hai' });
    }

    if (parsed.app !== 'CAMPUSCURB_ATTENDANCE' || !parsed.subjectName) {
      return res.status(400).json({ success: false, message: 'Galat QR code scan hua hai' });
    }

    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      return res.status(400).json({ success: false, message: 'QR Code expire ho gaya hai! Naya QR generate karein.' });
    }

    let subject = await prisma.subject.findFirst({
      where: { userId: req.user.userId, name: { equals: parsed.subjectName.trim(), mode: 'insensitive' } }
    });

    if (!subject) {
      subject = await prisma.subject.create({
        data: { userId: req.user.userId, name: parsed.subjectName.trim(), targetPercent: 75 }
      });
    }

    let locationLabel = null;
    const lat = latitude !== undefined && latitude !== null ? Number(latitude) : null;
    const lon = longitude !== undefined && longitude !== null ? Number(longitude) : null;

    if (lat !== null && lon !== null && !Number.isNaN(lat) && !Number.isNaN(lon)) {
      locationLabel = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
      try {
        const geoRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
          { headers: { 'User-Agent': 'CampusCurb-StudentApp/1.0' } }
        );
        if (geoRes.ok) {
          const geoData = await geoRes.json();
          const addr = geoData.address || {};
          const area = addr.suburb || addr.neighbourhood || addr.road || addr.college || addr.university;
          const city = addr.city || addr.town || addr.state_district || addr.state;
          if (area && city) locationLabel = `${area}, ${city}`;
          else if (city) locationLabel = city;
        }
      } catch {}
    }

    await prisma.attendance.create({
      data: {
        subjectId: subject.id,
        date: new Date(),
        status: 'PRESENT',
        latitude: lat,
        longitude: lon,
        locationLabel
      }
    });

    res.json({
      success: true,
      message: `${subject.name} ki attendance mark ho gayi!${locationLabel ? ` (${locationLabel})` : ''}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'QR attendance mark karne mein error aaya' });
  }
});

export default router;