import { API_BASE_URL } from '../config';
import { useEffect, useState } from 'react';
import {
  Search, MapPin, BedDouble, Utensils, ShieldCheck, Star,
  Plus, X, Phone, Mail, IndianRupee, Building2
} from 'lucide-react';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80';

export default function PgFinder({ user }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [roomType, setRoomType] = useState('ALL');
  const [foodOnly, setFoodOnly] = useState(false);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPg, setSelectedPg] = useState(null);

  // Add PG Form
  const [pgForm, setPgForm] = useState({
    title: '',
    monthlyRent: '',
    address: '',
    city: 'Greater Noida',
    roomType: 'Double Sharing',
    foodAvailable: true,
    imageUrl: '',
    description: ''
  });
  const [savingPg, setSavingPg] = useState(false);

  // Review Form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  async function fetchPgs() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.append('search', search.trim());
      if (maxRent) params.append('maxRent', maxRent);
      if (roomType !== 'ALL') params.append('roomType', roomType);
      if (foodOnly) params.append('foodAvailable', 'true');

      const res = await fetch(`${API_BASE_URL}/api/pg?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setListings(data.listings);
        if (selectedPg) {
          const updated = data.listings.find((item) => item.id === selectedPg.id);
          if (updated) setSelectedPg(updated);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchPgs();
  }, [roomType, foodOnly]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    fetchPgs();
  }

  async function handleAddPg(e) {
    e.preventDefault();
    setSavingPg(true);
    const token = localStorage.getItem('campuscurb_token');

    try {
      const res = await fetch(`${API_BASE_URL}/api/pg`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(pgForm)
      });
      const data = await res.json();
      if (data.success) {
        setPgForm({
          title: '',
          monthlyRent: '',
          address: '',
          city: 'Greater Noida',
          roomType: 'Double Sharing',
          foodAvailable: true,
          imageUrl: '',
          description: ''
        });
        setShowAddModal(false);
        fetchPgs();
      }
    } finally {
      setSavingPg(false);
    }
  }

  async function handleSubmitReview(e) {
    e.preventDefault();
    if (!selectedPg) return;
    setSavingReview(true);
    const token = localStorage.getItem('campuscurb_token');

    try {
      const res = await fetch(`${API_BASE_URL}/api/pg/${selectedPg.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ rating, comment })
      });
      const data = await res.json();
      if (data.success) {
        setComment('');
        fetchPgs();
      }
    } finally {
      setSavingReview(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header & Search Filter Card */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full mb-2">
              <ShieldCheck size={14} /> Zero Brokerage Verified Hub
            </div>
            <h2 className="text-xl font-bold text-slate-900">Pincode Living Hub</h2>
            <p className="text-sm text-slate-500">
              Verified PGs aur flats dhoondhein — seedha landlord se connect karein
            </p>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="primary-button self-start md:self-auto"
          >
            <Plus size={17} /> List a PG / Flat
          </button>
        </div>

        {/* Search & Filter Controls */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search size={17} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Area, landmark, ya city (e.g. Knowledge Park 3)..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="md:col-span-2 relative">
            <IndianRupee size={15} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="number"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              placeholder="Max Rent"
              className="w-full pl-8 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
            >
              <option value="ALL">All Room Types</option>
              <option value="Single Room">Single Room</option>
              <option value="Double Sharing">Double Sharing</option>
              <option value="Triple Sharing">Triple Sharing</option>
              <option value="1BHK / 2BHK Flat">1BHK / 2BHK Flat</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFoodOnly(!foodOnly)}
              className={`px-3 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition ${
                foodOnly
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                  : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <Utensils size={14} /> Food Included
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition"
            >
              Search
            </button>
          </div>
        </form>
      </section>

      {/* PG Listings Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 text-sm">Loading PG listings...</div>
      ) : listings.length === 0 ? (
        <section className="placeholder-panel">
          <div className="placeholder-icon"><BedDouble size={26} /></div>
          <h2>Koi PG listing nahi mili.</h2>
          <p>
            Abhi database mein koi PG listed nahi hai ya filter match nahi hua. Upar{' '}
            <b>List a PG / Flat</b> button dabakar pehli verified PG listing add karein!
          </p>
          <button onClick={() => setShowAddModal(true)} className="primary-button mt-3">
            <Plus size={17} /> Add First PG Listing
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map((pg) => {
            const coverImg = pg.images?.[0]?.imageUrl || FALLBACK_IMG;
            return (
              <article
                key={pg.id}
                onClick={() => setSelectedPg(pg)}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-emerald-400 transition cursor-pointer flex flex-col"
              >
                <div className="relative h-44 bg-slate-100">
                  <img src={coverImg} alt={pg.title} className="w-full h-full object-cover" />
                  <span className="absolute top-3 left-3 bg-emerald-950/85 text-emerald-300 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <ShieldCheck size={13} /> Zero Brokerage
                  </span>
                  {pg.foodAvailable && (
                    <span className="absolute top-3 right-3 bg-white/95 text-slate-800 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs">
                      <Utensils size={12} className="text-emerald-600" /> Meals
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-base leading-snug">{pg.title}</h3>
                      <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md shrink-0">
                        <Star size={12} className="fill-amber-400 text-amber-400" />
                        {pg.avgRating > 0 ? pg.avgRating : 'New'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
                      <MapPin size={13} className="text-slate-400 shrink-0" />
                      {pg.address}, {pg.city}
                    </p>

                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium">
                        {pg.roomType || 'Sharing'}
                      </span>
                      <span className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium">
                        {pg.reviewCount} reviews
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-lg font-extrabold text-slate-900">
                        ₹{pg.monthlyRent.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-400"> / month</span>
                    </div>
                    <span className="text-xs font-semibold text-emerald-700 hover:underline">
                      View & Contact →
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* MODAL 1: ADD NEW PG LISTING */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Building2 size={19} className="text-emerald-400" /> List a Verified PG / Flat
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddPg} className="space-y-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1">PG / Flat Title</label>
                <input
                  type="text"
                  required
                  value={pgForm.title}
                  onChange={(e) => setPgForm({ ...pgForm, title: e.target.value })}
                  placeholder="e.g. Royal Boys & Girls PG - Knowledge Park 3"
                  className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    required
                    min="500"
                    value={pgForm.monthlyRent}
                    onChange={(e) => setPgForm({ ...pgForm, monthlyRent: e.target.value })}
                    placeholder="e.g. 7500"
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Room Type</label>
                  <select
                    value={pgForm.roomType}
                    onChange={(e) => setPgForm({ ...pgForm, roomType: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Single Room">Single Room</option>
                    <option value="Double Sharing">Double Sharing</option>
                    <option value="Triple Sharing">Triple Sharing</option>
                    <option value="1BHK / 2BHK Flat">1BHK / 2BHK Flat</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Landmark / Sector Address</label>
                  <input
                    type="text"
                    required
                    value={pgForm.address}
                    onChange={(e) => setPgForm({ ...pgForm, address: e.target.value })}
                    placeholder="e.g. Near Accurate College, KP-3"
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={pgForm.city}
                    onChange={(e) => setPgForm({ ...pgForm, city: e.target.value })}
                    placeholder="e.g. Greater Noida"
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Facilities & Rules Description</label>
                <textarea
                  rows="2"
                  value={pgForm.description}
                  onChange={(e) => setPgForm({ ...pgForm, description: e.target.value })}
                  placeholder="Wi-Fi, AC, 3-time meals, washing machine, 24x7 security..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">Room Photo URL (Optional)</label>
                <input
                  type="url"
                  value={pgForm.imageUrl}
                  onChange={(e) => setPgForm({ ...pgForm, imageUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pgForm.foodAvailable}
                  onChange={(e) => setPgForm({ ...pgForm, foodAvailable: e.target.checked })}
                  className="accent-emerald-500 w-4 h-4"
                />
                Food / Mess Included in Rent
              </label>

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
                  disabled={savingPg}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm"
                >
                  {savingPg ? 'Publishing...' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: PG DETAILS, DIRECT CONTACT & REVIEWS */}
      {selectedPg && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="relative h-56 bg-slate-100">
              <img
                src={selectedPg.images?.[0]?.imageUrl || FALLBACK_IMG}
                alt={selectedPg.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedPg(null)}
                className="absolute top-4 right-4 bg-slate-900/80 text-white p-2 rounded-full hover:bg-slate-900"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{selectedPg.title}</h2>
                  <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                    <MapPin size={15} /> {selectedPg.address}, {selectedPg.city}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-2xl font-extrabold text-emerald-700">
                    ₹{selectedPg.monthlyRent.toLocaleString('en-IN')}
                  </div>
                  <div className="text-xs text-slate-400">per month · Zero Brokerage</div>
                </div>
              </div>

              {selectedPg.description && (
                <p className="text-sm text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  {selectedPg.description}
                </p>
              )}

              {/* Direct Landlord Contact Box */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Direct Owner / Lister Contact
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {selectedPg.landlord?.name || 'Verified Owner'}
                  </div>
                  <div className="text-xs text-slate-600 flex flex-wrap items-center gap-3 mt-1">
                    <span className="flex items-center gap-1">
                      <Mail size={13} /> {selectedPg.landlord?.email}
                    </span>
                    {selectedPg.landlord?.landlordProfile?.phone && (
                      <span className="flex items-center gap-1 font-semibold text-emerald-800">
                        <Phone size={13} /> {selectedPg.landlord.landlordProfile.phone}
                      </span>
                    )}
                  </div>
                </div>
                <a
                  href={`mailto:${selectedPg.landlord?.email}?subject=Inquiry for ${selectedPg.title} via CampusCurb`}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold rounded-xl text-center"
                >
                  Contact Owner
                </a>
              </div>

              {/* Student Reviews Section */}
              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-sm font-bold text-slate-900 mb-3">
                  Student Reviews ({selectedPg.reviews?.length || 0})
                </h3>

                <form onSubmit={handleSubmitReview} className="flex flex-col sm:flex-row gap-2 mb-4">
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800"
                  >
                    <option value={5}>5 ★ Excellent</option>
                    <option value={4}>4 ★ Good</option>
                    <option value={3}>3 ★ Average</option>
                    <option value={2}>2 ★ Poor</option>
                    <option value={1}>1 ★ Bad</option>
                  </select>
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Apna experience likhein (food quality, Wi-Fi, owner behavior)..."
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={savingReview}
                    className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800"
                  >
                    {savingReview ? 'Posting...' : 'Post Review'}
                  </button>
                </form>

                {selectedPg.reviews?.length === 0 ? (
                  <p className="text-xs text-slate-400">Abhi tak koi review nahi hai. Pehla review dein!</p>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedPg.reviews.map((rev) => (
                      <div key={rev.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-amber-600 text-xs">{'★'.repeat(rev.rating)}</span>
                          <span className="text-[11px] text-slate-400">
                            {new Date(rev.createdAt).toLocaleDateString('en-IN')}
                          </span>
                        </div>
                        {rev.comment && <p className="text-slate-700 text-xs mt-1">{rev.comment}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}