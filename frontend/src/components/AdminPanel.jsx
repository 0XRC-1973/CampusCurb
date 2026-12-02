import { API_BASE_URL } from '../config';
import { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import {
  ShieldCheck, Users, BedDouble, Trash2, CheckCircle2,
  AlertCircle, FileSpreadsheet, Download, Search, MapPin
} from 'lucide-react';

export default function AdminPanel() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attFilter, setAttFilter] = useState('');

  async function loadAdminData() {
    const token = localStorage.getItem('campuscurb_token');
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const json = await res.json();
      if (json.success) setData(json);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function toggleVerifyUser(userId) {
    const token = localStorage.getItem('campuscurb_token');
    await fetch(`${API_BASE_URL}/api/admin/users/${userId}/verify`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` }
    });
    loadAdminData();
  }

  async function toggleVerifyPg(pgId) {
    const token = localStorage.getItem('campuscurb_token');
    await fetch(`${API_BASE_URL}/api/admin/pg/${pgId}/verify`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` }
    });
    loadAdminData();
  }

  async function deletePg(pgId) {
    const token = localStorage.getItem('campuscurb_token');
    await fetch(`${API_BASE_URL}/api/admin/pg/${pgId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    loadAdminData();
  }

  if (loading || !data) {
    return <div className="text-center py-12 text-slate-500 text-sm">Loading Admin Dashboard...</div>;
  }

  const { stats, users, pgListings, attendanceRecords = [] } = data;

  const filteredAttendance = attendanceRecords.filter((row) => {
    if (!attFilter.trim()) return true;
    const q = attFilter.toLowerCase();
    return (
      row.studentName.toLowerCase().includes(q) ||
      row.studentEmail.toLowerCase().includes(q) ||
      row.subjectName.toLowerCase().includes(q) ||
      row.college.toLowerCase().includes(q) ||
      row.location.toLowerCase().includes(q)
    );
  });

  // Export Master Attendance Sheet to .xlsx Excel File
  function handleExportExcel() {
    const rows = filteredAttendance.map((r, index) => ({
      'S.No': index + 1,
      'Student Name': r.studentName,
      'Email': r.studentEmail,
      'College': r.college,
      'Course': r.course,
      'Subject': r.subjectName,
      'Date': new Date(r.date).toLocaleDateString('en-IN'),
      'Time': new Date(r.date).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      'Status': r.status,
      'Location': r.location,
      'Coordinates': r.latitude && r.longitude ? `${r.latitude}, ${r.longitude}` : 'N/A'
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Master_Attendance');
    XLSX.writeFile(workbook, `CampusCurb_Attendance_${new Date().toISOString().split('T')[0]}.xlsx`);
  }

  return (
    <div className="space-y-6">
      {/* Platform KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Total Users</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalUsers}</div>
          <div className="text-xs text-emerald-600 mt-1">
            {stats.totalStudents} Students · {stats.totalLandlords} Landlords
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Attendance Logs</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalAttendanceLogs}</div>
          <div className="text-xs text-emerald-600 mt-1">All students combined</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">PG / Flat Listings</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalPgs}</div>
          <div className="text-xs text-slate-400 mt-1">Active listings</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="text-xs font-semibold text-slate-500">Roommate Connections</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalRequests}</div>
          <div className="text-xs text-slate-400 mt-1">Match requests sent</div>
        </div>
      </section>

      {/* MASTER ATTENDANCE EXCEL SHEET */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet size={19} className="text-emerald-600" /> Master Attendance Sheet (All Students)
            </h3>
            <p className="text-xs text-slate-500">
              Saare students ki QR aur manual attendance ek spreadsheet view mein — Excel (.xlsx) mein download karein
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={attFilter}
                onChange={(e) => setAttFilter(e.target.value)}
                placeholder="Filter student, subject, location..."
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              onClick={handleExportExcel}
              disabled={filteredAttendance.length === 0}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition"
            >
              <Download size={14} /> Export Excel (.xlsx)
            </button>
          </div>
        </div>

        {/* Spreadsheet-style bordered grid */}
        <div className="overflow-x-auto border border-slate-300 rounded-xl max-h-96">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-700 font-bold sticky top-0 z-10">
              <tr>
                <th className="border-b border-r border-slate-300 px-3 py-2.5 bg-slate-200/70">#</th>
                <th className="border-b border-r border-slate-300 px-3 py-2.5">Student Name</th>
                <th className="border-b border-r border-slate-300 px-3 py-2.5">College</th>
                <th className="border-b border-r border-slate-300 px-3 py-2.5">Subject</th>
                <th className="border-b border-r border-slate-300 px-3 py-2.5">Date & Time</th>
                <th className="border-b border-r border-slate-300 px-3 py-2.5">Location</th>
                <th className="border-b border-slate-300 px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredAttendance.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-8 text-slate-400">
                    Koi attendance record nahi mila.
                  </td>
                </tr>
              ) : (
                filteredAttendance.map((row, idx) => {
                  const dt = new Date(row.date);
                  const dateStr = dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
                  const timeStr = dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
                  const hasCoords = row.latitude !== null && row.longitude !== null;

                  return (
                    <tr key={row.id} className="hover:bg-emerald-50/40 even:bg-slate-50/50">
                      <td className="border-b border-r border-slate-200 px-3 py-2 font-mono text-slate-500 bg-slate-50">
                        {idx + 1}
                      </td>
                      <td className="border-b border-r border-slate-200 px-3 py-2">
                        <div className="font-semibold text-slate-900">{row.studentName}</div>
                        <div className="text-[11px] text-slate-500">{row.studentEmail}</div>
                      </td>
                      <td className="border-b border-r border-slate-200 px-3 py-2 text-slate-700">
                        {row.college}
                      </td>
                      <td className="border-b border-r border-slate-200 px-3 py-2 font-semibold text-slate-800">
                        {row.subjectName}
                      </td>
                      <td className="border-b border-r border-slate-200 px-3 py-2 text-slate-600 whitespace-nowrap">
                        {dateStr} · {timeStr}
                      </td>
                      <td className="border-b border-r border-slate-200 px-3 py-2">
                        {hasCoords ? (
                          <a
                            href={`https://www.google.com/maps?q=${row.latitude},${row.longitude}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-medium"
                          >
                            <MapPin size={12} /> {row.location}
                          </a>
                        ) : (
                          <span className="text-slate-500">{row.location}</span>
                        )}
                      </td>
                      <td className="border-b border-slate-200 px-3 py-2">
                        <span
                          className={`font-bold px-2 py-0.5 rounded-md ${
                            row.status === 'PRESENT'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* User Verification Management */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <Users size={18} className="text-emerald-600" /> Registered Users & Student ID Verification
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-400 uppercase">
                <th className="py-2.5">Name</th>
                <th className="py-2.5">Email</th>
                <th className="py-2.5">Role</th>
                <th className="py-2.5">College</th>
                <th className="py-2.5">Status</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 font-semibold text-slate-800">{u.name}</td>
                  <td className="py-3 text-slate-600 text-xs">{u.email}</td>
                  <td className="py-3">
                    <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-medium">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-slate-500">{u.studentProfile?.college || '—'}</td>
                  <td className="py-3">
                    {u.emailVerified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        <CheckCircle2 size={12} /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                        <AlertCircle size={12} /> Pending
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => toggleVerifyUser(u.id)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700"
                    >
                      {u.emailVerified ? 'Revoke' : 'Verify Student'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* PG Moderation */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
          <BedDouble size={18} className="text-emerald-600" /> PG Listings Moderation
        </h3>
        {pgListings.length === 0 ? (
          <p className="text-xs text-slate-400">No PG listings to moderate.</p>
        ) : (
          <div className="space-y-2.5">
            {pgListings.map((pg) => (
              <div
                key={pg.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    {pg.title}
                    {pg.verified && (
                      <span className="text-[11px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        Verified
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500">
                    ₹{pg.monthlyRent}/mo · {pg.address}, {pg.city} · Owner: {pg.landlord?.name}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleVerifyPg(pg.id)}
                    className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1"
                  >
                    <ShieldCheck size={14} /> {pg.verified ? 'Unverify' : 'Verify'}
                  </button>
                  <button
                    onClick={() => deletePg(pg.id)}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100"
                    title="Delete Listing"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}