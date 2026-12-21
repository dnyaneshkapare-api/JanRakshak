import React from 'react';

interface BrandMarkProps {
  size?: number;
  showRadar?: boolean;
  className?: string;
}

/**
 * JanRakshak clean six-pointed Star of Life (emerald-to-cyan gradient)
 * with centered GPS pin + ambulance over subtle radar rings (no embedded text).
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 56,
  showRadar = true,
  className = '',
}) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-label="JanRakshak medical emblem"
    >
      {showRadar && (
        <>
          <span
            className="jr-radar-ring absolute inset-0 rounded-full border border-emerald-400/40"
            aria-hidden="true"
          />
          <span
            className="absolute inset-1 rounded-full bg-emerald-500/8"
            aria-hidden="true"
          />
        </>
      )}
      <svg
        width={size}
        height={size}
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 drop-shadow-sm"
      >
        <defs>
          <linearGradient id="jrStarGrad" x1="12" y1="8" x2="68" y2="72" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        {/* Six-pointed Star of Life silhouette */}
        <g fill="url(#jrStarGrad)">
          <rect x="31" y="10" width="18" height="60" rx="4" />
          <rect x="31" y="10" width="18" height="60" rx="4" transform="rotate(60 40 40)" />
          <rect x="31" y="10" width="18" height="60" rx="4" transform="rotate(120 40 40)" />
        </g>
        {/* Subtle centered GPS teardrop highlight */}
        <path
          d="M40 24C33.4 24 28 29.2 28 35.6C28 43.9 40 55 40 55C40 55 52 43.9 52 35.6C52 29.2 46.6 24 40 24Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        {/* Crisp speeding ambulance icon inside pin */}
        <g transform="translate(31.5, 30)">
          <rect x="1.5" y="4" width="10.5" height="7" rx="1.5" fill="#10B981" />
          <path d="M12 5.8H14.6L16.5 8.5V11H12V5.8Z" fill="#059669" />
          <rect x="5.6" y="5.5" width="2" height="4" rx="0.5" fill="#FFFFFF" />
          <rect x="4.6" y="6.5" width="4" height="2" rx="0.5" fill="#FFFFFF" />
          <circle cx="4.8" cy="11.6" r="1.5" fill="#0F172A" />
          <circle cx="13.5" cy="11.6" r="1.5" fill="#0F172A" />
        </g>
      </svg>
    </div>
  );
};
