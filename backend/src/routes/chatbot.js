import express from 'express';
import prisma from '../prisma.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/ask', protect, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message likhein' });
    }

    const q = message.toLowerCase().trim();

    // Fetch live user data so chatbot knows student's exact situation
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: {
        studentProfile: true,
        subjects: { include: { attendance: true } }
      }
    });

    const firstName = user?.name?.split(' ')[0] || 'Dost';

    // Compute live subject insights
    const subjectStats = (user?.subjects || []).map((sub) => {
      const present = sub.attendance.filter((a) => a.status === 'PRESENT').length;
      const total = sub.attendance.filter((a) => a.status !== 'CANCELLED').length;
      const pct = total > 0 ? Number(((present / total) * 100).toFixed(1)) : 0;
      const safeBunks = total > 0 ? Math.max(0, Math.floor(present / (sub.targetPercent / 100) - total)) : 0;
      const required =
        pct >= sub.targetPercent || total === 0
          ? 0
          : Math.ceil((sub.targetPercent * total - 100 * present) / (100 - sub.targetPercent));
      return { name: sub.name, present, total, pct, safeBunks, required, marks: sub.marksPercent };
    });

    let reply = '';

    // 1. GREETING / HUMAN INTERACTION
    if (/^(hi|hello|hey|namaste|hlo|kya haal|kaise ho|bhai|yaar)\b/.test(q)) {
      reply = `Hey ${firstName}! 👋 Main **CampusCurb AI** hoon—tumhara personal college survival buddy.\n\nMujhse tum apni **Attendance & Safe Bunks**, **Low Marks Improvement Plan**, **QR Location Attendance**, **PG Finder**, **Roommate Matchmaker**, ya **App ke Tech Stack** ke baare mein kuch bhi poochh sakte ho. Batao aaj kis cheez mein help chahiye?`;
    }
    // 2. BUNK / ATTENDANCE ADVICE
    else if (q.includes('bunk') || q.includes('skip') || q.includes('chutti') || q.includes('attendance')) {
      if (subjectStats.length === 0) {
        reply = `${firstName}, abhi tumne koi subject add nahi kiya hai! Upar **+ Add Subject** button dabakar apne subjects aur marks daalo, phir main exact bataunga ki kaunsa lecture tum safely bunk maar sakte ho.`;
      } else {
        const bunkable = subjectStats.filter((s) => s.total > 0 && s.pct >= 80 && s.safeBunks >= 1 && (s.marks === null || s.marks >= 75));
        const danger = subjectStats.filter((s) => s.total > 0 && s.pct < 75);

        let lines = [`Yeh raha tumhara live attendance breakdown, ${firstName}:\n`];
        subjectStats.forEach((s) => {
          lines.push(
            `• **${s.name}**: ${s.pct}% (${s.present}/${s.total})${s.marks !== null ? ` | Marks: ${s.marks}%` : ''} → ${
              s.pct >= 75 ? `**${s.safeBunks} safe bunks**` : `**Agli ${s.required} classes attend karo**`
            }`
          );
        });

        if (bunkable.length > 0) {
          lines.push(`\n🎉 **Bunk Suggestion:** Tum **${bunkable.map((b) => b.name).join(', ')}** ki class safely bunk maar sakte ho kyunki attendance aur marks dono solid hain!`);
        }
        if (danger.length > 0) {
          lines.push(`\n⚠️ **Warning:** **${danger.map((d) => d.name).join(', ')}** mein attendance 75% se kam hai—inko bilkul miss mat karna!`);
        }
        reply = lines.join('\n');
      }
    }
    // 3. MARKS / LOW PERFORMANCE / MOTIVATION
    else if (q.includes('marks') || q.includes('fail') || q.includes('low') || q.includes('padhai') || q.includes('study') || q.includes('motivat') || q.includes('kam')) {
      const weak = subjectStats.filter((s) => (s.marks !== null && s.marks < 60) || (s.total > 0 && s.pct < 75));
      if (weak.length > 0) {
        const names = weak.map((w) => w.name).join(', ');
        reply = `Tension bilkul mat lo ${firstName}, ek bad score ya low attendance tumhara potential decide nahi karta! 💪\n\nAbhi tumhe **${names}** par thoda extra focus dena hai. Yeh 4-step action plan follow karo:\n1. **25-Minute Pomodoro Rule:** Roz sirf 25 min bina phone ke is subject ke important topics padho.\n2. **PYQ (Previous Year Papers) First:** Pichhle 3 saal ke exam papers ke repeated questions pehle solve karo—60–70% paper wahin se aata hai.\n3. **Active Doubt Clearing:** Class ke baad teacher ya topper dost se 2 doubts roz poochho.\n4. **Attendance Lock:** Jab tak percentage 75%+ na ho jaye, ek bhi class skip mat karo.`;
      } else {
        reply = `Tumhara track record kaafi achha chal raha hai ${firstName}! 🌟 Apne subject cards par **Marks %** update karte raho—agar kisi subject mein score 60% se neeche jayega toh main turant tumhare liye customized study roadmap bana dunga.`;
      }
    }
    // 4. TECHNICAL / ARCHITECTURE KNOWLEDGE OF CAMPUSCURB
    else if (
      q.includes('tech') ||
      q.includes('stack') ||
      q.includes('architecture') ||
      q.includes('database') ||
      q.includes('backend') ||
      q.includes('frontend') ||
      q.includes('kaise bana') ||
      q.includes('viva') ||
      q.includes('prisma')
    ) {
      reply = `**CampusCurb Technical Architecture (Viva-Ready Summary):**\n\n• **Frontend:** React.js 18 + Vite + Tailwind CSS + Lucide Icons, featuring a custom **Dark Glassmorphism** UI.\n• **Backend:** Node.js + Express.js REST API with **JWT (JSON Web Token)** stateless authentication & **bcryptjs** password hashing.\n• **Database:** PostgreSQL managed via **Prisma ORM** with relational models (\`User\`, \`StudentProfile\`, \`Subject\`, \`Attendance\`, \`Timetable\`, \`PgListing\`, \`RoommatePreference\`, \`RoommateRequest\`).\n• **Geo-Tagged QR Engine:** Generates time-bound JSON QR codes (\`qrcode.react\`), scans via WebRTC camera (\`html5-qrcode\`), captures HTML5 Geolocation GPS coordinates, and reverse-geocodes them via OpenStreetMap Nominatim.\n• **Admin Export:** Compiles relational attendance logs into `.xlsx` spreadsheets using SheetJS (\`xlsx\`).`;
    }
    // 5. QR ATTENDANCE HELP
    else if (q.includes('qr') || q.includes('location') || q.includes('gps') || q.includes('scan')) {
      reply = `**Geo-Tagged QR Attendance kaise kaam karta hai:**\n1. Kisi bhi subject card par **QR** button dabao—ek 15-minute valid QR code generate hoga.\n2. Topbar mein **Scan QR** dabakar camera se scan karo (ya demo button dabao).\n3. Browser tumhari GPS location detect karke attendance ke saath save karta hai, jo **Monthly Register** aur **Admin Excel Sheet** mein Google Maps link ke saath dikhti hai!`;
    }
    // 6. PG FINDER & ROOMMATE MATCHMAKER
    else if (q.includes('pg') || q.includes('flat') || q.includes('rent') || q.includes('roommate') || q.includes('match')) {
      reply = `CampusCurb ke living modules:\n• **Pincode Living Hub (PG Finder):** Area, max rent, room sharing type aur food inclusion ke filter ke saath zero-brokerage PGs dhoondho aur seedha owner se contact karo.\n• **Roommate Matchmaker:** Tumhare Sleep Schedule (25%), Study Habits (25%), Noise Tolerance (20%), Food (15%) aur Budget (15%) ke weighted algorithm se 0–100% compatibility score nikalta hai!`;
    }
    // 7. DEFAULT SMART RESPONSE
    else {
      reply = `Samajh gaya ${firstName}! Main **CampusCurb AI** hoon aur is poore platform ka guide hoon.\n\nTum mujhse ye sab poochh sakte ho:\n• *"Kya main aaj koi class bunk maar sakta hoon?"*\n• *"Mere marks kam hain, kaise improve karun?"*\n• *"CampusCurb ka tech stack aur architecture batao"*\n• *"QR location attendance kaise kaam karta hai?"*`;
    }

    res.json({ success: true, reply });
  } catch (error) {
    console.error('Chatbot error:', error);
    res.status(500).json({ success: false, message: 'Chatbot response error' });
  }
});

export default router;