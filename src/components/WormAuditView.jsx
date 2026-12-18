import { useState } from 'react';
import { Lock, Search, ShieldCheck } from 'lucide-react';

export default function WormAuditView({ wormLogs, requests, onSelectRequest }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filteredLogs = wormLogs.filter((log) => {
    const matchesFilter = filter === 'all' || log.severity === filter;
    const matchesSearch =
      log.item.toLowerCase().includes(search.toLowerCase()) ||
      log.actor.toLowerCase().includes(search.toLowerCase()) ||
      log.reqId.toLowerCase().includes(search.toLowerCase()) ||
      log.hash.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const severityBadge = (severity) => {
    if (severity === 'blocked')
      return 'bg-red-500/15 text-red-400 border-red-500/30';
    if (severity === 'success')
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    if (severity === 'warning')
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    return 'bg-white/10 text-neutral-200 border-white/15';
  };

  return (
    <div className="space-y-6">
      {/* WORM Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#111111] p-6 text-white sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B8FF00] text-[#111111]">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-extrabold">
                O‘zgarmas WORM Audit Jurnali
              </h2>
              <span className="font-mono-label rounded bg-[#B8FF00]/15 px-2 py-0.5 text-[10px] font-bold text-[#B8FF00]">
                WRITE-ONCE-READ-MANY
              </span>
            </div>
            <p className="mt-1 text-xs text-neutral-400">
              Har bir harakat kriptografik hash zanjiri bilan muhrlanadi — ma‘lumotlarni
              tahrirlash yoki o‘chirish texnik jihatdan imkonsiz.
            </p>
          </div>
        </div>
        <div className="font-mono-label flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs text-[#B8FF00]">
          <ShieldCheck className="h-4 w-4" />
          Jami yozuvlar: {wormLogs.length}
        </div>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', label: 'Barchasi' },
              { id: 'success', label: 'Foto-tasdiqlangan' },
              { id: 'warning', label: 'Ombordan chiqqan' },
              { id: 'blocked', label: 'AI Bloklangan' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  filter === tab.id
                    ? 'bg-[#111111] text-[#B8FF00]'
                    : 'bg-[#F7F5F0] text-neutral-600 hover:text-[#111111]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Hash, buyum yoki ID bo‘yicha..."
              className="w-full rounded-xl border border-neutral-300 bg-[#F7F5F0] py-2 pl-9 pr-3 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>
        </div>

        {/* Audit Ledger List */}
        <div className="mt-5 space-y-3">
          {filteredLogs.map((log) => {
            const linkedReq = requests.find((r) => r.id === log.reqId);
            return (
              <div
                key={log.id}
                onClick={() => linkedReq && onSelectRequest(linkedReq)}
                className="cursor-pointer rounded-xl border border-neutral-200 bg-[#141414] p-4 text-white transition hover:border-[#B8FF00]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono-label text-xs font-bold text-neutral-400">
                      {log.id}
                    </span>
                    <span
                      className={`font-mono-label rounded-md border px-2 py-0.5 text-[11px] font-bold ${severityBadge(
                        log.severity
                      )}`}
                    >
                      {log.event}
                    </span>
                    <span className="font-mono-label text-xs text-[#B8FF00]">
                      {log.reqId}
                    </span>
                  </div>
                  <span className="font-mono-label text-xs text-neutral-400">
                    {log.timestamp}
                  </span>
                </div>

                <p className="mt-2 text-sm font-bold text-white">{log.item}</p>
                <p className="mt-1 text-xs text-neutral-400">
                  {log.actor} — {log.detail}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 font-mono-label text-[11px] text-neutral-500">
                  <span>Prev: {log.prevHash}</span>
                  <span className="text-emerald-400">Hash: {log.hash} · LOCKED</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
