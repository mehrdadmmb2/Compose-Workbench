import React, { useEffect, useState } from 'react';
import {
  Box,
  Database,
  Download,
  GitBranch,
  Home,
  Menu,
  Moon,
  Package,
  Palette,
  Settings,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import { INITIAL_WORKBENCH_STATE } from './data/sampleCatalog';
import {
  CompatibilityConfig,
  FlowDefinition,
  MockDataset,
  PreviewConfig,
  WorkbenchProjectState,
  WorkbenchSection,
} from './types/workbench';
import { clearWorkbenchState, loadWorkbenchState, saveWorkbenchState } from './utils/storage';
import { downloadProjectBundleZip } from './utils/projectBundle';
import { OverviewView } from './components/OverviewView';
import { ComponentsView } from './components/ComponentsView';
import { ScreensView } from './components/ScreensView';
import { FlowBuilderView } from './components/FlowBuilderView';
import { MockDataView } from './components/MockDataView';
import { DesignSystemView } from './components/DesignSystemView';
import { BuildExportView } from './components/BuildExportView';
import { SettingsView } from './components/SettingsView';

const NAV_ITEMS: Array<{ id: WorkbenchSection; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'components', label: 'Components', icon: Box },
  { id: 'screens', label: 'Screens', icon: Smartphone },
  { id: 'flow-builder', label: 'Flow Builder', icon: GitBranch },
  { id: 'mock-data', label: 'Mock Data', icon: Database },
  { id: 'design-system', label: 'Design System', icon: Palette },
  { id: 'build-export', label: 'Build & Export', icon: Package },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [state, setState] = useState<WorkbenchProjectState>(() =>
    loadWorkbenchState(INITIAL_WORKBENCH_STATE)
  );
  const [section, setSection] = useState<WorkbenchSection>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  };

  // Sync Tailwind v4 .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.ideTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.ideTheme]);

  // Persist to localStorage when autoSave is enabled
  useEffect(() => {
    if (state.autoSave) {
      saveWorkbenchState(state);
    }
  }, [state]);

  const handleSelectComponent = (id: string) => {
    setState((prev) => ({
      ...prev,
      selectedComponentId: id,
      recentIds: [id, ...prev.recentIds.filter((r) => r !== id)].slice(0, 8),
    }));
  };

  const handleToggleFavorite = (id: string) => {
    setState((prev) => ({
      ...prev,
      favoriteIds: prev.favoriteIds.includes(id)
        ? prev.favoriteIds.filter((f) => f !== id)
        : [...prev.favoriteIds, id],
    }));
  };

  const handleUpdatePreviewConfig = (patch: Partial<PreviewConfig>) => {
    setState((prev) => ({
      ...prev,
      previewConfig: { ...prev.previewConfig, ...patch },
    }));
  };

  const handleUpdateParam = (
    componentId: string,
    paramName: string,
    value: string | number | boolean | null
  ) => {
    setState((prev) => ({
      ...prev,
      paramOverridesByComponent: {
        ...prev.paramOverridesByComponent,
        [componentId]: {
          ...(prev.paramOverridesByComponent[componentId] || {}),
          [paramName]: value,
        },
      },
    }));
  };

  const handleResetParams = (componentId: string) => {
    setState((prev) => {
      const next = { ...prev.paramOverridesByComponent };
      delete next[componentId];
      return { ...prev, paramOverridesByComponent: next };
    });
    showToast('Parameters reset to state defaults');
  };

  const handleSelectStatePreset = (componentId: string, stateId: string) => {
    setState((prev) => {
      const nextOverrides = { ...prev.paramOverridesByComponent };
      delete nextOverrides[componentId];
      return {
        ...prev,
        activeStateByComponent: { ...prev.activeStateByComponent, [componentId]: stateId },
        paramOverridesByComponent: nextOverrides,
      };
    });
  };

  const handleSaveNewState = (componentId: string, name: string) => {
    setState((prev) => {
      const comp = prev.components.find((c) => c.id === componentId);
      if (!comp) return prev;
      const activeId = prev.activeStateByComponent[componentId] || comp.states[0]?.id;
      const activePreset = comp.states.find((s) => s.id === activeId);
      const mergedParams: Record<string, string | number | boolean | null> = {};
      for (const p of comp.params) mergedParams[p.name] = p.defaultValue;
      Object.assign(mergedParams, activePreset?.params || {}, prev.paramOverridesByComponent[componentId] || {});

      const newId = `state-${Date.now()}`;
      return {
        ...prev,
        components: prev.components.map((c) =>
          c.id === componentId
            ? { ...c, states: [...c.states, { id: newId, name, params: mergedParams }] }
            : c
        ),
        activeStateByComponent: { ...prev.activeStateByComponent, [componentId]: newId },
        paramOverridesByComponent: { ...prev.paramOverridesByComponent, [componentId]: {} },
      };
    });
    showToast(`Saved state "${name}"`);
  };

  const handleDuplicateState = (componentId: string, stateId: string) => {
    setState((prev) => ({
      ...prev,
      components: prev.components.map((c) => {
        if (c.id !== componentId) return c;
        const src = c.states.find((s) => s.id === stateId);
        if (!src) return c;
        return {
          ...c,
          states: [
            ...c.states,
            { id: `state-${Date.now()}`, name: `${src.name} Copy`, params: { ...src.params } },
          ],
        };
      }),
    }));
  };

  const handleRenameState = (componentId: string, stateId: string, name: string) => {
    setState((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === componentId
          ? { ...c, states: c.states.map((s) => (s.id === stateId ? { ...s, name } : s)) }
          : c
      ),
    }));
  };

  const handleDeleteState = (componentId: string, stateId: string) => {
    setState((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === componentId && c.states.length > 1
          ? { ...c, states: c.states.filter((s) => s.id !== stateId) }
          : c
      ),
    }));
  };

  const handleSetDefaultState = (componentId: string, stateId: string) => {
    setState((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === componentId
          ? { ...c, states: c.states.map((s) => ({ ...s, isDefault: s.id === stateId })) }
          : c
      ),
    }));
  };

  const handleAddCategory = (name: string) => {
    setState((prev) =>
      prev.categories.includes(name)
        ? prev
        : { ...prev, categories: [...prev.categories, name] }
    );
    showToast(`Added category "${name}"`);
  };

  const handleRenameCategory = (oldName: string, newName: string) => {
    setState((prev) => {
      const overrides = { ...prev.componentCategoryOverrides };
      for (const c of prev.components) {
        if ((overrides[c.id] || c.category) === oldName) {
          overrides[c.id] = newName;
        }
      }
      return {
        ...prev,
        categories: prev.categories.map((c) => (c === oldName ? newName : c)),
        componentCategoryOverrides: overrides,
      };
    });
  };

  const handleAssignComponentCategory = (componentId: string, category: string) => {
    setState((prev) => ({
      ...prev,
      componentCategoryOverrides: {
        ...prev.componentCategoryOverrides,
        [componentId]: category,
      },
    }));
  };

  const handleAssignMockDataset = (componentId: string, datasetId: string) => {
    setState((prev) => ({
      ...prev,
      components: prev.components.map((c) =>
        c.id === componentId ? { ...c, assignedMockDatasetId: datasetId || undefined } : c
      ),
    }));
  };

  const handleAssignScreenDataset = (screenId: string, datasetId: string) => {
    setState((prev) => ({
      ...prev,
      screens: prev.screens.map((s) =>
        s.id === screenId ? { ...s, assignedMockDatasetId: datasetId } : s
      ),
    }));
  };

  const handleCreateFlow = (name: string) => {
    const id = `flow-${Date.now()}`;
    const firstScreen = state.screens[0];
    const flow: FlowDefinition = {
      id,
      name,
      description: 'Custom interactive prototype flow',
      updatedAt: new Date().toISOString().slice(0, 10),
      nodes: firstScreen
        ? [{ id: `n-${Date.now()}`, screenId: firstScreen.id, label: firstScreen.name, x: 100, y: 120, isStart: true }]
        : [],
      edges: [],
    };
    setState((prev) => ({ ...prev, flows: [...prev.flows, flow], activeFlowId: id }));
    showToast(`Created flow "${name}"`);
  };

  const handleDuplicateFlow = (flowId: string) => {
    const src = state.flows.find((f) => f.id === flowId);
    if (!src) return;
    const id = `flow-${Date.now()}`;
    const copy: FlowDefinition = {
      ...src,
      id,
      name: `${src.name} Copy`,
      nodes: src.nodes.map((n) => ({ ...n })),
      edges: src.edges.map((e) => ({ ...e })),
    };
    setState((prev) => ({ ...prev, flows: [...prev.flows, copy], activeFlowId: id }));
    showToast('Flow duplicated');
  };

  const handleDeleteFlow = (flowId: string) => {
    setState((prev) => {
      if (prev.flows.length <= 1) return prev;
      const next = prev.flows.filter((f) => f.id !== flowId);
      return {
        ...prev,
        flows: next,
        activeFlowId: prev.activeFlowId === flowId ? next[0].id : prev.activeFlowId,
      };
    });
  };

  const handleUpdateFlow = (updated: FlowDefinition) => {
    setState((prev) => ({
      ...prev,
      flows: prev.flows.map((f) =>
        f.id === updated.id ? { ...updated, updatedAt: new Date().toISOString().slice(0, 10) } : f
      ),
    }));
  };

  const handleAddDataset = (dataset: MockDataset) => {
    setState((prev) => ({ ...prev, mockDatasets: [...prev.mockDatasets, dataset] }));
    showToast(`Added dataset "${dataset.name}"`);
  };

  const handleUpdateDataset = (dataset: MockDataset) => {
    setState((prev) => ({
      ...prev,
      mockDatasets: prev.mockDatasets.map((d) => (d.id === dataset.id ? dataset : d)),
    }));
  };

  const handleDeleteDataset = (id: string) => {
    setState((prev) => ({
      ...prev,
      mockDatasets: prev.mockDatasets.filter((d) => d.id !== id),
    }));
  };

  const handleDuplicateDataset = (id: string) => {
    const src = state.mockDatasets.find((d) => d.id === id);
    if (!src) return;
    handleAddDataset({
      ...src,
      id: `${src.id}-copy-${Date.now().toString().slice(-3)}`,
      name: `${src.name} Copy`,
      updatedAt: new Date().toISOString().slice(0, 10),
    });
  };

  const handleDownloadBundle = async () => {
    try {
      await downloadProjectBundleZip(state);
      showToast('Project ZIP downloaded');
    } catch {
      showToast('Failed to generate ZIP archive');
    }
  };

  const handleResetWorkspace = () => {
    clearWorkbenchState();
    setState(INITIAL_WORKBENCH_STATE);
    showToast('Workspace reset to sample defaults');
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === section)!;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-50 text-slate-900 dark:bg-[#0c0e12] dark:text-slate-100">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden w-56 shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101319] md:flex">
        <div className="flex h-14 items-center border-b border-slate-200 dark:border-slate-800 px-5">
          <span className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            Compose Workbench
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = section === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600/12 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 dark:border-slate-800 p-4 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="font-medium text-slate-700 dark:text-slate-300 truncate">{state.projectName}</div>
          <div className="font-mono mt-0.5">Kotlin {state.compatibility.kotlin}</div>
        </div>
      </aside>

      {/* Mobile Nav Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col bg-white dark:bg-[#101319] border-r border-slate-200 dark:border-slate-800">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4">
              <span className="font-display text-sm font-bold">Compose Workbench</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1 text-slate-500 cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSection(id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-medium cursor-pointer ${
                    section === id
                      ? 'bg-indigo-600/12 text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101319] px-4 lg:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="truncate text-xs text-slate-500 dark:text-slate-400">
              <span className="hidden sm:inline">{state.projectName}</span>
              <span className="hidden sm:inline mx-2">/</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{currentNav.label}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  ideTheme: prev.ideTheme === 'dark' ? 'light' : 'dark',
                }))
              }
              className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle IDE theme"
              title="Toggle Light/Dark theme"
            >
              {state.ideTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={handleDownloadBundle}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-500 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export ZIP</span>
            </button>
          </div>
        </header>

        {/* Workspace Viewport */}
        <main className="flex-1 min-h-0 overflow-y-auto">
          {section === 'overview' && (
            <OverviewView
              state={state}
              onNavigate={setSection}
              onSelectComponent={handleSelectComponent}
              onDownloadBundle={handleDownloadBundle}
            />
          )}

          {section === 'components' && (
            <ComponentsView
              state={state}
              onSelectComponent={handleSelectComponent}
              onToggleFavorite={handleToggleFavorite}
              onUpdatePreviewConfig={handleUpdatePreviewConfig}
              onUpdateParam={handleUpdateParam}
              onResetParams={handleResetParams}
              onSelectStatePreset={handleSelectStatePreset}
              onSaveNewState={handleSaveNewState}
              onDuplicateState={handleDuplicateState}
              onRenameState={handleRenameState}
              onDeleteState={handleDeleteState}
              onSetDefaultState={handleSetDefaultState}
              onAddCategory={handleAddCategory}
              onRenameCategory={handleRenameCategory}
              onAssignComponentCategory={handleAssignComponentCategory}
              onAssignMockDataset={handleAssignMockDataset}
            />
          )}

          {section === 'screens' && (
            <ScreensView
              state={state}
              onAssignScreenDataset={handleAssignScreenDataset}
              onOpenInFlowBuilder={() => setSection('flow-builder')}
            />
          )}

          {section === 'flow-builder' && (
            <FlowBuilderView
              state={state}
              onSelectFlow={(flowId) => setState((p) => ({ ...p, activeFlowId: flowId }))}
              onCreateFlow={handleCreateFlow}
              onDuplicateFlow={handleDuplicateFlow}
              onDeleteFlow={handleDeleteFlow}
              onUpdateFlow={handleUpdateFlow}
            />
          )}

          {section === 'mock-data' && (
            <MockDataView
              state={state}
              onAddDataset={handleAddDataset}
              onUpdateDataset={handleUpdateDataset}
              onDeleteDataset={handleDeleteDataset}
              onDuplicateDataset={handleDuplicateDataset}
            />
          )}

          {section === 'design-system' && (
            <DesignSystemView
              state={state}
              onSelectTheme={(themeId) => {
                handleUpdatePreviewConfig({ themeId });
                showToast('Theme applied to live previews');
              }}
            />
          )}

          {section === 'build-export' && (
            <BuildExportView
              state={state}
              onSetExportMode={(exportMode) => setState((p) => ({ ...p, exportMode }))}
              onToggleModule={(moduleId) =>
                setState((p) => ({
                  ...p,
                  modules: p.modules.map((m) =>
                    m.id === moduleId ? { ...m, selectedForShowcase: !m.selectedForShowcase } : m
                  ),
                }))
              }
              onDownloadBundle={handleDownloadBundle}
            />
          )}

          {section === 'settings' && (
            <SettingsView
              state={state}
              onUpdateProjectName={(projectName) => setState((p) => ({ ...p, projectName }))}
              onToggleIdeTheme={() =>
                setState((p) => ({ ...p, ideTheme: p.ideTheme === 'dark' ? 'light' : 'dark' }))
              }
              onToggleAutoSave={() => setState((p) => ({ ...p, autoSave: !p.autoSave }))}
              onUpdateCompatibility={(patch: Partial<CompatibilityConfig>) =>
                setState((p) => ({ ...p, compatibility: { ...p.compatibility, ...patch } }))
              }
              onResetWorkspace={handleResetWorkspace}
            />
          )}
        </main>
      </div>

      {/* Transient Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 px-4 py-2 text-xs font-medium shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
