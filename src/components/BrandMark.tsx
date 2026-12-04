import React from 'react';
import { useCMS } from '../context/CMSContext';

interface BrandMarkProps {
  compact?: boolean;
}

export function BrandMark({ compact = false }: BrandMarkProps) {
  const { state } = useCMS();
  const { name, logoUrl } = state.settings;

  if (logoUrl) {
    return (
      <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
        <img
          src={logoUrl}
          alt={name}
          referrerPolicy="no-referrer"
          className={
            compact
              ? 'h-14 w-auto max-w-[210px] object-contain rounded-xl'
              : 'h-[88px] sm:h-[108px] w-auto max-w-[260px] sm:max-w-[380px] lg:max-w-[476px] object-contain rounded-2xl'
          }
        />
        {!compact && (
          <span className="font-display font-bold text-lg tracking-tight text-slate-900">
            {name}
          </span>
        )}
      </span>
    );
  }

  const iconSize = compact ? 48 : 102;

  return (
    <span className="inline-flex items-center gap-3 whitespace-nowrap shrink-0">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0 rounded-2xl"
      >
        <rect width="32" height="32" rx="10" fill="var(--brand-primary)" />
        <path
          d="M9 19V13M13 22V10M17 18V14M21 21V11M25 17V15"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-display font-bold text-lg tracking-tight text-slate-900">
        {name}
      </span>
    </span>
  );
}
