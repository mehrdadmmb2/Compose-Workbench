import React, { useState } from 'react';
import { ArrowLeft, ChevronRight, Home, LogOut, Settings, User } from 'lucide-react';
import { MockDataset, WorkbenchScreenDef, WorkbenchThemeDef } from '../types/workbench';

interface ScreenPreviewRendererProps {
  screen: WorkbenchScreenDef;
  theme: WorkbenchThemeDef;
  colorMode: 'light' | 'dark';
  dataset?: MockDataset;
  onTriggerEvent: (eventName: string) => void;
  compact?: boolean;
}

export const ScreenPreviewRenderer: React.FC<ScreenPreviewRendererProps> = ({
  screen,
  theme,
  colorMode,
  dataset,
  onTriggerEvent,
  compact = false,
}) => {
  const tokens = colorMode === 'dark' ? theme.dark : theme.light;
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [compactDensity, setCompactDensity] = useState(true);

  let parsed: Record<string, any> = {};
  if (dataset) {
    try {
      parsed = JSON.parse(dataset.json);
    } catch {
      parsed = {};
    }
  }

  const fire = (e: string) => onTriggerEvent(e);

  if (screen.id === 'login-screen') {
    const email = parsed.email || 'alex.morgan@workbench.dev';
    const workspace = parsed.workspace || 'ComposeWorkbenchSample';
    return (
      <div
        className={`flex h-full w-full flex-col justify-between ${compact ? 'p-4' : 'p-6'}`}
        style={{ backgroundColor: tokens.background, color: tokens.onBackground }}
      >
        <div className="space-y-4">
          <div className="text-xs font-medium" style={{ color: tokens.onSurfaceVariant }}>
            {workspace}
          </div>
          <div className="space-y-1">
            <h3 className={`${compact ? 'text-lg' : 'text-2xl'} font-semibold tracking-tight`}>
              Sign in
            </h3>
            <p className="text-xs" style={{ color: tokens.onSurfaceVariant }}>
              Connected via LocalWorkbench event bus
            </p>
          </div>
          <div className="space-y-2.5 pt-2">
            <div>
              <div className="text-[11px] mb-1" style={{ color: tokens.onSurfaceVariant }}>
                Work email
              </div>
              <div
                className="rounded-lg border px-3 py-2 text-xs truncate"
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.outline,
                  color: tokens.onSurface,
                }}
              >
                {email}
              </div>
            </div>
            <div>
              <div className="text-[11px] mb-1" style={{ color: tokens.onSurfaceVariant }}>
                Password
              </div>
              <div
                className="rounded-lg border px-3 py-2 text-xs"
                style={{
                  backgroundColor: tokens.surface,
                  borderColor: tokens.outline,
                  color: tokens.onSurfaceVariant,
                }}
              >
                ••••••••••••
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 pt-4">
          <button
            type="button"
            onClick={() => fire('login.success')}
            className="w-full rounded-lg py-2.5 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
            style={{ backgroundColor: tokens.primary, color: tokens.onPrimary }}
          >
            Continue to Home
          </button>
          <button
            type="button"
            onClick={() => fire('login.forgotPassword')}
            className="w-full py-1.5 text-xs font-medium cursor-pointer hover:opacity-80"
            style={{ color: tokens.primary }}
          >
            Forgot password?
          </button>
        </div>
      </div>
    );
  }

  if (screen.id === 'home-screen') {
    const products: Array<{ id: string; title: string; subtitle?: string; price: number; inStock?: boolean }> =
      Array.isArray(parsed.products) ? parsed.products : [];
    return (
      <div
        className="flex h-full w-full flex-col"
        style={{ backgroundColor: tokens.background, color: tokens.onBackground }}
      >
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: tokens.outline, backgroundColor: tokens.surface }}
        >
          <div className="text-sm font-semibold">Catalog</div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => fire('home.openProfile')}
              className="rounded-lg p-1.5 cursor-pointer hover:opacity-80"
              style={{ backgroundColor: tokens.surfaceVariant, color: tokens.onSurface }}
              aria-label="Open profile"
            >
              <User className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => fire('home.openSettings')}
              className="rounded-lg p-1.5 cursor-pointer hover:opacity-80"
              style={{ backgroundColor: tokens.surfaceVariant, color: tokens.onSurface }}
              aria-label="Open settings"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
          {products.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <div className="text-xs font-semibold">No items in dataset</div>
              <div className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
                Assign Catalog Products in Mock Data
              </div>
            </div>
          ) : (
            products.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border p-3 space-y-1.5"
                style={{ backgroundColor: tokens.surface, borderColor: tokens.outline }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-semibold leading-snug">{item.title}</div>
                  <div className="text-xs font-semibold tabular-nums shrink-0">${item.price}</div>
                </div>
                {item.subtitle && (
                  <div className="text-[11px] leading-snug" style={{ color: tokens.onSurfaceVariant }}>
                    {item.subtitle}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div
          className="grid grid-cols-3 border-t py-2 text-[10px]"
          style={{ borderColor: tokens.outline, backgroundColor: tokens.surface }}
        >
          <button
            type="button"
            className="flex flex-col items-center gap-0.5 font-medium cursor-pointer"
            style={{ color: tokens.primary }}
          >
            <Home className="h-4 w-4" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => fire('home.openProfile')}
            className="flex flex-col items-center gap-0.5 cursor-pointer"
            style={{ color: tokens.onSurfaceVariant }}
          >
            <User className="h-4 w-4" />
            <span>Profile</span>
          </button>
          <button
            type="button"
            onClick={() => fire('home.openSettings')}
            className="flex flex-col items-center gap-0.5 cursor-pointer"
            style={{ color: tokens.onSurfaceVariant }}
          >
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>
        </div>
      </div>
    );
  }

  if (screen.id === 'profile-screen') {
    const user = parsed.user || {
      name: 'Alex Morgan',
      role: 'Principal Android Engineer',
      email: 'alex.morgan@workbench.dev',
      team: 'Mobile Platform',
      componentsAuthored: 48,
      flowsPublished: 7,
    };
    const initials = String(user.name || 'AM')
      .split(' ')
      .map((p: string) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    return (
      <div
        className="flex h-full w-full flex-col justify-between"
        style={{ backgroundColor: tokens.background, color: tokens.onBackground }}
      >
        <div>
          <div
            className="flex items-center gap-2 border-b px-3.5 py-3"
            style={{ borderColor: tokens.outline, backgroundColor: tokens.surface }}
          >
            <button
              type="button"
              onClick={() => fire('profile.back')}
              className="rounded p-1 cursor-pointer hover:opacity-75"
              aria-label="Back"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="text-sm font-semibold">Profile</div>
          </div>

          <div className="p-4 space-y-4">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                style={{ backgroundColor: tokens.primaryContainer, color: tokens.onPrimaryContainer }}
              >
                {initials}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{user.name}</div>
                <div className="truncate text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
                  {user.role}
                </div>
                <div className="truncate text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
                  {user.email}
                </div>
              </div>
            </div>

            <div
              className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border"
              style={{ borderColor: tokens.outline, backgroundColor: tokens.outline }}
            >
              <div className="p-3" style={{ backgroundColor: tokens.surface }}>
                <div className="text-lg font-semibold tabular-nums">{user.componentsAuthored ?? 48}</div>
                <div className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
                  Components
                </div>
              </div>
              <div className="p-3" style={{ backgroundColor: tokens.surface }}>
                <div className="text-lg font-semibold tabular-nums">{user.flowsPublished ?? 7}</div>
                <div className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
                  Flows
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => fire('profile.openSettings')}
              className="w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium cursor-pointer"
              style={{ backgroundColor: tokens.surface, borderColor: tokens.outline }}
            >
              <span>Preferences &amp; Settings</span>
              <ChevronRight className="h-4 w-4" style={{ color: tokens.onSurfaceVariant }} />
            </button>
          </div>
        </div>

        <div className="p-4">
          <button
            type="button"
            onClick={() => fire('profile.signOut')}
            className="w-full flex items-center justify-center gap-2 rounded-lg border py-2 text-xs font-medium cursor-pointer"
            style={{ borderColor: `${tokens.error}66`, color: tokens.error }}
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    );
  }

  // Settings screen
  return (
    <div
      className="flex h-full w-full flex-col justify-between"
      style={{ backgroundColor: tokens.background, color: tokens.onBackground }}
    >
      <div>
        <div
          className="flex items-center gap-2 border-b px-3.5 py-3"
          style={{ borderColor: tokens.outline, backgroundColor: tokens.surface }}
        >
          <button
            type="button"
            onClick={() => fire('settings.back')}
            className="rounded p-1 cursor-pointer hover:opacity-75"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="text-sm font-semibold">Settings</div>
        </div>

        <div className="p-4 space-y-3">
          <div
            className="flex items-center justify-between rounded-xl border px-3.5 py-3"
            style={{ backgroundColor: tokens.surface, borderColor: tokens.outline }}
          >
            <div>
              <div className="text-xs font-medium">Push notifications</div>
              <div className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
                Showcase updates
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNotifEnabled((v) => !v)}
              className="h-5 w-9 rounded-full transition-colors cursor-pointer relative"
              style={{ backgroundColor: notifEnabled ? tokens.primary : tokens.outline }}
              aria-label="Toggle push notifications"
            >
              <span
                className="block h-3.5 w-3.5 rounded-full bg-white transition-transform"
                style={{ transform: notifEnabled ? 'translateX(18px)' : 'translateX(3px)' }}
              />
            </button>
          </div>

          <div
            className="flex items-center justify-between rounded-xl border px-3.5 py-3"
            style={{ backgroundColor: tokens.surface, borderColor: tokens.outline }}
          >
            <div>
              <div className="text-xs font-medium">Compact density</div>
              <div className="text-[11px]" style={{ color: tokens.onSurfaceVariant }}>
                Tighter catalog cards
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCompactDensity((v) => !v)}
              className="h-5 w-9 rounded-full transition-colors cursor-pointer relative"
              style={{ backgroundColor: compactDensity ? tokens.primary : tokens.outline }}
              aria-label="Toggle compact density"
            >
              <span
                className="block h-3.5 w-3.5 rounded-full bg-white transition-transform"
                style={{ transform: compactDensity ? 'translateX(18px)' : 'translateX(3px)' }}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="p-4">
        <button
          type="button"
          onClick={() => fire('settings.signOut')}
          className="w-full rounded-lg border py-2 text-xs font-medium cursor-pointer"
          style={{ borderColor: tokens.outline, color: tokens.onSurface }}
        >
          Sign out to Login
        </button>
      </div>
    </div>
  );
};
