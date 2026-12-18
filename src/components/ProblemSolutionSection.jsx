import {
  AlertTriangle,
  Clock,
  FileWarning,
  CheckCircle2,
  Smartphone,
  Camera,
  ShieldAlert,
  Lock,
} from 'lucide-react';

export default function ProblemSolutionSection() {
  return (
    <>
      {/* SLIDE 2: PROBLEM */}
      <section id="muammo" className="bg-[#F7F5F0] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-mono-label text-xs font-semibold uppercase tracking-widest text-neutral-500">
              01 · MUAMMO
            </span>
            <span className="h-px flex-1 bg-neutral-300" />
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-3.5 py-1.5 text-xs font-bold tracking-wide text-white shadow-sm">
                <AlertTriangle className="h-4 w-4" />
                22% YASHIRIN YO‘QOTISH
              </div>

              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl lg:text-[42px] leading-tight">
                Tashkilotlar ortiqcha to‘layapti. Ombordan chiqdi ammo o‘rnatilmadi.
              </h2>

              <div className="mt-6 flex items-baseline gap-4">
                <span className="text-6xl font-black tracking-tight text-[#111111] sm:text-7xl">
                  22%
                </span>
                <p className="text-base leading-relaxed text-neutral-700 sm:text-lg">
                  Buyumlar tanish-bilishchilik sabab yillik byudjetning{' '}
                  <strong className="text-[#111111]">22% qismi</strong> yo‘qoladi.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:shadow-md">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <FileWarning className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-mono-label text-xs font-semibold uppercase tracking-wider text-red-600">
                      Nazoratsiz ta‘minot
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-[#111111]">
                      Qog‘oz daftarlar va yashirin chiqimlar
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      An‘anaviy qog‘oz daftarlarda buyum ombordan chiqqandan keyin uning haqiqatan
                      o‘rnatilgani yoki ishlatilganini tekshirish mexanizmi mavjud emas.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm transition hover:shadow-md">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Clock className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-mono-label text-xs font-semibold uppercase tracking-wider text-neutral-500">
                      BIR BUYUM TARIXI
                    </p>
                    <h3 className="mt-1 text-xl font-bold text-[#111111]">
                      Haftalab cho‘ziladigan byurokratiya
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      Xodimlar ombordan kerakli buyumni olish uchun kerak bo‘lsa{' '}
                      <strong className="text-[#111111]">haftalab kutishadi</strong>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SLIDE 3: SOLUTION */}
      <section id="yechim" className="bg-white py-16 sm:py-24 border-y border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-mono-label text-xs font-semibold uppercase tracking-widest text-neutral-500">
              02 · YECHIM
            </span>
            <span className="h-px flex-1 bg-neutral-200" />
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono-label text-sm font-medium text-neutral-500">
                shaffof ta‘minot bilan
              </p>
              <div className="mt-2 text-6xl font-black tracking-tight text-[#111111] sm:text-7xl">
                98%
              </div>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
                Tizimlashtirilgan elektron nazorat
              </h2>
              <p className="mt-4 text-base leading-relaxed text-neutral-600">
                Har bir buyum so‘rovidan tortib usta tomonidan o‘rnatilishigacha bo‘lgan barcha
                jarayon yagona raqamli va dalillarga asoslangan nazorat ostida bo‘ladi.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#B8FF00] px-4 py-2.5 text-sm font-extrabold text-[#111111] shadow-sm">
                <CheckCircle2 className="h-5 w-5" />
                0% KORRUPSIYA XAVFI
              </div>
            </div>

            <div className="lg:col-span-7 grid gap-4 sm:grid-cols-1">
              <div className="group flex items-start gap-4 rounded-2xl border border-neutral-200 bg-[#F7F5F0] p-6 transition hover:border-[#111111]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B8FF00] text-[#111111]">
                  <Smartphone className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#111111]">
                    <span className="bg-[#B8FF00] px-1.5 py-0.5 rounded">2 daqiqalik</span> mobil
                    so‘rov va limit nazorati
                  </h3>
                  <p className="mt-1.5 text-sm text-neutral-600">
                    Haftalab kutish o‘rniga xodim 2 daqiqada mobil so‘rov yuboradi, tizim esa
                    bo‘lim limitini avtomatik nazorat qiladi.
                  </p>
                </div>
              </div>

              <div className="group flex items-start gap-4 rounded-2xl border border-neutral-200 bg-[#F7F5F0] p-6 transition hover:border-[#111111]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#B8FF00] text-[#111111]">
                  <Camera className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#111111]">
                    <span className="bg-[#B8FF00] px-1.5 py-0.5 rounded">Jonli</span> foto hisobot
                    usta tomonidan
                  </h3>
                  <p className="mt-1.5 text-sm text-neutral-600">
                    Ombordan chiqqan buyum haqiqatda o‘rnatilganini tasdiqlash uchun usta joyidan
                    jonli foto-hisobot taqdim etadi.
                  </p>
                </div>
              </div>

              <div className="group flex items-start gap-4 rounded-2xl border border-neutral-200 bg-[#F7F5F0] p-6 transition hover:border-[#111111]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#111111] text-[#B8FF00]">
                  <Lock className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#111111]">
                    <span className="bg-[#B8FF00] px-1.5 py-0.5 rounded">O‘zgarmas</span> WORM Audit
                    jurnali
                  </h3>
                  <p className="mt-1.5 text-sm text-neutral-600">
                    Barcha harakatlar Write-Once-Read-Many (WORM) audit jurnalida saqlanadi —
                    ma‘lumotlarni keyinchalik o‘zgartirish yoki o‘chirish imkonsiz.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 py-3 text-xs text-neutral-600">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#111111]" />
                <span>
                  Dalillarga asoslangan hisobot tufayli maishiy korrupsiya va noqonuniy chiqimlar
                  to‘liq bloklanadi.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
