export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden>
        <rect width="28" height="28" rx="7" fill="#526B5B" />
        <circle cx="8" cy="19" r="2" fill="#E8EEE8" />
        <circle cx="14" cy="12" r="2" fill="#E8EEE8" opacity="0.8" />
        <circle cx="20" cy="9" r="2" fill="#E8EEE8" opacity="0.6" />
        <path d="M8 19 Q14 6 20 9" stroke="#E8EEE8" strokeWidth="1" strokeDasharray="2 2" fill="none" opacity="0.7" />
      </svg>
      <span className="text-[15px] font-semibold tracking-tight">Motion &amp; Mechanics</span>
    </span>
  );
}
