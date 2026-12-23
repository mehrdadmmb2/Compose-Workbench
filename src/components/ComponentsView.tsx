import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  FolderPlus,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Star,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  ComponentStatePreset,
  PreviewConfig,
  WorkbenchComponentDef,
  WorkbenchProjectState,
} from '../types/workbench';
import { getEffectiveCategory } from '../utils/storage';
import { ComposePreviewRenderer } from './ComposePreviewRenderer';

interface ComponentsViewProps {
  state: WorkbenchProjectState;
  onSelectComponent: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onUpdatePreviewConfig: (patch: Partial<PreviewConfig>) => void;
  onUpdateParam: (componentId: string, paramName: string, value: string | number | boolean | null) => void;
  onResetParams: (componentId: string) => void;
  onSelectStatePreset: (componentId: string, stateId: string) => void;
  onSaveNewState: (componentId: string, name: string) => void;
  onDuplicateState: (componentId: string, stateId: string) => void;
  onRenameState: (componentId: string, stateId: string, name: string) => void;
  onDeleteState: (componentId: string, stateId: string) => void;
  onSetDefaultState: (componentId: string, stateId: string) => void;
  onAddCategory: (name: string) => void;
  onRenameCategory: (oldName: string, newName: string) => void;
  onAssignComponentCategory: (componentId: string, category: string) => void;
  onAssignMockDataset: (componentId: string, datasetId: string) => void;
}

