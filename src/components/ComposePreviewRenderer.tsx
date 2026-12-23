import React from 'react';
import {
  AlertTriangle,
  ChevronRight,
  Home,
  Inbox,
  Loader2,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react';
import { PreviewConfig, WorkbenchComponentDef, WorkbenchThemeDef } from '../types/workbench';

interface ComposePreviewRendererProps {
  component: WorkbenchComponentDef;
  params: Record<string, string | number | boolean | null>;
  theme: WorkbenchThemeDef;
  previewConfig: PreviewConfig;
  onCallbackTriggered?: (eventName: string) => void;
}

export const ComposePreviewRenderer: React.FC<ComposePreviewRendererProps> = ({
  component,
  params,
  theme,
  previewConfig,
  onCallbackTriggered,
}) => {
  const tokens = previewConfig.wrapWithAppTheme
    ? previewConfig.colorMode === 'dark'
      ? theme.dark
      : theme.light
    : previewConfig.colorMode === 'dark'
    ? {
        primary: '#94A3B8',
        onPrimary: '#0F172A',
        primaryContainer: '#1E293B',
        onPrimaryContainer: '#F1F5F9',
        secondary: '#64748B',
        onSecondary: '#FFFFFF',
        background: '#111318',
        onBackground: '#E2E8F0',
        surface: '#1A1D24',
        onSurface: '#E2E8F0',
        surfaceVariant: '#252933',
        onSurfaceVariant: '#94A3B8',
        outline: '#333947',
        error: '#F87171',
        onError: '#450A0A',
        success: '#4ADE80',
      }
    : {
        primary: '#334155',
        onPrimary: '#FFFFFF',
        primaryContainer: '#E2E8F0',
        onPrimaryContainer: '#0F172A',
        secondary: '#64748B',
        onSecondary: '#FFFFFF',
        background: '#F8FAFC',
        onBackground: '#0F172A',
        surface: '#FFFFFF',
        onSurface: '#0F172A',
        surfaceVariant: '#F1F5F9',
        onSurfaceVariant: '#475569',
        outline: '#CBD5E1',
        error: '#DC2626',
        onError: '#FFFFFF',
        success: '#16A34A',
      };

  const str = (key: string, fallback = '') =>
    params[key] === undefined || params[key] === null ? fallback : String(params[key]);
  const bool = (key: string, fallback = false) =>
    typeof params[key] === 'boolean' ? (params[key] as boolean) : fallback;
  const num = (key: string, fallback = 0) =>
    typeof params[key] === 'number' ? (params[key] as number) : Number(params[key]) || fallback;

  if (!component.supported) {
    return (
      <div
        className="w-full max-w-md rounded-xl border p-5"
        style={{
          backgroundColor: tokens.surface,
          borderColor: tokens.outline,
          color: tokens.onSurface,
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${tokens.error}1F`, color: tokens.error }}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="space-y-2 text-sm">
            <div className="font-semibold">Component cannot be registered automatically</div>
            <p style={{ color: tokens.onSurfaceVariant }} className="leading-relaxed">
              {component.diagnosticMessage}
            </p>
            <div className="pt-2 border-t" style={{ borderColor: tokens.outline }}>
              <div className="text-xs font-semibold mb-1">Suggested solution</div>
              <p style={{ color: tokens.onSurfaceVariant }} className="text-xs leading-relaxed">
                {component.suggestedSolution}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const fire = (event: string) => onCallbackTriggered?.(event);

  switch (component.id) {
    case 'primary-button': {
      const size = str('size', 'Medium');
      const heightClass = size === 'Small' ? 'h-9 px-4 text-xs' : size === 'Large' ? 'h-13 px-7 text-base' : 'h-11 px-5 text-sm';
      const enabled = bool('enabled', true);
      const loading = bool('loading', false);
      const fullWidth = bool('fullWidth', false);
      const radius = num('cornerRadiusDp', 8);

      return (
        <button
          type="button"
          disabled={!enabled || loading}
          onClick={() => fire('primary-button.onClick')}
          className={`inline-flex items-center justify-center gap-2 font-medium transition-opacity focus-visible:outline-none focus-visible:ring-2 cursor-pointer disabled:cursor-not-allowed ${heightClass} ${
            fullWidth ? 'w-full' : ''
          }`}
          style={{
            backgroundColor: tokens.primary,
            color: tokens.onPrimary,
            borderRadius: `${radius}px`,
            opacity: enabled ? (loading ? 0.85 : 1) : 0.42,
          }}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{str('text', 'Continue')}</span>
        </button>
      );
    }

    case 'secondary-button': {
      const enabled = bool('enabled', true);
      const destructive = bool('destructive', false);
      const fullWidth = bool('fullWidth', false);
      const color = destructive ? tokens.error : tokens.onSurface;
      return (
        <button
          type="button"
          disabled={!enabled}
          onClick={() => fire('secondary-button.onClick')}
          className={`inline-flex h-11 items-center justify-center px-5 text-sm font-medium border rounded-lg transition-opacity cursor-pointer disabled:cursor-not-allowed ${
            fullWidth ? 'w-full' : ''
          }`}
          style={{
            borderColor: destructive ? tokens.error : tokens.outline,
            color,
            backgroundColor: 'transparent',
            opacity: enabled ? 1 : 0.42,
          }}
        >
          {str('text', 'Export JSON')}
        </button>
      );
    }

    case 'text-field': {
      const isError = bool('isError', false);
      const enabled = bool('enabled', true);
      const helper = params.helperText === null ? null : str('helperText');
      return (
        <div className="w-full max-w-sm space-y-1.5" style={{ opacity: enabled ? 1 : 0.55 }}>
          <label
            className="block text-xs font-medium"
            style={{ color: isError ? tokens.error : tokens.onSurfaceVariant }}
          >
            {str('label', 'Work Email')}
          </label>
          <input
            type="text"
            readOnly
            disabled={!enabled}
            value={str('value')}
            placeholder={str('placeholder', 'name@company.com')}
            className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none"
            style={{
              backgroundColor: tokens.surface,
              color: tokens.onSurface,
              borderColor: isError ? tokens.error : tokens.outline,
            }}
          />
          {helper && (
            <p className="text-xs" style={{ color: isError ? tokens.error : tokens.onSurfaceVariant }}>
              {helper}
            </p>
          )}
        </div>
      );
    }

    case 'search-field': {
      const query = str('query');
      const count = num('resultCount', 0);
      const showClear = bool('showClear', true);
      return (
        <div
          className="w-full max-w-sm flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5"
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.outline,
            color: tokens.onSurface,
          }}
        >
          <Search className="h-4 w-4 shrink-0" style={{ color: tokens.onSurfaceVariant }} />
          <span className="flex-1 truncate text-sm" style={{ color: query ? tokens.onSurface : tokens.onSurfaceVariant }}>
            {query || str('placeholder', 'Search components...')}
          </span>
          <span className="text-xs tabular-nums shrink-0" style={{ color: tokens.onSurfaceVariant }}>
            {count}
          </span>
          {showClear && query && (
            <button
              type="button"
              onClick={() => fire('search-field.onClear')}
              className="p-0.5 rounded hover:opacity-75 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" style={{ color: tokens.onSurfaceVariant }} />
            </button>
          )}
        </div>
      );
    }

    case 'product-card': {
      const inStock = bool('inStock', true);
      return (
        <div
          className="w-full max-w-sm rounded-xl border p-5 space-y-4"
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.outline,
            color: tokens.onSurface,
          }}
        >
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs" style={{ color: tokens.onSurfaceVariant }}>
              <span>{inStock ? 'In stock' : 'Out of stock'}</span>
              <span className="tabular-nums">Rating {num('rating', 4.8).toFixed(1)}</span>
            </div>
            <h4 className="text-base font-semibold leading-snug">{str('title', 'Compose UI Foundations')}</h4>
            <p className="text-sm leading-relaxed" style={{ color: tokens.onSurfaceVariant }}>
              {str('subtitle')}
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 pt-3 border-t" style={{ borderColor: tokens.outline }}>
            <div className="text-xl font-semibold tabular-nums">${num('price', 120).toFixed(2)}</div>
            <button
              type="button"
              onClick={() => fire('product-card.onAction')}
              className="rounded-lg px-4 py-2 text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: inStock ? tokens.primary : tokens.surfaceVariant,
                color: inStock ? tokens.onPrimary : tokens.onSurfaceVariant,
              }}
            >
              {str('ctaLabel', 'Inspect Kit')}
            </button>
          </div>
        </div>
      );
    }

    case 'user-list-item': {
      const name = str('name', 'Alex Morgan');
      const initials = name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
      return (
        <button
          type="button"
          onClick={() => fire('user-list-item.onClick')}
          className="w-full max-w-sm flex items-center gap-3.5 rounded-xl border p-3.5 text-start cursor-pointer"
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.outline,
            color: tokens.onSurface,
          }}
        >
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
            style={{ backgroundColor: tokens.primaryContainer, color: tokens.onPrimaryContainer }}
          >
            {initials || 'AM'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold">{name}</span>
              {bool('isPremium', true) && (
                <span className="text-xs font-medium" style={{ color: tokens.primary }}>
                  Pro
                </span>
              )}
            </div>
            <div className="truncate text-xs" style={{ color: tokens.onSurfaceVariant }}>
              {str('role')} · {str('team')}
            </div>
          </div>
          {bool('showChevron', true) && (
            <ChevronRight className="h-4 w-4 shrink-0" style={{ color: tokens.onSurfaceVariant }} />
          )}
        </button>
      );
    }

    case 'confirmation-dialog': {
      const destructive = bool('destructive', false);
      return (
        <div
          className="w-full max-w-sm rounded-2xl border p-6 space-y-4"
          style={{
            backgroundColor: tokens.surface,
            borderColor: tokens.outline,
            color: tokens.onSurface,
          }}
        >
          <div className="space-y-1.5">
            <h4 className="text-base font-semibold">{str('title')}</h4>
            <p className="text-sm leading-relaxed" style={{ color: tokens.onSurfaceVariant }}>
              {str('body')}
            </p>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => fire('confirmation-dialog.onDismiss')}
              className="rounded-lg border px-4 py-2 text-xs font-medium cursor-pointer"
              style={{ borderColor: tokens.outline, color: tokens.onSurface }}
            >
              {str('dismissText', 'Cancel')}
            </button>
            <button
              type="button"
              onClick={() => fire('confirmation-dialog.onConfirm')}
              className="rounded-lg px-4 py-2 text-xs font-medium cursor-pointer"
              style={{
                backgroundColor: destructive ? tokens.error : tokens.primary,
                color: destructive ? tokens.onError : tokens.onPrimary,
              }}
            >
              {str('confirmText', 'Confirm')}
            </button>
          </div>
        </div>
      );
    }

    case 'loading-indicator': {
      const determinate = bool('determinate', true);
      const progress = Math.max(0, Math.min(100, num('progress', 68)));
      const variant = str('variant', 'Linear');
      return (
        <div className="w-full max-w-xs space-y-3 text-center">
          {variant === 'Circular' ? (
            <div className="flex justify-center">
              <Loader2
                className={`h-8 w-8 ${determinate ? '' : 'animate-spin'}`}
                style={{ color: tokens.primary }}
              />
            </div>
          ) : (
            <div
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: tokens.surfaceVariant }}
            >
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${determinate ? progress : 42}%`,
                  backgroundColor: tokens.primary,
                }}
              />
            </div>
          )}
          <div className="flex items-center justify-center gap-2 text-xs" style={{ color: tokens.onSurfaceVariant }}>
            <span>{str('caption', 'Loading...')}</span>
            {determinate && <span className="tabular-nums font-medium">{progress}%</span>}
          </div>
        </div>
      );
    }

    case 'empty-state': {
      return (
        <div className="w-full max-w-sm py-6 text-center space-y-3" style={{ color: tokens.onSurface }}>
          <div
            className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl"
            style={{ backgroundColor: tokens.surfaceVariant, color: tokens.onSurfaceVariant }}
          >
            <Inbox className="h-5 w-5" />
          </div>
          <h4 className="text-base font-semibold">{str('title')}</h4>
          <p className="text-sm leading-relaxed" style={{ color: tokens.onSurfaceVariant }}>
            {str('description')}
          </p>
          <button
            type="button"
            onClick={() => fire('empty-state.onAction')}
            className="mt-1 rounded-lg px-4 py-2 text-xs font-medium cursor-pointer"
            style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
          >
            {str('actionLabel', 'Get Started')}
          </button>
        </div>
      );
    }

    case 'error-state': {
      return (
        <div
          className="w-full max-w-sm rounded-xl border p-5 space-y-3"
          style={{
            backgroundColor: tokens.surface,
            borderColor: `${tokens.error}66`,
            color: tokens.onSurface,
          }}
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-4.5 w-4.5 shrink-0" style={{ color: tokens.error }} />
            <h4 className="text-sm font-semibold">{str('title')}</h4>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: tokens.onSurfaceVariant }}>
            {str('reason')}
          </p>
          <p className="text-xs leading-relaxed" style={{ color: tokens.onSurface }}>
            Fix: {str('suggestion')}
          </p>
          <button
            type="button"
            onClick={() => fire('error-state.onRetry')}
            className="rounded-lg border px-3.5 py-1.5 text-xs font-medium cursor-pointer"
            style={{ borderColor: tokens.outline, color: tokens.onSurface }}
          >
            {str('retryLabel', 'Retry')}
          </button>
        </div>
      );
    }

    case 'bottom-nav': {
      const active = str('activeTab', 'Home');
      const showLabels = bool('showLabels', true);
      const count = num('notificationCount', 0);
      const items = [
        { key: 'Home', icon: Home },
        { key: 'Profile', icon: User },
        { key: 'Settings', icon: Settings },
      ];
      return (
        <div
          className="w-full max-w-sm grid grid-cols-3 rounded-xl border py-2"
          style={{ backgroundColor: tokens.surface, borderColor: tokens.outline }}
        >
          {items.map(({ key, icon: Icon }) => {
            const isActive = active === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => fire(`bottom-nav.select.${key.toLowerCase()}`)}
                className="flex flex-col items-center gap-1 py-1.5 cursor-pointer"
                style={{ color: isActive ? tokens.primary : tokens.onSurfaceVariant }}
              >
                <div className="relative">
                  <Icon className="h-5 w-5" />
                  {key === 'Profile' && count > 0 && (
                    <span
                      className="absolute -right-2 -top-1 rounded-full px-1 text-[10px] font-semibold tabular-nums leading-4"
                      style={{ backgroundColor: tokens.error, color: tokens.onError }}
                    >
                      {count}
                    </span>
                  )}
                </div>
                {showLabels && <span className="text-xs font-medium">{key}</span>}
              </button>
            );
          })}
        </div>
      );
    }

    default:
      return (
        <div className="text-sm" style={{ color: tokens.onSurfaceVariant }}>
          No renderer registered for {component.id}.
        </div>
      );
  }
};
