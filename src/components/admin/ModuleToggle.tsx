import React from 'react';

interface ModuleToggleProps {
  enabled: boolean;
  onToggle: () => void;
  label: string;
  compact?: boolean;
  inverted?: boolean;
}

export function ModuleToggle({
  enabled,
  onToggle,
  label,
  compact = false,
  inverted = false,
}: ModuleToggleProps) {
  if (compact) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={`${enabled ? 'Desabilitar' : 'Habilitar'} módulo ${label}`}
        title={enabled ? `Desabilitar ${label}` : `Habilitar ${label}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 cursor-pointer ${
          inverted
            ? enabled
              ? 'bg-white/95'
              : 'bg-white/30'
            : enabled
            ? 'bg-emerald-600'
            : 'bg-slate-300'
        }`}
        style={!inverted && enabled ? { backgroundColor: 'var(--brand-primary)' } : undefined}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full transition-transform duration-150 ${
            inverted
              ? enabled
                ? 'translate-x-4.5 bg-slate-900'
                : 'translate-x-1 bg-white'
              : enabled
              ? 'translate-x-4.5 bg-white'
              : 'translate-x-1 bg-white'
          }`}
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onToggle}
      className={`inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        enabled
          ? 'bg-white border-slate-200 text-slate-900 hover:bg-slate-50'
          : 'bg-slate-100 border-slate-200 text-slate-500 hover:bg-slate-200/70'
      }`}
    >
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-150 ${
          enabled ? 'bg-emerald-600' : 'bg-slate-300'
        }`}
        style={enabled ? { backgroundColor: 'var(--brand-primary)' } : undefined}
      >
        <span
          className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform duration-150 ${
            enabled ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </span>
      <span>{enabled ? 'Habilitado' : 'Desabilitado'}</span>
    </button>
  );
}
