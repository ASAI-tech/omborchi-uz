"use client";

/** SHAFFOF TA'MINOT mark — shield + transparency zigzag, drawn as vector. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden>
      <path
        d="M16 1.8 28.4 7.2v9.1c0 7.1-5.3 11.9-12.4 14.1C8.9 28.2 3.6 23.4 3.6 16.3V7.2L16 1.8Z"
        fill="currentColor"
      />
      <path
        d="M10.2 11.6h11.6L10.2 20.4h11.6"
        stroke="var(--logo-inner, #fff)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="24.2" r="1.5" fill="var(--logo-inner, #fff)" />
    </svg>
  );
}
