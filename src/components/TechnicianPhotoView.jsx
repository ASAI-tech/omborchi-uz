import { useState } from 'react';
import { Camera, CheckCircle2, Upload, MapPin, ShieldCheck } from 'lucide-react';
import { SAMPLE_PHOTO_PROOF } from '../data/mockProductData';

export default function TechnicianPhotoView({ requests, onSubmitPhotoProof }) {
  const issuedRequests = requests.filter((r) => r.status === 'issued');
  const installedRequests = requests.filter((r) => r.status === 'installed');

  const [selectedId, setSelectedId] = useState(issuedRequests[0]?.id || '');
  const [note, setNote] = useState('Buyum belgilangan joyga to‘liq o‘rnatildi.');
  const [uploadedPreview, setUploadedPreview] = useState(null);
  const [justConfirmed, setJustConfirmed] = useState(null);

  const activeId =
    issuedRequests.find((r) => r.id === selectedId)?.id || issuedRequests[0]?.id || '';

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploadedPreview(url);
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!activeId) return;

    const photoToUse = uploadedPreview || SAMPLE_PHOTO_PROOF;
    onSubmitPhotoProof(activeId, note.trim(), photoToUse);
    setJustConfirmed(activeId);
    setUploadedPreview(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Live Photo Report Submission */}
      <div className="lg:col-span-7 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 border-b border-neutral-100 pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8FF00] text-[#111111]">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#111111]">
              Usta tomonidan jonli foto-hisobot
            </h2>
            <p className="text-xs text-neutral-500">
              “Ombordan chiqdi ammo o‘rnatilmadi” muammosini 100% yopuvchi dalil
            </p>
          </div>
        </div>

        {issuedRequests.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
            <h3 className="mt-2 text-base font-bold text-emerald-900">
              O‘rnatilishi kutilayotgan buyumlar yo‘q
            </h3>
            <p className="mt-1 text-xs text-emerald-700">
              Ombordan chiqqan barcha buyumlar jonli foto-hisobot bilan tasdiqlangan.
            </p>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="mt-6 space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                O‘rnatish kutilayotgan buyum
              </label>
              <select
                value={activeId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-[#F7F5F0] px-3.5 py-2.5 text-sm font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
              >
                {issuedRequests.map((req) => (
                  <option key={req.id} value={req.id}>
                    {req.id} · {req.itemName} ({req.qty} {req.unit}) — {req.location}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Jonli kamera surati (yoki namuna bilan sinash)
              </label>
              <div className="mt-2 overflow-hidden rounded-2xl border border-neutral-200 bg-[#111111]">
                <img
                  src={uploadedPreview || SAMPLE_PHOTO_PROOF}
                  alt="Jonli foto-hisobot namunasi"
                  className="h-48 w-full object-cover"
                />
              </div>

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-300 bg-[#F7F5F0] px-3.5 py-2 text-xs font-bold text-[#111111] transition hover:border-[#111111]">
                  <Upload className="h-3.5 w-3.5" />
                  Boshqa rasm yuklash
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                <span className="font-mono-label flex items-center gap-1 text-[11px] text-neutral-500">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                  GPS + vaqt belgisi avtomatik biriktiriladi
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Usta izohi
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8FF00] px-6 py-3.5 text-sm font-extrabold text-[#111111] shadow-sm transition hover:bg-[#c8ff33]"
            >
              <ShieldCheck className="h-4 w-4" />
              O‘rnatildi — WORM Auditga muhrlash
            </button>
          </form>
        )}

        {justConfirmed && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
            ✓ {justConfirmed} uchun jonli foto-hisobot qabul qilindi va WORM Audit jurnaliga
            o‘zgarmas tarzda yozildi!
          </div>
        )}
      </div>

      {/* Right: Recently Verified Photo Reports */}
      <div className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <span className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-neutral-500">
          TASDIQLANGAN DALILLAR
        </span>
        <h3 className="mt-1 text-lg font-extrabold text-[#111111]">
          Oxirgi foto-hisobotlar ({installedRequests.length})
        </h3>

        <div className="mt-4 space-y-4">
          {installedRequests.slice(0, 3).map((req) => (
            <div
              key={req.id}
              className="overflow-hidden rounded-xl border border-neutral-200 bg-[#F7F5F0]"
            >
              {req.photoUrl && (
                <img
                  src={req.photoUrl}
                  alt={req.itemName}
                  className="h-28 w-full object-cover"
                />
              )}
              <div className="p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-label font-bold text-[#111111]">
                    {req.id}
                  </span>
                  <span className="font-mono-label text-[11px] text-emerald-700 font-semibold">
                    {req.installedAt}
                  </span>
                </div>
                <p className="mt-1 text-sm font-bold text-[#111111]">
                  {req.itemName} ({req.qty} {req.unit})
                </p>
                <p className="mt-0.5 text-xs text-neutral-600">{req.photoNote}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
