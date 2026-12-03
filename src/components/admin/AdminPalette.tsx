import React from 'react';
import { Check } from 'lucide-react';
import { useCMS } from '../../context/CMSContext';
import { PRESET_PALETTES } from '../../data/defaultData';
import { ColorPalette } from '../../types';

export function AdminPalette() {
  const { state, updatePalette } = useCMS();
  const { palette } = state;

  const handleCustomColorChange = (field: keyof ColorPalette, value: string) => {
    updatePalette({
      ...palette,
      id: 'custom',
      name: 'Paleta Personalizada',
      description: 'Cores ajustadas manualmente para o perfil da emissora.',
      [field]: value,
    });
  };

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="font-display font-bold text-2xl text-slate-900 tracking-tight">
          Paleta de Cores do Portal
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Mantenha sempre o fundo claro e limpo, ajustando os tons de destaque, botões e superfícies
          suaves de acordo com o perfil da sua rádio.
        </p>
      </div>

      {/* Curated Light-Mode Presets */}
      <div>
        <h2 className="font-display font-semibold text-base text-slate-900 mb-3">
          Paletas Prontas (Fundo Claro)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PRESET_PALETTES.map((preset) => {
            const isSelected = palette.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => updatePalette(preset)}
                className={`text-left p-5 rounded-xl bg-white border transition-colors cursor-pointer ${
                  isSelected ? 'ring-2 ring-offset-1' : 'border-slate-200 hover:border-slate-300'
                }`}
                style={
                  isSelected
                    ? { borderColor: preset.primary, boxShadow: `0 0 0 1px ${preset.primary}` }
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-6 h-6 rounded-md border border-black/10"
                      style={{ backgroundColor: preset.primary }}
                    />
                    <span
                      className="w-6 h-6 rounded-md border border-black/10"
                      style={{ backgroundColor: preset.secondary }}
                    />
                    <span
                      className="w-6 h-6 rounded-md border border-slate-200"
                      style={{ backgroundColor: preset.surface }}
                    />
                  </div>
                  {isSelected && (
                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold"
                      style={{ color: preset.primary }}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Ativa
                    </span>
                  )}
                </div>
                <p className="font-display font-semibold text-sm text-slate-900">{preset.name}</p>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{preset.description}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Hex Color Pickers + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6 space-y-5">
          <h2 className="font-display font-semibold text-base text-slate-900">
            Ajuste Fino de Cores
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                key: 'primary' as const,
                label: 'Cor Principal (Botões & Links)',
                value: palette.primary,
              },
              {
                key: 'primaryDark' as const,
                label: 'Cor Principal Escura (Hover)',
                value: palette.primaryDark,
              },
              {
                key: 'secondary' as const,
                label: 'Cor Secundária de Destaque',
                value: palette.secondary,
              },
              {
                key: 'surface' as const,
                label: 'Fundo Suave de Realce',
                value: palette.surface,
              },
            ].map((item) => (
              <div key={item.key} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
                <label className="block text-xs font-medium text-slate-700 mb-2">
                  {item.label}
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    type="color"
                    value={item.value}
                    onChange={(e) => handleCustomColorChange(item.key, e.target.value)}
                    className="w-10 h-10 rounded-md border border-slate-200 bg-white cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={item.value}
                    onChange={(e) => handleCustomColorChange(item.key, e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono-tabular bg-white border border-slate-200 rounded-md text-slate-900"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Component Preview */}
        <div className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Prévia em Tempo Real</p>
            <h3 className="font-display font-bold text-lg text-slate-900 mt-1">
              {state.settings.name}
            </h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Veja como botões, links e áreas destacadas ficam sobre o fundo claro normal do portal.
            </p>

            <div
              className="mt-5 p-4 rounded-xl border"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
              }}
            >
              <p className="text-xs font-semibold" style={{ color: palette.primary }}>
                Programação Sertaneja 24h
              </p>
              <p className="font-display font-bold text-base text-slate-900 mt-1">
                Manhã RNC — Uberaba, MG
              </p>
              <p className="text-xs text-slate-600 mt-1">
                WhatsApp ao vivo: {state.settings.whatsapp}
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-3">
            <span
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white rounded-lg"
              style={{ backgroundColor: palette.primary }}
            >
              Ouvir Ao Vivo
            </span>
            <span
              className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-200 text-slate-800"
            >
              Agendar Horário
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
