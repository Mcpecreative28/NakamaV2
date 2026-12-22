export function NakamaMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="nm-moon" x1="30" y1="15" x2="95" y2="90" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EDE9FE" />
          <stop offset="1" stopColor="#A78BFA" />
        </linearGradient>
        <linearGradient id="nm-accent" x1="40" y1="40" x2="85" y2="85" gradientUnits="userSpaceOnUse">
          <stop stopColor="#A855F7" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="52" r="36" fill="url(#nm-moon)" opacity="0.95" />
      <path d="M26 34c8-5 60-5 68 0l-3 8H29l-3-8Z" fill="#18181B" />
      <path d="M36 42h48v5H36z" fill="#18181B" />
      <rect x="38" y="47" width="8" height="34" fill="#18181B" />
      <rect x="74" y="47" width="8" height="34" fill="#18181B" />
      <path d="M55 52v20l17-10-17-10Z" fill="url(#nm-accent)" />
      <path d="M30 88c10-5 20-5 30 0 10-5 20-5 30 0v8c-10-5-20-5-30 0-10-5-20-5-30 0v-8Z" fill="#F9A8D4" />
      <path d="M30 88c10-5 20-5 30 0 10-5 20-5 30 0" stroke="#18181B" strokeWidth="2.5" />
      <ellipse cx="22" cy="60" rx="5" ry="3" fill="#F472B6" transform="rotate(-35 22 60)" />
      <ellipse cx="98" cy="64" rx="5" ry="3" fill="#F472B6" transform="rotate(30 98 64)" />
    </svg>
  );
}

export function NakamaWordmark() {
  return (
    <span className="bg-gradient-to-b from-white via-violet-200 to-violet-400 bg-clip-text text-xl font-black italic tracking-tight text-transparent">
      Nakama
    </span>
  );
}
