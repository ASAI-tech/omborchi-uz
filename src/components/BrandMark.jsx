export default function BrandMark({ className = 'w-8 h-8' }) {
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
