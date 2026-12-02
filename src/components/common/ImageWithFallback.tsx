import { useEffect, useState } from 'react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
}

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#D6E6FC"/>
          <stop offset="55%" stop-color="#8DBCF5"/>
          <stop offset="100%" stop-color="#006CE4"/>
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#g)"/>
      <circle cx="650" cy="120" r="64" fill="#FFFFFF" fill-opacity="0.28"/>
      <path d="M0 390 Q220 310 430 375 T800 350 L800 500 L0 500 Z" fill="#1A1A1A" fill-opacity="0.16"/>
      <text x="48" y="450" fill="#FFFFFF" font-family="Georgia, serif" font-size="30" font-weight="600">TripWise</text>
    </svg>`,
  );

export function ImageWithFallback({ src, alt, className = '' }: ImageWithFallbackProps) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  useEffect(() => {
    setImgSrc(src || FALLBACK_SVG);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (imgSrc !== FALLBACK_SVG) setImgSrc(FALLBACK_SVG);
      }}
      className={className}
    />
  );
}
