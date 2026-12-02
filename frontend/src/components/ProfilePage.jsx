import { API_BASE_URL } from '../config';
import { useState, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  User, Mail, Building2, BookOpen, Phone, ShieldCheck, Save,
  GraduationCap, CheckCircle2, Camera, Trash2
} from 'lucide-react';

// Helper: Resize & compress image on client before saving
function compressImage(file, maxSize = 260) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage({ user, onUserUpdated }) {
  const [form, setForm] = useState({
    name: user.name || '',
    college: user.studentProfile?.college || '',
    course: user.studentProfile?.course || '',
    studyYear: user.studentProfile?.studyYear || 1,
    phone: user.studentProfile?.phone || user.landlordProfile?.phone || '',
    avatarUrl: user.avatarUrl || ''
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const fileInputRef = useRef(null);

  async function handlePhotoSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file);
      setForm((prev) => ({ ...prev, avatarUrl: compressed }));
    } catch {
      alert('Photo process karne mein problem aayi, doosri image try karein.');
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    const token = localStorage.getItem('campuscurb_token');

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.success) {
        onUserUpdated(data.user);
        setSavedMsg('Profile aur photo successfully update ho gayi!');
        setTimeout(() => setSavedMsg(''), 3000);
      }
    } finally {
      setSaving(false);
    }
  }

  const initials = (form.name || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const studentQrValue = JSON.stringify({
    app: 'CAMPUSCURB_ID',
    userId: user.id,
    name: form.name,
    email: user.email,
    college: form.college
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Digital Student ID Card */}
      <section className="lg:col-span-5">
        <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl border border-slate-800 relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 font-extrabold flex items-center justify-center">
                C
              </div>
              <div>
                <div className="text-sm font-bold tracking-wide">CampusCurb</div>
                <div className="text-[10px] text-emerald-400 uppercase tracking-widest">
                  Digital Campus Pass
                </div>
              </div>
            </div>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                user.emailVerified
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              }`}
            >
              <ShieldCheck size={13} /> {user.emailVerified ? 'Verified' : 'Standard'}
            </span>
          </div>

          <div className="flex items-center gap-4 mb-6">
            {/* Profile Photo or Initials */}
            <div
              onClick={() => fileInputRef.current?.click()}
              title="Click to change photo"
              className="w-20 h-20 rounded-2xl bg-emerald-500 text-slate-950 font-extrabold text-xl flex items-center justify-center shrink-0 overflow-hidden border-2 border-emerald-400/50 cursor-pointer relative group"
            >
              {form.avatarUrl ? (
                <img src={form.avatarUrl} alt={form.name} className="w-full h-full object-cover" />
              ) : (
                initials
              )}
              <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                <Camera size={20} />
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white">{form.name}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
              <span className="inline-block mt-1.5 text-[11px] font-semibold bg-slate-800 text-emerald-400 px-2.5 py-0.5 rounded-md">
                {user.role}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 text-xs bg-slate-950/70 p-4 rounded-2xl border border-slate-800 mb-6">
            <div className="flex justify-between">
              <span className="text-slate-400">College / Institute</span>
              <span className="font-semibold text-slate-200 text-right max-w-[60%]">
                {form.college || 'Not added'}
              </span>
            </div>
            {user.role === 'STUDENT' && (
              <>
                <div className="flex justify-between">
                  <span className="text-slate-400">Course</span>
                  <span className="font-semibold text-slate-200">{form.course || 'Not added'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Academic Year</span>
                  <span className="font-semibold text-slate-200">Year {form.studyYear}</span>
                </div>
              </>
            )}
            <div className="flex justify-between">
              <span className="text-slate-400">Phone</span>
              <span className="font-semibold text-slate-200">{form.phone || 'Not added'}</span>
            </div>
          </div>

          {/* Student Unique QR Identity */}
          <div className="flex items-center justify-between bg-white text-slate-900 p-3.5 rounded-2xl">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-900">
                Student QR Identity
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                PG check-in & campus verification ke liye scan karein
              </p>
              <div className="text-[10px] font-mono text-slate-400 mt-1">ID: {user.id.slice(0, 12)}...</div>
            </div>
            <div className="p-1.5 bg-white rounded-xl border border-slate-200 shrink-0">
              <QRCodeSVG value={studentQrValue} size={74} />
            </div>
          </div>
        </div>
      </section>

      {/* Right: Edit Profile Form */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="mb-5">
          <h3 className="text-lg font-bold text-slate-900">Edit Profile & Photo</h3>
          <p className="text-sm text-slate-500">
            Apni profile photo aur college details update karein — ye poore dashboard par dikhengi
          </p>
        </div>

        {savedMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
            <CheckCircle2 size={16} /> {savedMsg}
          </div>
        )}

        {/* Photo Upload Bar */}
        <div className="mb-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-bold flex items-center justify-center overflow-hidden shrink-0">
              {form.avatarUrl ? (
                <img src={form.avatarUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                initials
              )}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900">Profile Photo</div>
              <div className="text-xs text-slate-500">JPG, PNG ya WebP (Auto-optimized)</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoSelect}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Camera size={14} /> {form.avatarUrl ? 'Change Photo' : 'Upload Photo'}
            </button>
            {form.avatarUrl && (
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, avatarUrl: '' }))}
                className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-1"
              >
                <Trash2 size={14} /> Remove
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email (Read-only)</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="email"
                  disabled
                  value={user.email}
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-sm text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {user.role === 'STUDENT' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">College / University Name</label>
                <div className="relative">
                  <Building2 size={16} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={form.college}
                    onChange={(e) => setForm({ ...form, college: e.target.value })}
                    placeholder="e.g. Accurate Institute of Management and Technology"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Course / Branch</label>
                  <div className="relative">
                    <BookOpen size={16} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      value={form.course}
                      onChange={(e) => setForm({ ...form, course: e.target.value })}
                      placeholder="e.g. B.Tech CSE"
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Study Year</label>
                  <div className="relative">
                    <GraduationCap size={16} className="absolute left-3 top-3 text-slate-400" />
                    <select
                      value={form.studyYear}
                      onChange={(e) => setForm({ ...form, studyYear: Number(e.target.value) })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
                    >
                      <option value={1}>1st Year</option>
                      <option value={2}>2nd Year</option>
                      <option value={3}>3rd Year</option>
                      <option value={4}>4th Year</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
            <div className="relative">
              <Phone size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button type="submit" disabled={saving} className="primary-button">
              <Save size={16} /> {saving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}