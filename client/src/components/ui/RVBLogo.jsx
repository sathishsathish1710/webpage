const RVBLogo = ({ size = 40, className = '' }) => {
  const fontSize = size * 0.38;
  const radius = size * 0.22;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="rvbGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#fb923c" />
        </linearGradient>
        <linearGradient id="rvbShine" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.25)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>

      {/* Background rounded square */}
      <rect x="4" y="4" width="92" height="92" rx="22" fill="url(#rvbGrad)" />
      <rect x="4" y="4" width="92" height="46" rx="22" fill="url(#rvbShine)" />

      {/* Truck silhouette accent — small outline at bottom */}
      <path
        d="M22 72 L22 62 Q22 58 26 58 L58 58 L62 52 L74 52 Q78 52 78 56 L78 72"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="2"
        fill="none"
      />
      <circle cx="32" cy="72" r="5" fill="rgba(255,255,255,0.18)" />
      <circle cx="68" cy="72" r="5" fill="rgba(255,255,255,0.18)" />

      {/* RVB Text */}
      <text
        x="50"
        y="48"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="white"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="38"
        letterSpacing="2"
      >
        RVB
      </text>
    </svg>
  );
};

export default RVBLogo;
