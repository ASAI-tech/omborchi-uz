import {
  ShieldCheck,
  AlertOctagon,
  PackageCheck,
  Clock,
  ArrowRight,
  Lock,
  Camera,
  CheckCircle2,
  XCircle,
} from 'lucide-react';

export default function DashboardView({
  requests,
  departments,
  wormLogs,
  onNavigate,
  onSelectRequest,
}) {
  const installedCount = requests.filter((r) => r.status === 'installed').length;
  const issuedPendingProof = requests.filter((r) => r.status === 'issued').length;
  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const blockedCount = requests.filter((r) => r.status === 'blocked').length;

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl bg-[#111111] p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono-label text-xs uppercase tracking-wider text-neutral-400">
              Elektron nazorat
            </span>
            <ShieldCheck className="h-5 w-5 text-[#B8FF00]" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black text-white">98%</span>
            <span className="rounded bg-[#B8FF00]/20 px-2 py-0.5 font-mono-label text-[11px] font-bold text-[#B8FF00]">
              0% KORRUPSIYA XAVFI
            </span>
          </div>
          <p className="mt-2 text-xs text-neutral-400">
            Barcha harakatlar WORM audit jurnaliga muhrlangan
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono-label text-xs uppercase tracking-wider text-neutral-500">
              O‘rnatilgan (Foto-hisobot)
            </span>
            <PackageCheck className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black text-[#111111]">{installedCount}</span>
            <span className="text-xs font-semibold text-emerald-600">
              ta tasdiqlangan
            </span>
          </div>
          <p className="mt-2 text-xs text-neutral-500">
            Ustalar tomonidan jonli foto bilan yopilgan
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono-label text-xs uppercase tracking-wider text-neutral-500">
              O‘rnatish kutilmoqda
            </span>
            <Camera className="h-5 w-5 text-amber-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black text-[#111111]">
              {issuedPendingProof}
            </span>
            <span className="text-xs font-semibold text-amber-600">
              ombordan chiqqan ({pendingCount} navbatda)
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('technician')}
            className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#111111] hover:underline"
          >
            Foto-hisobot yuborish <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-2xl border border-red-200 bg-red-50/60 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-mono-label text-xs uppercase tracking-wider text-red-700">
              AI Risk Bloklash
            </span>
            <AlertOctagon className="h-5 w-5 text-red-600" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-4xl font-black text-red-700">{blockedCount}</span>
            <span className="text-xs font-semibold text-red-600">
              shubhali so‘rov to‘xtatildi
            </span>
          </div>
          <p className="mt-2 text-xs text-red-700/80">
            Limitdan oshiq va asossiz chiqimlar bloklandi
          </p>
        </div>
      </div>

      {/* Main Grid: Bir Buyum Tarixi & Department Limits */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Bir Buyum Tarixi (Live Lifecycle Tracker) */}
        <div className="lg:col-span-7 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-4">
            <div>
              <span className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-neutral-500">
                BIR BUYUM TARIXI
              </span>
              <h2 className="text-lg font-extrabold text-[#111111]">
                Oxirgi ta‘minot zanjiri harakatlari
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('request')}
              className="rounded-lg bg-[#B8FF00] px-3.5 py-2 text-xs font-bold text-[#111111] transition hover:bg-[#c8ff33]"
            >
              + 2 daqiqalik yangi so‘rov
            </button>
          </div>

          <div className="mt-4 divide-y divide-neutral-100">
            {requests.map((req) => {
              const badge =
                req.status === 'installed'
                  ? {
                      text: 'O‘rnatildi (Tasdiqlangan)',
                      cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                      Icon: CheckCircle2,
                    }
                  : req.status === 'issued'
                  ? {
                      text: 'Ombordan chiqdi · Foto kutilmoqda',
                      cls: 'bg-amber-50 text-amber-700 border-amber-200',
                      Icon: Camera,
                    }
                  : req.status === 'blocked'
                  ? {
                      text: 'AI Risk: Bloklandi',
                      cls: 'bg-red-50 text-red-700 border-red-200',
                      Icon: XCircle,
                    }
                  : {
                      text: 'Ombor navbatida',
                      cls: 'bg-neutral-100 text-neutral-700 border-neutral-200',
                      Icon: Clock,
                    };

              const StatusIcon = badge.Icon;

              return (
                <div
                  key={req.id}
                  onClick={() => onSelectRequest(req)}
                  className="flex cursor-pointer flex-col justify-between gap-3 py-3.5 transition hover:bg-neutral-50/80 px-2 rounded-xl sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-label text-xs font-bold text-neutral-500">
                        {req.id}
                      </span>
                      <span className="text-sm font-bold text-[#111111]">
                        {req.itemName} ({req.qty} {req.unit})
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {req.departmentName} · {req.requester} · {req.location}
                    </p>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badge.cls}`}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                    {badge.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Department Limits + Latest WORM Logs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
            <span className="font-mono-label text-[11px] font-bold uppercase tracking-widest text-neutral-500">
              LIMIT NAZORATI
            </span>
            <h2 className="text-lg font-extrabold text-[#111111]">
              Bo‘limlar oylik limiti
            </h2>

            <div className="mt-4 space-y-4">
              {departments.map((dept) => {
                const pct = Math.min(
                  100,
                  Math.round((dept.usedThisMonth / dept.monthlyLimit) * 100)
                );
                const nearLimit = pct >= 70;
                return (
                  <div key={dept.id}>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#111111]">{dept.name}</span>
                      <span className="font-mono-label text-neutral-600">
                        {dept.usedThisMonth} / {dept.monthlyLimit} birlik ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-neutral-100">
                      <div
                        style={{ width: `${pct}%` }}
                        className={`h-full rounded-full transition-all duration-500 ${
                          nearLimit ? 'bg-amber-500' : 'bg-[#111111]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-[#111111] p-6 text-white shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[#B8FF00]" />
                <h2 className="text-sm font-bold">So‘nggi WORM Audit yozuvlari</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('audit')}
                className="font-mono-label text-xs text-[#B8FF00] hover:underline"
              >
                Barchasi →
              </button>
            </div>
            <div className="mt-4 space-y-3">
              {wormLogs.slice(0, 3).map((log) => (
                <div
                  key={log.id}
                  className="rounded-xl border border-white/10 bg-white/5 p-3"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono-label font-bold text-[#B8FF00]">
                      {log.event}
                    </span>
                    <span className="font-mono-label text-neutral-400">
                      {log.hash}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-200">{log.item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
