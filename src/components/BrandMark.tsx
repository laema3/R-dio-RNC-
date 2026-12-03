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
      <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
        <img
          src={logoUrl}
          alt={name}
          referrerPolicy="no-referrer"
          className="h-8 w-auto max-w-[140px] object-contain"
        />
        {!compact && (
          <span className="font-display font-bold text-lg tracking-tight text-slate-900">
            {name}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="var(--brand-primary)" />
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
