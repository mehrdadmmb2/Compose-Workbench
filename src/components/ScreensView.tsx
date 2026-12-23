import React, { useMemo, useState } from 'react';
import { ArrowRight, Code2, GitBranch } from 'lucide-react';
import { WorkbenchProjectState } from '../types/workbench';
import { ScreenPreviewRenderer } from './ScreenPreviewRenderer';

interface ScreensViewProps {
  state: WorkbenchProjectState;
  onAssignScreenDataset: (screenId: string, datasetId: string) => void;
  onOpenInFlowBuilder: () => void;
}

export const ScreensView: React.FC<ScreensViewProps> = ({
  state,
  onAssignScreenDataset,
  onOpenInFlowBuilder,
}) => {
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedCodeId, setSelectedCodeId] = useState<string | null>(null);
  const [lastTriggered, setLastTriggered] = useState<string | null>(null);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(state.screens.map((s) => s.category)))],
    [state.screens]
  );

  const activeTheme = useMemo(
    () => state.themes.find((t) => t.id === state.previewConfig.themeId) || state.themes[0],
    [state.themes, state.previewConfig.themeId]
  );

  const filtered = state.screens.filter(
    (s) => categoryFilter === 'All' || s.category === categoryFilter
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6 lg:p-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Screen Gallery</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Registered <code className="text-xs">@WorkbenchScreen</code> Story wrappers ready to connect inside the Flow Builder.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenInFlowBuilder}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 cursor-pointer whitespace-nowrap shrink-0"
        >
          <GitBranch className="h-3.5 w-3.5" />
          <span>Open Flow Builder</span>
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        {lastTriggered && (
          <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
            Triggered event: {lastTriggered}
          </div>
        )}
      </div>

      {/* Screen Cards Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {filtered.map((screen) => {
          const dataset = state.mockDatasets.find((d) => d.id === screen.assignedMockDatasetId);
          const showCode = selectedCodeId === screen.id;
          return (
            <div
              key={screen.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c]"
            >
              {/* Live Thumbnail */}
              <div className="flex justify-center border-b border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-[#0d0f14] p-5">
                <div className="h-[310px] w-[235px] overflow-hidden rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#161922]">
                  <ScreenPreviewRenderer
                    screen={screen}
                    theme={activeTheme}
                    colorMode={state.previewConfig.colorMode}
                    dataset={dataset}
                    onTriggerEvent={(ev) => setLastTriggered(`${screen.id} -> ${ev}`)}
                    compact
                  />
                </div>
              </div>

              {/* Metadata & Controls */}
              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div className="space-y-1.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {screen.category} · <span className="font-mono">{screen.module}</span>
                    {screen.requiresStoryWrapper ? ' · Story wrapper' : ''}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {screen.name}
                  </h2>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {screen.description}
                  </p>
                  <div className="pt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    Events: {screen.events.join(', ')}
                  </div>
                </div>

                {showCode && (
                  <pre className="max-h-48 overflow-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d0f14] p-3 font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200">
                    {screen.kotlinSource}
                  </pre>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-3.5 text-xs">
                  <select
                    value={screen.assignedMockDatasetId}
                    onChange={(e) => onAssignScreenDataset(screen.id, e.target.value)}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                    aria-label={`Mock dataset for ${screen.name}`}
                  >
                    {state.mockDatasets.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedCodeId(showCode ? null : screen.id)}
                      className="inline-flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-500 cursor-pointer"
                    >
                      <Code2 className="h-3.5 w-3.5" />
                      <span>{showCode ? 'Hide Code' : 'Story Code'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenInFlowBuilder}
                      className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                    >
                      <span>Wire Flow</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
