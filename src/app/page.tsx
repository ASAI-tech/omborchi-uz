"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Lock, ShieldCheck, UserRound, AlertTriangle, Loader2 } from "lucide-react";
import { useStore, DEMO_PASSWORD } from "@/lib/store";
import { Logo } from "@/components/logo";
import { Badge, Btn, cn } from "@/components/ui";

const DEMOS: { login: string; role: string; who: string; inst: string }[] = [
  { login: "director", role: "Direktor", who: "Aziza Rahimova · Moliya vazirligi", inst: "mv" },
  { login: "ombor", role: "Ombor boshqaruvchisi", who: "Jamshid Oripov · Moliya vazirligi", inst: "mv" },
  { login: "xodim", role: "Xodim", who: "Sardor Nazarov · Moliya vazirligi", inst: "mv" },
  { login: "super", role: "Super administrator", who: "Dilnoza Ergasheva · platforma", inst: "mv" },
  { login: "director2", role: "Direktor", who: "Feruza Qodirova · Toshkent shahar hokimligi", inst: "tsh" },
  { login: "ombor2", role: "Ombor boshqaruvchisi", who: "Ilhom Rustamov · Toshkent shahar hokimligi", inst: "tsh" },
];

const FEATURES = [
  { icon: ShieldCheck, t: "Serverda ruxsat tekshiruvi", d: "Har bir amal roli va muassasa bo'yicha tekshiriladi" },
  { icon: Lock, t: "Izolyatsiyalangan muassasalar", d: "Boshqa muassasa ma'lumotiga kirish taqiqlangan" },
  { icon: KeyRound, t: "Append-only audit", d: "Tuzatishlar yangi yozuv bo'yicha qayd etiladi" },
];

export default function LoginPage() {
  const { login, status } = useStore();
  const router = useRouter();
  const [lg, setLg] = useState("director");
  const [pw, setPw] = useState(DEMO_PASSWORD);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (busy) return;
    setErr(null);
    setBusy(true);
    const error = await login(lg, pw);
    setBusy(false);
    if (error) {
      setErr(error);
      return;
    }
    router.push("/app/dashboard");
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      {/* left: identity panel */}
      <div className="relative flex flex-col justify-between bg-navy px-6 py-8 text-white sm:px-10 lg:px-14 lg:py-12">
        <div className="flex items-center gap-3">
          <Logo className="h-9 w-9 text-white" />
          <div>
            <div className="text-[14px] leading-none font-bold tracking-[0.16em]">SHAFFOF</div>
            <div className="text-[11.5px] leading-none tracking-[0.3em] text-navy200">TA'MINOT</div>
          </div>
        </div>

        <div className="my-10 max-w-xl lg:my-0">
          <div className="label-xs mb-4 text-navy200">Ichki ta'minot va nazorat platformasi</div>
          <h1 className="font-display text-[34px] leading-[1.08] font-semibold tracking-tight sm:text-[44px] lg:text-[52px]">
            Navbatlar ortida
            <br />
            <span className="text-navy200">shubha qolmasin.</span>
          </h1>
          <p className="mt-4 max-w-md text-[14.5px] leading-relaxed text-navy200">
            So'rovlar, tasdiqlash qoidalari, zaxira va berish harakatlari haqiqiy bazada saqlanadi. Har bir amal
            audit jurnalida kim tomonidan, nima o'zgargani va qachon qayd etilgani ko'rsatiladi.
          </p>

          <ul className="mt-7 grid gap-2.5 sm:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.t} className="rounded-[5px] border border-white/12 bg-white/[0.05] p-3">
                <f.icon className="mb-2 h-4 w-4 text-white" strokeWidth={1.7} />
                <div className="text-[12.5px] leading-tight font-semibold">{f.t}</div>
                <div className="mt-1 text-[11.5px] leading-snug text-navy200">{f.d}</div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-navy200">
          <span className="flex items-center gap-1.5">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-ok" /> Bazasiz Demo Rejim · 3 ta asosiy rol paneli
          </span>
          <span className="num">v3.0.0</span>
          <span>© 2026 SHAFFOF TA'MINOT</span>
        </div>
      </div>

      {/* right: login */}
      <div className="relative flex flex-col justify-center overflow-hidden bg-mist px-6 py-10 sm:px-10 lg:px-14">
        <div className="absolute inset-x-0 top-0 h-[34%]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/login-hero.jpg" alt="" className="h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy/70 via-mist/40 to-mist" />
        </div>

        <div className="relative mx-auto w-full max-w-lg">
          <div className="mb-1 inline-flex items-center gap-2 rounded-full border border-line bg-white/85 px-3 py-1 text-[11.5px] font-semibold text-navy backdrop-blur">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-ok" /> Tizimga kirish
          </div>
          <h2 className="font-display text-[26px] leading-tight font-semibold text-navy sm:text-[30px]">Hisobga kiring</h2>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">
            Muassasa hisob bo'yicha avtomatik aniqlanadi. Quyida demo hisoblarni bir bosishda tanlash mumkin.
          </p>

          <form onSubmit={submit} className="mt-5 rounded-[6px] border border-line bg-white p-4">
            <label className="label-xs mb-1.5 block">Login</label>
            <div className="relative mb-3">
              <UserRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-faint" />
              <input
                value={lg}
                onChange={(e) => setLg(e.target.value)}
                autoComplete="username"
                className="w-full rounded-[4px] border border-line bg-white py-2.5 pr-3 pl-9 text-[14px] focus:border-navy500 focus:outline-none"
                placeholder="director"
              />
            </div>

            <label className="label-xs mb-1.5 block">Parol</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-faint" />
              <input
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                autoComplete="current-password"
                className="w-full rounded-[4px] border border-line bg-white py-2.5 pr-3 pl-9 text-[14px] focus:border-navy500 focus:outline-none"
                placeholder="••••••••"
              />
            </div>

            {err && (
              <div className="mt-3 flex items-start gap-2 rounded-[4px] border border-bad/30 bg-badbg px-3 py-2.5 text-[12.5px] leading-snug text-bad">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {err}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="mt-4 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[5px] bg-navy text-[14.5px] font-semibold text-white transition-all hover:bg-navy700 active:translate-y-px disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {busy ? "Tekshirilmoqda…" : "Tizimga kirish"}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="mt-4">
            <div className="label-xs mb-2">Demo hisoblar (parol: {DEMO_PASSWORD})</div>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {DEMOS.map((d) => (
                <button
                  key={d.login}
                  type="button"
                  onClick={async () => {
                    setLg(d.login);
                    setPw(DEMO_PASSWORD);
                    setErr(null);
                    setBusy(true);
                    const error = await login(d.login, DEMO_PASSWORD);
                    setBusy(false);
                    if (error) {
                      setErr(error);
                      return;
                    }
                    router.push("/app/dashboard");
                  }}
                  className={cn(
                    "cursor-pointer rounded-[5px] border bg-white px-3 py-2 text-left transition-colors",
                    lg === d.login ? "border-navy ring-2 ring-navy/15" : "border-line hover:border-navy500"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-ink">{d.role}</span>
                    <span className="num text-[11px] text-faint">{d.login}</span>
                  </div>
                  <div className="truncate text-[11.5px] text-muted">{d.who}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-[5px] border border-line bg-white p-3 text-[11.5px] leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
            Kirish HTTP-only cookie orqali, sessiya 8 soat, parollar scrypt bilan xeshlanadi. Muassasa
            to'xtatilgan bo'liga kirish server tomonidan bloklanadi.
          </div>
        </div>
      </div>
    </div>
  );
}
