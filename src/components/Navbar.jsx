import { useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { NAV_LINKS } from '../data/presentationData';

export function BrandMark({ className = 'w-8 h-8' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="14" fill="#111111" />
      <rect x="14" y="14" width="15" height="15" rx="4" stroke="#B8FF00" strokeWidth="4.5" />
      <rect x="35" y="14" width="15" height="15" rx="4" stroke="#B8FF00" strokeWidth="4.5" />
      <rect x="14" y="35" width="15" height="15" rx="4" stroke="#B8FF00" strokeWidth="4.5" />
      <path
        d="M35 49V35H41.5L49 44V35"
        stroke="#B8FF00"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#111111]/90 backdrop-blur-md text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-2.5 group">
          <BrandMark className="h-8 w-8 transition-transform duration-300 group-hover:scale-105" />
          <span className="font-mono-label text-sm font-bold tracking-wider text-white">
            OMBORCHI<span className="text-[#B8FF00]">.UZ</span>
          </span>
        </a>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Asosiy navigatsiya">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-neutral-300 transition-colors hover:text-[#B8FF00]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <span className="font-mono-label rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-neutral-300">
            Bukhara · GovTech
          </span>
          <a
            href="#aloqa"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8FF00] px-4 py-2 text-sm font-bold text-[#111111] transition-all hover:bg-[#c9ff38] active:scale-[0.98]"
          >
            Bog‘lanish
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-neutral-200 transition hover:bg-white/10 lg:hidden"
          aria-label="Menyuni ochish"
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-white/10 bg-[#141414] px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2" aria-label="Mobil navigatsiya">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-neutral-200 transition hover:bg-white/5 hover:text-[#B8FF00]"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#aloqa"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#B8FF00] px-4 py-2.5 text-sm font-bold text-[#111111]"
            >
              Bog‘lanish
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
