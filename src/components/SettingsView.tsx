import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Moon, RotateCcw, Sun } from 'lucide-react';
import { CompatibilityConfig, WorkbenchProjectState } from '../types/workbench';
import { getCompatibilityIssues } from '../utils/storage';

interface SettingsViewProps {
  state: WorkbenchProjectState;
  onUpdateProjectName: (name: string) => void;
  onToggleIdeTheme: () => void;
  onToggleAutoSave: () => void;
  onUpdateCompatibility: (patch: Partial<CompatibilityConfig>) => void;
  onResetWorkspace: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  state,
  onUpdateProjectName,
  onToggleIdeTheme,
  onToggleAutoSave,
  onUpdateCompatibility,
  onResetWorkspace,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const compatIssues = getCompatibilityIssues(state.compatibility);

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6 lg:p-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5 space-y-1">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Configure workspace appearance, persistence, and target Kotlin / KSP / AGP compatibility versions.
        </p>
      </div>

      {/* General */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] divide-y divide-slate-200 dark:divide-slate-800">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Project Name</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Used in <code className="font-mono">settings.gradle.kts</code> and exported ZIP archives.
            </div>
          </div>
          <input
            type="text"
            value={state.projectName}
            onChange={(e) => onUpdateProjectName(e.target.value)}
            className="w-full sm:w-64 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">IDE Appearance</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Switch between Dark and Light workbench chrome.
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleIdeTheme}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {state.ideTheme === 'dark' ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            <span>{state.ideTheme === 'dark' ? 'Dark Theme' : 'Light Theme'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Auto-Save Workspace</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Persist custom categories, states, mock datasets, and flows in browser storage.
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleAutoSave}
            className={`h-6 w-11 rounded-full transition-colors cursor-pointer ${
              state.autoSave ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
            aria-label="Toggle auto-save"
          >
            <span
              className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                state.autoSave ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Compatibility Matrix */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Toolchain Compatibility Checker
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Versions written to generated Gradle scripts and <code className="font-mono">COMPATIBILITY.md</code>.
            </p>
          </div>
          {compatIssues.length === 0 ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Compatible preset
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              {compatIssues.length} mismatch
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 text-xs">
          <div className="space-y-1">
            <label className="text-slate-500 dark:text-slate-400">Android Studio</label>
            <select
              value={state.compatibility.androidStudio}
              onChange={(e) => onUpdateCompatibility({ androidStudio: e.target.value })}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2.5 py-1.5"
            >
              <option>Ladybug (2024.2.1+)</option>
              <option>Koala (2024.1.2)</option>
              <option>Meerkat (2024.3.1+)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-slate-500 dark:text-slate-400">Kotlin</label>
            <select
              value={state.compatibility.kotlin}
              onChange={(e) => onUpdateCompatibility({ kotlin: e.target.value })}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2.5 py-1.5 font-mono"
            >
              <option>2.0.21</option>
              <option>2.0.0</option>
              <option>1.9.24</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-slate-500 dark:text-slate-400">KSP</label>
            <select
              value={state.compatibility.ksp}
              onChange={(e) => onUpdateCompatibility({ ksp: e.target.value })}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2.5 py-1.5 font-mono"
            >
              <option>2.0.21-1.0.27</option>
              <option>2.0.0-1.0.24</option>
              <option>1.9.24-1.0.20</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-slate-500 dark:text-slate-400">Android Gradle Plugin</label>
            <select
              value={state.compatibility.agp}
              onChange={(e) => onUpdateCompatibility({ agp: e.target.value })}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2.5 py-1.5 font-mono"
            >
              <option>8.7.2</option>
              <option>8.5.2</option>
              <option>8.4.1</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-slate-500 dark:text-slate-400">Gradle</label>
            <select
              value={state.compatibility.gradle}
              onChange={(e) => onUpdateCompatibility({ gradle: e.target.value })}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2.5 py-1.5 font-mono"
            >
              <option>8.10.2</option>
              <option>8.7</option>
              <option>8.6</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-slate-500 dark:text-slate-400">Compose BOM</label>
            <select
              value={state.compatibility.composeBom}
              onChange={(e) => onUpdateCompatibility({ composeBom: e.target.value })}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2.5 py-1.5 font-mono"
            >
              <option>2024.11.00</option>
              <option>2024.09.03</option>
              <option>2024.06.00</option>
            </select>
          </div>
        </div>

        {compatIssues.length > 0 && (
          <div className="rounded-lg border border-amber-500/35 bg-amber-500/5 p-3 text-xs text-amber-800 dark:text-amber-200 space-y-1">
            {compatIssues.map((msg, i) => (
              <div key={i}>{msg}</div>
            ))}
          </div>
        )}
      </section>

      {/* Reset Workspace */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-medium text-slate-900 dark:text-slate-100">Reset Sample Workspace</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Restore all default components, states, mock datasets, and flows.
          </div>
        </div>
        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetWorkspace();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-500 cursor-pointer"
            >
              Confirm Reset
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3.5 py-2 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Defaults</span>
          </button>
        )}
      </section>
    </div>
  );
};
