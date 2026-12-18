import { Check, X, Building2, Globe2, Target, Layers, Plug, TrendingUp } from 'lucide-react';
import {
  COMPETITION_ROWS,
  COMPETITION_FOCUS,
  MARKET_TIERS,
  MONETIZATION_METRICS,
} from '../data/presentationData';

const MARKET_ICONS = [Globe2, Building2, Target];
const MONETIZATION_ICONS = [Layers, Plug, TrendingUp];

export default function CompetitionMarketSection() {
  return (
    <>
      {/* SLIDE 4: COMPETITIVE ANALYSIS */}
      <section id="raqobat" className="bg-[#F7F5F0] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-mono-label text-xs font-semibold uppercase tracking-widest text-neutral-500">
              06 · RAQOBAT TAHLILI
            </span>
            <span className="h-px flex-1 bg-neutral-300" />
          </div>

          <div className="mt-6 max-w-3xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
              Mavjud tizimlardan asosiy ustunliklar
            </h2>
            <p className="mt-3 text-base text-neutral-600">
              An‘anaviy buxgalteriya va savdo dasturlaridan farqli o‘laroq,{' '}
              <strong className="text-[#111111]">omborchi.uz</strong> korrupsiyaga qarshi nazorat va
              dalillarga asoslangan hisobotga ixtisoslashgan.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-neutral-200 bg-neutral-50/80">
                    <th className="px-6 py-4 text-sm font-bold text-[#111111]">Imkoniyatlar</th>
                    <th className="bg-[#111111] px-6 py-4 text-sm font-bold text-[#B8FF00]">
                      omborchi.uz (Biz)
                    </th>
                    <th className="px-6 py-4 text-sm font-bold text-neutral-700">
                      1C:Ombor / Korxona
                    </th>
                    <th className="px-6 py-4 text-sm font-bold text-neutral-700">
                      MoySklad / Billz
                    </th>
                    <th className="px-6 py-4 text-sm font-bold text-neutral-700">
                      SAP / Oracle / WMS
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {COMPETITION_ROWS.map((row) => (
                    <tr key={row.feature} className="transition hover:bg-neutral-50/70">
                      <td className="px-6 py-4 text-sm font-semibold text-[#111111]">
                        {row.feature}
                      </td>
                      {[row.omborchi, row.oneC, row.moysklad, row.sap].map((supported, idx) => (
                        <td
                          key={idx}
                          className={`px-6 py-4 ${idx === 0 ? 'bg-[#B8FF00]/10' : ''}`}
                        >
                          {supported ? (
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-white">
                              <Check className="h-4 w-4 stroke-[3]" />
                            </span>
                          ) : (
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-red-50 text-red-500">
                              <X className="h-4 w-4 stroke-[2.5]" />
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="bg-neutral-50/40">
                    <td className="px-6 py-5 text-sm font-bold text-[#111111] align-top">
                      Asosiy yo‘nalishi
                    </td>
                    {COMPETITION_FOCUS.map((item) => (
                      <td
                        key={item.name}
                        className={`px-6 py-5 text-sm leading-relaxed align-top ${
                          item.highlight
                            ? 'bg-[#B8FF00]/15 font-semibold text-[#111111]'
                            : 'text-neutral-600'
                        }`}
                      >
                        {item.focus}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* SLIDE 5: MARKET SIZE & BUSINESS MODEL */}
      <section id="bozor" className="bg-white py-16 sm:py-24 border-y border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-mono-label text-xs font-semibold uppercase tracking-widest text-neutral-500">
              05 · BOZOR HAJMI VA BIZNES MODEL
            </span>
            <span className="h-px flex-1 bg-neutral-200" />
          </div>

          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
            Markaziy Osiyo bozori va B2B monetizatsiya
          </h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {/* Left column: TAM / SAM / SOM */}
            <div className="space-y-4">
              {MARKET_TIERS.map((item, idx) => {
                const Icon = MARKET_ICONS[idx];
                const cardStyles =
                  item.variant === 'dark'
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : item.variant === 'lime'
                    ? 'bg-[#B8FF00] text-[#111111] border-[#B8FF00]'
                    : 'bg-[#F7F5F0] text-[#111111] border-neutral-200';

                const labelColor =
                  item.variant === 'dark'
                    ? 'text-[#B8FF00]'
                    : item.variant === 'lime'
                    ? 'text-[#111111]/80'
                    : 'text-neutral-500';

                return (
                  <div
                    key={item.tier}
                    className={`flex items-center justify-between rounded-2xl border p-6 shadow-sm transition hover:-translate-y-0.5 ${cardStyles}`}
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          item.variant === 'dark'
                            ? 'bg-white/10 text-[#B8FF00]'
                            : item.variant === 'lime'
                            ? 'bg-[#111111]/10 text-[#111111]'
                            : 'bg-white text-[#111111]'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p
                          className={`font-mono-label text-xs font-bold tracking-wider ${labelColor}`}
                        >
                          {item.tier}
                        </p>
                        <p className="mt-1 text-base font-semibold">{item.desc}</p>
                      </div>
                    </div>
                    <div className="text-3xl font-black tracking-tight sm:text-4xl">
                      {item.value}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right column: B2B Monetization */}
            <div className="space-y-4">
              {MONETIZATION_METRICS.map((item, idx) => {
                const Icon = MONETIZATION_ICONS[idx];
                return (
                  <div
                    key={item.title}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-200 bg-[#F7F5F0] p-6 transition hover:border-[#111111] sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#111111] shadow-xs">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="font-mono-label text-3xl font-extrabold text-neutral-700 sm:min-w-[115px]">
                        {item.metric}
                      </div>
                    </div>
                    <div className="sm:flex-1">
                      <h3 className="text-lg font-bold text-[#111111]">{item.title}</h3>
                      <p className="mt-1 text-sm text-neutral-600">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
