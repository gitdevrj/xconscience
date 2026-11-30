/** O sinal do xconscience: um X inscrito num círculo, com um ponto no centro — o observador. */
export function Sigil({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="0.75" className={className} aria-hidden>
      <circle cx="16" cy="16" r="14.5" />
      <path d="M6.5 6.5 25.5 25.5M25.5 6.5 6.5 25.5" />
      <circle cx="16" cy="16" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}
