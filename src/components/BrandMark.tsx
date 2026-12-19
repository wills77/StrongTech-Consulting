interface BrandMarkProps {
  tone?: 'dark' | 'light';
}

export function BrandMark({ tone = 'light' }: BrandMarkProps) {
  const isLightText = tone === 'dark';
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="22"
          height="22"
          rx="4"
          fill={isLightText ? '#0B1221' : '#0B1221'}
          stroke={isLightText ? '#1E3A5F' : '#0B1221'}
          strokeWidth="1"
        />
        <path
          d="M6.5 16L10.5 12L13.5 14.5L17.5 8.5"
          stroke="#0EA5E9"
          strokeWidth="2"
          strokeLinecap="square"
        />
        <rect x="15.5" y="6.5" width="3.5" height="3.5" fill="#0066FF" />
      </svg>
      <span
        className={`font-display text-[17px] font-bold tracking-[-0.03em] ${
          isLightText ? 'text-white' : 'text-[#0B1221]'
        }`}
      >
        StrongTech<span className={isLightText ? 'text-[#38BDF8]' : 'text-[#0066FF]'}>Consulting</span>
      </span>
    </span>
  );
}
