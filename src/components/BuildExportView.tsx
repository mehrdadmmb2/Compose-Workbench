import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileCode2,
  FolderArchive,
  Terminal,
} from 'lucide-react';
import { WorkbenchProjectState } from '../types/workbench';
import { generateProjectFiles } from '../utils/projectBundle';
import { downloadTextFile } from '../utils/storage';

interface BuildExportViewProps {
  state: WorkbenchProjectState;
  onSetExportMode: (mode: 'embedded' | 'standalone') => void;
  onToggleModule: (moduleId: string) => void;
  onDownloadBundle: () => void;
}

export const BuildExportView: React.FC<BuildExportViewProps> = ({
  state,
  onSetExportMode,
  onToggleModule,
  onDownloadBundle,
}) => {
  const generatedFiles = useMemo(() => generateProjectFiles(state), [state]);
  const [selectedPath, setSelectedPath] = useState(generatedFiles[0]?.path || '');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  const selectedFile = generatedFiles.find((f) => f.path === selectedPath) || generatedFiles[0];
  const appModuleIncluded = state.modules.find((m) => m.id === 'app')?.selectedForShowcase;
  const selectedModules = state.modules.filter((m) => m.selectedForShowcase);

  const commands = [
    {
      id: 'plugin',
      label: 'Build IntelliJ Platform / Android Studio Plugin ZIP',
      cmd: './gradlew :android-studio-plugin:buildPlugin',
      output: 'android-studio-plugin/build/distributions/compose-workbench-1.0.0.zip',
    },
    {
      id: 'embedded',
      label: 'Build Embedded Showcase Debug APK (Mode A)',
      cmd: './gradlew :sample-app:app:assembleDebug',
      output: 'sample-app/app/build/outputs/apk/debug/app-debug.apk',
    },
    {
      id: 'tests',
      label: 'Run Registry & Flow Validation Tests',
      cmd: './gradlew :ksp-processor:test :integration-tests:test',
      output: 'integration-tests/build/reports/tests/test/index.html',
    },
  ];

  const copyCommand = (id: string, cmd: string) => {
    navigator.clipboard?.writeText(cmd).catch(() => {});
    setCopiedCmd(id);
    setTimeout(() => setCopiedCmd(null), 1500);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 lg:p-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 dark:border-slate-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Build &amp; Export
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Choose an APK architecture mode, select included Gradle modules, inspect generated source files, and download the complete project ZIP.
          </p>
        </div>
        <button
          type="button"
          onClick={onDownloadBundle}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 cursor-pointer whitespace-nowrap shrink-0"
        >
          <FolderArchive className="h-4 w-4" />
          <span>Download Project ZIP ({generatedFiles.length} files)</span>
        </button>
      </div>

      {/* Mode A / Mode B Architectural Selector */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <button
          type="button"
          onClick={() => onSetExportMode('embedded')}
          className={`rounded-xl border p-5 text-left transition-colors cursor-pointer space-y-2 ${
            state.exportMode === 'embedded'
              ? 'border-indigo-500 bg-indigo-500/6'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Mode A — Embedded Showcase APK
            </span>
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {state.exportMode === 'embedded' ? 'Selected' : 'Select'}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Integrates a debug-only Workbench Activity into the existing <code className="font-mono">:app</code> module. Release builds and signing configurations are untouched. Supports components located inside <code className="font-mono">:app</code>.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSetExportMode('standalone')}
          className={`rounded-xl border p-5 text-left transition-colors cursor-pointer space-y-2 ${
            state.exportMode === 'standalone'
              ? 'border-indigo-500 bg-indigo-500/6'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] hover:border-slate-300 dark:hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Mode B — Standalone Showcase APK
            </span>
            <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {state.exportMode === 'standalone' ? 'Selected' : 'Select'}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Dedicated host APK depending solely on selected Android library modules (<code className="font-mono">:core-ui</code>, <code className="font-mono">:design-system</code>, feature libraries). Cannot consume components trapped inside an Android application module.
          </p>
        </button>
      </section>

      {state.exportMode === 'standalone' && appModuleIncluded && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/5 p-4 text-xs text-slate-700 dark:text-slate-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <div>
            <span className="font-semibold text-amber-700 dark:text-amber-300">Standalone mode note:</span>{' '}
            <code className="font-mono">:app</code> is an <code className="font-mono">android-app</code> module and cannot be depended upon by a standalone Showcase host. Only Android library modules will be aggregated in Mode B.
          </div>
        </div>
      )}

      {/* Module Selection Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Included Modules ({selectedModules.length}/{state.modules.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              const cfg = generatedFiles.find((f) => f.path === '.compose-workbench/config.json');
              if (cfg) downloadTextFile('config.json', cfg.content);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export config.json</span>
          </button>
        </div>
        <div className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
          {state.modules.map((mod) => (
            <label
              key={mod.id}
              className="flex cursor-pointer items-center justify-between gap-4 px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/40"
            >
              <div className="flex items-center gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={mod.selectedForShowcase}
                  onChange={() => onToggleModule(mod.id)}
                  className="accent-indigo-600"
                />
                <div className="min-w-0">
                  <div className="text-xs font-mono font-medium text-slate-900 dark:text-slate-100">
                    {mod.name}
                  </div>
                  <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {mod.description}
                  </div>
                </div>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400 shrink-0">{mod.type}</span>
            </label>
          ))}
        </div>
      </section>

      {/* Local Gradle Commands */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
          <Terminal className="h-4 w-4 text-slate-400" />
          <span>Local Android Build Commands</span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          After downloading and extracting the project ZIP on a machine with JDK 17+, Gradle, and Android SDK installed, run these exact commands to produce the real debug APK and IntelliJ Platform plugin ZIP. (This browser runtime does not include Java or the Android SDK, so no fake APK is generated here.)
        </p>
        <div className="space-y-2.5">
          {commands.map((c) => (
            <div
              key={c.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-900 dark:text-slate-100">{c.label}</span>
                <button
                  type="button"
                  onClick={() => copyCommand(c.id, c.cmd)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  {copiedCmd === c.id ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedCmd === c.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-md bg-slate-100 dark:bg-[#0d0f14] px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-200">
                {c.cmd}
              </pre>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Expected output: {c.output}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Generated Multi-Module File Browser */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
            <FileCode2 className="h-4 w-4 text-slate-400" />
            <span>Generated Project Source Preview</span>
          </div>
          {selectedFile && (
            <button
              type="button"
              onClick={() => downloadTextFile(selectedFile.path.split('/').pop() || 'file.txt', selectedFile.content, 'text/plain')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Download file
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 min-h-[380px]">
          <div className="max-h-[380px] overflow-y-auto border-b border-slate-200 dark:border-slate-800 lg:border-b-0 lg:border-r p-2 space-y-0.5">
            {generatedFiles.map((f) => (
              <button
                key={f.path}
                type="button"
                onClick={() => setSelectedPath(f.path)}
                className={`w-full rounded-md px-2.5 py-1.5 text-left font-mono text-[11px] truncate cursor-pointer transition-colors ${
                  selectedFile?.path === f.path
                    ? 'bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 font-medium'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
                title={f.path}
              >
                {f.path}
              </button>
            ))}
          </div>
          <div className="lg:col-span-2 max-h-[380px] overflow-auto bg-slate-50 dark:bg-[#0d0f14] p-4">
            <div className="mb-2 font-mono text-[11px] text-slate-500 dark:text-slate-400">
              {selectedFile?.path}
            </div>
            <pre className="font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre">
              {selectedFile?.content}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
};