export const ComponentsView: React.FC<ComponentsViewProps> = ({
  state,
  onSelectComponent,
  onToggleFavorite,
  onUpdatePreviewConfig,
  onUpdateParam,
  onResetParams,
  onSelectStatePreset,
  onSaveNewState,
  onDuplicateState,
  onRenameState,
  onDeleteState,
  onSetDefaultState,
  onAddCategory,
  onRenameCategory,
  onAssignComponentCategory,
  onAssignMockDataset,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [bottomTab, setBottomTab] = useState<'details' | 'code' | 'states' | 'docs'>('details');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [renamingCategory, setRenamingCategory] = useState<string | null>(null);
  const [renameCatValue, setRenameCatValue] = useState('');
  const [newStateName, setNewStateName] = useState('');
  const [copiedId, setCopiedId] = useState(false);
  const [callbackLog, setCallbackLog] = useState<Array<{ id: string; event: string; time: string }>>([]);
  const [codeMode, setCodeMode] = useState<'source' | 'ksp'>('source');

  const component = useMemo<WorkbenchComponentDef>(() => {
    return state.components.find((c) => c.id === state.selectedComponentId) || state.components[0];
  }, [state.components, state.selectedComponentId]);

  const activeTheme = useMemo(
    () => state.themes.find((t) => t.id === state.previewConfig.themeId) || state.themes[0],
    [state.themes, state.previewConfig.themeId]
  );

  const filteredComponents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.components.filter((c) => {
      const cat = getEffectiveCategory(c.id, c.category, state.componentCategoryOverrides);
      if (onlyFavorites && !state.favoriteIds.includes(c.id)) return false;
      if (categoryFilter !== 'All' && cat !== categoryFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [state.components, state.componentCategoryOverrides, state.favoriteIds, search, categoryFilter, onlyFavorites]);

  const activeStateId = state.activeStateByComponent[component.id] || component.states[0]?.id;
  const activePreset = component.states.find((s) => s.id === activeStateId) || component.states[0];

  const effectiveParams = useMemo(() => {
    const base: Record<string, string | number | boolean | null> = {};
    for (const p of component.params) {
      base[p.name] = p.defaultValue;
    }
    return {
      ...base,
      ...(activePreset?.params || {}),
      ...(state.paramOverridesByComponent[component.id] || {}),
    };
  }, [component, activePreset, state.paramOverridesByComponent]);

  const deviceDimensions = useMemo(() => {
    const base =
      state.previewConfig.devicePreset === 'compact'
        ? { w: 340, h: 400 }
        : state.previewConfig.devicePreset === 'tablet'
        ? { w: 660, h: 420 }
        : { w: 410, h: 400 };
    return state.previewConfig.orientation === 'landscape'
      ? { w: Math.min(720, base.h + 160), h: 300 }
      : base;
  }, [state.previewConfig.devicePreset, state.previewConfig.orientation]);

  const handleCopyId = () => {
    navigator.clipboard?.writeText(component.id).catch(() => {});
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1500);
  };

  const handleCallback = (event: string) => {
    const time = new Date().toLocaleTimeString([], { hour12: false });
    setCallbackLog((prev) => [{ id: `${Date.now()}-${Math.random()}`, event, time }, ...prev].slice(0, 6));
  };

  const effectiveCategory = getEffectiveCategory(
    component.id,
    component.category,
    state.componentCategoryOverrides
  );

  const previewTokens = state.previewConfig.colorMode === 'dark' ? activeTheme.dark : activeTheme.light;

  return (
    <div className="flex h-full min-h-0 flex-col lg:flex-row">
      {/* Left Explorer Column */}
      <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101319] lg:w-68 lg:border-b-0 lg:border-r">
        <div className="space-y-2.5 border-b border-slate-200 dark:border-slate-800 p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, ID, tag..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161a23] py-1.5 pl-8 pr-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => setOnlyFavorites((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium cursor-pointer transition-colors ${
                onlyFavorites
                  ? 'bg-indigo-600/15 text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Star className={`h-3 w-3 ${onlyFavorites ? 'fill-current' : ''}`} />
              <span>Favorites</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddCategory((v) => !v)}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              title="Add custom category"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              <span>Category</span>
            </button>
          </div>

          {showAddCategory && (
            <form
              className="flex gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = newCategoryName.trim();
                if (!trimmed) return;
                onAddCategory(trimmed);
                setNewCategoryName('');
                setShowAddCategory(false);
              }}
            >
              <input
                type="text"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="New category..."
                className="min-w-0 flex-1 rounded-md border border-slate-300 dark:border-slate-700 bg-transparent px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white cursor-pointer"
              >
                Add
              </button>
            </form>
          )}
        </div>

        {/* Categories bar */}
        <div className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-800 px-3 py-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('All')}
            className={`rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer whitespace-nowrap ${
              categoryFilter === 'All'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All ({state.components.length})
          </button>
          {state.categories.map((cat) => (
            <div key={cat} className="inline-flex items-center group">
              {renamingCategory === cat ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (renameCatValue.trim()) {
                      onRenameCategory(cat, renameCatValue.trim());
                      if (categoryFilter === cat) setCategoryFilter(renameCatValue.trim());
                    }
                    setRenamingCategory(null);
                  }}
                >
                  <input
                    autoFocus
                    value={renameCatValue}
                    onChange={(e) => setRenameCatValue(e.target.value)}
                    onBlur={() => setRenamingCategory(null)}
                    className="w-24 rounded border border-indigo-500 bg-transparent px-1.5 py-0.5 text-[11px] outline-none"
                  />
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  onDoubleClick={() => {
                    setRenamingCategory(cat);
                    setRenameCatValue(cat);
                  }}
                  title="Double-click to rename category"
                  className={`rounded-md px-2 py-1 text-[11px] font-medium cursor-pointer whitespace-nowrap ${
                    categoryFilter === cat
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {cat}
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Component list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 max-h-60 lg:max-h-none">
          {filteredComponents.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No components match your filter.
            </div>
          ) : (
            filteredComponents.map((item) => {
              const active = item.id === component.id;
              const isFav = state.favoriteIds.includes(item.id);
              const cat = getEffectiveCategory(item.id, item.category, state.componentCategoryOverrides);
              return (
                <div
                  key={item.id}
                  onClick={() => onSelectComponent(item.id)}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-indigo-600/12 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs font-medium">{item.name}</div>
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {cat} · {item.supported ? item.module : 'Diagnostic'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(item.id);
                    }}
                    className="p-1 text-slate-400 hover:text-amber-500 cursor-pointer shrink-0"
                    aria-label="Toggle favorite"
                  >
                    <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Center Stage: Live Preview + Bottom Tabs */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Preview Configuration Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <select
              value={state.previewConfig.themeId}
              onChange={(e) => onUpdatePreviewConfig({ themeId: e.target.value })}
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
              aria-label="Theme preset"
            >
              {state.themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() =>
                onUpdatePreviewConfig({
                  colorMode: state.previewConfig.colorMode === 'dark' ? 'light' : 'dark',
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              {state.previewConfig.colorMode === 'dark' ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
              <span>{state.previewConfig.colorMode === 'dark' ? 'Dark' : 'Light'}</span>
            </button>

            <select
              value={state.previewConfig.devicePreset}
              onChange={(e) =>
                onUpdatePreviewConfig({
                  devicePreset: e.target.value as PreviewConfig['devicePreset'],
                })
              }
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
              aria-label="Screen size"
            >
              <option value="phone">Phone (390dp)</option>
              <option value="compact">Compact (340dp)</option>
              <option value="tablet">Tablet (768dp)</option>
            </select>

            <button
              type="button"
              onClick={() =>
                onUpdatePreviewConfig({
                  orientation: state.previewConfig.orientation === 'portrait' ? 'landscape' : 'portrait',
                })
              }
              className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
            >
              {state.previewConfig.orientation === 'portrait' ? 'Portrait' : 'Landscape'}
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdatePreviewConfig({
                  direction: state.previewConfig.direction === 'ltr' ? 'rtl' : 'ltr',
                })
              }
              className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 font-mono hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {state.previewConfig.direction.toUpperCase()}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={state.previewConfig.wrapWithAppTheme}
                onChange={(e) => onUpdatePreviewConfig({ wrapWithAppTheme: e.target.checked })}
                className="accent-indigo-600"
              />
              <span className="whitespace-nowrap">App Theme</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
              <span className="whitespace-nowrap tabular-nums">{state.previewConfig.fontScale.toFixed(2)}x</span>
              <input
                type="range"
                min={0.85}
                max={1.4}
                step={0.05}
                value={state.previewConfig.fontScale}
                onChange={(e) => onUpdatePreviewConfig({ fontScale: Number(e.target.value) })}
                className="w-20 accent-indigo-600"
                aria-label="Font scale"
              />
            </label>
          </div>
        </div>

        {/* Live Preview Canvas */}
        <div
          className={`flex flex-1 min-h-[340px] flex-col items-center justify-center overflow-auto p-6 ${
            state.ideTheme === 'dark' ? 'preview-grid-dark bg-[#0d0f14]' : 'preview-grid-light bg-slate-100'
          }`}
        >
          <div className="mb-3 flex w-full max-w-2xl items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">{component.name}</span>
              <span className="mx-1.5">·</span>
              <span className="font-mono">{component.id}</span>
              <span className="mx-1.5">·</span>
              <span>{activePreset?.name || 'Default'}</span>
            </div>
            <button
              type="button"
              onClick={handleCopyId}
              className="inline-flex items-center gap-1 hover:text-indigo-500 cursor-pointer whitespace-nowrap"
            >
              {copiedId ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedId ? 'Copied ID' : 'Copy ID'}</span>
            </button>
          </div>

          <div
            dir={state.previewConfig.direction}
            className="flex items-center justify-center rounded-2xl border p-8 transition-all duration-150"
            style={{
              width: `${deviceDimensions.w}px`,
              maxWidth: '100%',
              minHeight: `${Math.min(deviceDimensions.h, 300)}px`,
              backgroundColor: previewTokens.background,
              borderColor: previewTokens.outline,
              fontSize: `${state.previewConfig.fontScale}em`,
            }}
          >
            <ComposePreviewRenderer
              component={component}
              params={effectiveParams}
              theme={activeTheme}
              previewConfig={state.previewConfig}
              onCallbackTriggered={handleCallback}
            />
          </div>

          {callbackLog.length > 0 && (
            <div className="mt-3 w-full max-w-md text-center text-[11px] font-mono text-slate-500 dark:text-slate-400">
              Last event: {callbackLog[0].event} ({callbackLog[0].time})
            </div>
          )}
        </div>

        {/* Bottom Drawer Tabs */}
        <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151c]">
          <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 px-4">
            {(
              [
                ['details', 'Component Details'],
                ['code', 'Code'],
                ['states', 'States'],
                ['docs', 'Documentation'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setBottomTab(key)}
                className={`border-b-2 px-3 py-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  bottomTab === key
                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="h-48 overflow-y-auto p-4 text-xs">
            {bottomTab === 'details' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-1.5">
                  <div className="text-slate-500 dark:text-slate-400">Description</div>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{component.description}</p>
                  <div className="pt-1 text-slate-500 dark:text-slate-400">
                    Tags: {component.tags.join(' · ')}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="text-slate-500 dark:text-slate-400">Declaration</div>
                  <div className="font-mono text-slate-800 dark:text-slate-200 break-all">
                    {component.sourcePath}:{component.lineNumber}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">
                    Module: <span className="font-mono text-slate-700 dark:text-slate-300">{component.module}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <div className="text-slate-500 dark:text-slate-400">Category Override (no source edit)</div>
                  <select
                    value={effectiveCategory}
                    onChange={(e) => onAssignComponentCategory(component.id, e.target.value)}
                    className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#181c26] px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    {state.categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <div className="text-slate-500 dark:text-slate-400 pt-1">
                    Dependencies: {component.dependencies.join(', ')}
                  </div>
                </div>
              </div>
            )}

            {bottomTab === 'code' && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCodeMode('source')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      codeMode === 'source'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Kotlin Source
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeMode('ksp')}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                      codeMode === 'ksp'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    KSP Registry Output
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d0f14] p-3 font-mono text-[11px] leading-relaxed text-slate-800 dark:text-slate-200">
                  {codeMode === 'source' ? component.kotlinSource : component.kspGeneratedSnippet}
                </pre>
              </div>
            )}

            {bottomTab === 'states' && (
              <div className="flex flex-wrap gap-3">
                {component.states.map((st: ComponentStatePreset) => {
                  const isCurrent = st.id === activeStateId;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => onSelectStatePreset(component.id, st.id)}
                      className={`w-56 rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-indigo-500 bg-indigo-500/5'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {st.name}
                        </span>
                        {st.isDefault && (
                          <span className="text-[10px] text-indigo-600 dark:text-indigo-400">Default</span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                        {Object.entries(st.params)
                          .slice(0, 2)
                          .map(([k, v]) => `${k}=${String(v)}`)
                          .join(', ') || 'defaults'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {bottomTab === 'docs' && (
              <div className="space-y-2 max-w-2xl leading-relaxed text-slate-600 dark:text-slate-300">
                <p>
                  Annotated with <code className="text-indigo-600 dark:text-indigo-400">@WorkbenchComponent</code> in{' '}
                  <code>{component.packageName}</code>. Parameters are discovered at compile time by KSP without reflection.
                </p>
                <p>
                  To customize UI controls, annotate parameters with{' '}
                  <code className="text-indigo-600 dark:text-indigo-400">@WorkbenchParam(label, min, max, control)</code>.
                  For composables requiring ViewModels or Android Activities, create a Story wrapper using{' '}
                  <code>WorkbenchMocks.current.getJson(&quot;dataset-id&quot;)</code>.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right Contextual Inspector: Parameters, Mock Data, Named States */}
      <aside className="flex w-full shrink-0 flex-col border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101319] lg:w-76 lg:border-l lg:border-t-0">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-3">
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Properties &amp; States</h3>
          <button
            type="button"
            onClick={() => onResetParams(component.id)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-indigo-500 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
          {/* Parameters */}
          <div className="space-y-3">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Parameters ({component.params.length})
            </div>
            {component.params.map((param) => {
              const value = effectiveParams[param.name];
              if (param.controlType === 'callback') {
                return (
                  <div key={param.name} className="space-y-1">
                    <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                      <span>{param.label}</span>
                      <span className="font-mono text-[10px] text-slate-400">{param.kotlinType}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCallback(`${component.id}.${param.name}`)}
                      className="w-full rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-left font-mono text-[11px] text-indigo-600 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Trigger {param.name}()
                    </button>
                  </div>
                );
              }
              if (param.controlType === 'custom') {
                return (
                  <div key={param.name} className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-2.5">
                    <div className="font-medium text-amber-700 dark:text-amber-300">{param.label}</div>
                    <div className="font-mono text-[10px] text-slate-500">{param.kotlinType} · Story wrapper required</div>
                  </div>
                );
              }
              if (param.controlType === 'boolean') {
                return (
                  <div key={param.name} className="flex items-center justify-between">
                    <div>
                      <div className="text-slate-800 dark:text-slate-200">{param.label}</div>
                      <div className="font-mono text-[10px] text-slate-400">{param.kotlinType}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateParam(component.id, param.name, !Boolean(value))}
                      className={`h-5 w-9 rounded-full transition-colors cursor-pointer ${
                        value ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                      aria-label={`Toggle ${param.label}`}
                    >
                      <span
                        className={`block h-3.5 w-3.5 rounded-full bg-white transition-transform ${
                          value ? 'translate-x-4.5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                );
              }
              if (param.controlType === 'enum' && param.options) {
                return (
                  <div key={param.name} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-800 dark:text-slate-200">{param.label}</span>
                      <span className="font-mono text-[10px] text-slate-400">{param.kotlinType}</span>
                    </div>
                    <select
                      value={String(value ?? param.defaultValue)}
                      onChange={(e) => onUpdateParam(component.id, param.name, e.target.value)}
                      className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#161a23] px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                    >
                      {param.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }
              if (param.controlType === 'int' || param.controlType === 'float' || param.controlType === 'double') {
                return (
                  <div key={param.name} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-800 dark:text-slate-200">{param.label}</span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500">
                        {String(value ?? param.defaultValue)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={param.min ?? 0}
                      max={param.max ?? 100}
                      step={param.step ?? 1}
                      value={Number(value ?? param.defaultValue ?? 0)}
                      onChange={(e) => onUpdateParam(component.id, param.name, Number(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                );
              }
              // string (including nullable)
              return (
                <div key={param.name} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-800 dark:text-slate-200">{param.label}</span>
                    {param.nullable && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateParam(component.id, param.name, value === null ? '' : null)
                        }
                        className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                      >
                        {value === null ? 'Set value' : 'Set null'}
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    disabled={value === null}
                    value={value === null ? '' : String(value ?? '')}
                    placeholder={value === null ? 'null' : ''}
                    onChange={(e) => onUpdateParam(component.id, param.name, e.target.value)}
                    className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#161a23] px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none disabled:opacity-50"
                  />
                </div>
              );
            })}
          </div>

          {/* Mock Dataset Assignment */}
          <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Mock Dataset</div>
            <select
              value={component.assignedMockDatasetId || ''}
              onChange={(e) => onAssignMockDataset(component.id, e.target.value)}
              className="w-full rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#161a23] px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
            >
              <option value="">None assigned</option>
              {state.mockDatasets.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Named States Manager */}
          <div className="space-y-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Saved States ({component.states.length})
            </div>
            <div className="space-y-1.5">
              {component.states.map((st) => (
                <div
                  key={st.id}
                  className={`flex items-center justify-between gap-1 rounded-md border px-2 py-1.5 ${
                    st.id === activeStateId
                      ? 'border-indigo-500 bg-indigo-500/8'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectStatePreset(component.id, st.id)}
                    className="min-w-0 flex-1 truncate text-left font-medium cursor-pointer"
                  >
                    {st.name}
                    {st.isDefault ? ' · default' : ''}
                  </button>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {!st.isDefault && (
                      <button
                        type="button"
                        onClick={() => onSetDefaultState(component.id, st.id)}
                        title="Set as default"
                        className="p-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
                      >
                        <Check className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDuplicateState(component.id, st.id)}
                      title="Duplicate state"
                      className="p-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = `${st.name} (alt)`;
                        onRenameState(component.id, st.id, next);
                      }}
                      title="Rename state"
                      className="p-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" />
                    </button>
                    {component.states.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteState(component.id, st.id)}
                        title="Delete state"
                        className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <form
              className="flex gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                const name = newStateName.trim();
                if (!name) return;
                onSaveNewState(component.id, name);
                setNewStateName('');
              }}
            >
              <input
                type="text"
                value={newStateName}
                onChange={(e) => setNewStateName(e.target.value)}
                placeholder="Save current as..."
                className="min-w-0 flex-1 rounded-md border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-indigo-500 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>Save</span>
              </button>
            </form>
          </div>
        </div>
      </aside>
    </div>
  );
};
