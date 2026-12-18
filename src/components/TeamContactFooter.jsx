import { useState } from 'react';
import { Phone, Send, Globe, Copy, Check, ArrowUpRight } from 'lucide-react';
import { TEAM_MEMBERS, CONTACT_INFO } from '../data/presentationData';
import { BrandMark } from './Navbar';

const CURRENT_YEAR = new Date().getFullYear();

export default function TeamContactFooter() {
  const [copiedField, setCopiedField] = useState(null);

  const handleCopy = (text, field) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1800);
  };

  return (
    <>
      {/* SLIDE 7: TEAM */}
      <section id="jamoa" className="bg-white py-16 sm:py-24 border-t border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-mono-label text-xs font-semibold uppercase tracking-widest text-neutral-500">
              07 · JAMOA
            </span>
            <span className="h-px flex-1 bg-neutral-200" />
          </div>

          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-[#111111] sm:text-4xl">
            GovTech va Enterprise tajribasiga ega asoschilar
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="flex items-center gap-5 rounded-2xl bg-[#111111] p-6 text-white shadow-lg transition hover:-translate-y-1"
              >
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-gradient-to-br from-[#242424] to-[#151515] font-mono-label text-xl font-bold text-[#B8FF00]">
                  {member.initials}
                </div>
                <div>
                  <span className="inline-block rounded-md bg-[#B8FF00] px-2.5 py-0.5 font-mono-label text-[11px] font-extrabold tracking-wide text-[#111111]">
                    {member.role}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-white">{member.name}</h3>
                  <p className="mt-1 text-sm text-neutral-400">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SLIDE 9: CONTACT */}
      <section id="aloqa" className="bg-[#F7F5F0] py-16 sm:py-24 border-t border-neutral-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-sm sm:p-12 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <p className="font-mono-label text-sm font-semibold text-neutral-500">
                {CONTACT_INFO.platform}
              </p>
              <div className="mt-3">
                <p className="text-lg font-bold text-[#111111]">{CONTACT_INFO.founder}</p>
                <p className="font-mono-label text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  {CONTACT_INFO.role}
                </p>
              </div>

              <h2 className="mt-5 text-4xl font-extrabold tracking-tight text-[#111111] sm:text-5xl">
                Bog‘lanaylik.
              </h2>

              <div className="mt-8 space-y-4">
                {/* Phone */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-[#F7F5F0] px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <Phone className="h-5 w-5 text-[#111111]" />
                    <div>
                      <p className="font-mono-label text-[11px] uppercase text-neutral-500">
                        Telefon
                      </p>
                      <a
                        href={CONTACT_INFO.phoneHref}
                        className="font-mono-label text-base font-bold text-[#111111] hover:underline"
                      >
                        {CONTACT_INFO.phone}
                      </a>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(CONTACT_INFO.phone, 'phone')}
                    className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-[#111111]"
                  >
                    {copiedField === 'phone' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Nusxalandi
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Nusxalash
                      </>
                    )}
                  </button>
                </div>

                {/* Telegram */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-[#F7F5F0] px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <Send className="h-5 w-5 text-[#111111]" />
                    <div>
                      <p className="font-mono-label text-[11px] uppercase text-neutral-500">
                        Telegram
                      </p>
                      <a
                        href={CONTACT_INFO.telegramHref}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono-label text-base font-bold text-[#111111] hover:underline"
                      >
                        {CONTACT_INFO.telegram}
                      </a>
                    </div>
                  </div>
                  <a
                    href={CONTACT_INFO.telegramHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#111111] px-3 py-1.5 text-xs font-semibold text-[#B8FF00] transition hover:bg-neutral-800"
                  >
                    Yozish
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                {/* Platform */}
                <div className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-[#F7F5F0] px-4 py-3.5">
                  <Globe className="h-5 w-5 text-[#111111]" />
                  <div>
                    <p className="font-mono-label text-[11px] uppercase text-neutral-500">
                      Platforma
                    </p>
                    <span className="font-mono-label text-base font-bold text-[#111111]">
                      {CONTACT_INFO.platform}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right column: Brand Emblem card matching Slide 9 */}
            <div className="mt-10 flex flex-col items-center justify-center rounded-2xl bg-[#F7F5F0] p-8 text-center lg:col-span-5 lg:mt-0">
              <div className="animate-float-slow rounded-3xl bg-[#111111] p-6 shadow-xl">
                <BrandMark className="h-28 w-28" />
              </div>
              <p className="mt-5 text-sm font-medium text-neutral-600">
                To‘g‘ridan-to‘g‘ri Telegram orqali ulanish uchun
              </p>
              <a
                href={CONTACT_INFO.telegramHref}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#B8FF00] px-5 py-2.5 text-sm font-bold text-[#111111] shadow-sm transition hover:bg-[#c8ff33]"
              >
                {CONTACT_INFO.telegram} ga o‘tish
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#111111] py-10 text-neutral-400">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandMark className="h-7 w-7" />
            <div>
              <span className="font-mono-label text-sm font-bold text-white">
                OMBORCHI<span className="text-[#B8FF00]">.UZ</span>
              </span>
              <p className="text-xs text-neutral-500">
                Bukhara · GovTech &amp; B2B SaaS · WORM Audit
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <a href="#muammo" className="hover:text-white transition">
              Muammo
            </a>
            <a href="#yechim" className="hover:text-white transition">
              Yechim
            </a>
            <a href="#raqobat" className="hover:text-white transition">
              Raqobat
            </a>
            <a href="#bozor" className="hover:text-white transition">
              Bozor
            </a>
            <a href="#moliya" className="hover:text-white transition">
              Moliya
            </a>
            <a href="#jamoa" className="hover:text-white transition">
              Jamoa
            </a>
          </div>

          <p className="font-mono-label text-xs text-neutral-500">
            © {CURRENT_YEAR} OMBORCHI.UZ
          </p>
        </div>
      </footer>
    </>
  );
}
