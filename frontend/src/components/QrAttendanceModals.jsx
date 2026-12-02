import { API_BASE_URL } from '../config';
import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { QrCode, X, Camera, CheckCircle2, Clock, MapPin } from 'lucide-react';

// Helper: Fetch current browser GPS coordinates
function getCurrentCoords() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      return resolve({ latitude: null, longitude: null });
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        }),
      () => resolve({ latitude: null, longitude: null }),
      { enableHighAccuracy: true, timeout: 7000 }
    );
  });
}

// 1. MODAL TO DISPLAY LIVE QR FOR A SUBJECT
export function ShowClassQrModal({ subject, onClose, onAttendanceMarked }) {
  const [marking, setMarking] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const [qrPayload] = useState(() =>
    JSON.stringify({
      app: 'CAMPUSCURB_ATTENDANCE',
      subjectId: subject.id,
      subjectName: subject.name,
      expiresAt: Date.now() + 15 * 60 * 1000
    })
  );

  async function handleInstantCheckIn() {
    setMarking(true);
    const token = localStorage.getItem('campuscurb_token');
    try {
      const coords = await getCurrentCoords();
      const res = await fetch(`${API_BASE_URL}/api/attendance/qr-checkin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          qrPayload,
          latitude: coords.latitude,
          longitude: coords.longitude
        })
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg(data.message);
        if (onAttendanceMarked) onAttendanceMarked();
      } else {
        setStatusMsg(data.message || 'Check-in failed');
      }
    } finally {
      setMarking(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-sm shadow-2xl text-center">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
            <QrCode size={14} /> Live Class QR
          </span>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800">
            <X size={20} />
          </button>
        </div>

        <h3 className="text-xl font-extrabold text-slate-900">{subject.name}</h3>
        <p className="text-xs text-slate-500 mt-1 mb-5">
          QR scan karte hi student ki attendance + GPS location record ho jayegi
        </p>

        <div className="inline-block p-4 bg-white rounded-2xl border-2 border-emerald-500 shadow-md mb-4">
          <QRCodeSVG value={qrPayload} size={190} />
        </div>

        <div className="flex items-center justify-center gap-1.5 text-xs text-amber-700 font-medium mb-4">
          <Clock size={14} /> Valid for 15 minutes · Auto-captures GPS
        </div>

        {statusMsg && (
          <div className="mb-4 p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1.5">
            <CheckCircle2 size={15} className="shrink-0" /> <span>{statusMsg}</span>
          </div>
        )}

        <button
          onClick={handleInstantCheckIn}
          disabled={marking}
          className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5"
        >
          <MapPin size={14} />
          {marking ? 'Detecting Location & Marking...' : 'Demo: Simulate QR Scan + Location'}
        </button>
      </div>
    </div>
  );
}

// 2. MODAL TO SCAN QR USING CAMERA
export function ScanQrModal({ onClose, onAttendanceMarked }) {
  const [resultMsg, setResultMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      'qr-reader-box',
      { fps: 10, qrbox: { width: 220, height: 220 } },
      false
    );

    scanner.render(
      async (decodedText) => {
        scanner.clear().catch(() => {});
        setProcessing(true);
        const token = localStorage.getItem('campuscurb_token');
        try {
          const coords = await getCurrentCoords();
          const res = await fetch(`${API_BASE_URL}/api/attendance/qr-checkin`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              qrPayload: decodedText,
              latitude: coords.latitude,
              longitude: coords.longitude
            })
          });
          const data = await res.json();
          if (data.success) {
            setResultMsg(data.message);
            if (onAttendanceMarked) onAttendanceMarked();
          } else {
            setErrorMsg(data.message || 'Invalid QR Code');
          }
        } catch {
          setErrorMsg('Server se connect nahi ho paaya');
        } finally {
          setProcessing(false);
        }
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Camera size={20} className="text-emerald-600" /> Scan Class QR Code
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-800">
            <X size={20} />
          </button>
        </div>

        {resultMsg ? (
          <div className="p-6 text-center space-y-3">
            <CheckCircle2 size={42} className="text-emerald-500 mx-auto" />
            <div className="text-base font-bold text-slate-900">{resultMsg}</div>
            <button onClick={onClose} className="primary-button mx-auto">
              Done
            </button>
          </div>
        ) : processing ? (
          <div className="py-10 text-center text-sm font-medium text-slate-600">
            Detecting GPS location & marking attendance...
          </div>
        ) : (
          <>
            {errorMsg && (
              <div className="mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}
            <div id="qr-reader-box" className="overflow-hidden rounded-2xl border border-slate-200" />
            <p className="text-xs text-slate-500 text-center mt-3">
              Camera aur Location permission allow karein — location apne aap record hogi
            </p>
          </>
        )}
      </div>
    </div>
  );
}