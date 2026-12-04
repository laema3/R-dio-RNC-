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
      <span className="inline-flex items-center gap-2 sm:gap-3 min-w-0 max-w-full">
        <img
          src={logoUrl}
          alt={name}
          referrerPolicy="no-referrer"
          className={
            compact
              ? 'h-11 sm:h-14 w-auto max-w-[160px] sm:max-w-[210px] object-contain rounded-xl shrink-0'
              : 'h-12 sm:h-[88px] lg:h-[108px] w-auto max-w-[150px] sm:max-w-[280px] lg:max-w-[476px] object-contain rounded-xl sm:rounded-2xl shrink-0'
          }
        />
        {!compact && (
          <span className="hidden sm:inline font-display font-bold text-base lg:text-lg tracking-tight text-slate-900 truncate">
            {name}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 sm:gap-3 min-w-0 max-w-full">
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={
          compact
            ? 'w-10 h-10 sm:w-12 sm:h-12 shrink-0 rounded-xl'
            : 'w-11 h-11 sm:w-20 sm:h-20 lg:w-[102px] lg:h-[102px] shrink-0 rounded-xl sm:rounded-2xl'
        }
      >
        <rect width="32" height="32" rx="10" fill="var(--brand-primary)" />
        <path
          d="M9 19V13M13 22V10M17 18V14M21 21V11M25 17V15"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="font-display font-bold text-sm sm:text-lg tracking-tight text-slate-900 truncate">
        {name}
      </span>
    </span>
  );
}
