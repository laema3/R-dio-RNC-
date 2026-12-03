import React, { useState } from 'react';
import { Radio } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackSubtitle,
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200/80 text-slate-600 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center mb-3 border"
          style={{
            backgroundColor: 'var(--brand-surface)',
            borderColor: 'var(--brand-border)',
            color: 'var(--brand-primary)',
          }}
        >
          <Radio className="w-5 h-5" />
        </div>
        {fallbackTitle && (
          <p className="font-display font-semibold text-sm text-slate-900 max-w-xs truncate">
            {fallbackTitle}
          </p>
        )}
        {fallbackSubtitle && (
          <p className="text-xs text-slate-500 mt-1 max-w-xs line-clamp-2">{fallbackSubtitle}</p>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
