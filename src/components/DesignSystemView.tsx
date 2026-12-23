import React, { useState } from 'react';
import { Check, Moon, Sun } from 'lucide-react';
import { ThemePaletteTokens, WorkbenchProjectState } from '../types/workbench';

interface DesignSystemViewProps {
  state: WorkbenchProjectState;
  onSelectTheme: (themeId: string) => void;
}

export const DesignSystemView: React.FC<DesignSystemViewProps> = ({ state, onSelectTheme }) => {
  const [selectedThemeId, setSelectedThemeId] = useState(state.previewConfig.themeId);
  const [mode, setMode] = useState<'light' | 'dark'>(state.previewConfig.colorMode);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  const theme = state.themes.find((t) => t.id === selectedThemeId) || state.themes[0];
  const tokens: ThemePaletteTokens = mode === 'dark' ? theme.dark : theme.light;

  const copyValue = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedToken(key);
    setTimeout(() => setCopiedToken(null), 1400);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 lg:p-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Design System Explorer
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Registered <code className="text-xs">@WorkbenchTheme</code> color palettes, typography ramp, shape radii, and spacing tokens. Click any swatch to copy its value.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMode((m) => (m === 'dark' ? 'light' : 'dark'))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            {mode === 'dark' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            <span>{mode === 'dark' ? 'Dark Palette' : 'Light Palette'}</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectTheme(theme.id)}
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-500 cursor-pointer whitespace-nowrap"
          >
            Apply to Previews
          </button>
        </div>
      </div>

      {/* Theme Switcher */}
      <div className="flex flex-wrap gap-2">
        {state.themes.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSelectedThemeId(t.id)}
            className={`rounded-lg border px-3.5 py-2 text-left text-xs transition-colors cursor-pointer ${
              t.id === theme.id
                ? 'border-indigo-500 bg-indigo-500/8 text-indigo-700 dark:text-indigo-300 font-semibold'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div>{t.name}</div>
            <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 font-normal">
              {t.id}
            </div>
          </button>
        ))}
      </div>

      {/* Color Palettes */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Color Tokens</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {(Object.entries(tokens) as Array<[keyof ThemePaletteTokens, string]>).map(([token, hex]) => (
            <button
              key={token}
              type="button"
              onClick={() => copyValue(token, hex)}
              className="group overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] text-left cursor-pointer hover:border-indigo-500/60 transition-colors"
            >
              <div className="h-14 w-full border-b border-slate-200/40 dark:border-slate-800/40" style={{ backgroundColor: hex }} />
              <div className="p-2.5 space-y-0.5">
                <div className="flex items-center justify-between gap-1 text-[11px] font-medium text-slate-900 dark:text-slate-100">
                  <span className="truncate">{token}</span>
                  {copiedToken === token && <Check className="h-3 w-3 text-emerald-500 shrink-0" />}
                </div>
                <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400 uppercase">{hex}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Typography Ramp */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Typography Scale</h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c]">
          {theme.typography.map((item) => (
            <div
              key={item.token}
              className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="w-44 shrink-0">
                <div className="font-mono text-xs font-medium text-indigo-600 dark:text-indigo-400">
                  {item.token}
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  {item.sizeSp}sp / {item.lineHeightSp}sp · w{item.weight}
                </div>
              </div>
              <div
                className="flex-1 truncate text-slate-900 dark:text-slate-100"
                style={{ fontSize: `${Math.min(item.sizeSp, 28)}px`, fontWeight: item.weight }}
              >
                {item.sample}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shapes & Spacing */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Shapes</h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c]">
            {theme.shapes.map((shape) => (
              <div key={shape.token} className="flex items-center gap-4 p-3.5">
                <div
                  className="h-10 w-14 shrink-0 border-2 border-indigo-500 bg-indigo-500/10"
                  style={{ borderRadius: `${shape.radiusDp}px` }}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                      {shape.token}
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">{shape.radiusDp}dp</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{shape.usage}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Spacing Tokens</h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c]">
            {theme.spacing.map((sp) => (
              <div key={sp.token} className="flex items-center gap-4 p-3.5">
                <div className="w-20 shrink-0 font-mono text-xs text-slate-900 dark:text-slate-100">
                  {sp.token}
                </div>
                <div className="w-12 shrink-0 font-mono text-xs text-slate-500 tabular-nums">
                  {sp.dp}dp
                </div>
                <div className="flex-1 flex items-center gap-3">
                  <div
                    className="h-3 rounded-sm bg-indigo-500"
                    style={{ width: `${Math.min(180, sp.dp * 4)}px` }}
                  />
                  <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {sp.usage}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
