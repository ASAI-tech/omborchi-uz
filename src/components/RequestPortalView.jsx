import { useState } from 'react';
import {
  Smartphone,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Send,
  Zap,
} from 'lucide-react';

export default function RequestPortalView({
  inventory,
  departments,
  onSubmitRequest,
  onNavigate,
}) {
  const [departmentId, setDepartmentId] = useState(departments[0].id);
  const [itemId, setItemId] = useState(inventory[0].id);
  const [qty, setQty] = useState(2);
  const [requester, setRequester] = useState('A. Karimov');
  const [location, setLocation] = useState('3-qavat, 305-xona');
  const [feedback, setFeedback] = useState(null);

  const selectedItem = inventory.find((i) => i.id === itemId) || inventory[0];
  const selectedDept =
    departments.find((d) => d.id === departmentId) || departments[0];

  const remainingDeptLimit = Math.max(
    0,
    selectedDept.monthlyLimit - selectedDept.usedThisMonth
  );
  const exceedsItemLimit = qty > selectedItem.maxPerRequest;
  const exceedsDeptLimit = qty > remainingDeptLimit;
  const exceedsStock = qty > selectedItem.stock;
  const isRisky = exceedsItemLimit || exceedsDeptLimit || exceedsStock;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (qty <= 0) return;

    const result = onSubmitRequest({
      departmentId,
      itemId,
      qty: Number(qty),
      requester: requester.trim() || 'Xodim',
      location: location.trim() || 'Ko‘rsatilmagan',
    });

    setFeedback(result);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: 2-minute mobile request form */}
      <div className="lg:col-span-7 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8FF00] text-[#111111]">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#111111]">
                2 daqiqalik mobil so‘rov
              </h2>
              <p className="text-xs text-neutral-500">
                Haftalab kutishsiz, avtomatik limit va AI risk nazorati bilan
              </p>
            </div>
          </div>
          <span className="font-mono-label hidden sm:inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700">
            <Zap className="h-3.5 w-3.5 text-amber-500" />
            ~2 daqiqa UX
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Bo‘lim
              </label>
              <select
                value={departmentId}
                onChange={(e) => {
                  setDepartmentId(e.target.value);
                  setFeedback(null);
                }}
                className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-[#F7F5F0] px-3.5 py-2.5 text-sm font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} (Qoldiq limit: {d.monthlyLimit - d.usedThisMonth})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                So‘rovchi xodim
              </label>
              <input
                type="text"
                value={requester}
                onChange={(e) => setRequester(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-[#F7F5F0] px-3.5 py-2.5 text-sm font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
                placeholder="F.I.O."
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
              Kerakli buyum (Ombor katalogi)
            </label>
            <select
              value={itemId}
              onChange={(e) => {
                setItemId(e.target.value);
                setFeedback(null);
              }}
              className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-[#F7F5F0] px-3.5 py-2.5 text-sm font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              {inventory.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} — Omborda: {item.stock} {item.unit} (Maks. 1 so‘rovda:{' '}
                  {item.maxPerRequest})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                Miqdor ({selectedItem.unit})
              </label>
              <input
                type="number"
                min="1"
                max="100"
                value={qty}
                onChange={(e) => {
                  setQty(Number(e.target.value));
                  setFeedback(null);
                }}
                required
                className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm font-bold focus:outline-none ${
                  isRisky
                    ? 'border-red-400 bg-red-50 text-red-700'
                    : 'border-neutral-300 bg-[#F7F5F0] text-[#111111] focus:border-[#111111]'
                }`}
              />
              <p className="mt-1 text-[11px] text-neutral-500">
                Bir martalik limit: {selectedItem.maxPerRequest} {selectedItem.unit} · Bo‘lim
                limiti: {remainingDeptLimit}
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600">
                O‘rnatish joyi / Maqsad
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-[#F7F5F0] px-3.5 py-2.5 text-sm font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
                placeholder="Masalan: 3-qavat, 305-xona"
              />
            </div>
          </div>

          <button
            type="submit"
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition active:scale-[0.99] ${
              isRisky
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-[#111111] text-[#B8FF00] hover:bg-neutral-800'
            }`}
          >
            <Send className="h-4 w-4" />
            {isRisky
              ? 'So‘rov yuborish (Limit nazorati tekshiradi)'
              : 'So‘rovni tasdiqlash va yuborish'}
          </button>
        </form>

        {feedback && (
          <div
            className={`mt-5 rounded-xl border p-4 ${
              feedback.blocked
                ? 'border-red-300 bg-red-50 text-red-800'
                : 'border-emerald-300 bg-emerald-50 text-emerald-900'
            }`}
          >
            <div className="flex items-start gap-3">
              {feedback.blocked ? (
                <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
              ) : (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              )}
              <div className="flex-1 text-sm">
                <p className="font-bold">{feedback.title}</p>
                <p className="mt-1 text-xs">{feedback.message}</p>
                <p className="mt-2 font-mono-label text-[11px] opacity-80">
                  WORM Hash: {feedback.hash}
                </p>
                {!feedback.blocked && (
                  <button
                    type="button"
                    onClick={() => onNavigate('warehouse')}
                    className="mt-2 text-xs font-bold underline"
                  >
                    Ombor navbatida ko‘rish →
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: Real-time Limit & AI Risk Guard Preview */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-2xl bg-[#111111] p-6 text-white shadow-sm">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#B8FF00]" />
            <h3 className="text-base font-bold">Avtomatik Limit va AI Risk Tekshiruvi</h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-neutral-400">
            Tizim har bir so‘rovni yuborishdan oldin bo‘lim limiti, ombor qoldig‘i va
            bir martalik maksimal normani tekshiradi.
          </p>

          <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-white/5 p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">1 so‘rovlik norma:</span>
              <span
                className={`font-mono-label font-bold ${
                  exceedsItemLimit ? 'text-red-400' : 'text-[#B8FF00]'
                }`}
              >
                {qty} / {selectedItem.maxPerRequest} {selectedItem.unit}{' '}
                {exceedsItemLimit ? '(OSHDI)' : '(OK)'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Bo‘lim oylik qoldiq limiti:</span>
              <span
                className={`font-mono-label font-bold ${
                  exceedsDeptLimit ? 'text-red-400' : 'text-[#B8FF00]'
                }`}
              >
                {qty} / {remainingDeptLimit}{' '}
                {exceedsDeptLimit ? '(OSHDI)' : '(OK)'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Ombor zaxirasi:</span>
              <span
                className={`font-mono-label font-bold ${
                  exceedsStock ? 'text-red-400' : 'text-[#B8FF00]'
                }`}
              >
                {selectedItem.stock} {selectedItem.unit} mavjud
              </span>
            </div>
          </div>

          <div
            className={`mt-4 rounded-xl px-4 py-3 text-xs font-bold ${
              isRisky
                ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                : 'bg-[#B8FF00] text-[#111111]'
            }`}
          >
            {isRisky
              ? 'DIQQAT: Limitdan oshgan so‘rov AI Risk Dvigateli tomonidan bloklanadi va WORM Auditga yoziladi.'
              : 'TASDIQLANDI: So‘rov barcha limit talablariga mos keladi.'}
          </div>
        </div>
      </div>
    </div>
  );
}
