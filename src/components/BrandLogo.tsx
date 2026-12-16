import { useId } from 'react';

export function BrandLogo({ className = 'h-9 w-9' }: { className?: string }) {
  const gradId = useId();
  const wingId = useId();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="6"
          y1="6"
          x2="58"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        <linearGradient
          id={wingId}
          x1="24"
          y1="20"
          x2="48"
          y2="46"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#7DD3FC" />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="16" fill={`url(#${gradId})`} />
      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="15"
        stroke="#FFFFFF"
        strokeOpacity="0.2"
        strokeWidth="2"
      />

      {/* Stylized PDF page frame */}
      <path
        d="M15 15a4 4 0 0 1 4-4h15l10 10v28a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V15Z"
        fill="#FFFFFF"
        fillOpacity="0.16"
        stroke="#FFFFFF"
        strokeOpacity="0.34"
        strokeWidth="1.6"
      />
      <path
        d="M34 11v7a3 3 0 0 0 3 3h7"
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 43h10M21 47.5h7"
        stroke="#BAE6FD"
        strokeOpacity="0.85"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Soaring Pilot paper-plane delta */}
      <path
        d="M15 31.5L51 16 38.5 50 30.5 37.5 15 31.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M51 16L27.5 36.3 30.5 37.5 38.5 50 51 16Z"
        fill={`url(#${wingId})`}
      />
      <path
        d="M27.5 36.3L30.5 44.5 33.8 39.2 27.5 36.3Z"
        fill="#1E40AF"
        fillOpacity="0.45"
      />
    </svg>
  );
}
