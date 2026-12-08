export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`brand-mark ${className}`.trim()}
      viewBox="0 0 40 40"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="1" y="1" width="38" height="38" rx="7" fill="currentColor" />
      <path
        d="M20 8.5v23M8.5 20h23M11.9 11.9l16.2 16.2M28.1 11.9L11.9 28.1"
        stroke="var(--paper)"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="3.3" fill="var(--red)" />
    </svg>
  );
}
