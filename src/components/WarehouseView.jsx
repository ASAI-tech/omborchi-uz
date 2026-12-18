import { useState } from 'react';
import { Package, Search, ArrowRightCircle, CheckCircle2 } from 'lucide-react';

export default function WarehouseView({
  inventory,
  requests,
  onIssueItem,
  onNavigate,
}) {
  const [search, setSearch] = useState('');
  const [techName, setTechName] = useState('Usta: D. Alimov');

  const pendingRequests = requests.filter((r) => r.status === 'pending');

  const filteredInventory = inventory.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Pending Requests Queue */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
          <div>
            <span className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-neutral-500">
              OMBORCHI NAVBATI
            </span>
            <h2 className="text-lg font-extrabold text-[#111111]">
              Chiqarishga tayyor so‘rovlar ({pendingRequests.length})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-neutral-600">
              Mas‘ul usta:
            </label>
            <input
              type="text"
              value={techName}
              onChange={(e) => setTechName(e.target.value)}
              className="rounded-lg border border-neutral-300 bg-[#F7F5F0] px-3 py-1.5 text-xs font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Barcha tasdiqlangan so‘rovlar ombordan chiqarilgan.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-[#F7F5F0] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-label rounded bg-[#111111] px-2 py-0.5 text-[11px] font-bold text-[#B8FF00]">
                      {req.id}
                    </span>
                    <span className="text-sm font-bold text-[#111111]">
                      {req.itemName} — {req.qty} {req.unit}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-600">
                    {req.departmentName} · {req.requester} · Joy: {req.location}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onIssueItem(req.id, techName);
                    onNavigate('technician');
                  }}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-bold text-[#B8FF00] transition hover:bg-neutral-800"
                >
                  Ombordan chiqarish
                  <ArrowRightCircle className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Warehouse Inventory Table */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5">
            <Package className="h-5 w-5 text-[#111111]" />
            <h2 className="text-lg font-extrabold text-[#111111]">
              Ombor qoldiqlari va limitlar
            </h2>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buyum yoki kategoriya qidirish..."
              className="w-full rounded-xl border border-neutral-300 bg-[#F7F5F0] py-2 pl-9 pr-3 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 text-xs uppercase text-neutral-500">
                <th className="px-4 py-3 font-mono-label">ID</th>
                <th className="px-4 py-3">Buyum nomi</th>
                <th className="px-4 py-3">Kategoriya</th>
                <th className="px-4 py-3 text-center">Qoldiq</th>
                <th className="px-4 py-3 text-center">1 so‘rov limiti</th>
                <th className="px-4 py-3 text-right">Holat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredInventory.map((item) => {
                const isLow = item.stock <= item.minStock;
                return (
                  <tr key={item.id} className="hover:bg-neutral-50/80">
                    <td className="px-4 py-3.5 font-mono-label text-xs font-bold text-neutral-500">
                      {item.id}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#111111]">
                      {item.name}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-neutral-600">
                      {item.category}
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono-label font-bold text-[#111111]">
                      {item.stock} {item.unit}
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono-label text-xs text-neutral-600">
                      maks. {item.maxPerRequest} {item.unit}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isLow
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {isLow ? 'Kam qoldiq' : 'Yetarli'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
