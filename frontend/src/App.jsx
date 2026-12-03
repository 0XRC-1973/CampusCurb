import { API_BASE_URL } from './config';
import { useEffect, useState } from 'react';
import {
  Home, CalendarCheck, Users, Bell, BedDouble, ChevronRight, ShieldCheck,
  GraduationCap, Menu, Plus, ArrowUpRight, LogOut, Check, X, Trash2,
  CalendarDays, ShieldAlert, AlertTriangle, UserCircle, QrCode, Camera,
  Sparkles, Award
} from 'lucide-react';
import AuthPage from './components/AuthPage';
import MonthlyAttendance from './components/MonthlyAttendance';
import PgFinder from './components/PgFinder';
import RoommateFinder from './components/RoommateFinder';
import TimetableManager from './components/TimetableManager';
import AdminPanel from './components/AdminPanel';
import ProfilePage from './components/ProfilePage';
import { ShowClassQrModal, ScanQrModal } from './components/QrAttendanceModals';
import CampusChatbot from './components/CampusChatbot';
import ThreeBackground from './components/ThreeBackground';


const COLORS = ['green', 'orange', 'blue'];

function getInitials(name = 'Student') {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [active, setActive] = useState('Overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [overall, setOverall] = useState({ present: 0, total: 0, percentage: 0 });
  const [apiStatus, setApiStatus] = useState('Checking');

  // Notifications State
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  // QR Modals State
  const [qrSubject, setQrSubject] = useState(null);
  const [showScanner, setShowScanner] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];
  const [markDate, setMarkDate] = useState(todayStr);

  // Add Subject Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [subName, setSubName] = useState('');
  const [initPresent, setInitPresent] = useState('');
  const [initTotal, setInitTotal] = useState('');
  const [initMarks, setInitMarks] = useState('');
  const [savingSubject, setSavingSubject] = useState(false);

  async function fetchNotifications() {
    const token = localStorage.getItem('campuscurb_token');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      }
    } catch (err) {
      console.error('Notif error:', err);
    }
  }

  async function fetchAttendance() {
    const token = localStorage.getItem('campuscurb_token');
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setSubjects(data.subjects);
        setOverall(data.overall);
        fetchNotifications();
      }
    } catch (err) {
      console.error('Error loading attendance:', err);
    }
  }

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/health`)
      .then((r) => r.json())
      .then((data) => setApiStatus(data.success ? 'Connected' : 'Unavailable'))
      .catch(() => setApiStatus('Start backend'));

    const token = localStorage.getItem('campuscurb_token');
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    fetch(`${API_BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setUser(data.user);
          fetchAttendance();
        } else {
          localStorage.removeItem('campuscurb_token');
        }
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  function handleLogout() {
    localStorage.removeItem('campuscurb_token');
    setUser(null);
    setSubjects([]);
  }

  async function handleAddSubject(e) {
    e.preventDefault();
    if (!subName.trim()) return;
    setSavingSubject(true);
    const token = localStorage.getItem('campuscurb_token');

    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/subjects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: subName,
          initialPresent: Number(initPresent) || 0,
          initialTotal: Number(initTotal) || 0,
          marksPercent: initMarks !== '' ? Number(initMarks) : null
        })
      });
      const data = await res.json();
      if (data.success) {
        setSubName('');
        setInitPresent('');
        setInitTotal('');
        setInitMarks('');
        setShowAddModal(false);
        fetchAttendance();
      }
    } finally {
      setSavingSubject(false);
    }
  }

  async function handleUpdateMarks(subject) {
    const val = window.prompt(
      `${subject.name} ke current Marks / Score (%) enter karein (0–100):`,
      subject.marksPercent ?? ''
    );
    if (val === null) return;
    const token = localStorage.getItem('campuscurb_token');
    await fetch(`${API_BASE_URL}/api/attendance/subjects/${subject.id}/marks`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ marksPercent: val.trim() === '' ? null : Number(val) })
    });
    fetchAttendance();
  }

  async function handleMark(subjectId, status) {
    const token = localStorage.getItem('campuscurb_token');
    const res = await fetch(`${API_BASE_URL}/api/attendance/subjects/${subjectId}/mark`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status, date: markDate })
    });
    const data = await res.json();
    if (data.success) {
      fetchAttendance();
    }
  }

  async function handleDeleteSubject(subjectId) {
    const token = localStorage.getItem('campuscurb_token');
    const res = await fetch(`${API_BASE_URL}/api/attendance/subjects/${subjectId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      fetchAttendance();
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center">
        Loading CampusCurb...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onAuthSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          fetchAttendance();
        }}
      />
    );
  }

  const isSuperAdmin =
    user?.email?.toLowerCase().trim() === 'rimishsrivastava3@gmail.com';

  const nav = [
    { label: 'Overview', icon: Home },
    { label: 'Attendance', icon: CalendarCheck },
    { label: 'Timetable', icon: CalendarDays },
    { label: 'PG Finder', icon: BedDouble },
    { label: 'Roommate Finder', icon: Users },
    { label: 'My Profile', icon: UserCircle },
    ...(isSuperAdmin ? [{ label: 'Admin Panel', icon: ShieldAlert }] : [])
  ];

  const firstName = user.name.split(' ')[0];
  const initials = getInitials(user.name);
  const collegeText = user.studentProfile?.college || (user.role === 'LANDLORD' ? 'Landlord Account' : 'College not added');

  return (
    <div className="app-shell">
      <ThreeBackground />
      {/* Mobile Backdrop Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
        />
      )}

      <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="brand" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="brand-mark">C</div>
            <div><strong>CampusCurb</strong><span>STUDENT SURVIVAL OS</span></div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-slate-400 hover:text-white p-1"
            aria-label="Close Menu"
          >
            <X size={20} />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {nav.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${active === label ? 'active' : ''}`}
              onClick={() => {
                setActive(label);
                setMobileMenuOpen(false);
              }}
            >
              <Icon size={18} /> <span>{label}</span>
              {active === label && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="verified-card">
            <ShieldCheck size={18} />
            <div>
              <b>{user.emailVerified ? 'Verified Student' : 'Standard Account'}</b>
              <small>{user.emailVerified ? 'College email verified' : 'Verify via Admin Panel'}</small>
            </div>
          </div>
          <div className="profile-mini" onClick={() => setActive('My Profile')} style={{ cursor: 'pointer' }}>
            <div className="avatar" style={{ overflow: 'hidden' }}>
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                initials
              )}
            </div>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <b style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.name}
              </b>
              <small>{collegeText}</small>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleLogout();
              }}
              title="Logout"
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button
  type="button"
  onClick={() => setMobileMenuOpen(true)}
  className="mobile-brand"
  style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
