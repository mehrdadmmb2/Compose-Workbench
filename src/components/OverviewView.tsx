import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Box,
  Database,
  Download,
  GitBranch,
  Layers,
  Palette,
  Smartphone,
} from 'lucide-react';
import { WorkbenchProjectState, WorkbenchSection } from '../types/workbench';
import { getCompatibilityIssues } from '../utils/storage';

interface OverviewViewProps {
  state: WorkbenchProjectState;
  onNavigate: (section: WorkbenchSection) => void;
  onSelectComponent: (id: string) => void;
  onDownloadBundle: () => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  state,
  onNavigate,
  onSelectComponent,
  onDownloadBundle,
}) => {
  const unsupported = state.components.filter((c) => !c.supported);
  const selectedModules = state.modules.filter((m) => m.selectedForShowcase);
  const compatIssues = getCompatibilityIssues(state.compatibility);

  const componentIds = state.components.map((c) => c.id);
  const duplicateIds = componentIds.filter((id, idx) => componentIds.indexOf(id) !== idx);

  const stats = [
    { label: 'Components', value: state.components.length, note: `${unsupported.length} diagnostic`, icon: Box, target: 'components' as WorkbenchSection },
    { label: 'Screens', value: state.screens.length, note: `${state.screens.reduce((a, s) => a + s.events.length, 0)} named events`, icon: Smartphone, target: 'screens' as WorkbenchSection },
    { label: 'Flows', value: state.flows.length, note: `${state.flows.reduce((a, f) => a + f.edges.length, 0)} connections`, icon: GitBranch, target: 'flow-builder' as WorkbenchSection },
    { label: 'Mock Datasets', value: state.mockDatasets.length, note: 'Offline JSON fixtures', icon: Database, target: 'mock-data' as WorkbenchSection },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-1.5">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {state.projectName} · Schema {state.schemaVersion} · {selectedModules.length} of {state.modules.length} modules included
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Compose Workbench
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Discover annotated Jetpack Compose components, edit parameters and visual states, connect screens in the Flow Builder, and export the full multi-module Kotlin, KSP, Gradle, and Android Studio plugin project.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('flow-builder')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-medium text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>Open Flow Builder</span>
          </button>
          <button
            type="button"
            onClick={onDownloadBundle}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download Project ZIP</span>
          </button>
        </div>
      </div>

      {/* Stat Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, note, icon: Icon, target }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigate(target)}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] p-5 text-left hover:border-indigo-500/60 transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
              <Icon className="h-4 w-4 text-slate-400 group-hover:text-indigo-500 transition-colors" />
            </div>
            <div className="mt-3 text-3xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
              {value}
            </div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{note}</div>
          </button>
        ))}
      </div>

      {/* Diagnostics Banner if any */}
      {(unsupported.length > 0 || duplicateIds.length > 0 || compatIssues.length > 0) && (
        <div className="rounded-xl border border-amber-500/35 bg-amber-500/5 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Registry &amp; Compatibility Diagnostics</span>
          </div>
          <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
            {unsupported.map((comp) => (
              <div key={comp.id} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-t border-amber-500/15 pt-2 first:border-t-0 first:pt-0">
                <div>
                  <span className="font-semibold">{comp.name}</span> ({comp.module}) — unsupported automatic parameters require a Story wrapper.
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSelectComponent(comp.id);
                    onNavigate('components');
                  }}
                  className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Inspect diagnostic</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            ))}
            {duplicateIds.length > 0 && (
              <div className="border-t border-amber-500/15 pt-2 text-red-600 dark:text-red-400">
                Duplicate component IDs detected: {duplicateIds.join(', ')}
              </div>
            )}
            {compatIssues.map((msg, idx) => (
              <div key={idx} className="border-t border-amber-500/15 pt-2">
                {msg}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Multi-module Table & Quick Access */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Layers className="h-4 w-4 text-slate-400" />
              <span>Multi-Module Project Topology</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('build-export')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Configure export
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-2.5 font-medium">Module</th>
                  <th className="px-4 py-2.5 font-medium">Type</th>
                  <th className="px-4 py-2.5 font-medium text-right">Components</th>
                  <th className="px-4 py-2.5 font-medium text-right">Screens</th>
                  <th className="px-5 py-2.5 font-medium text-right">Included</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {state.modules.map((mod) => {
                  const compCount = state.components.filter((c) => c.module === mod.name).length;
                  const screenCount = state.screens.filter((s) => s.module === mod.name).length;
                  return (
                    <tr key={mod.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="px-5 py-3 font-mono font-medium text-slate-900 dark:text-slate-100">
                        {mod.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{mod.type}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {compCount}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {screenCount}
                      </td>
                      <td className="px-5 py-3 text-right font-medium text-slate-700 dark:text-slate-300">
                        {mod.selectedForShowcase ? 'Yes' : 'Excluded'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recently Viewed + Design System */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Recently Viewed</h2>
            <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
              {state.recentIds
                .map((id) => state.components.find((c) => c.id === id))
                .filter(Boolean)
                .slice(0, 4)
                .map((comp) => (
                  <button
                    key={comp!.id}
                    type="button"
                    onClick={() => {
                      onSelectComponent(comp!.id);
                      onNavigate('components');
                    }}
                    className="flex w-full items-center justify-between py-2.5 text-left hover:text-indigo-500 transition-colors cursor-pointer"
                  >
                    <div>
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100">{comp!.name}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {comp!.category} · {comp!.module}
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('design-system')}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] p-5 text-left hover:border-indigo-500/60 transition-colors cursor-pointer space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                <Palette className="h-4 w-4 text-slate-400" />
                <span>Design System</span>
              </div>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {state.themes.length} registered @WorkbenchTheme presets with Light &amp; Dark palettes, type ramp, shapes, and spacing tokens.
            </p>
          </button>
        </div>
      </div>

      {/* Transparent Runtime Note */}
      <div className="border-t border-slate-200 dark:border-slate-800 pt-5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-300">Browser Workspace Note:</span>{' '}
        This interactive environment previews Compose components and Flow navigation natively in the browser and exports real Kotlin, KSP, Gradle, IntelliJ Platform plugin, and <span className="font-mono">.compose-workbench/</span> configuration files as a ZIP archive. Compiling actual Android APKs and plugin ZIPs requires a local JDK, Gradle, and Android SDK toolchain.
      </div>
    </div>
  );
};
