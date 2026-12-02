import express from 'express';
import prisma from '../prisma.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const SUPER_ADMIN_EMAIL = 'rimishsrivastava3@gmail.com';

// Strict Super Admin Guard (Sirf rimishsrivastava3@gmail.com ko allow karega)
async function onlySuperAdmin(req, res, next) {
  try {
    const userId = req.user?.id || req.user?.userId || req.userId;
    let email = req.user?.email;

    if (!email && userId) {
      const dbUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true }
      });
      email = dbUser?.email;
    }

    if (!email || email.toLowerCase().trim() !== SUPER_ADMIN_EMAIL) {
      return res.status(403).json({
        success: false,
        message: 'Access Denied: Admin Panel sirf Super Admin ke liye locked hai.'
      });
    }

    next();
  } catch (error) {
    return res.status(403).json({ success: false, message: 'Unauthorized' });
  }
}

// 1. PLATFORM OVERVIEW STATS + ALL USERS, PGs & MASTER ATTENDANCE REGISTER
router.get('/dashboard', protect, onlySuperAdmin, async (req, res) => {
  try {
    const [users, pgListings, totalSubjects, totalRequests, attendanceRecords] = await Promise.all([
      prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          emailVerified: true,
          createdAt: true,
          studentProfile: { select: { college: true, course: true } }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.pgListing.findMany({
        include: {
          landlord: { select: { name: true, email: true } },
          _count: { select: { reviews: true } }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.subject.count(),
      prisma.roommateRequest.count(),
      prisma.attendance.findMany({
        include: {
          subject: {
            select: {
              name: true,
              user: {
                select: {
                  name: true,
                  email: true,
                  studentProfile: { select: { college: true, course: true } }
                }
              }
            }
          }
        },
        orderBy: { date: 'desc' }
      })
    ]);

    const formattedAttendance = attendanceRecords.map((rec) => ({
      id: rec.id,
      studentName: rec.subject.user.name,
      studentEmail: rec.subject.user.email,
      college: rec.subject.user.studentProfile?.college || 'N/A',
      course: rec.subject.user.studentProfile?.course || 'N/A',
      subjectName: rec.subject.name,
      date: rec.date,
      status: rec.status,
      location: rec.locationLabel || 'Manual Entry',
      latitude: rec.latitude,
      longitude: rec.longitude
    }));

    res.json({
      success: true,
      stats: {
        totalUsers: users.length,
        totalStudents: users.filter((u) => u.role === 'STUDENT').length,
        totalLandlords: users.filter((u) => u.role === 'LANDLORD').length,
        totalPgs: pgListings.length,
        totalSubjects,
        totalRequests,
        totalAttendanceLogs: formattedAttendance.length
      },
      users,
      pgListings,
      attendanceRecords: formattedAttendance
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ success: false, message: 'Admin data load nahi ho paaya' });
  }
});

// 2. TOGGLE USER VERIFICATION BADGE
router.patch('/users/:id/verify', protect, onlySuperAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) return res.status(404).json({ success: false, message: 'User nahi mila' });

    const updated = await prisma.user.update({
      where: { id },
      data: { emailVerified: !user.emailVerified }
    });

    res.json({ success: true, emailVerified: updated.emailVerified });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Verification update nahi ho paayi' });
  }
});

// 3. TOGGLE PG VERIFICATION OR DELETE FAKE LISTING
router.patch('/pg/:id/verify', protect, onlySuperAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const pg = await prisma.pgListing.findUnique({ where: { id } });
    if (!pg) return res.status(404).json({ success: false, message: 'PG nahi mila' });

    const updated = await prisma.pgListing.update({
      where: { id },
      data: { verified: !pg.verified }
    });

    res.json({ success: true, verified: updated.verified });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

router.delete('/pg/:id', protect, onlySuperAdmin, async (req, res) => {
  try {
    await prisma.pgListing.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'PG listing removed' });
  } catch (error) {
    res.status(500).json({ success: false });
  }
});

export default router;