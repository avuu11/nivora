import { useState } from 'react';

interface CategoryArtProps {
  slug: string;
  imagePath: string | null;
  alt: string;
  className?: string;
}

function SvgFallback({ slug }: { slug: string }) {
  switch (slug) {
    case 'employment':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="empBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E9DDF3" />
              <stop offset="100%" stopColor="#F8E6EF" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#empBg)" />
          <path d="M60 225 H150 V175 H240 V125 H340" stroke="#30213D" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.82" />
          <path d="M60 250 H175 V200 H265 V150 H340" stroke="#B99ACB" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.7" />
          <circle cx="340" cy="125" r="18" fill="#A66F91" opacity="0.85" />
          <rect x="112" y="88" width="64" height="64" rx="18" fill="#FFF9FC" opacity="0.75" />
        </svg>
      );
    case 'housing':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="houseBg" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#F8E6EF" />
              <stop offset="100%" stopColor="#E9DDF3" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#houseBg)" />
          <path d="M100 245 V148 L200 72 L300 148 V245 Z" fill="#FFF9FC" fillOpacity="0.88" />
          <path d="M148 245 V178 C148 149 171 126 200 126 C229 126 252 149 252 178 V245" fill="#C9B8D8" fillOpacity="0.65" />
          <path d="M174 245 V192 C174 177 185 166 200 166 C215 166 226 177 226 192 V245" fill="#30213D" fillOpacity="0.78" />
          <path d="M88 152 L200 66 L312 152" stroke="#A66F91" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
    case 'healthcare':
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="hcBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8E6EF" />
              <stop offset="100%" stopColor="#E5C9D9" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#hcBg)" />
          <circle cx="200" cy="150" r="88" fill="#FFF9FC" fillOpacity="0.75" />
          <circle cx="200" cy="150" r="56" fill="#E9DDF3" fillOpacity="0.85" />
          <rect x="184" y="106" width="32" height="88" rx="10" fill="#A66F91" />
          <rect x="156" y="134" width="88" height="32" rx="10" fill="#30213D" fillOpacity="0.86" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 400 300" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="ssBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#E9DDF3" />
              <stop offset="100%" stopColor="#C9B8D8" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill="url(#ssBg)" />
          <path d="M200 58 L286 96 V154 C286 205 248 238 200 256 C152 238 114 205 114 154 V96 Z" fill="#FFF9FC" fillOpacity="0.85" />
          <path d="M200 84 L262 111 V152 C262 190 235 214 200 228 C165 214 138 190 138 152 V111 Z" fill="#30213D" fillOpacity="0.16" />
          <circle cx="200" cy="152" r="30" fill="#A66F91" fillOpacity="0.85" />
          <path d="M186 152 L196 162 L216 140" stroke="#FFF9FC" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      );
  }
}

export function CategoryArt({ slug, imagePath, alt, className = '' }: CategoryArtProps) {
  const [failed, setFailed] = useState(false);

  if (!imagePath || failed) {
    return (
      <div className={`overflow-hidden bg-[#E9DDF3] ${className}`}>
        <SvgFallback slug={slug} />
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#E9DDF3] ${className}`}>
      <img
        src={imagePath}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </div>
  );
}
