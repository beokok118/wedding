'use client';

export function OrnamentDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 my-4 ${className}`}>
      <span
        className="h-px w-12 sm:w-16 opacity-60"
        style={{ backgroundColor: 'var(--w-accent)' }}
      />
      <svg
        width="26"
        height="16"
        viewBox="0 0 26 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ color: 'var(--w-accent)' }}
        aria-hidden="true"
      >
        <path
          d="M13 14C13 14 5.5 9.6 5.5 5.4C5.5 3.1 7.2 1.5 9.3 1.5C10.9 1.5 12.2 2.4 13 3.7C13.8 2.4 15.1 1.5 16.7 1.5C18.8 1.5 20.5 3.1 20.5 5.4C20.5 9.6 13 14 13 14Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="currentColor"
          fillOpacity="0.18"
        />
        <circle cx="2" cy="8" r="1.2" fill="currentColor" />
        <circle cx="24" cy="8" r="1.2" fill="currentColor" />
      </svg>
      <span
        className="h-px w-12 sm:w-16 opacity-60"
        style={{ backgroundColor: 'var(--w-accent)' }}
      />
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="text-center mb-8 px-2">
      {eyebrow && (
        <p
          className="text-[11px] uppercase tracking-[0.28em] font-medium mb-2"
          style={{ color: 'var(--w-accent)' }}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className="font-serif text-3xl sm:text-4xl font-semibold leading-tight"
        style={{ color: 'var(--w-ink)' }}
      >
        {title}
      </h2>
      <OrnamentDivider className="my-3" />
      {subtitle && (
        <p
          className="text-xs sm:text-sm leading-relaxed max-w-sm mx-auto"
          style={{ color: 'var(--w-muted)' }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
