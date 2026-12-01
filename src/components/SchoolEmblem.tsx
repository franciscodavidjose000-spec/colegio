import { useEffect, useState } from 'react';
import { GraduationCap } from 'lucide-react';

export function SchoolEmblem({
  className = 'h-9 w-9',
  logoUrl,
}: {
  className?: string;
  logoUrl?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt="Emblema Complexo Escolar Nzala Nsenga"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} object-contain rounded-lg`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 64 68"
      className={className}
      role="img"
      aria-label="Emblema Oficial Complexo Escolar Nzala Nsenga"
    >
      {/* Outer Shield Border (Orange / Crimson Institutional Accent) */}
      <path
        d="M32 3L58 11V30C58 45.8 46.8 57.2 32 62C17.2 57.2 6 45.8 6 30V11L32 3Z"
        fill="#EA580C"
      />
      {/* Deep Navy Shield Frame */}
      <path
        d="M32 6.5L54.5 13.5V30C54.5 43.8 44.6 54.1 32 58.5C19.4 54.1 9.5 43.8 9.5 30V13.5L32 6.5Z"
        fill="#0B1F3A"
      />
      {/* White Interior Shield */}
      <path
        d="M32 10.5L50.5 16.5V30C50.5 41.5 42.3 50.2 32 54C21.7 50.2 13.5 41.5 13.5 30V16.5L32 10.5Z"
        fill="#FFFFFF"
      />
      {/* Top Institutional Band */}
      <path
        d="M17.5 22.5H46.5"
        stroke="#0B1F3A"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.3"
      />
      <rect x="21" y="15.5" width="22" height="3.2" rx="1.6" fill="#0B1F3A" />
      {/* Open Book */}
      <path
        d="M19 28.5C23.5 26.8 28 27.6 32 30C36 27.6 40.5 26.8 45 28.5V42.5C40.5 40.8 36 41.6 32 44C28 41.6 23.5 40.8 19 42.5V28.5Z"
        fill="#0B1F3A"
      />
      <path
        d="M21 30.2C24.5 28.9 28.2 29.6 31.2 31.6V41.5C28.2 39.7 24.5 39 21 40.2V30.2Z"
        fill="#FFFFFF"
      />
      <path
        d="M43 30.2C39.5 28.9 35.8 29.6 32.8 31.6V41.5C35.8 39.7 39.5 39 43 40.2V30.2Z"
        fill="#FFFFFF"
      />
      {/* Bottom Institutional Ribbon */}
      <path
        d="M10 50.5C18 47.5 25 49 32 51.5C39 49 46 47.5 54 50.5L51 58C44 55.2 38 56.5 32 58.5C26 56.5 20 55.2 13 58L10 50.5Z"
        fill="#EA580C"
      />
    </svg>
  );
}

export function SchoolImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  priority = false,
  sizes,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-navy-900 to-navy-800 text-white p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <GraduationCap className="h-10 w-10 text-orange-400 mb-3" />
        <span className="font-display text-sm font-semibold tracking-tight text-white/90">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      sizes={sizes}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
