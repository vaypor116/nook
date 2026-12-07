export function NookLogo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        width="40"
        height="40"
        rx="12"
        className="fill-accent-soft"
      />
      <path
        d="M11 28V18.5C11 13.5294 15.0294 9.5 20 9.5C24.9706 9.5 29 13.5294 29 18.5V28C29 29.6569 27.6569 31 26 31H14C12.3431 31 11 29.6569 11 28Z"
        className="fill-accent"
      />
      <circle cx="17" cy="19.5" r="2.1" className="fill-accent-ink" />
      <circle cx="23" cy="19.5" r="2.1" className="fill-accent-ink" />
      <path
        d="M17.2 24C18.3 25.3 21.7 25.3 22.8 24"
        stroke="currentColor"
        className="text-accent-ink"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
