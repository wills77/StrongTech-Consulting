import { useState } from 'react';
import { GENERATED_IMAGES } from '../data/catalog';

interface VisualAssetProps {
  visualKey?: string;
  screenshotUrl?: string;
  alt: string;
  className?: string;
  aspectClass?: string;
}

const IMAGE_MAP: Record<string, string> = {
  hero: GENERATED_IMAGES.hero,
  dataAnalytics: GENERATED_IMAGES.dataAnalytics,
  aiSolutions: GENERATED_IMAGES.aiSolutions,
  automation: GENERATED_IMAGES.automation,
  portfolioSaas: GENERATED_IMAGES.portfolioSaas,
  blogStrategy: GENERATED_IMAGES.blogStrategy,
};

function safeImageSrc(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
    return '';
  } catch {
    return '';
  }
}

export function VisualAsset({
  visualKey = 'portfolioSaas',
  screenshotUrl,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
}: VisualAssetProps) {
  const [failed, setFailed] = useState(false);
  const [screenshotFailed, setScreenshotFailed] = useState(false);
  const safeScreenshot = safeImageSrc(screenshotUrl);
  const src = safeScreenshot && !screenshotFailed ? safeScreenshot : IMAGE_MAP[visualKey];

  // Custom architectural SVG graphic for secondary slots or image fallback
  if (!src || (failed && (!safeScreenshot || screenshotFailed))) {
    return (
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-[#060B16] via-[#0B1221] to-[#111C33] ${aspectClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          className="absolute inset-0 h-full w-full opacity-35"
          viewBox="0 0 400 300"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern id={`grid-${visualKey}`} width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#0EA5E9" strokeWidth="0.5" strokeOpacity="0.28" />
            </pattern>
          </defs>
          <rect width="400" height="300" fill={`url(#grid-${visualKey})`} />
          <rect x="64" y="64" width="120" height="120" stroke="#0066FF" strokeWidth="1.2" strokeOpacity="0.7" />
          <rect x="128" y="96" width="144" height="112" stroke="#0EA5E9" strokeWidth="1.2" strokeOpacity="0.6" />
          <path d="M64 184 L200 112 L336 144" stroke="#E2E8F0" strokeWidth="1.2" strokeOpacity="0.55" />
          <circle cx="200" cy="112" r="4" fill="#0EA5E9" />
          <circle cx="128" cy="96" r="3" fill="#0066FF" />
          <circle cx="272" cy="208" r="3" fill="#E2E8F0" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#0B1221] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => {
          if (safeScreenshot && !screenshotFailed && src === safeScreenshot) {
            setScreenshotFailed(true);
          } else {
            setFailed(true);
          }
        }}
        className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
      />
    </div>
  );
}
