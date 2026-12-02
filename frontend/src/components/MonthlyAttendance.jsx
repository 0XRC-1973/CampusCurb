import { API_BASE_URL } from '../config';
import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, XCircle, Trash2, Filter, Check, X, MapPin } from 'lucide-react';

export default function MonthlyAttendance({ subjects, onRecordChanged }) {
  const now = new Date();
  const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const [selectedMonth, setSelectedMonth] = useState(defaultMonth);
  const [selectedSubject, setSelectedSubject] = useState('ALL');
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState({ present: 0, absent: 0, total: 0 });
  const [loading, setLoading] = useState(false);

  // Clicked date in calendar (e.g. "2026-12-01")
  const [clickedDate, setClickedDate] = useState(null);
  const [quickSubjectId, setQuickSubjectId] = useState('');
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    if (subjects.length > 0 && !quickSubjectId) {
      setQuickSubjectId(subjects[0].id);
    }
  }, [subjects]);

  async function loadHistory() {
    const token = localStorage.getItem('campuscurb_token');
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/attendance/history?month=${selectedMonth}&subjectId=${selectedSubject}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await res.json();
      if (data.success) {
        setRecords(data.records);
        setSummary(data.summary);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, [selectedMonth, selectedSubject, subjects]);

  async function handleQuickMark(status) {
    if (!clickedDate || !quickSubjectId) return;
    setMarking(true);
    const token = localStorage.getItem('campuscurb_token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/attendance/subjects/${quickSubjectId}/mark`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status, date: clickedDate })
      });
      const data = await res.json();
      if (data.success) {
        loadHistory();
        if (onRecordChanged) onRecordChanged();
      }
    } finally {
      setMarking(false);
    }
  }

  async function handleDeleteRecord(recordId) {
    const token = localStorage.getItem('campuscurb_token');
    const res = await fetch(`${API_BASE_URL}/api/attendance/records/${recordId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      loadHistory();
      if (onRecordChanged) onRecordChanged();
    }
  }

  const [yearNum, monthNum] = selectedMonth.split('-').map(Number);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
  const firstDayOfWeek = new Date(yearNum, monthNum - 1, 1).getDay();

  const dayMap = {};
  records.forEach((rec) => {
    const d = new Date(rec.date).getDate();
    if (!dayMap[d]) dayMap[d] = [];
    dayMap[d].push(rec);
  });

  const monthPct = summary.total > 0 ? ((summary.present / summary.total) * 100).toFixed(1) : '0.0';

  function handleDayClick(day) {
    const formatted = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setClickedDate(formatted);
    if (selectedSubject !== 'ALL') {
      setQuickSubjectId(selectedSubject);
    }
  }

  return (
    <section className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Calendar size={20} className="text-emerald-600" /> Monthly Attendance Register
          </h3>
          <p className="text-sm text-slate-500">Calendar ki kisi bhi date par click karke seedha attendance mark karein</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Filter size={15} className="text-slate-400" />
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="bg-transparent text-sm font-medium text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => {
              setSelectedMonth(e.target.value);
              setClickedDate(null);
            }}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Quick Mark Bar when a calendar date is clicked */}
      {clickedDate && subjects.length > 0 && (
        <div className="mt-4 p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Selected Date</span>
            <div className="text-sm font-bold text-slate-900">
              {new Date(clickedDate + 'T00:00:00').toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'long',
                year: 'numeric'
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={quickSubjectId}
              onChange={(e) => setQuickSubjectId(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-800 focus:outline-none"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <button
              disabled={marking}
              onClick={() => handleQuickMark('PRESENT')}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1"
            >
              <Check size={14} /> Mark Present
            </button>

            <button
              disabled={marking}
              onClick={() => handleQuickMark('ABSENT')}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1"
            >
              <X size={14} /> Mark Absent
            </button>

            <button
              onClick={() => setClickedDate(null)}
              className="p-1.5 text-slate-500 hover:text-slate-800"
              title="Close"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Monthly Summary Strip */}
      <div className="grid grid-cols-3 gap-4 my-5">
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-100">
          <div className="text-xs font-medium text-emerald-700">Present This Month</div>
          <div className="text-xl font-bold text-emerald-900 mt-0.5">{summary.present} classes</div>
        </div>
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100">
          <div className="text-xs font-medium text-rose-700">Absent This Month</div>
          <div className="text-xl font-bold text-rose-900 mt-0.5">{summary.absent} classes</div>
        </div>
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="text-xs font-medium text-slate-600">Monthly Percentage</div>
          <div className="text-xl font-bold text-slate-900 mt-0.5">{monthPct}%</div>
        </div>
      </div>

      {/* Calendar Grid + Detailed Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Clickable Visual Calendar */}
        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50/50">
          <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
              <div key={`empty-${idx}`} className="h-12" />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dayRecords = dayMap[day] || [];
              const dateStr = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = clickedDate === dateStr;

              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => handleDayClick(day)}
                  className={`h-12 rounded-lg border p-1 flex flex-col justify-between text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/30'
                      : dayRecords.length > 0
                      ? 'bg-white border-slate-300 hover:border-emerald-400'
                      : 'bg-transparent border-slate-200/70 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-700">{day}</span>
                  <div className="flex flex-wrap gap-1">
                    {dayRecords.map((r) => (
                      <span
                        key={r.id}
                        title={`${r.subjectName}: ${r.status}`}
                        className={`w-2 h-2 rounded-full ${
                          r.status === 'PRESENT' ? 'bg-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Present
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Absent
              </span>
            </div>
            <span className="text-[11px] text-slate-400">Click any date to mark</span>
          </div>
        </div>

        {/* Right: Date-wise Class Log with Location Column */}
        <div className="border border-slate-200 rounded-xl p-4 max-h-80 overflow-y-auto">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Class-by-Class History ({records.length})
          </h4>
          {loading ? (
            <p className="text-sm text-slate-500">Loading records...</p>
          ) : records.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              Is mahine ke liye koi attendance record nahi mila.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                    <th className="py-2 pr-2">Subject & Date</th>
                    <th className="py-2 px-2">Location</th>
                    <th className="py-2 px-2">Status</th>
                    <th className="py-2 pl-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((rec) => {
                    const formattedDate = new Date(rec.date).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    });
                    const hasCoords = rec.latitude !== null && rec.longitude !== null;
                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/80">
                        <td className="py-2.5 pr-2">
                          <div className="font-semibold text-slate-800">{rec.subjectName}</div>
                          <div className="text-[11px] text-slate-500">{formattedDate}</div>
                        </td>
                        <td className="py-2.5 px-2">
                          {rec.locationLabel ? (
                            hasCoords ? (
                              <a
                                href={`https://www.google.com/maps?q=${rec.latitude},${rec.longitude}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-emerald-700 hover:underline font-medium"
                                title="Open on Google Maps"
                              >
                                <MapPin size={12} className="shrink-0" />
                                <span className="max-w-[130px] truncate">{rec.locationLabel}</span>
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-slate-600">
                                <MapPin size={12} className="shrink-0" /> {rec.locationLabel}
                              </span>
                            )
                          ) : (
                            <span className="text-slate-400">Manual entry</span>
                          )}
                        </td>
                        <td className="py-2.5 px-2">
                          <span
                            className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-md ${
                              rec.status === 'PRESENT'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {rec.status === 'PRESENT' ? <CheckCircle2 size={11} /> : <XCircle size={11} />}
                            {rec.status}
                          </span>
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          <button
                            onClick={() => handleDeleteRecord(rec.id)}
                            title="Delete entry"
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}