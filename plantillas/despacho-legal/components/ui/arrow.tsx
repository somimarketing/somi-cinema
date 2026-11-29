export function ArrowCircle({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden className={className} width="18" height="18">
      <circle cx="9" cy="9" r="9" fill="currentColor" />
      <path d="M5 9h7.5M9.2 5.6 12.6 9l-3.4 3.4" fill="none" strokeWidth="1.5" className="stroke-[var(--arrow-ink,#fff)]" />
    </svg>
  );
}
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 14 14" aria-hidden className={className} width="12" height="12">
      <path d="M1 7h11M7.6 2.6 12 7l-4.4 4.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
