import { X, CheckCircle2, Clock, Camera, AlertTriangle, Lock } from 'lucide-react';

export default function ItemHistoryModal({ request, onClose }) {
  if (!request) return null;

  const steps = [
    {
      label: '2 daqiqalik mobil so‘rov',
      time: request.createdAt,
      actor: `${request.requester} (${request.departmentName})`,
      done: true,
    },
    {
      label: 'Ombordan chiqarildi',
      time: request.issuedAt || 'Kutilmoqda',
      actor: request.issuedAt ? 'Markaziy ombor' : '—',
      done: Boolean(request.issuedAt),
    },
    {
      label: 'Usta jonli foto-hisoboti',
      time: request.installedAt || 'Kutilmoqda',
      actor: request.technician || '—',
      done: Boolean(request.installedAt),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-neutral-100 pb-4">
          <div>
            <span className="font-mono-label text-xs font-bold uppercase tracking-wider text-neutral-500">
              BIR BUYUM TARIXI · {request.id}
            </span>
            <h3 className="mt-1 text-xl font-extrabold text-[#111111]">
              {request.itemName} ({request.qty} {request.unit})
            </h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Manzil: {request.location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-neutral-200 p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-[#111111]"
            aria-label="Yopish"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {request.status === 'blocked' ? (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <div className="flex items-center gap-2 font-bold">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              AI Risk Dvigateli tomonidan bloklangan (Risk: {request.riskScore}%)
            </div>
            <p className="mt-1 text-xs">{request.photoNote}</p>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {steps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                    step.done
                      ? 'bg-[#B8FF00] text-[#111111]'
                      : 'bg-neutral-100 text-neutral-400'
                  }`}
                >
                  {step.done ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-[#111111]">{step.label}</p>
                    <span className="font-mono-label text-[11px] text-neutral-500">
                      {step.time}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600">{step.actor}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {request.photoUrl && (
          <div className="mt-5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-neutral-700">
              <Camera className="h-4 w-4" />
              Biriktirilgan jonli foto-hisobot
            </div>
            <img
              src={request.photoUrl}
              alt={request.itemName}
              className="mt-2 h-44 w-full rounded-xl border border-neutral-200 object-cover"
            />
            {request.photoNote && (
              <p className="mt-2 text-xs text-neutral-600">{request.photoNote}</p>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between rounded-xl bg-[#111111] px-4 py-3 text-xs text-white">
          <span className="flex items-center gap-2 font-semibold text-[#B8FF00]">
            <Lock className="h-4 w-4" />
            WORM Audit himoyasida
          </span>
          <button
            type="button"
            onClick={onClose}
            className="font-bold text-white hover:text-[#B8FF00]"
          >
            Yopish
          </button>
        </div>
      </div>
    </div>
  );
}
