import { useState } from 'react';
import {
  ShieldCheck,
  Smartphone,
  Camera,
  Lock,
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { WORKFLOW_STEPS } from '../data/presentationData';

const STEP_ICONS = [Smartphone, ShieldCheck, Camera, Lock];

export default function HeroSection() {
  const [activeStep, setActiveStep] = useState(0);
  const current = WORKFLOW_STEPS[activeStep];

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#111111] text-white"
    >
      {/* Subtle architectural grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <div className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#B8FF00]/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-28">
        {/* Left column: Slide 1 core messaging */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#B8FF00]/30 bg-[#B8FF00]/10 px-3.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#B8FF00] animate-pulse" />
            <span className="font-mono-label text-xs font-semibold tracking-wide text-[#B8FF00]">
              OMBORCHI.UZ · B2B SaaS
            </span>
          </div>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.06]">
            TASHKILOT OMBORLARI{' '}
            <span className="text-[#B8FF00]">NAZORATI</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-neutral-300 sm:text-xl">
            Davlat va yirik tashkilotlarda ichki ta‘minotni raqamlashtiruvchi,
            maishiy korrupsiyani bloklovchi B2B SaaS tizim.
          </p>

          {/* Slide 1 bottom pills */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="rounded-lg bg-[#B8FF00] px-4 py-2 text-sm font-bold text-[#111111]">
              Bukhara · GovTech &amp; B2B
            </span>
            <div className="font-mono-label flex flex-wrap items-center gap-2 text-xs text-neutral-300 sm:text-sm">
              <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5">
                WORM Audit
              </span>
              <span className="text-neutral-500">·</span>
              <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5">
                2 daqiqalik UX
              </span>
              <span className="text-neutral-500">·</span>
              <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5">
                100% Shaffoflik
              </span>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <a
              href="#yechim"
              className="inline-flex items-center gap-2 rounded-xl bg-[#B8FF00] px-6 py-3.5 text-sm font-bold text-[#111111] shadow-lg shadow-[#B8FF00]/15 transition-all hover:bg-[#c8ff33] active:scale-[0.98]"
            >
              Tizim imkoniyatlari
              <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#moliya"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
            >
              Moliyaviy ko‘rsatkichlar
            </a>
          </div>
        </div>

        {/* Right column: Interactive 2-Minute Workflow & WORM Audit Simulator */}
        <div className="mt-12 lg:col-span-5 lg:mt-0">
          <div className="rounded-2xl border border-white/15 bg-[#191919] p-5 shadow-2xl sm:p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono-label text-[11px] uppercase tracking-widest text-[#B8FF00]">
                  Interaktiv Jarayon
                </p>
                <h2 className="mt-0.5 text-base font-bold text-white">
                  2 daqiqalik shaffof ta‘minot
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setActiveStep((prev) =>
                    prev < WORKFLOW_STEPS.length - 1 ? prev + 1 : 0
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-neutral-200 transition hover:border-[#B8FF00]/50 hover:text-[#B8FF00]"
              >
                {activeStep < WORKFLOW_STEPS.length - 1 ? (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Keyingi bosqich
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Qayta boshlash
                  </>
                )}
              </button>
            </div>

            {/* Step selector tabs */}
            <div className="mt-4 grid grid-cols-4 gap-2">
              {WORKFLOW_STEPS.map((step, idx) => {
                const Icon = STEP_ICONS[idx];
                const isActive = idx === activeStep;
                const isDone = idx < activeStep;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveStep(idx)}
                    className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 text-center transition-all ${
                      isActive
                        ? 'border-[#B8FF00] bg-[#B8FF00]/15 text-[#B8FF00]'
                        : isDone
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-white/10 bg-white/5 text-neutral-400 hover:border-white/25'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="font-mono-label text-[10px] font-semibold">
                      {step.time}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active step detail card */}
            <div className="mt-4 rounded-xl border border-white/10 bg-[#111111] p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono-label rounded bg-white/10 px-2 py-0.5 text-[11px] font-medium text-neutral-200">
                  {current.actor}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8FF00]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {current.status}
                </span>
              </div>

              <h3 className="mt-3 text-lg font-bold text-white">
                {current.id}. {current.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-neutral-400">
                {current.detail}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="font-mono-label text-[11px] text-neutral-500">
                  WORM HASH
                </span>
                <span className="font-mono-label text-xs text-emerald-400">
                  {current.hash}
                </span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#B8FF00] px-4 py-2.5 text-[#111111]">
              <span className="text-xs font-bold uppercase tracking-wide">
                Natija: 98% Elektron nazorat
              </span>
              <span className="font-mono-label text-xs font-extrabold">
                0% KORRUPSIYA XAVFI
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
