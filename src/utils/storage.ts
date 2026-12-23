import { WorkbenchProjectState } from '../types/workbench';

const STORAGE_KEY = 'compose_workbench_state_v1';

export function loadWorkbenchState(fallback: WorkbenchProjectState): WorkbenchProjectState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<WorkbenchProjectState>;
    if (!parsed || typeof parsed !== 'object' || parsed.schemaVersion !== fallback.schemaVersion) {
      return fallback;
    }
    return {
      ...fallback,
      ...parsed,
      previewConfig: { ...fallback.previewConfig, ...(parsed.previewConfig || {}) },
      compatibility: { ...fallback.compatibility, ...(parsed.compatibility || {}) },
    };
  } catch {
    return fallback;
  }
}

export function saveWorkbenchState(state: WorkbenchProjectState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors safely in browser runtime
  }
}

export function clearWorkbenchState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export interface JsonValidationResult {
  valid: boolean;
  error?: string;
  keyCount?: number;
  parsed?: unknown;
}

export function validateJsonString(input: string): JsonValidationResult {
  try {
    const parsed = JSON.parse(input);
    const keyCount =
      parsed && typeof parsed === 'object'
        ? Array.isArray(parsed)
          ? parsed.length
          : Object.keys(parsed).length
        : 0;
    return { valid: true, keyCount, parsed };
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid JSON syntax',
    };
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'application/json') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function getEffectiveCategory(
  componentId: string,
  defaultCategory: string,
  overrides: Record<string, string>
): string {
  return overrides[componentId] || defaultCategory;
}

export function getCompatibilityIssues(compat: WorkbenchProjectState['compatibility']): string[] {
  const issues: string[] = [];
  if (!compat.ksp.startsWith(compat.kotlin)) {
    issues.push(`KSP version (${compat.ksp}) should share the same Kotlin prefix as ${compat.kotlin}.`);
  }
  const gradleMinor = parseFloat(compat.gradle);
  const agpMinor = parseFloat(compat.agp);
  if (agpMinor >= 8.7 && gradleMinor < 8.9) {
    issues.push(`AGP ${compat.agp} requires Gradle 8.9 or newer (selected ${compat.gradle}).`);
  }
  if (agpMinor >= 8.5 && gradleMinor < 8.7) {
    issues.push(`AGP ${compat.agp} requires Gradle 8.7 or newer (selected ${compat.gradle}).`);
  }
  return issues;
}