>
  <Menu size={22} /> CampusCurb
</button>
          <div className="breadcrumb">Workspace <span>/</span> {active}</div>
          <div className="top-actions" style={{ position: 'relative' }}>
            <button
              onClick={() => setShowScanner(true)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Camera size={14} /> Scan QR
            </button>

            <span className={`api-pill ${apiStatus === 'Connected' ? 'ok' : ''}`}><i /> API: {apiStatus}</span>

            <button
              className="icon-button"
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              style={{ position: 'relative' }}
              title="Smart Bunk & Performance Notifications"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute', top: '-4px', right: '-4px',
                    background: '#ef4444', color: 'white', fontSize: '10px',
                    fontWeight: 'bold', borderRadius: '999px', padding: '1px 5px'
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Smart Notifications Dropdown (Safe Bunk + Motivation Alerts) */}
            {showNotifMenu && (
              <div className="absolute right-0 top-12 w-96 max-w-[90vw] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-4 z-50">
                <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-800">
                  <span className="font-bold text-sm text-white flex items-center gap-1.5">
                    <Sparkles size={15} className="text-emerald-400" /> Smart Bunk & Study Coach
                  </span>
                  <button onClick={() => setShowNotifMenu(false)} className="text-slate-400 hover:text-white">
                    <X size={15} />
                  </button>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">
                    Abhi koi alert nahi hai. Subjects mein attendance aur marks add karein!
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-72 overflow-y-auto">
                    {notifications.map((n) => {
                      const isBunk = n.type === 'BUNK';
                      return (
                        <div
                          key={n.id}
                          className={`p-3 rounded-xl border text-xs ${
                            isBunk
                              ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-100'
                              : 'bg-amber-950/50 border-amber-500/40 text-amber-100'
                          }`}
                        >
                          <div className="font-bold flex items-center gap-1.5">
                            {isBunk ? (
                              <Sparkles size={14} className="text-emerald-400 shrink-0" />
                            ) : (
                              <AlertTriangle size={14} className="text-amber-400 shrink-0" />
                            )}
                            <span>{n.title}</span>
                          </div>
                          <p className="mt-1.5 leading-relaxed opacity-90">{n.message}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <button
              onClick={() => setActive('My Profile')}
              className="avatar"
              title="Open My Profile"
              style={{ cursor: 'pointer', border: 'none', overflow: 'hidden', padding: 0 }}
            >
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                initials
              )}
            </button>
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><GraduationCap size={15} /> {collegeText.toUpperCase()}</div>
              <h1>{active === 'Overview' ? `Welcome back, ${firstName}.` : active}</h1>
              <p>One place to manage college life, find your space, and stay attendance-safe.</p>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => setShowScanner(true)}
                className="px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-900/70 hover:bg-slate-800 text-slate-100 text-sm font-semibold flex items-center gap-2"
              >
                <QrCode size={17} /> QR Attendance
              </button>
              <button className="primary-button" onClick={() => setShowAddModal(true)}>
                <Plus size={17} /> Add Subject
              </button>
            </div>
          </section>

          {active === 'Overview' || active === 'Attendance' ? (
            <>
              <section className="hero-card">
                <div className="hero-copy">
                  <div className="hero-tag">ATTENDANCE & PERFORMANCE SAFEZONE</div>
                  <h2>Know your margin.<br />Stay exam-ready.</h2>
                  <p>Track every subject, store marks, get smart safe-bunk alerts, and chat with CampusCurb AI.</p>
                  <button className="hero-button" onClick={() => setActive('Attendance')}>
                    View monthly register <ArrowUpRight size={16} />
                  </button>
                </div>
                <div className="hero-stat">
                  <div className="ring">
                    <div>
                      <strong>{overall.total > 0 ? `${overall.percentage}%` : '--'}</strong>
                      <small>OVERALL</small>
                    </div>
                  </div>
                  <span>{overall.present}/{overall.total} total classes attended</span>
                </div>
                <div className="hero-decoration">75%</div>
              </section>

              <section className="section-heading">
                <div>
                  <h3>Attendance & Performance snapshot</h3>
                  <p>Subject-wise attendance, marks %, smart bunk alerts, and study guidance</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    Mark for date:
                    <input
                      type="date"
                      value={markDate}
                      onChange={(e) => setMarkDate(e.target.value)}
                      style={{
                        borderRadius: '8px',
                        padding: '4px 8px',
                        fontSize: '12px'
                      }}
                    />
                  </label>
                  <button className="text-button" onClick={() => setShowAddModal(true)}>
                    + Add subject <ChevronRight size={16} />
                  </button>
                </div>
              </section>

              {subjects.length === 0 ? (
                <section className="placeholder-panel">
                  <div className="placeholder-icon"><CalendarCheck size={26} /></div>
                  <h2>No subjects added yet.</h2>
                  <p>Apne college ke subjects aur marks add karo — system khud batayega ki kab bunk safe hai aur kab padhai boost karni hai!</p>
                  <button className="primary-button" onClick={() => setShowAddModal(true)} style={{ marginTop: '12px' }}>
                    <Plus size={17} /> Add Your First Subject
                  </button>
                </section>
              ) : (
                <section className="subject-grid">
                  {subjects.map((s, idx) => {
                    const color = COLORS[idx % COLORS.length];
                    return (
                      <article className="subject-card" key={s.id}>
                        <div className="card-top">
                          <span className={`subject-icon ${color}`}><CalendarCheck size={18} /></span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <button
                              onClick={() => handleUpdateMarks(s)}
                              title="Add or Edit Marks %"
                              style={{
                                display: 'flex', alignItems: 'center', gap: '4px',
                                background: 'rgba(99, 102, 241, 0.16)', border: '1px solid rgba(99, 102, 241, 0.35)',
                                borderRadius: '8px', padding: '3px 8px', fontSize: '11px',
                                fontWeight: '600', color: '#a5b4fc', cursor: 'pointer'
                              }}
                            >
                              <Award size={12} /> {s.marksPercent !== null ? `Marks: ${s.marksPercent}%` : '+ Marks'}
                            </button>
                            <button
                              onClick={() => setQrSubject(s)}
                              title="Show Class QR Code"
                              style={{
                                display: 'flex', alignItems: 'center', gap: '4px',
                                background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)',
                                borderRadius: '8px', padding: '3px 8px', fontSize: '11px',
                                fontWeight: '600', color: '#f8fafc', cursor: 'pointer'
                              }}
                            >
                              <QrCode size={13} /> QR
                            </button>
                            <button
                              onClick={() => handleDeleteSubject(s.id)}
                              title="Delete Subject"
                              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>

                        <h4>{s.name}</h4>
                        <div className="attendance-number">{s.percentage}<small>%</small></div>
                        <div className="progress"><span style={{ width: `${Math.min(s.percentage, 100)}%` }} /></div>
                        <div className="card-foot">
                          <span>{s.present}/{s.total} classes</span>
                          <b className={s.percentage >= s.targetPercent ? 'safe' : 'risk'}>
                            {s.total === 0
                              ? 'No classes yet'
                              : s.percentage >= s.targetPercent
                              ? `${s.safeBunks} safe skips`
                              : `Attend next ${s.required}`}
                          </b>
                        </div>

                        {/* Smart Bunk / Motivation Micro-Banner */}
                        <div
                          style={{
                            marginTop: '10px',
                            padding: '8px 10px',
                            borderRadius: '10px',
                            fontSize: '11px',
                            lineHeight: 1.4,
                            background:
                              s.coachStatus === 'BUNK_READY'
                                ? 'rgba(16, 185, 129, 0.14)'
                                : s.coachStatus === 'NEEDS_BOOST'
                                ? 'rgba(245, 158, 11, 0.14)'
                                : 'rgba(255, 255, 255, 0.04)',
                            border:
                              s.coachStatus === 'BUNK_READY'
                                ? '1px solid rgba(16, 185, 129, 0.35)'
                                : s.coachStatus === 'NEEDS_BOOST'
                                ? '1px solid rgba(245, 158, 11, 0.35)'
                                : '1px solid rgba(255, 255, 255, 0.08)',
                            color:
                              s.coachStatus === 'BUNK_READY'
                                ? '#6ee7b7'
                                : s.coachStatus === 'NEEDS_BOOST'
                                ? '#fcd34d'
                                : '#94a3b8'
                          }}
                        >
                          {s.coachAdvice}
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '12px' }}>
                          <button
                            onClick={() => handleMark(s.id, 'PRESENT')}
                            className="small-button"
                            style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                              background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', borderColor: 'rgba(16, 185, 129, 0.3)'
                            }}
                          >
                            <Check size={14} /> Present
                          </button>
                          <button
                            onClick={() => handleMark(s.id, 'ABSENT')}
                            className="small-button"
                            style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px',
                              background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.3)'
                            }}
                          >
                            <X size={14} /> Absent
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </section>
              )}

              {active === 'Attendance' && (
                <MonthlyAttendance subjects={subjects} onRecordChanged={fetchAttendance} />
              )}
            </>
          ) : active === 'Timetable' ? (
            <TimetableManager subjects={subjects} />
          ) : active === 'PG Finder' ? (
            <PgFinder user={user} />
          ) : active === 'Roommate Finder' ? (
            <RoommateFinder />
          ) : active === 'My Profile' ? (
            <ProfilePage user={user} onUserUpdated={(updated) => setUser(updated)} />
          ) : active === 'Admin Panel' && isSuperAdmin ? (
            <AdminPanel />
          ) : (
            <div className="placeholder-panel">
              <div className="placeholder-icon"><ShieldAlert size={26} /></div>
              <h2>Access Denied</h2>
              <p>Admin Panel is strictly restricted to the Super Admin.</p>
            </div>
          )}
          

          <section className="bottom-grid">
            <article className="info-card"><div className="info-icon mint"><Home size={19} /></div><div><b>Pincode Living Hub</b><p>Verified student PGs and flats, without broker confusion.</p><button onClick={() => setActive('PG Finder')}>Explore living <ChevronRight size={15} /></button></div></article>
            <article className="info-card"><div className="info-icon lavender"><Users size={19} /></div><div><b>Roommate Matchmaker</b><p>Find people who fit your lifestyle and study routine.</p><button onClick={() => setActive('Roommate Finder')}>Find a match <ChevronRight size={15} /></button></div></article>
          </section>
          <footer>CampusCurb · Built for student life <span>Smart Coach & AI Assistant Live</span></footer>
        </div>
      </main>

      {/* FLOATING CAMPUSCURB AI CHATBOT */}
      <CampusChatbot user={user} />

      {/* SHOW CLASS QR MODAL */}
      {qrSubject && (
        <ShowClassQrModal
          subject={qrSubject}
          onClose={() => setQrSubject(null)}
          onAttendanceMarked={fetchAttendance}
        />
      )}

      {/* SCAN QR MODAL */}
      {showScanner && (
        <ScanQrModal
          onClose={() => setShowScanner(false)}
          onAttendanceMarked={fetchAttendance}
        />
      )}

      {/* ADD SUBJECT MODAL (With Marks %) */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white">Add Subject & Performance</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddSubject} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Subject Name</label>
                <input
                  type="text"
                  required
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  placeholder="e.g. Mathematics, Physics, DSA Lab"
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Attended</label>
                  <input
                    type="number"
                    min="0"
                    value={initPresent}
                    onChange={(e) => setInitPresent(e.target.value)}
                    placeholder="e.g. 18"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Total Held</label>
                  <input
                    type="number"
                    min="0"
                    value={initTotal}
                    onChange={(e) => setInitTotal(e.target.value)}
                    placeholder="e.g. 20"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Marks %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={initMarks}
                    onChange={(e) => setInitMarks(e.target.value)}
                    placeholder="e.g. 85"
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-sm text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSubject}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
                >
                  {savingSubject ? 'Saving...' : 'Save Subject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;