import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import prisma from '../prisma.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const registerSchema = z.object({
  name: z.string().min(2, 'Naam kam se kam 2 letters ka hona chahiye'),
  email: z.string().email('Sahi email address daalein'),
  password: z.string().min(6, 'Password kam se kam 6 characters ka hona chahiye'),
  role: z.enum(['STUDENT', 'LANDLORD']).optional().default('STUDENT'),
  college: z.string().optional(),
  course: z.string().optional(),
  studyYear: z.coerce.number().optional(),
  phone: z.string().optional()
});

// 1. SIGNUP API
router.post('/register', async (req, res) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: parsed.error.errors[0].message
      });
    }

    const { name, email, password, role, college, course, studyYear, phone } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Is email se account pehle se bana hua hai'
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const isCollegeEmail = normalizedEmail.endsWith('.ac.in') || normalizedEmail.endsWith('.edu') || normalizedEmail.endsWith('.edu.in');

    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        passwordHash,
        role,
        emailVerified: isCollegeEmail,
        ...(role === 'STUDENT'
          ? {
              studentProfile: {
                create: {
                  college: college || '',
                  course: course || '',
                  studyYear: studyYear || 1,
                  phone: phone || ''
                }
              }
            }
          : {
              landlordProfile: {
                create: {
                  phone: phone || ''
                }
              }
            })
      },
      include: {
        studentProfile: true,
        landlordProfile: true
      }
    });

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { passwordHash: _, ...safeUser } = user;

    res.status(201).json({
      success: true,
      message: 'Account successfully ban gaya!',
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error aaya hai' });
  }
});

// 2. LOGIN API
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email aur password dono zaroori hain' });
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: {
        studentProfile: true,
        landlordProfile: true
      }
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Email ya password galat hai' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email ya password galat hai' });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    const { passwordHash: _, ...safeUser } = user;

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: safeUser
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error aaya hai' });
  }
});

// 3. CURRENT USER PROFILE API
router.get('/me', protect, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        studentProfile: true,
        landlordProfile: true
      }
    });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User nahi mila' });
    }

    const { passwordHash: _, ...safeUser } = user;
    res.json({ success: true, user: safeUser });
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ success: false, message: 'Server error aaya hai' });
  }
});

// 4. UPDATE USER PROFILE (WITH AVATAR PHOTO)
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, college, course, studyYear, phone, avatarUrl } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: req.user.userId },
      data: {
        ...(name && name.trim() ? { name: name.trim() } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl || null } : {}),
        ...(req.user.role === 'STUDENT'
          ? {
              studentProfile: {
                upsert: {
                  create: {
                    college: college || '',
                    course: course || '',
                    studyYear: Number(studyYear) || 1,
                    phone: phone || ''
                  },
                  update: {
                    college: college || '',
                    course: course || '',
                    studyYear: Number(studyYear) || 1,
                    phone: phone || ''
                  }
                }
              }
            }
          : {
              landlordProfile: {
                upsert: {
                  create: { phone: phone || '' },
                  update: { phone: phone || '' }
                }
              }
            })
      },
      include: {
        studentProfile: true,
        landlordProfile: true
      }
    });

    const { passwordHash: _, ...safeUser } = updatedUser;
    res.json({ success: true, message: 'Profile update ho gaya!', user: safeUser });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ success: false, message: 'Profile update nahi ho paaya' });
  }
});

export default router;