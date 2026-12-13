export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id="mm-bg" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5C7766" />
          <stop offset="100%" stopColor="#43584B" />
        </linearGradient>
      </defs>
      {/* Sculpted sage tile with subtle inner top edge */}
      <rect width="32" height="32" rx="8.5" fill="url(#mm-bg)" />
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7.75" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1.5" />

      {/* Subtle reference baseline */}
      <line x1="6.5" y1="23.5" x2="25.5" y2="23.5" stroke="#E8EEE8" strokeOpacity="0.28" strokeWidth="1.2" strokeLinecap="round" />

      {/* Kinematic M-wave trajectory curve */}
      <path
        d="M7.5 22.5 C9.5 11.5 13 9.5 15.8 16.5 C18 22 20.5 19.5 23.6 10.2"
        stroke="#F5F5F2"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Precision velocity arrowhead at vector tip */}
      <path
        d="M20.2 10.6 L24.2 9.2 L24.6 13.4"
        stroke="#F5F5F2"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Origin reference ring */}
      <circle cx="7.5" cy="22.5" r="2.2" fill="#43584B" stroke="#E8EEE8" strokeWidth="1.6" />

      {/* Crest strobe particle */}
      <circle cx="12.1" cy="12.3" r="2.1" fill="#FFFFFF" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="group flex items-center gap-2.5">
      <span className="inline-flex transition-transform duration-200 group-hover:scale-[1.04]">
        <BrandMark size={30} />
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-ink">
        Motion <span className="font-serif font-normal italic text-accent">&amp;</span> Mechanics
      </span>
    </span>
  );
}
