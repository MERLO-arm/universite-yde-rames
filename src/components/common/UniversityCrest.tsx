interface UniversityCrestProps {
  logoUrl?: string;
  shortName: string;
  className?: string;
}

/**
 * Renders either the custom logo uploaded in Admin Settings or the default
 * heraldic institutional crest SVG of Université Lumière de Yaoundé.
 */
export function UniversityCrest({ logoUrl, shortName, className = 'w-9 h-9' }: UniversityCrestProps) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={shortName}
        referrerPolicy="no-referrer"
        className={`${className} object-contain shrink-0`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`${className} shrink-0`}
    >
      {/* Classic academic shield */}
      <path
        d="M8 7H40V24C40 34.2 32.8 41.2 24 44C15.2 41.2 8 34.2 8 24V7Z"
        fill="var(--color-primary)"
        stroke="var(--color-accent)"
        strokeWidth="2"
      />
      <path
        d="M12 11H36V23.5C36 31.3 30.5 36.8 24 39.2C17.5 36.8 12 31.3 12 23.5V11Z"
        stroke="var(--color-accent)"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      {/* Open book symbolizing knowledge */}
      <path
        d="M16 25.5C18.5 24.4 21.5 24.6 24 26.2C26.5 24.6 29.5 24.4 32 25.5V32C29.5 31 26.5 31.2 24 32.7C21.5 31.2 18.5 31 16 32V25.5Z"
        stroke="#F8F6F1"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <line x1="24" y1="26.2" x2="24" y2="32.7" stroke="#F8F6F1" strokeWidth="1.3" />
      {/* Rising sun / lamp of light */}
      <circle cx="24" cy="18.5" r="3" fill="var(--color-accent)" />
      <path
        d="M24 13V14.5M19 18.5H17.5M30.5 18.5H29M20.4 14.9L19.4 13.9M27.6 14.9L28.6 13.9"
        stroke="var(--color-accent)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
