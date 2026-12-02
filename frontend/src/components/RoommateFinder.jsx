import { API_BASE_URL } from '../config';
import { useEffect, useState } from 'react';
import {
  Users, Moon, BookOpen, Volume2, Utensils, IndianRupee,
  UserPlus, Check, X, Sparkles, Phone, Mail, SlidersHorizontal
} from 'lucide-react';

export default function RoommateFinder() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [matches, setMatches] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [prefs, setPrefs] = useState({
    sleepSchedule: 'Early Bird',
    studyHabits: 'High Focus',
    noiseTolerance: 'Pin-drop Silence',
    foodPreference: 'Vegetarian',
    budgetMin: 5000,
    budgetMax: 9000
  });

  async function loadRoommateData() {
    const token = localStorage.getItem('campuscurb_token');
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/roommates`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        if (data.myPreferences) {
          setPrefs({
            sleepSchedule: data.myPreferences.sleepSchedule || 'Early Bird',
            studyHabits: data.myPreferences.studyHabits || 'High Focus',
            noiseTolerance: data.myPreferences.noiseTolerance || 'Pin-drop Silence',
            foodPreference: data.myPreferences.foodPreference || 'Vegetarian',
            budgetMin: data.myPreferences.budgetMin || 5000,
            budgetMax: data.myPreferences.budgetMax || 9000
          });
          setShowForm(false);
        } else {
          setShowForm(true);
        }
        setMatches(data.matches);
        setIncomingRequests(data.incomingRequests);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRoommateData();
  }, []);

  async function handleSavePreferences(e) {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem('campuscurb_token');
    try {
      const res = await fetch(`${API_BASE_URL}/api/roommates/preferences`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(prefs)
      });
      const data = await res.json();
      if (data.success) {
        setShowForm(false);
        loadRoommateData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleSendRequest(receiverId) {
    const token = localStorage.getItem('campuscurb_token');
    const res = await fetch(`${API_BASE_URL}/api/roommates/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ receiverId })
    });
    const data = await res.json();
    if (data.success) {
      loadRoommateData();
    }
  }

  async function handleRespondRequest(requestId, status) {
    const token = localStorage.getItem('campuscurb_token');
    const res = await fetch(`${API_BASE_URL}/api/roommates/requests/${requestId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (data.success) {
      loadRoommateData();
    }
  }

  if (loading) {
    return <div className="text-center py-12 text-slate-500 text-sm">Calculating roommate matches...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full mb-2">
            <Sparkles size={14} /> Weighted Compatibility Engine
          </div>
          <h2 className="text-xl font-bold text-slate-900">Roommate Matchmaker</h2>
          <p className="text-sm text-slate-500">
            Sleep schedule, study habits, noise tolerance, food aur budget ke base par compatible roommates paayein
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-800 text-sm font-semibold flex items-center gap-2 self-start md:self-auto"
        >
          <SlidersHorizontal size={16} /> {showForm ? 'Hide Preferences' : 'Edit My Lifestyle'}
        </button>
      </section>

      {/* Incoming Connection Requests Banner */}
      {incomingRequests.length > 0 && (
        <section className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-emerald-900 mb-3">
            Incoming Roommate Requests ({incomingRequests.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {incomingRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white p-3.5 rounded-xl border border-emerald-200 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm text-slate-900">{req.sender.name}</div>
                  <div className="text-xs text-slate-500">
                    {req.sender.studentProfile?.college || 'College Student'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleRespondRequest(req.id, 'ACCEPTED')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg flex items-center gap-1"
                  >
                    <Check size={14} /> Accept
                  </button>
                  <button
                    onClick={() => handleRespondRequest(req.id, 'REJECTED')}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Lifestyle Questionnaire Form */}
      {showForm && (
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-1">Set Your Roommate Lifestyle Profile</h3>
          <p className="text-xs text-slate-500 mb-5">
            Iske basis par hum tumhara compatibility score (0–100%) doosre students ke saath calculate karenge.
          </p>

          <form onSubmit={handleSavePreferences} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <Moon size={14} className="text-indigo-600" /> Sleep Schedule (25% weight)
              </label>
              <select
                value={prefs.sleepSchedule}
                onChange={(e) => setPrefs({ ...prefs, sleepSchedule: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              >
                <option value="Early Bird">Early Bird (Sleep by 11 PM)</option>
                <option value="Night Owl">Night Owl (Active late night)</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <BookOpen size={14} className="text-emerald-600" /> Study Habits (25% weight)
              </label>
              <select
                value={prefs.studyHabits}
                onChange={(e) => setPrefs({ ...prefs, studyHabits: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              >
                <option value="High Focus">High Focus / Serious Study</option>
                <option value="Balanced">Balanced (Study + Chill)</option>
                <option value="Group Study">Group Study / Discussions</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <Volume2 size={14} className="text-amber-600" /> Noise Tolerance (20% weight)
              </label>
              <select
                value={prefs.noiseTolerance}
                onChange={(e) => setPrefs({ ...prefs, noiseTolerance: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              >
                <option value="Pin-drop Silence">Pin-drop Silence</option>
                <option value="Moderate">Moderate (Headphones preferred)</option>
                <option value="Chill">Chill (Music / Gaming fine)</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <Utensils size={14} className="text-rose-600" /> Food Preference (15% weight)
              </label>
              <select
                value={prefs.foodPreference}
                onChange={(e) => setPrefs({ ...prefs, foodPreference: e.target.value })}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              >
                <option value="Vegetarian">Pure Vegetarian</option>
                <option value="Eggitarian">Eggitarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
                <option value="Any">No Preference / Any</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <IndianRupee size={14} className="text-slate-600" /> Min Monthly Budget (₹)
              </label>
              <input
                type="number"
                value={prefs.budgetMin}
                onChange={(e) => setPrefs({ ...prefs, budgetMin: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                <IndianRupee size={14} className="text-slate-600" /> Max Monthly Budget (₹)
              </label>
              <input
                type="number"
                value={prefs.budgetMax}
                onChange={(e) => setPrefs({ ...prefs, budgetMax: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800"
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3 flex justify-end pt-2">
              <button type="submit" disabled={saving} className="primary-button">
                {saving ? 'Saving Profile...' : 'Save & Find Compatible Roommates'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Matched Roommates Grid */}
      {matches.length === 0 ? (
        <section className="placeholder-panel">
          <div className="placeholder-icon"><Users size={26} /></div>
          <h2>Abhi koi aur student matched nahi hai.</h2>
          <p>
            Jab doosre students apne account se login karke apni lifestyle preferences save karenge, toh unka exact
            compatibility score (jaise 92% Match) yahan dikhega!
          </p>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {matches.map((person) => {
            const initials = person.name
              .split(' ')
              .map((p) => p[0])
              .join('')
              .toUpperCase()
              .slice(0, 2);

            return (
              <article
                key={person.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-slate-900 text-emerald-400 font-bold flex items-center justify-center text-sm shrink-0">
                        {initials}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">{person.name}</h3>
                        <p className="text-xs text-slate-500">{person.college}</p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-extrabold ${
                        person.compatibility >= 80
                          ? 'bg-emerald-100 text-emerald-800'
                          : person.compatibility >= 55
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {person.compatibility}% Match
                    </span>
                  </div>

                  {/* Lifestyle Tags */}
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                      {person.preferences.sleepSchedule}
                    </span>
                    <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                      {person.preferences.studyHabits}
                    </span>
                    <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                      {person.preferences.noiseTolerance}
                    </span>
                    <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                      {person.preferences.foodPreference}
                    </span>
                    <span className="text-xs bg-emerald-50 text-emerald-700 font-medium px-2.5 py-1 rounded-lg">
                      ₹{person.preferences.budgetMin}–₹{person.preferences.budgetMax}
                    </span>
                  </div>
                </div>

                {/* Connect / Contact Action */}
                <div className="mt-5 pt-3 border-t border-slate-100">
                  {person.requestStatus === 'ACCEPTED' ? (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
                      <div className="font-bold text-emerald-800">Connected! Contact Details:</div>
                      <div className="text-slate-700 flex items-center gap-1.5">
                        <Mail size={13} /> {person.email}
                      </div>
                      {person.phone && (
                        <div className="text-slate-700 flex items-center gap-1.5">
                          <Phone size={13} /> {person.phone}
                        </div>
                      )}
                    </div>
                  ) : person.requestStatus === 'PENDING' ? (
                    <div className="text-center py-2 text-xs font-semibold text-amber-700 bg-amber-50 rounded-xl">
                      {person.requestDirection === 'SENT' ? 'Request Sent (Pending)' : 'Respond in Requests Above'}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSendRequest(person.id)}
                      className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition"
                    >
                      <UserPlus size={15} /> Connect with {person.name.split(' ')[0]}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}