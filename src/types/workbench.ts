export type WorkbenchSection =
  | 'overview'
  | 'components'
  | 'screens'
  | 'flow-builder'
  | 'mock-data'
  | 'design-system'
  | 'build-export'
  | 'settings';

export type ParamControlType =
  | 'string'
  | 'boolean'
  | 'int'
  | 'float'
  | 'double'
  | 'enum'
  | 'callback'
  | 'modifier'
  | 'custom';

export interface ParamDefinition {
  name: string;
  label: string;
  kotlinType: string;
  controlType: ParamControlType;
  defaultValue: string | number | boolean | null;
  nullable?: boolean;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
  description?: string;
}

export interface ComponentStatePreset {
  id: string;
  name: string;
  params: Record<string, string | number | boolean | null>;
  isDefault?: boolean;
}

export interface WorkbenchComponentDef {
  id: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  module: string;
  sourcePath: string;
  packageName: string;
  functionName: string;
  lineNumber: number;
  params: ParamDefinition[];
  states: ComponentStatePreset[];
  dependencies: string[];
  assignedMockDatasetId?: string;
  supported: boolean;
  diagnosticMessage?: string;
  suggestedSolution?: string;
  kotlinSource: string;
  kspGeneratedSnippet: string;
}

export interface WorkbenchScreenDef {
  id: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  module: string;
  sourcePath: string;
  packageName: string;
  functionName: string;
  events: string[];
  assignedMockDatasetId: string;
  kotlinSource: string;
  requiresStoryWrapper?: boolean;
}

export interface MockDataset {
  id: string;
  name: string;
  description: string;
  scenario: string;
  json: string;
  updatedAt: string;
}

export interface FlowNode {
  id: string;
  screenId: string;
  label: string;
  x: number;
  y: number;
  isStart?: boolean;
}

export interface FlowEdge {
  id: string;
  sourceNodeId: string;
  targetNodeId: string;
  eventName: string;
}

export interface FlowDefinition {
  id: string;
  name: string;
  description: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  updatedAt: string;
}

export interface ThemePaletteTokens {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  outline: string;
  error: string;
  onError: string;
  success: string;
}

export interface WorkbenchThemeDef {
  id: string;
  name: string;
  description: string;
  module: string;
  packageName: string;
  light: ThemePaletteTokens;
  dark: ThemePaletteTokens;
  typography: Array<{
    token: string;
    sizeSp: number;
    weight: number;
    lineHeightSp: number;
    sample: string;
  }>;
  shapes: Array<{
    token: string;
    radiusDp: number;
    usage: string;
  }>;
  spacing: Array<{
    token: string;
    dp: number;
    usage: string;
  }>;
}

export interface ProjectModule {
  id: string;
  name: string;
  path: string;
  type: 'android-app' | 'android-library' | 'kotlin-jvm';
  description: string;
  dependencies: string[];
  selectedForShowcase: boolean;
}

export interface PreviewConfig {
  themeId: string;
  colorMode: 'light' | 'dark';
  wrapWithAppTheme: boolean;
  devicePreset: 'phone' | 'compact' | 'tablet';
  orientation: 'portrait' | 'landscape';
  direction: 'ltr' | 'rtl';
  fontScale: number;
}

export interface CompatibilityConfig {
  androidStudio: string;
  kotlin: string;
  ksp: string;
  agp: string;
  gradle: string;
  composeBom: string;
}

export interface ExportEventLog {
  id: string;
  timestamp: string;
  screenId: string;
  eventName: string;
  targetScreenId?: string;
  status: 'navigated' | 'unconnected' | 'back' | 'reset';
}

export interface WorkbenchProjectState {
  schemaVersion: string;
  projectName: string;
  ideTheme: 'dark' | 'light';
  autoSave: boolean;
  exportMode: 'embedded' | 'standalone';
  categories: string[];
  componentCategoryOverrides: Record<string, string>;
  favoriteIds: string[];
  recentIds: string[];
  components: WorkbenchComponentDef[];
  screens: WorkbenchScreenDef[];
  mockDatasets: MockDataset[];
  flows: FlowDefinition[];
  themes: WorkbenchThemeDef[];
  modules: ProjectModule[];
  previewConfig: PreviewConfig;
  compatibility: CompatibilityConfig;
  selectedComponentId: string;
  selectedScreenId: string;
  activeFlowId: string;
  activeStateByComponent: Record<string, string>;
  paramOverridesByComponent: Record<string, Record<string, string | number | boolean | null>>;
}
