// Static decorative artwork for the Bilzy detail page: glowing four-point stars, ringed planets
// and small sparkles, all in Bilzy green.

export const SPARKLE_PATH = 'M5 0C5.4 3.2 6.8 4.6 10 5C6.8 5.4 5.4 6.8 5 10C4.6 6.8 3.2 5.4 0 5C3.2 4.6 4.6 3.2 5 0Z'

/** Small four-point sparkle; size and colour come from `className`. */
export function Glint({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 10 10" className={`absolute ${className}`}>
      <path d={SPARKLE_PATH} />
    </svg>
  )
}

/** Puffy four-point star, lit from the top left, with a green bloom. */
export function Star() {
  return (
    <svg viewBox="0 0 100 100" className="w-full overflow-visible drop-shadow-[0_0_22px_rgba(106,219,116,0.65)]">
      <defs>
        <radialGradient id="star-fill" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#E9FFEB" />
          <stop offset="0.35" stopColor="#8FEA97" />
          <stop offset="0.75" stopColor="#3FBF52" />
          <stop offset="1" stopColor="#1C7A30" />
        </radialGradient>
      </defs>
      <path
        d="M50 4C55 30 70 45 96 50C70 55 55 70 50 96C45 70 30 55 4 50C30 45 45 30 50 4Z"
        fill="url(#star-fill)"
        stroke="#B8F5BE"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Ringed planet: the ring's back half sits behind the sphere, its front half over it. */
export function Planet({ tone = 'bright' }: { tone?: 'bright' | 'dim' }) {
  const id = `planet-${tone}`
  return (
    <svg
      viewBox="0 0 120 100"
      className={`w-full overflow-visible ${tone === 'bright' ? 'drop-shadow-[0_0_20px_rgba(106,219,116,0.55)]' : 'opacity-70 drop-shadow-[0_0_12px_rgba(106,219,116,0.4)]'}`}
    >
      <defs>
        <radialGradient id={`${id}-fill`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#DFFFE2" />
          <stop offset="0.4" stopColor="#6ADB74" />
          <stop offset="1" stopColor="#14532D" />
        </radialGradient>
        <linearGradient id={`${id}-ring`} x1="0" x2="1">
          <stop offset="0" stopColor="#D7FBD9" stopOpacity="0.9" />
          <stop offset="0.5" stopColor="#6ADB74" stopOpacity="0.6" />
          <stop offset="1" stopColor="#D7FBD9" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <g transform="rotate(-18 60 50)">
        <path d="M8 50A52 14 0 0 1 112 50" fill="none" stroke={`url(#${id}-ring)`} strokeWidth="4" />
        <circle cx="60" cy="50" r="30" fill={`url(#${id}-fill)`} />
        <path d="M8 50A52 14 0 0 0 112 50" fill="none" stroke={`url(#${id}-ring)`} strokeWidth="4" />
      </g>
    </svg>
  )
}
