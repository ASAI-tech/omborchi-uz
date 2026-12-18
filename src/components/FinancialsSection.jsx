import { useState } from 'react';
import { FINANCIAL_YEARS, INVESTMENT_ALLOCATION } from '../data/presentationData';

export default function FinancialsSection() {
  const [selectedYearIdx, setSelectedYearIdx] = useState(4); // Default 5-yil highlighted
  const selected = FINANCIAL_YEARS[selectedYearIdx];

  return (
    <section id="moliya" className="bg-[#F7F5F0] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="font-mono-label text-xs font-semibold uppercase tracking-widest text-neutral-500">
            06 · MOLIYAVIY PROGNOZ VA INVESTITSIYA
          </span>
          <span className="h-px flex-1 bg-neutral-300" />
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
              5 yillik moliyaviy o‘sish prognozi
            </h2>
            <p className="mt-2 text-base text-neutral-600">
              1-yildan 5-yilgacha faol tashkilotlar, yillik daromad (ARR) va sof foyda (EBITDA)
              dinamikasi.
            </p>
          </div>
          <div className="rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm">
            <span className="text-neutral-500">Tanlangan davr: </span>
            <strong className="font-bold text-[#111111]">{selected.year}</strong>
            <span className="mx-2 text-neutral-300">|</span>
            <span className="font-mono-label font-bold text-emerald-600">
              ARR: {selected.arr}
            </span>
          </div>
        </div>

        {/* Interactive Bar Chart (Slide 6) */}
        <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid grid-cols-5 items-end gap-3 sm:gap-6 h-64 pt-8 border-b border-neutral-200 pb-4">
            {FINANCIAL_YEARS.map((item, idx) => {
              const isSelected = idx === selectedYearIdx;
              return (
                <button
                  key={item.year}
                  type="button"
                  onClick={() => setSelectedYearIdx(idx)}
                  className="group flex h-full flex-col items-center justify-end focus:outline-none"
                >
                  <span
                    className={`font-mono-label mb-2 text-xs font-extrabold sm:text-base transition-colors ${
                      isSelected ? 'text-[#111111]' : 'text-neutral-600 group-hover:text-[#111111]'
                    }`}
                  >
                    {item.chartLabel}
                  </span>
                  <div className="relative flex w-full max-w-[84px] items-end justify-center h-[160px]">
                    <div
                      style={{ height: `${item.chartHeight}%` }}
                      className={`w-full rounded-t-xl transition-all duration-500 relative overflow-hidden ${
                        isSelected
                          ? 'bg-[#111111] ring-2 ring-[#B8FF00] ring-offset-2'
                          : 'bg-[#1E1E1E] opacity-85 group-hover:opacity-100'
                      }`}
                    >
                      <div className="h-2 w-full bg-[#B8FF00]" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-3 grid grid-cols-5 gap-3 sm:gap-6 text-center">
            {FINANCIAL_YEARS.map((item, idx) => (
              <button
                key={item.year}
                type="button"
                onClick={() => setSelectedYearIdx(idx)}
                className={`font-mono-label text-xs font-semibold py-1 rounded-md transition ${
                  idx === selectedYearIdx
                    ? 'bg-[#B8FF00] text-[#111111]'
                    : 'text-neutral-600 hover:text-[#111111]'
                }`}
              >
                {item.year}
              </button>
            ))}
          </div>

          {/* Financial Table (Slide 6) */}
          <div className="mt-8 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th className="px-4 py-3 font-bold text-[#111111]">Ko‘rsatkich</th>
                  {FINANCIAL_YEARS.map((item, idx) => (
                    <th
                      key={item.year}
                      className={`px-4 py-3 font-bold text-center ${
                        idx === selectedYearIdx
                          ? 'bg-[#111111] text-[#B8FF00]'
                          : 'text-[#111111]'
                      }`}
                    >
                      {item.year}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                <tr>
                  <td className="px-4 py-3.5 font-semibold text-[#111111]">
                    Faol tashkilotlar soni
                  </td>
                  {FINANCIAL_YEARS.map((item, idx) => (
                    <td
                      key={item.year}
                      className={`px-4 py-3.5 text-center font-medium ${
                        idx === selectedYearIdx ? 'bg-[#B8FF00]/15 font-bold' : ''
                      }`}
                    >
                      {item.orgs}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-semibold text-[#111111]">
                    O‘rtacha oylik obuna (ARPU)
                  </td>
                  {FINANCIAL_YEARS.map((item, idx) => (
                    <td
                      key={item.year}
                      className={`px-4 py-3.5 text-center font-mono-label ${
                        idx === selectedYearIdx ? 'bg-[#B8FF00]/15 font-bold' : ''
                      }`}
                    >
                      {item.arpu}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-semibold text-[#111111]">
                    Yillik daromad (ARR)
                  </td>
                  {FINANCIAL_YEARS.map((item, idx) => (
                    <td
                      key={item.year}
                      className={`px-4 py-3.5 text-center font-mono-label font-bold text-[#111111] ${
                        idx === selectedYearIdx ? 'bg-[#B8FF00]/15' : ''
                      }`}
                    >
                      {item.arr}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-4 py-3.5 font-semibold text-[#111111]">
                    Operatsion xarajatlar (OPEX)
                  </td>
                  {FINANCIAL_YEARS.map((item, idx) => (
                    <td
                      key={item.year}
                      className={`px-4 py-3.5 text-center font-mono-label text-neutral-600 ${
                        idx === selectedYearIdx ? 'bg-[#B8FF00]/15' : ''
                      }`}
                    >
                      {item.opex}
                    </td>
                  ))}
                </tr>
                <tr className="bg-neutral-50/60">
                  <td className="px-4 py-3.5 font-bold text-[#111111]">
                    Sof foyda / Zarar (EBITDA)
                  </td>
                  {FINANCIAL_YEARS.map((item, idx) => (
                    <td
                      key={item.year}
                      className={`px-4 py-3.5 text-center font-mono-label font-extrabold text-emerald-700 ${
                        idx === selectedYearIdx ? 'bg-[#B8FF00]/25 text-[#111111]' : ''
                      }`}
                    >
                      {item.ebitda}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* SLIDE 8: INVESTMENT ALLOCATION */}
        <div className="mt-16">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-2.5 rounded-full bg-[#B8FF00] ring-2 ring-[#111111]/10" />
            <span className="font-mono-label text-xs font-semibold uppercase tracking-widest text-neutral-500">
              09 · MABLAG‘LAR TAQSIMOTI
            </span>
            <span className="h-px flex-1 bg-neutral-300" />
          </div>

          <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-[#111111] sm:text-3xl">
            $75 000 investitsiya nimalarga sarflanadi?
          </h3>

          <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8 space-y-6">
            {INVESTMENT_ALLOCATION.map((row) => (
              <div key={row.label}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm sm:text-base">
                  <span className="font-semibold text-[#111111]">{row.label}</span>
                  <span className="font-mono-label font-bold text-[#111111]">
                    {row.percent}% · {row.amount}
                  </span>
                </div>
                <div className="mt-2.5 h-4 w-full overflow-hidden rounded-full bg-[#F2F0EA]">
                  <div
                    style={{ width: `${row.percent}%` }}
                    className={`relative h-full rounded-full ${row.barColor} transition-all duration-700`}
                  >
                    <span
                      className={`absolute right-0 top-0 h-full w-1.5 ${row.tipColor}`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
