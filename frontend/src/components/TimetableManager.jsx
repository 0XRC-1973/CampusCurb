import { API_BASE_URL } from '../config';
import { useEffect, useState } from 'react';
import { Clock, Plus, Trash2, MapPin, CalendarDays } from 'lucide-react';

const DAYS = [
  { id: 1, label: 'Monday' },
  { id: 2, label: 'Tuesday' },
  { id: 3, label: 'Wednesday' },
  { id: 4, label: 'Thursday' },
  { id: 5, label: 'Friday' },
  { id: 6, label: 'Saturday' }
];

export default function TimetableManager({ subjects }) {
  const [slots, setSlots] = useState([]);
  const [subjectId, setSubjectId] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('10:30');
  const [room, setRoom] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (subjects.length > 0 && !subjectId) {
      setSubjectId(subjects[0].id);
    }
  }, [subjects]);

  async function loadTimetable() {
    const token = localStorage.getItem('campuscurb_token');
    if (!token) return;
    const res = await fetch(`${API_BASE_URL}/api/timetable`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) setSlots(data.slots);
  }

  useEffect(() => {
    loadTimetable();
  }, []);

  async function handleAddSlot(e) {
    e.preventDefault();
    if (!subjectId) return;
    setSaving(true);
    const token = localStorage.getItem('campuscurb_token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/timetable`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ subjectId, dayOfWeek, startTime, endTime, room })
      });
      const data = await res.json();
      if (data.success) {
        setRoom('');
        loadTimetable();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSlot(id) {
    const token = localStorage.getItem('campuscurb_token');
    const res = await fetch(`${API_BASE_URL}/api/timetable/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) loadTimetable();
  }

  return (
    <div className="space-y-6">
      {/* Add Class Slot Form */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CalendarDays size={20} className="text-emerald-600" /> Weekly Class Timetable
          </h2>
          <p className="text-sm text-slate-500">Apna Monday–Saturday class schedule set karein</p>
        </div>

        {subjects.length === 0 ? (
          <p className="text-sm text-amber-700 bg-amber-50 p-3 rounded-xl border border-amber-200">
            Timetable banane se pehle kam se kam ek Subject add karein (top-right "+ Add Subject" button se).
          </p>
        ) : (
          <form onSubmit={handleAddSlot} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Day</label>
              <select
                value={dayOfWeek}
                onChange={(e) => setDayOfWeek(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              >
                {DAYS.map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Subject</label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Room / Lab</label>
              <input
                type="text"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="e.g. Lab 302"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="primary-button justify-center py-2.5"
            >
              <Plus size={16} /> {saving ? 'Adding...' : 'Add Class'}
            </button>
          </form>
        )}
      </section>

      {/* Day-wise Timetable Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {DAYS.map((day) => {
          const daySlots = slots.filter((s) => s.dayOfWeek === day.id);
          return (
            <div key={day.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100">
                <h3 className="font-bold text-slate-900 text-sm">{day.label}</h3>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                  {daySlots.length} classes
                </span>
              </div>

              {daySlots.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No classes scheduled</p>
              ) : (
                <div className="space-y-2">
                  {daySlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-sm text-slate-800">{slot.subject.name}</div>
                        <div className="text-xs text-slate-500 flex items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1">
                            <Clock size={12} /> {slot.startTime} – {slot.endTime}
                          </span>
                          {slot.room && (
                            <span className="flex items-center gap-1 text-emerald-700 font-medium">
                              <MapPin size={12} /> {slot.room}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteSlot(slot.id)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                        title="Remove class"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}