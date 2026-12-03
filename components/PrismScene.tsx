/**
 * Static prism artwork: white light in, spectrum out. It is the stage-1 hero,
 * and stays as the fallback for reduced-motion visitors and weak devices once
 * the WebGL prism replaces it.
 */
const bands = ["#ff375f", "#ff9f0a", "#ffd60a", "#30d158", "#0a84ff", "#bf5af2"];

const bandPoints = (i: number) =>
  `${868 + i * 2.7},${268 + i * 5} 1200,${300 + i * 30} 1200,${330 + i * 30} ${870.7 + i * 2.7},${273 + i * 5}`;

export function PrismScene({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label="A beam of white light entering a glass prism and leaving as a rainbow"
    >
      <defs>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#8f8cff" stopOpacity="0.05" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#b9b4ff" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="beamIn" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="722" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <linearGradient id="fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.7" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="fadeOut">
          <rect x="860" y="0" width="340" height="700" fill="url(#fade)" />
        </mask>
        <filter id="glow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
        <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#6f6cff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#6f6cff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="800" cy="320" r="330" fill="url(#halo)" />

      {/* Incoming white beam */}
      <line x1="60" y1="408" x2="722" y2="290" stroke="url(#beamIn)" strokeWidth="10" filter="url(#glow)" opacity="0.7" />
      <line x1="60" y1="408" x2="722" y2="290" stroke="url(#beamIn)" strokeWidth="3" />

      {/* Dispersion inside the glass */}
      <polygon points="722,290 868,268 884,298" fill="#fff" opacity="0.14" />

      {/* Outgoing spectrum */}
      <g className="beam-out" mask="url(#fadeOut)">
        <g filter="url(#glow)" opacity="0.55">
          {bands.map((c, i) => (
            <polygon key={c} points={bandPoints(i)} fill={c} />
          ))}
        </g>
        {bands.map((c, i) => (
          <polygon key={c} points={bandPoints(i)} fill={c} />
        ))}
      </g>

      {/* The prism */}
      <polygon
        points="800,150 960,430 640,430"
        fill="url(#glass)"
        stroke="url(#edge)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
