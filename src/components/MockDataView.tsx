import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { MockDataset, WorkbenchProjectState } from '../types/workbench';
import { downloadTextFile, validateJsonString } from '../utils/storage';

interface MockDataViewProps {
  state: WorkbenchProjectState;
  onAddDataset: (dataset: MockDataset) => void;
  onUpdateDataset: (dataset: MockDataset) => void;
  onDeleteDataset: (id: string) => void;
  onDuplicateDataset: (id: string) => void;
}

export const MockDataView: React.FC<MockDataViewProps> = ({
  state,
  onAddDataset,
  onUpdateDataset,
  onDeleteDataset,
  onDuplicateDataset,
}) => {
  const [selectedId, setSelectedId] = useState(state.mockDatasets[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'editor' | 'structure'>('editor');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const dataset = useMemo(
    () => state.mockDatasets.find((d) => d.id === selectedId) || state.mockDatasets[0],
    [state.mockDatasets, selectedId]
  );

  const validation = useMemo(
    () => (dataset ? validateJsonString(dataset.json) : { valid: true, keyCount: 0 }),
    [dataset]
  );

  const handleCreate = () => {
    const id = `dataset-${Date.now()}`;
    const created: MockDataset = {
      id,
      name: 'New Mock Dataset',
      description: 'Offline JSON fixture available via WorkbenchMocks.current.getJson()',
      scenario: 'Custom Scenario',
      updatedAt: new Date().toISOString().slice(0, 10),
      json: JSON.stringify({ items: [], status: 'ready' }, null, 2),
    };
    onAddDataset(created);
    setSelectedId(id);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '{}');
      const id = file.name.replace(/\.json$/i, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-');
      onAddDataset({
        id: `${id || 'imported'}-${Date.now().toString().slice(-4)}`,
        name: file.name.replace(/\.json$/i, ''),
        description: `Imported offline from ${file.name}`,
        scenario: 'Imported',
        updatedAt: new Date().toISOString().slice(0, 10),
        json: content,
      });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const renderTree = (value: unknown, depth = 0): React.ReactNode => {
    if (value === null) return <span className="text-slate-400">null</span>;
    if (typeof value !== 'object') {
      return (
        <span
          className={
            typeof value === 'string'
              ? 'text-emerald-600 dark:text-emerald-400'
              : typeof value === 'number'
              ? 'text-indigo-600 dark:text-indigo-400 tabular-nums'
              : 'text-amber-600 dark:text-amber-400'
          }
        >
          {JSON.stringify(value)}
        </span>
      );
    }
    const entries = Array.isArray(value)
      ? value.map((v, i) => [String(i), v] as const)
      : Object.entries(value as Record<string, unknown>);

    if (depth > 4) return <span className="text-slate-400">{'{...}'}</span>;
    return (
      <div className="space-y-1 pl-4 border-l border-slate-200 dark:border-slate-800">
        {entries.map(([k, v]) => (
          <div key={k} className="font-mono text-xs">
            <span className="text-slate-600 dark:text-slate-300">{k}: </span>
            {typeof v === 'object' && v !== null ? (
              <div className="mt-0.5">{renderTree(v, depth + 1)}</div>
            ) : (
              renderTree(v, depth + 1)
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      {/* Dataset Sidebar */}
      <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101319] lg:w-72 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 p-3.5">
          <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Mock Datasets ({state.mockDatasets.length})
          </h2>
          <div className="flex items-center gap-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import JSON"
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleCreate}
              title="New dataset"
              className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2 py-1 text-xs font-medium text-white hover:bg-indigo-500 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1 max-h-56 lg:max-h-none">
          {state.mockDatasets.map((d) => {
            const check = validateJsonString(d.json);
            const active = dataset?.id === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedId(d.id)}
                className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-indigo-600/12 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="truncate text-xs font-medium">{d.name}</div>
                <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {d.scenario} · {check.valid ? `${check.keyCount} keys` : 'JSON error'}
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Editor */}
      <div className="flex min-w-0 flex-1 flex-col bg-slate-50 dark:bg-[#0d0f14]">
        {!dataset ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center space-y-3">
            <h2 className="text-base font-semibold">No mock datasets</h2>
            <p className="text-sm text-slate-500">Create a JSON dataset or import an existing fixture.</p>
            <button
              type="button"
              onClick={handleCreate}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white cursor-pointer"
            >
              Add Mock Dataset
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] px-5 py-3.5">
              <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                <input
                  type="text"
                  value={dataset.name}
                  onChange={(e) => onUpdateDataset({ ...dataset, name: e.target.value })}
                  className="bg-transparent text-sm font-semibold text-slate-900 dark:text-slate-100 focus:outline-none border-b border-transparent focus:border-indigo-500"
                />
                <input
                  type="text"
                  value={dataset.scenario}
                  onChange={(e) => onUpdateDataset({ ...dataset, scenario: e.target.value })}
                  className="w-40 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
                  placeholder="Scenario"
                />
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => onDuplicateDataset(dataset.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile(`${dataset.id}.json`, dataset.json)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON</span>
                </button>
                {state.mockDatasets.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const fallbackId = state.mockDatasets.find((d) => d.id !== dataset.id)?.id || '';
                      onDeleteDataset(dataset.id);
                      setSelectedId(fallbackId);
                    }}
                    className="rounded-md border border-red-500/30 p-1.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
                    title="Delete dataset"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] px-5 py-2 text-xs">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('editor')}
                  className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                    activeTab === 'editor'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  JSON Editor
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('structure')}
                  className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                    activeTab === 'structure'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Structure Preview
                </button>
              </div>
              <div className="inline-flex items-center gap-1.5">
                {validation.valid ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Valid JSON ({validation.keyCount} top-level entries)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    Invalid JSON syntax
                  </span>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-auto p-5 space-y-3">
              {!validation.valid && (
                <div className="rounded-lg border border-red-500/35 bg-red-500/5 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 font-mono">
                  {validation.error}
                </div>
              )}

              {activeTab === 'editor' ? (
                <textarea
                  value={dataset.json}
                  onChange={(e) =>
                    onUpdateDataset({
                      ...dataset,
                      json: e.target.value,
                      updatedAt: new Date().toISOString().slice(0, 10),
                    })
                  }
                  spellCheck={false}
                  className="h-[460px] w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] p-4 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none"
                />
              ) : (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] p-5">
                  {validation.valid ? (
                    renderTree(validation.parsed)
                  ) : (
                    <div className="text-xs text-slate-500">Fix JSON syntax errors to inspect structure.</div>
                  )}
                </div>
              )}

              <div className="text-xs text-slate-500 dark:text-slate-400">
                Kotlin Story access:{' '}
                <code className="font-mono text-indigo-600 dark:text-indigo-400">
                  WorkbenchMocks.current.getJson(&quot;{dataset.id}&quot;)
                </code>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
