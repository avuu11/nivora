interface NivoraLogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function NivoraLogo({ showWordmark = true, size = 'md' }: NivoraLogoProps) {
  const markSize = size === 'sm' ? 26 : size === 'lg' ? 40 : 32;
  const textClass =
    size === 'sm'
      ? 'text-[15px] tracking-[0.22em]'
      : size === 'lg'
        ? 'text-[22px] tracking-[0.24em]'
        : 'text-[17px] tracking-[0.22em]';

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 select-none">
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nivoraPortalLeft" x1="8" y1="6" x2="20" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#30213D" />
            <stop offset="1" stopColor="#7C568F" />
          </linearGradient>
          <linearGradient id="nivoraPortalRight" x1="20" y1="6" x2="32" y2="34" gradientUnits="userSpaceOnUse">
            <stop stopColor="#B99ACB" />
            <stop offset="1" stopColor="#A66F91" />
          </linearGradient>
        </defs>
        {/* Outer subtle portal frame */}
        <path
          d="M20 4C11.163 4 4 11.163 4 20V34H9.5V20C9.5 14.201 14.201 9.5 20 9.5C25.799 9.5 30.5 14.201 30.5 20V34H36V20C36 11.163 28.837 4 20 4Z"
          fill="#E9DDF3"
        />
        {/* Interconnected geometric N forming a pathway */}
        <path
          d="M12.5 32V15.5C12.5 14.119 13.619 13 15 13C15.92 13 16.764 13.505 17.2 14.316L24.5 28.5V32H21.2L15.7 21.4V32H12.5Z"
          fill="url(#nivoraPortalLeft)"
        />
        <path
          d="M27.5 8V24.5C27.5 25.881 26.381 27 25 27C24.08 27 23.236 26.495 22.8 25.684L15.5 11.5V8H18.8L24.3 18.6V8H27.5Z"
          fill="url(#nivoraPortalRight)"
        />
      </svg>
      {showWordmark && (
        <span className={`font-display font-semibold text-[#30213D] ${textClass}`}>
          NIVORA
        </span>
      )}
    </span>
  );
}
