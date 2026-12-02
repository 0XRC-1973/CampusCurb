import express from 'express';
import prisma from '../prisma.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// 1. GET ALL PG LISTINGS (With search, maxRent, food, roomType filters)
router.get('/', async (req, res) => {
  try {
    const { search, maxRent, foodAvailable, roomType } = req.query;

    const listings = await prisma.pgListing.findMany({
      where: {
        available: true,
        ...(search && search.trim()
          ? {
              OR: [
                { title: { contains: search.trim(), mode: 'insensitive' } },
                { address: { contains: search.trim(), mode: 'insensitive' } },
                { city: { contains: search.trim(), mode: 'insensitive' } }
              ]
            }
          : {}),
        ...(maxRent && Number(maxRent) > 0
          ? { monthlyRent: { lte: Number(maxRent) } }
          : {}),
        ...(foodAvailable === 'true' ? { foodAvailable: true } : {}),
        ...(roomType && roomType !== 'ALL' ? { roomType } : {})
      },
      include: {
        images: true,
        reviews: true,
        landlord: {
          select: {
            id: true,
            name: true,
            email: true,
            landlordProfile: { select: { phone: true, verified: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = listings.map((pg) => {
      const avgRating =
        pg.reviews.length > 0
          ? Number(
              (pg.reviews.reduce((sum, r) => sum + r.rating, 0) / pg.reviews.length).toFixed(1)
            )
          : 0;
      return {
        ...pg,
        avgRating,
        reviewCount: pg.reviews.length
      };
    });

    res.json({ success: true, listings: formatted });
  } catch (error) {
    console.error('Fetch PGs error:', error);
    res.status(500).json({ success: false, message: 'PG listings load nahi ho paayin' });
  }
});

// 2. ADD NEW PG LISTING (Landlord or Demo)
router.post('/', protect, async (req, res) => {
  try {
    const {
      title,
      description,
      monthlyRent,
      address,
      city,
      roomType = 'Double Sharing',
      foodAvailable = false,
      imageUrl
    } = req.body;

    if (!title || !monthlyRent || !address || !city) {
      return res.status(400).json({
        success: false,
        message: 'Title, monthly rent, address aur city zaroori hain'
      });
    }

    const pg = await prisma.pgListing.create({
      data: {
        landlordId: req.user.userId,
        title: title.trim(),
        description: description?.trim() || '',
        monthlyRent: Number(monthlyRent),
        address: address.trim(),
        city: city.trim(),
        roomType,
        foodAvailable: Boolean(foodAvailable),
        verified: true,
        ...(imageUrl && imageUrl.trim()
          ? {
              images: {
                create: [{ imageUrl: imageUrl.trim() }]
              }
            }
          : {})
      },
      include: {
        images: true,
        reviews: true,
        landlord: {
          select: {
            id: true,
            name: true,
            email: true,
            landlordProfile: { select: { phone: true, verified: true } }
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'PG listing successfully add ho gayi!',
      listing: pg
    });
  } catch (error) {
    console.error('Create PG error:', error);
    res.status(500).json({ success: false, message: 'PG add karne mein error aaya' });
  }
});

// 3. ADD / UPDATE REVIEW FOR A PG
router.post('/:id/reviews', protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    const numRating = Number(rating);
    if (!numRating || numRating < 1 || numRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating 1 se 5 ke beech honi chahiye' });
    }

    const review = await prisma.pgReview.upsert({
      where: {
        pgId_studentId: {
          pgId: id,
          studentId: req.user.userId
        }
      },
      update: {
        rating: numRating,
        comment: comment?.trim() || ''
      },
      create: {
        pgId: id,
        studentId: req.user.userId,
        rating: numRating,
        comment: comment?.trim() || ''
      }
    });

    res.json({ success: true, message: 'Review save ho gaya!', review });
  } catch (error) {
    console.error('Review error:', error);
    res.status(500).json({ success: false, message: 'Review save nahi ho paaya' });
  }
});

export default router;