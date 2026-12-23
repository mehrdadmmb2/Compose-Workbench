import { WorkbenchProjectState } from '../types/workbench';

export const INITIAL_WORKBENCH_STATE: WorkbenchProjectState = {
  schemaVersion: '1.0.0',
  projectName: 'ComposeWorkbenchSample',
  ideTheme: 'dark',
  autoSave: true,
  exportMode: 'standalone',
  categories: ['Buttons', 'Inputs', 'Cards', 'Dialogs', 'Navigation', 'Feedback', 'System'],
  componentCategoryOverrides: {},
  favoriteIds: ['primary-button', 'product-card', 'search-field'],
  recentIds: ['primary-button', 'text-field', 'product-card'],
  previewConfig: {
    themeId: 'indigo-studio',
    colorMode: 'dark',
    wrapWithAppTheme: true,
    devicePreset: 'phone',
    orientation: 'portrait',
    direction: 'ltr',
    fontScale: 1,
  },
  compatibility: {
    androidStudio: 'Ladybug (2024.2.1+)',
    kotlin: '2.0.21',
    ksp: '2.0.21-1.0.27',
    agp: '8.7.2',
    gradle: '8.10.2',
    composeBom: '2024.11.00',
  },
  selectedComponentId: 'primary-button',
  selectedScreenId: 'login-screen',
  activeFlowId: 'flow-auth-onboarding',
  activeStateByComponent: {
    'primary-button': 'default',
    'secondary-button': 'default',
    'text-field': 'default',
    'search-field': 'default',
    'product-card': 'default',
    'user-list-item': 'default',
    'confirmation-dialog': 'default',
    'loading-indicator': 'default',
    'empty-state': 'default',
    'error-state': 'default',
    'bottom-nav': 'default',
  },
  paramOverridesByComponent: {},
  modules: [
    {
      id: 'app',
      name: ':app',
      path: 'sample-app/app',
      type: 'android-app',
      description: 'Host Android application module with debug-only embedded Showcase activity.',
      dependencies: [':core-ui', ':design-system', ':feature-login', ':feature-profile', ':feature-dashboard'],
      selectedForShowcase: true,
    },
    {
      id: 'design-system',
      name: ':design-system',
      path: 'sample-app/design-system',
      type: 'android-library',
      description: 'Registered @WorkbenchTheme tokens, palettes, typography, shapes, and spacing.',
      dependencies: [],
      selectedForShowcase: true,
    },
    {
      id: 'core-ui',
      name: ':core-ui',
      path: 'sample-app/core-ui',
      type: 'android-library',
      description: 'Shared reusable buttons, inputs, cards, dialogs, indicators, and state views.',
      dependencies: [':design-system'],
      selectedForShowcase: true,
    },
    {
      id: 'feature-login',
      name: ':feature-login',
      path: 'sample-app/feature-login',
      type: 'android-library',
      description: 'Authentication UI screens and Story wrappers wired to LocalWorkbench events.',
      dependencies: [':core-ui', ':design-system'],
      selectedForShowcase: true,
    },
    {
      id: 'feature-dashboard',
      name: ':feature-dashboard',
      path: 'sample-app/feature-dashboard',
      type: 'android-library',
      description: 'Home catalog dashboard displaying products and navigation entry points.',
      dependencies: [':core-ui', ':design-system'],
      selectedForShowcase: true,
    },
    {
      id: 'feature-profile',
      name: ':feature-profile',
      path: 'sample-app/feature-profile',
      type: 'android-library',
      description: 'User profile and preferences screens driven by WorkbenchMocks datasets.',
      dependencies: [':core-ui', ':design-system'],
      selectedForShowcase: true,
    },
  ],
  themes: [
    {
      id: 'indigo-studio',
      name: 'Indigo Studio',
      description: 'Primary engineering workbench palette built on neutral slate and focused indigo.',
      module: ':design-system',
      packageName: 'dev.workbench.sample.designsystem.theme',
      light: {
        primary: '#4F46E5',
        onPrimary: '#FFFFFF',
        primaryContainer: '#E0E7FF',
        onPrimaryContainer: '#1E1B4B',
        secondary: '#475569',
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
      },
      dark: {
        primary: '#818CF8',
        onPrimary: '#1E1B4B',
        primaryContainer: '#312E81',
        onPrimaryContainer: '#E0E7FF',
        secondary: '#94A3B8',
        onSecondary: '#0F172A',
        background: '#0F1117',
        onBackground: '#F1F5F9',
        surface: '#161922',
        onSurface: '#F1F5F9',
        surfaceVariant: '#1E222E',
        onSurfaceVariant: '#94A3B8',
        outline: '#2D3343',
        error: '#F87171',
        onError: '#450A0A',
        success: '#4ADE80',
      },
      typography: [
        { token: 'displayLarge', sizeSp: 32, weight: 700, lineHeightSp: 38, sample: 'Design Systems at Scale' },
        { token: 'headlineMedium', sizeSp: 22, weight: 600, lineHeightSp: 28, sample: 'Component Catalog' },
        { token: 'titleMedium', sizeSp: 16, weight: 600, lineHeightSp: 22, sample: 'Primary Action Button' },
        { token: 'bodyMedium', sizeSp: 14, weight: 400, lineHeightSp: 20, sample: 'Reusable Jetpack Compose surface wired to KSP metadata.' },
        { token: 'labelSmall', sizeSp: 11, weight: 500, lineHeightSp: 16, sample: 'core-ui · 14dp padding' },
      ],
      shapes: [
        { token: 'extraSmall', radiusDp: 4, usage: 'Inputs, subtle badges, focus outlines' },
        { token: 'small', radiusDp: 8, usage: 'Buttons, list tiles, segmented tabs' },
        { token: 'medium', radiusDp: 12, usage: 'Cards, search containers, dropdown menus' },
        { token: 'large', radiusDp: 16, usage: 'Modal sheets, confirmation dialogs' },
        { token: 'extraLarge', radiusDp: 24, usage: 'Floating action sheets, device frames' },
      ],
      spacing: [
        { token: 'space1', dp: 4, usage: 'Icon-to-label micro gap' },
        { token: 'space2', dp: 8, usage: 'Inline element spacing' },
        { token: 'space3', dp: 12, usage: 'Compact card inner rhythm' },
        { token: 'space4', dp: 16, usage: 'Default screen horizontal padding' },
        { token: 'space6', dp: 24, usage: 'Section separation' },
        { token: 'space8', dp: 32, usage: 'Major layout block margin' },
      ],
    },
    {
      id: 'material3-default',
      name: 'Material 3 Baseline',
      description: 'Standard Material You violet-neutral baseline for comparing token overrides.',
      module: ':design-system',
      packageName: 'dev.workbench.sample.designsystem.theme',
      light: {
        primary: '#6750A4',
        onPrimary: '#FFFFFF',
        primaryContainer: '#EADDFF',
        onPrimaryContainer: '#21005D',
        secondary: '#625B71',
        onSecondary: '#FFFFFF',
        background: '#FEF7FF',
        onBackground: '#1D1B20',
        surface: '#FFFFFF',
        onSurface: '#1D1B20',
        surfaceVariant: '#E7E0EC',
        onSurfaceVariant: '#49454F',
        outline: '#CAC4D0',
        error: '#B3261E',
        onError: '#FFFFFF',
        success: '#16A34A',
      },
      dark: {
        primary: '#D0BCFF',
        onPrimary: '#381E72',
        primaryContainer: '#4F378B',
        onPrimaryContainer: '#EADDFF',
        secondary: '#CCC2DC',
        onSecondary: '#332D41',
        background: '#141218',
        onBackground: '#E6E0E9',
        surface: '#1D1B20',
        onSurface: '#E6E0E9',
        surfaceVariant: '#2B2930',
        onSurfaceVariant: '#CAC4D0',
        outline: '#49454F',
        error: '#F2B8B5',
        onError: '#601410',
        success: '#4ADE80',
      },
      typography: [
        { token: 'displayLarge', sizeSp: 32, weight: 600, lineHeightSp: 38, sample: 'Material Baseline' },
        { token: 'headlineMedium', sizeSp: 22, weight: 600, lineHeightSp: 28, sample: 'Dynamic Color Scale' },
        { token: 'titleMedium', sizeSp: 16, weight: 500, lineHeightSp: 22, sample: 'Surface Container' },
        { token: 'bodyMedium', sizeSp: 14, weight: 400, lineHeightSp: 20, sample: 'Baseline type ramp matching androidx.compose.material3.' },
        { token: 'labelSmall', sizeSp: 11, weight: 500, lineHeightSp: 16, sample: 'm3 · tonal elevation' },
      ],
      shapes: [
        { token: 'extraSmall', radiusDp: 4, usage: 'Snackbars, text fields' },
        { token: 'small', radiusDp: 8, usage: 'Compact controls' },
        { token: 'medium', radiusDp: 12, usage: 'Cards' },
        { token: 'large', radiusDp: 16, usage: 'Navigation drawers' },
        { token: 'extraLarge', radiusDp: 28, usage: 'Dialogs' },
      ],
      spacing: [
        { token: 'space1', dp: 4, usage: 'Micro spacing' },
        { token: 'space2', dp: 8, usage: 'Dense gutter' },
        { token: 'space4', dp: 16, usage: 'Standard margin' },
        { token: 'space6', dp: 24, usage: 'Dialog inner padding' },
        { token: 'space8', dp: 32, usage: 'Viewport section break' },
      ],
    },
    {
      id: 'forest-editorial',
      name: 'Forest Editorial',
      description: 'Calm emerald and crisp mineral neutrals suited for fintech and productivity apps.',
      module: ':design-system',
      packageName: 'dev.workbench.sample.designsystem.theme',
      light: {
        primary: '#047857',
        onPrimary: '#FFFFFF',
        primaryContainer: '#D1FAE5',
        onPrimaryContainer: '#064E3B',
        secondary: '#334155',
        onSecondary: '#FFFFFF',
        background: '#F8FAF9',
        onBackground: '#0F172A',
        surface: '#FFFFFF',
        onSurface: '#0F172A',
        surfaceVariant: '#EFF4F2',
        onSurfaceVariant: '#475569',
        outline: '#CBD5D1',
        error: '#DC2626',
        onError: '#FFFFFF',
        success: '#059669',
      },
      dark: {
        primary: '#34D399',
        onPrimary: '#064E3B',
        primaryContainer: '#065F46',
        onPrimaryContainer: '#D1FAE5',
        secondary: '#94A3B8',
        onSecondary: '#0F172A',
        background: '#0D1311',
        onBackground: '#ECFDF5',
        surface: '#141D1A',
        onSurface: '#ECFDF5',
        surfaceVariant: '#1D2925',
        onSurfaceVariant: '#94A3B8',
        outline: '#2A3B35',
        error: '#F87171',
        onError: '#450A0A',
        success: '#34D399',
      },
      typography: [
        { token: 'displayLarge', sizeSp: 32, weight: 700, lineHeightSp: 38, sample: 'Portfolio Summary' },
        { token: 'headlineMedium', sizeSp: 22, weight: 600, lineHeightSp: 28, sample: 'Account Activity' },
        { token: 'titleMedium', sizeSp: 16, weight: 600, lineHeightSp: 22, sample: 'Verified Balance' },
        { token: 'bodyMedium', sizeSp: 14, weight: 400, lineHeightSp: 20, sample: 'High-contrast accessible pairing with crisp hairline rules.' },
        { token: 'labelSmall', sizeSp: 11, weight: 500, lineHeightSp: 16, sample: 'forest · WCAG AAA' },
      ],
      shapes: [
        { token: 'extraSmall', radiusDp: 4, usage: 'Numeric inputs' },
        { token: 'small', radiusDp: 6, usage: 'Buttons, rows' },
        { token: 'medium', radiusDp: 10, usage: 'Cards' },
        { token: 'large', radiusDp: 14, usage: 'Dialogs' },
        { token: 'extraLarge', radiusDp: 20, usage: 'Bottom sheets' },
      ],
      spacing: [
        { token: 'space1', dp: 4, usage: 'Micro gap' },
        { token: 'space2', dp: 8, usage: 'Compact gap' },
        { token: 'space4', dp: 16, usage: 'Standard screen padding' },
        { token: 'space6', dp: 24, usage: 'Card grid gap' },
        { token: 'space8', dp: 32, usage: 'Section margin' },
      ],
    },
    {
      id: 'amber-craft',
      name: 'Amber Craft',
      description: 'Focused warm amber accent on neutral zinc surfaces for hardware and media apps.',
      module: ':design-system',
      packageName: 'dev.workbench.sample.designsystem.theme',
      light: {
        primary: '#B45309',
        onPrimary: '#FFFFFF',
        primaryContainer: '#FEF3C7',
        onPrimaryContainer: '#78350F',
        secondary: '#52525B',
        onSecondary: '#FFFFFF',
        background: '#FAFAFA',
        onBackground: '#18181B',
        surface: '#FFFFFF',
        onSurface: '#18181B',
        surfaceVariant: '#F4F4F5',
        onSurfaceVariant: '#52525B',
        outline: '#D4D4D8',
        error: '#DC2626',
        onError: '#FFFFFF',
        success: '#16A34A',
      },
      dark: {
        primary: '#FBBF24',
        onPrimary: '#451A03',
        primaryContainer: '#78350F',
        onPrimaryContainer: '#FEF3C7',
        secondary: '#A1A1AA',
        onSecondary: '#18181B',
        background: '#0E0E10',
        onBackground: '#F4F4F5',
        surface: '#18181B',
        onSurface: '#F4F4F5',
        surfaceVariant: '#27272A',
        onSurfaceVariant: '#A1A1AA',
        outline: '#3F3F46',
        error: '#F87171',
        onError: '#450A0A',
        success: '#4ADE80',
      },
      typography: [
        { token: 'displayLarge', sizeSp: 32, weight: 700, lineHeightSp: 38, sample: 'Studio Console' },
        { token: 'headlineMedium', sizeSp: 22, weight: 600, lineHeightSp: 28, sample: 'Active Sessions' },
        { token: 'titleMedium', sizeSp: 16, weight: 600, lineHeightSp: 22, sample: 'Quick Controls' },
        { token: 'bodyMedium', sizeSp: 14, weight: 400, lineHeightSp: 20, sample: 'Neutral zinc foundations paired with amber highlights.' },
        { token: 'labelSmall', sizeSp: 11, weight: 500, lineHeightSp: 16, sample: 'amber · tactile' },
      ],
      shapes: [
        { token: 'extraSmall', radiusDp: 2, usage: 'Inputs' },
        { token: 'small', radiusDp: 6, usage: 'Buttons' },
        { token: 'medium', radiusDp: 10, usage: 'Panels' },
        { token: 'large', radiusDp: 16, usage: 'Modals' },
        { token: 'extraLarge', radiusDp: 22, usage: 'Sheets' },
      ],
      spacing: [
        { token: 'space1', dp: 4, usage: 'Micro spacing' },
        { token: 'space2', dp: 8, usage: 'Inline spacing' },
        { token: 'space4', dp: 16, usage: 'Container padding' },
        { token: 'space6', dp: 24, usage: 'Vertical rhythm' },
        { token: 'space8', dp: 32, usage: 'Outer gutter' },
      ],
    },
  ],
  mockDatasets: [
    {
      id: 'user-profile-default',
      name: 'User Profile (Premium)',
      description: 'Standard authenticated user record used by Profile Screen and User List Item.',
      scenario: 'Happy Path',
      updatedAt: '2026-12-19',
      json: JSON.stringify(
        {
          user: {
            id: 1001,
            name: 'Alex Morgan',
            role: 'Principal Android Engineer',
            email: 'alex.morgan@workbench.dev',
            team: 'Mobile Platform',
            isPremium: true,
            componentsAuthored: 48,
            flowsPublished: 7,
          },
          preferences: {
            notifications: true,
            biometricLock: false,
            compactDensity: true,
          },
        },
        null,
        2
      ),
    },
    {
      id: 'catalog-products',
      name: 'Catalog Products',
      description: 'Three realistic hardware & design-system items for Product Card and Home Screen.',
      scenario: 'Populated Catalog',
      updatedAt: '2026-12-19',
      json: JSON.stringify(
        {
          products: [
            {
              id: 'kit-m3',
              title: 'Compose UI Foundations',
              subtitle: 'Core tokens, typography, and accessible primitives',
              price: 120,
              category: 'Design System',
              inStock: true,
              rating: 4.9,
            },
            {
              id: 'kit-nav',
              title: 'Flow Navigation Pack',
              subtitle: 'Interactive event bus and prototype transition presets',
              price: 85,
              category: 'Prototyping',
              inStock: true,
              rating: 4.7,
            },
            {
              id: 'kit-test',
              title: 'Screenshot Regression Suite',
              subtitle: 'Baseline captures across light, dark, and RTL configs',
              price: 64,
              category: 'Quality',
              inStock: false,
              rating: 4.8,
            },
          ],
        },
        null,
        2
      ),
    },
    {
      id: 'login-credentials',
      name: 'Login Credentials',
      description: 'Default mock credentials prefilled inside Login Screen Story wrapper.',
      scenario: 'Auth Flow',
      updatedAt: '2026-12-19',
      json: JSON.stringify(
        {
          email: 'alex.morgan@workbench.dev',
          passwordHint: 'demo-workbench-2026',
          rememberMe: true,
          workspace: 'ComposeWorkbenchSample',
        },
        null,
        2
      ),
    },
    {
      id: 'empty-catalog',
      name: 'Empty Catalog',
      description: 'Zero-item response to preview empty states and fallback recovery flows.',
      scenario: 'Empty State',
      updatedAt: '2026-12-19',
      json: JSON.stringify(
        {
          user: {
            id: 2042,
            name: 'New Developer',
            role: 'Contributor',
            email: 'dev@workbench.dev',
            team: 'Sandbox',
            isPremium: false,
            componentsAuthored: 0,
            flowsPublished: 0,
          },
          products: [],
        },
        null,
        2
      ),
    },
  ],
  components: [
    {
      id: 'primary-button',
      name: 'Primary Button',
      category: 'Buttons',
      description: 'Main high-emphasis action button with loading spinner, disabled state, and size variants.',
      tags: ['button', 'primary', 'action', 'm3'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Buttons.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'PrimaryButton',
      lineNumber: 18,
      dependencies: ['androidx.compose.material3.Button', 'CircularProgressIndicator'],
      supported: true,
      params: [
        { name: 'text', label: 'Label Text', kotlinType: 'String', controlType: 'string', defaultValue: 'Continue' },
        { name: 'enabled', label: 'Enabled', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
        { name: 'loading', label: 'Loading', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: false },
        { name: 'fullWidth', label: 'Full Width', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: false },
        { name: 'cornerRadiusDp', label: 'Corner Radius (dp)', kotlinType: 'Int', controlType: 'int', defaultValue: 8, min: 0, max: 28, step: 2 },
        { name: 'size', label: 'Size Preset', kotlinType: 'ButtonSize', controlType: 'enum', defaultValue: 'Medium', options: ['Small', 'Medium', 'Large'] },
        { name: 'onClick', label: 'Click Callback', kotlinType: '() -> Unit', controlType: 'callback', defaultValue: 'workbench.trigger("button.click")' },
      ],
      states: [
        { id: 'default', name: 'Default', isDefault: true, params: { text: 'Continue', enabled: true, loading: false, fullWidth: false, cornerRadiusDp: 8, size: 'Medium' } },
        { id: 'disabled', name: 'Disabled', params: { text: 'Continue', enabled: false, loading: false, fullWidth: false, cornerRadiusDp: 8, size: 'Medium' } },
        { id: 'loading', name: 'Loading', params: { text: 'Saving changes...', enabled: true, loading: true, fullWidth: true, cornerRadiusDp: 8, size: 'Medium' } },
        { id: 'pill-large', name: 'Large Rounded', params: { text: 'Deploy Showcase', enabled: true, loading: false, fullWidth: true, cornerRadiusDp: 24, size: 'Large' } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "primary-button",
    name = "Primary Button",
    category = "Buttons",
    description = "Main high-emphasis action button",
    tags = ["button", "primary", "action", "m3"]
)
fun PrimaryButton(
    @WorkbenchParam(label = "Label Text") text: String = "Continue",
    enabled: Boolean = true,
    loading: Boolean = false,
    fullWidth: Boolean = false,
    @WorkbenchParam(min = 0.0, max = 28.0) cornerRadiusDp: Int = 8,
    size: ButtonSize = ButtonSize.Medium,
    onClick: () -> Unit = {}
) {
    val height = when (size) {
        ButtonSize.Small -> 36.dp
        ButtonSize.Medium -> 44.dp
        ButtonSize.Large -> 52.dp
    }
    Button(
        onClick = onClick,
        enabled = enabled && !loading,
        shape = RoundedCornerShape(cornerRadiusDp.dp),
        modifier = Modifier
            .height(height)
            .then(if (fullWidth) Modifier.fillMaxWidth() else Modifier)
    ) {
        if (loading) {
            CircularProgressIndicator(
                modifier = Modifier.size(16.dp),
                strokeWidth = 2.dp
            )
            Spacer(Modifier.width(8.dp))
        }
        Text(text = text)
    }
}`,
      kspGeneratedSnippet: `// Generated by ksp-processor -> WorkbenchComponentRegistry_core_ui.kt
WorkbenchEntry(
    id = "primary-button",
    name = "Primary Button",
    category = "Buttons",
    module = ":core-ui",
    params = listOf(
        StringParam("text", "Label Text", default = "Continue"),
        BooleanParam("enabled", "Enabled", default = true),
        BooleanParam("loading", "Loading", default = false),
        BooleanParam("fullWidth", "Full Width", default = false),
        IntParam("cornerRadiusDp", "Corner Radius (dp)", default = 8, min = 0, max = 28),
        EnumParam("size", "Size Preset", default = "Medium", options = listOf("Small", "Medium", "Large"))
    ),
    renderer = { params, workbench ->
        dev.workbench.sample.ui.PrimaryButton(
            text = params.string("text", "Continue"),
            enabled = params.boolean("enabled", true),
            loading = params.boolean("loading", false),
            fullWidth = params.boolean("fullWidth", false),
            cornerRadiusDp = params.int("cornerRadiusDp", 8),
            size = ButtonSize.valueOf(params.string("size", "Medium")),
            onClick = { workbench.trigger("primary-button.onClick") }
        )
    }
)`,
    },
    {
      id: 'secondary-button',
      name: 'Secondary Button',
      category: 'Buttons',
      description: 'Outlined medium-emphasis button for secondary actions like Cancel or Export.',
      tags: ['button', 'secondary', 'outlined'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Buttons.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'SecondaryButton',
      lineNumber: 62,
      dependencies: ['androidx.compose.material3.OutlinedButton'],
      supported: true,
      params: [
        { name: 'text', label: 'Label Text', kotlinType: 'String', controlType: 'string', defaultValue: 'Export JSON' },
        { name: 'enabled', label: 'Enabled', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
        { name: 'destructive', label: 'Destructive Style', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: false },
        { name: 'fullWidth', label: 'Full Width', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: false },
        { name: 'onClick', label: 'Click Callback', kotlinType: '() -> Unit', controlType: 'callback', defaultValue: 'workbench.trigger("secondary.click")' },
      ],
      states: [
        { id: 'default', name: 'Default', isDefault: true, params: { text: 'Export JSON', enabled: true, destructive: false, fullWidth: false } },
        { id: 'destructive', name: 'Destructive', params: { text: 'Delete Flow', enabled: true, destructive: true, fullWidth: false } },
        { id: 'disabled', name: 'Disabled', params: { text: 'Unavailable', enabled: false, destructive: false, fullWidth: false } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "secondary-button",
    name = "Secondary Button",
    category = "Buttons",
    description = "Outlined medium-emphasis button",
    tags = ["button", "secondary", "outlined"]
)
fun SecondaryButton(
    text: String = "Export JSON",
    enabled: Boolean = true,
    destructive: Boolean = false,
    fullWidth: Boolean = false,
    onClick: () -> Unit = {}
) {
    val borderColor = if (destructive) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.outline
    OutlinedButton(
        onClick = onClick,
        enabled = enabled,
        border = BorderStroke(1.dp, borderColor),
        modifier = if (fullWidth) Modifier.fillMaxWidth() else Modifier
    ) {
        Text(
            text = text,
            color = if (destructive) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.onSurface
        )
    }
}`,
      kspGeneratedSnippet: `WorkbenchEntry(
    id = "secondary-button",
    name = "Secondary Button",
    category = "Buttons",
    module = ":core-ui",
    renderer = { params, workbench ->
        dev.workbench.sample.ui.SecondaryButton(
            text = params.string("text", "Export JSON"),
            enabled = params.boolean("enabled", true),
            destructive = params.boolean("destructive", false),
            fullWidth = params.boolean("fullWidth", false),
            onClick = { workbench.trigger("secondary-button.onClick") }
        )
    }
)`,
    },
    {
      id: 'text-field',
      name: 'Text Field',
      category: 'Inputs',
      description: 'Outlined input field supporting helper copy, validation error states, and nullable value.',
      tags: ['input', 'form', 'text', 'validation'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Inputs.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'WorkbenchTextField',
      lineNumber: 14,
      dependencies: ['androidx.compose.material3.OutlinedTextField'],
      supported: true,
      params: [
        { name: 'label', label: 'Field Label', kotlinType: 'String', controlType: 'string', defaultValue: 'Work Email' },
        { name: 'value', label: 'Value', kotlinType: 'String', controlType: 'string', defaultValue: 'alex.morgan@workbench.dev' },
        { name: 'placeholder', label: 'Placeholder', kotlinType: 'String', controlType: 'string', defaultValue: 'name@company.com' },
        { name: 'helperText', label: 'Helper Text', kotlinType: 'String?', controlType: 'string', nullable: true, defaultValue: 'Used for prototype sign-in' },
        { name: 'isError', label: 'Error State', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: false },
        { name: 'enabled', label: 'Enabled', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
      ],
      states: [
        { id: 'default', name: 'Default', isDefault: true, params: { label: 'Work Email', value: 'alex.morgan@workbench.dev', placeholder: 'name@company.com', helperText: 'Used for prototype sign-in', isError: false, enabled: true } },
        { id: 'error', name: 'Validation Error', params: { label: 'Work Email', value: 'alex@', placeholder: 'name@company.com', helperText: 'Enter a valid email address', isError: true, enabled: true } },
        { id: 'empty', name: 'Empty', params: { label: 'Work Email', value: '', placeholder: 'name@company.com', helperText: null, isError: false, enabled: true } },
        { id: 'disabled', name: 'Disabled', params: { label: 'Workspace ID', value: 'compose-workbench-01', placeholder: '', helperText: 'Managed by Gradle plugin', isError: false, enabled: false } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "text-field",
    name = "Text Field",
    category = "Inputs",
    description = "Outlined input field with validation feedback",
    tags = ["input", "form", "text", "validation"]
)
fun WorkbenchTextField(
    label: String = "Work Email",
    value: String = "",
    placeholder: String = "name@company.com",
    helperText: String? = null,
    isError: Boolean = false,
    enabled: Boolean = true,
    onValueChange: (String) -> Unit = {}
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        label = { Text(label) },
        placeholder = { Text(placeholder) },
        supportingText = helperText?.let { msg -> { Text(msg) } },
        isError = isError,
        enabled = enabled,
        singleLine = true,
        modifier = Modifier.fillMaxWidth()
    )
}`,
      kspGeneratedSnippet: `WorkbenchEntry(
    id = "text-field",
    name = "Text Field",
    category = "Inputs",
    module = ":core-ui",
    renderer = { params, workbench ->
        dev.workbench.sample.ui.WorkbenchTextField(
            label = params.string("label", "Work Email"),
            value = params.string("value", ""),
            placeholder = params.string("placeholder", "name@company.com"),
            helperText = params.nullableString("helperText"),
            isError = params.boolean("isError", false),
            enabled = params.boolean("enabled", true),
            onValueChange = { workbench.trigger("text-field.onValueChange") }
        )
    }
)`,
    },
    {
      id: 'search-field',
      name: 'Search Field',
      category: 'Inputs',
      description: 'Compact search bar with leading icon, clear affordance, and result count readout.',
      tags: ['input', 'search', 'filter'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Inputs.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'WorkbenchSearchField',
      lineNumber: 54,
      dependencies: ['Icons.Rounded.Search', 'Icons.Rounded.Close'],
      supported: true,
      params: [
        { name: 'query', label: 'Search Query', kotlinType: 'String', controlType: 'string', defaultValue: 'Primary Button' },
        { name: 'placeholder', label: 'Placeholder', kotlinType: 'String', controlType: 'string', defaultValue: 'Search components, IDs, tags...' },
        { name: 'resultCount', label: 'Result Count', kotlinType: 'Int', controlType: 'int', defaultValue: 4, min: 0, max: 50, step: 1 },
        { name: 'showClear', label: 'Show Clear Icon', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
      ],
      states: [
        { id: 'default', name: 'With Query', isDefault: true, params: { query: 'Primary Button', placeholder: 'Search components, IDs, tags...', resultCount: 4, showClear: true } },
        { id: 'empty', name: 'Idle Empty', params: { query: '', placeholder: 'Search components, IDs, tags...', resultCount: 12, showClear: false } },
        { id: 'no-results', name: 'Zero Matches', params: { query: 'carousel-v3', placeholder: 'Search components, IDs, tags...', resultCount: 0, showClear: true } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "search-field",
    name = "Search Field",
    category = "Inputs",
    description = "Compact search field with result count",
    tags = ["input", "search", "filter"]
)
fun WorkbenchSearchField(
    query: String = "",
    placeholder: String = "Search components...",
    resultCount: Int = 0,
    showClear: Boolean = true
) { /* OutlinedTextField + trailing count */ }`,
      kspGeneratedSnippet: `WorkbenchEntry(id = "search-field", name = "Search Field", category = "Inputs", module = ":core-ui", ...)`,
    },
    {
      id: 'product-card',
      name: 'Product Card',
      category: 'Cards',
      description: 'Content card bound to mock catalog datasets with stock state, pricing, and CTA.',
      tags: ['card', 'commerce', 'mock-data'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Cards.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'ProductCard',
      lineNumber: 22,
      dependencies: ['androidx.compose.material3.Card', 'WorkbenchMocks'],
      assignedMockDatasetId: 'catalog-products',
      supported: true,
      params: [
        { name: 'title', label: 'Product Title', kotlinType: 'String', controlType: 'string', defaultValue: 'Compose UI Foundations' },
        { name: 'subtitle', label: 'Subtitle', kotlinType: 'String', controlType: 'string', defaultValue: 'Core tokens, typography, and accessible primitives' },
        { name: 'price', label: 'Price ($)', kotlinType: 'Double', controlType: 'double', defaultValue: 120, min: 0, max: 500, step: 5 },
        { name: 'rating', label: 'Rating', kotlinType: 'Float', controlType: 'float', defaultValue: 4.9, min: 1, max: 5, step: 0.1 },
        { name: 'inStock', label: 'In Stock', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
        { name: 'ctaLabel', label: 'Action Label', kotlinType: 'String', controlType: 'string', defaultValue: 'Inspect Kit' },
      ],
      states: [
        { id: 'default', name: 'In Stock', isDefault: true, params: { title: 'Compose UI Foundations', subtitle: 'Core tokens, typography, and accessible primitives', price: 120, rating: 4.9, inStock: true, ctaLabel: 'Inspect Kit' } },
        { id: 'out-of-stock', name: 'Out of Stock', params: { title: 'Screenshot Regression Suite', subtitle: 'Baseline captures across light, dark, and RTL configs', price: 64, rating: 4.8, inStock: false, ctaLabel: 'Notify Me' } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "product-card",
    name = "Product Card",
    category = "Cards",
    description = "Catalog card bound to mock datasets",
    tags = ["card", "commerce", "mock-data"]
)
fun ProductCard(
    title: String = "Compose UI Foundations",
    subtitle: String = "Core tokens and primitives",
    price: Double = 120.0,
    @WorkbenchParam(min = 1.0, max = 5.0) rating: Float = 4.9f,
    inStock: Boolean = true,
    ctaLabel: String = "Inspect Kit",
    onAction: () -> Unit = {}
) { /* Surface + typography + price row + button */ }`,
      kspGeneratedSnippet: `WorkbenchEntry(id = "product-card", name = "Product Card", category = "Cards", module = ":core-ui", ...)`,
    },
    {
      id: 'user-list-item',
      name: 'User List Item',
      category: 'Cards',
      description: 'Reusable row item displaying initials avatar, user role, team, and optional action.',
      tags: ['list', 'user', 'profile', 'row'],
      module: ':feature-profile',
      sourcePath: 'sample-app/feature-profile/src/main/kotlin/dev/workbench/sample/profile/UserListItem.kt',
      packageName: 'dev.workbench.sample.profile',
      functionName: 'UserListItem',
      lineNumber: 15,
      dependencies: ['androidx.compose.material3.ListItem'],
      assignedMockDatasetId: 'user-profile-default',
      supported: true,
      params: [
        { name: 'name', label: 'Full Name', kotlinType: 'String', controlType: 'string', defaultValue: 'Alex Morgan' },
        { name: 'role', label: 'Role', kotlinType: 'String', controlType: 'string', defaultValue: 'Principal Android Engineer' },
        { name: 'team', label: 'Team', kotlinType: 'String', controlType: 'string', defaultValue: 'Mobile Platform' },
        { name: 'isPremium', label: 'Pro Member', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
        { name: 'showChevron', label: 'Show Chevron', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
      ],
      states: [
        { id: 'default', name: 'Pro Member', isDefault: true, params: { name: 'Alex Morgan', role: 'Principal Android Engineer', team: 'Mobile Platform', isPremium: true, showChevron: true } },
        { id: 'standard', name: 'Standard User', params: { name: 'Samira Patel', role: 'UI Engineer', team: 'Design Systems', isPremium: false, showChevron: true } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "user-list-item",
    name = "User List Item",
    category = "Cards",
    description = "Reusable user profile row item",
    tags = ["list", "user", "profile", "row"]
)
fun UserListItem(
    name: String = "Alex Morgan",
    role: String = "Principal Android Engineer",
    team: String = "Mobile Platform",
    isPremium: Boolean = true,
    showChevron: Boolean = true,
    onClick: () -> Unit = {}
) { /* ListItem */ }`,
      kspGeneratedSnippet: `WorkbenchEntry(id = "user-list-item", name = "User List Item", category = "Cards", module = ":feature-profile", ...)`,
    },
    {
      id: 'confirmation-dialog',
      name: 'Confirmation Dialog',
      category: 'Dialogs',
      description: 'Modal dialog prompting confirmation for destructive or critical workflow actions.',
      tags: ['dialog', 'modal', 'alert'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Dialogs.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'ConfirmationDialog',
      lineNumber: 12,
      dependencies: ['androidx.compose.material3.AlertDialog'],
      supported: true,
      params: [
        { name: 'title', label: 'Title', kotlinType: 'String', controlType: 'string', defaultValue: 'Reset local states?' },
        { name: 'body', label: 'Message', kotlinType: 'String', controlType: 'string', defaultValue: 'Unsaved parameter overrides for this component will revert to their Kotlin defaults.' },
        { name: 'confirmText', label: 'Confirm Label', kotlinType: 'String', controlType: 'string', defaultValue: 'Reset States' },
        { name: 'dismissText', label: 'Cancel Label', kotlinType: 'String', controlType: 'string', defaultValue: 'Keep Editing' },
        { name: 'destructive', label: 'Destructive', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
      ],
      states: [
        { id: 'default', name: 'Destructive Prompt', isDefault: true, params: { title: 'Reset local states?', body: 'Unsaved parameter overrides for this component will revert to their Kotlin defaults.', confirmText: 'Reset States', dismissText: 'Keep Editing', destructive: true } },
        { id: 'publish', name: 'Export Confirmation', params: { title: 'Export Showcase Bundle?', body: 'Package all selected modules and .compose-workbench configuration files into a ZIP archive.', confirmText: 'Export Bundle', dismissText: 'Cancel', destructive: false } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "confirmation-dialog",
    name = "Confirmation Dialog",
    category = "Dialogs",
    description = "Modal confirmation dialog",
    tags = ["dialog", "modal", "alert"]
)
fun ConfirmationDialog(
    title: String,
    body: String,
    confirmText: String = "Confirm",
    dismissText: String = "Cancel",
    destructive: Boolean = false,
    onConfirm: () -> Unit = {},
    onDismiss: () -> Unit = {}
) { /* Surface dialog content */ }`,
      kspGeneratedSnippet: `WorkbenchEntry(id = "confirmation-dialog", name = "Confirmation Dialog", category = "Dialogs", module = ":core-ui", ...)`,
    },
    {
      id: 'loading-indicator',
      name: 'Loading Indicator',
      category: 'Feedback',
      description: 'Determinate or indeterminate progress indicator paired with an optional status caption.',
      tags: ['loading', 'progress', 'spinner'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Feedback.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'WorkbenchLoadingIndicator',
      lineNumber: 10,
      dependencies: ['CircularProgressIndicator', 'LinearProgressIndicator'],
      supported: true,
      params: [
        { name: 'caption', label: 'Caption', kotlinType: 'String', controlType: 'string', defaultValue: 'Indexing KSP registry...' },
        { name: 'progress', label: 'Progress (0-100)', kotlinType: 'Int', controlType: 'int', defaultValue: 68, min: 0, max: 100, step: 2 },
        { name: 'determinate', label: 'Determinate Mode', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
        { name: 'variant', label: 'Style', kotlinType: 'ProgressVariant', controlType: 'enum', defaultValue: 'Linear', options: ['Linear', 'Circular'] },
      ],
      states: [
        { id: 'default', name: 'Linear 68%', isDefault: true, params: { caption: 'Indexing KSP registry...', progress: 68, determinate: true, variant: 'Linear' } },
        { id: 'circular', name: 'Circular Spinner', params: { caption: 'Rendering preview frame...', progress: 40, determinate: false, variant: 'Circular' } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "loading-indicator",
    name = "Loading Indicator",
    category = "Feedback",
    description = "Determinate or indeterminate progress view",
    tags = ["loading", "progress", "spinner"]
)
fun WorkbenchLoadingIndicator(
    caption: String = "Loading...",
    @WorkbenchParam(min = 0.0, max = 100.0) progress: Int = 68,
    determinate: Boolean = true,
    variant: ProgressVariant = ProgressVariant.Linear
) { /* ProgressIndicator + Text */ }`,
      kspGeneratedSnippet: `WorkbenchEntry(id = "loading-indicator", name = "Loading Indicator", category = "Feedback", module = ":core-ui", ...)`,
    },
    {
      id: 'empty-state',
      name: 'Empty State',
      category: 'Feedback',
      description: 'Actionable zero-data placeholder explaining next steps with a recovery button.',
      tags: ['empty', 'placeholder', 'onboarding'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Feedback.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'EmptyStateView',
      lineNumber: 46,
      dependencies: ['Icons.Rounded.Inbox'],
      supported: true,
      params: [
        { name: 'title', label: 'Heading', kotlinType: 'String', controlType: 'string', defaultValue: 'No flows created yet' },
        { name: 'description', label: 'Explanation', kotlinType: 'String', controlType: 'string', defaultValue: 'Connect registered screens with named events to simulate navigation.' },
        { name: 'actionLabel', label: 'CTA Label', kotlinType: 'String', controlType: 'string', defaultValue: 'Create First Flow' },
      ],
      states: [
        { id: 'default', name: 'No Flows', isDefault: true, params: { title: 'No flows created yet', description: 'Connect registered screens with named events to simulate navigation.', actionLabel: 'Create First Flow' } },
        { id: 'no-mocks', name: 'No Mock Data', params: { title: 'No mock datasets found', description: 'Import a JSON fixture or author a dataset to bind to Story wrappers.', actionLabel: 'Add Mock Dataset' } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "empty-state",
    name = "Empty State",
    category = "Feedback",
    description = "Zero-data guidance block",
    tags = ["empty", "placeholder", "onboarding"]
)
fun EmptyStateView(
    title: String,
    description: String,
    actionLabel: String,
    onAction: () -> Unit = {}
) { /* Column */ }`,
      kspGeneratedSnippet: `WorkbenchEntry(id = "empty-state", name = "Empty State", category = "Feedback", module = ":core-ui", ...)`,
    },
    {
      id: 'error-state',
      name: 'Error State',
      category: 'Feedback',
      description: 'Structured error panel showing root cause, suggested fix, and retry control.',
      tags: ['error', 'diagnostic', 'recovery'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Feedback.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'ErrorStateView',
      lineNumber: 78,
      dependencies: ['Icons.Rounded.WarningAmber'],
      supported: true,
      params: [
        { name: 'title', label: 'Title', kotlinType: 'String', controlType: 'string', defaultValue: 'Unable to parse mock JSON' },
        { name: 'reason', label: 'Reason', kotlinType: 'String', controlType: 'string', defaultValue: 'Expected closing brace on line 14 inside catalog-products.json.' },
        { name: 'suggestion', label: 'Suggested Fix', kotlinType: 'String', controlType: 'string', defaultValue: 'Open the Mock Data panel and resolve the syntax highlight.' },
        { name: 'retryLabel', label: 'Retry Label', kotlinType: 'String', controlType: 'string', defaultValue: 'Retry Validation' },
      ],
      states: [
        { id: 'default', name: 'JSON Error', isDefault: true, params: { title: 'Unable to parse mock JSON', reason: 'Expected closing brace on line 14 inside catalog-products.json.', suggestion: 'Open the Mock Data panel and resolve the syntax highlight.', retryLabel: 'Retry Validation' } },
        { id: 'ksp', name: 'KSP Diagnostic', params: { title: 'Duplicate component ID', reason: 'ID "primary-button" is registered in both :core-ui and :feature-login.', suggestion: 'Rename one component ID or exclude the duplicate module.', retryLabel: 'Rescan Modules' } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "error-state",
    name = "Error State",
    category = "Feedback",
    description = "Structured error panel with retry",
    tags = ["error", "diagnostic", "recovery"]
)
fun ErrorStateView(
    title: String,
    reason: String,
    suggestion: String,
    retryLabel: String = "Retry",
    onRetry: () -> Unit = {}
) { /* Error card */ }`,
      kspGeneratedSnippet: `WorkbenchEntry(id = "error-state", name = "Error State", category = "Feedback", module = ":core-ui", ...)`,
    },
    {
      id: 'bottom-nav',
      name: 'Bottom Navigation Bar',
      category: 'Navigation',
      description: 'Three-destination Material 3 navigation bar with selectable active tab state.',
      tags: ['navigation', 'tabs', 'bottom-bar'],
      module: ':core-ui',
      sourcePath: 'sample-app/core-ui/src/main/kotlin/dev/workbench/sample/ui/Navigation.kt',
      packageName: 'dev.workbench.sample.ui',
      functionName: 'WorkbenchBottomNav',
      lineNumber: 12,
      dependencies: ['NavigationBar', 'NavigationBarItem'],
      supported: true,
      params: [
        { name: 'activeTab', label: 'Active Tab', kotlinType: 'NavTab', controlType: 'enum', defaultValue: 'Home', options: ['Home', 'Profile', 'Settings'] },
        { name: 'showLabels', label: 'Show Labels', kotlinType: 'Boolean', controlType: 'boolean', defaultValue: true },
        { name: 'notificationCount', label: 'Badge Count', kotlinType: 'Int', controlType: 'int', defaultValue: 3, min: 0, max: 99, step: 1 },
      ],
      states: [
        { id: 'default', name: 'Home Active', isDefault: true, params: { activeTab: 'Home', showLabels: true, notificationCount: 3 } },
        { id: 'profile', name: 'Profile Active', params: { activeTab: 'Profile', showLabels: true, notificationCount: 0 } },
        { id: 'icons-only', name: 'Compact Icons Only', params: { activeTab: 'Settings', showLabels: false, notificationCount: 1 } },
      ],
      kotlinSource: `@Composable
@WorkbenchComponent(
    id = "bottom-nav",
    name = "Bottom Navigation Bar",
    category = "Navigation",
    description = "Three-tab Material 3 navigation bar",
    tags = ["navigation", "tabs", "bottom-bar"]
)
fun WorkbenchBottomNav(
    activeTab: NavTab = NavTab.Home,
    showLabels: Boolean = true,
    notificationCount: Int = 0,
    onSelect: (NavTab) -> Unit = {}
) { /* NavigationBar */ }`,
      kspGeneratedSnippet: `WorkbenchEntry(id = "bottom-nav", name = "Bottom Navigation Bar", category = "Navigation", module = ":core-ui", ...)`,
    },
    {
      id: 'biometric-prompt-host',
      name: 'Biometric Prompt Host',
      category: 'System',
      description: 'Intentionally unsupported example requiring Android FragmentActivity & ViewModel.',
      tags: ['unsupported', 'story-wrapper', 'biometric'],
      module: ':feature-login',
      sourcePath: 'sample-app/feature-login/src/main/kotlin/dev/workbench/sample/login/BiometricPromptHost.kt',
      packageName: 'dev.workbench.sample.login',
      functionName: 'BiometricPromptHost',
      lineNumber: 9,
      dependencies: ['androidx.biometric.BiometricManager', 'LoginViewModel'],
      supported: false,
      diagnosticMessage: 'Parameter "activity: FragmentActivity" and "viewModel: LoginViewModel" cannot be synthesized automatically by KSP without reflection or DI.',
      suggestedSolution: 'Create a @WorkbenchScreen or @WorkbenchComponent Story wrapper that supplies fake state and wires LocalWorkbench.current.trigger("biometric.success").',
      params: [
        { name: 'activity', label: 'Host Activity', kotlinType: 'FragmentActivity', controlType: 'custom', defaultValue: 'Unsupported' },
        { name: 'viewModel', label: 'ViewModel', kotlinType: 'LoginViewModel', controlType: 'custom', defaultValue: 'Unsupported' },
      ],
      states: [{ id: 'default', name: 'Diagnostic', isDefault: true, params: {} }],
      kotlinSource: `// Example diagnostic trigger: unsupported parameter types
@Composable
@WorkbenchComponent(
    id = "biometric-prompt-host",
    name = "Biometric Prompt Host",
    category = "System"
)
fun BiometricPromptHost(
    activity: FragmentActivity, // Unsupported automatic parameter
    viewModel: LoginViewModel   // Unsupported automatic parameter
) { /* ... */ }

// Recommended Story wrapper:
@Composable
@WorkbenchComponent(
    id = "biometric-prompt-story",
    name = "Biometric Prompt (Story)",
    category = "System"
)
fun BiometricPromptStory() {
    val workbench = LocalWorkbench.current
    BiometricPromptContent(
        promptTitle = "Unlock Compose Workbench",
        onSuccess = { workbench.trigger("login.success") }
    )
}`,
      kspGeneratedSnippet: `// KSP Diagnostic [WARNING] BiometricPromptHost.kt:9
// Component 'biometric-prompt-host' could not be registered automatically.
// Reason: Parameters [activity: FragmentActivity, viewModel: LoginViewModel] are not supported.
// Action: Wrap in a zero-dependency Story composable using @WorkbenchMockData.`,
    },
  ],
  screens: [
    {
      id: 'login-screen',
      name: 'Login Screen',
      category: 'Authentication',
      description: 'Entry sign-in screen reading default credentials from WorkbenchMocks and triggering login.success.',
      tags: ['auth', 'login', 'entry'],
      module: ':feature-login',
      sourcePath: 'sample-app/feature-login/src/main/kotlin/dev/workbench/sample/login/LoginScreen.kt',
      packageName: 'dev.workbench.sample.login',
      functionName: 'LoginWorkbenchStory',
      events: ['login.success', 'login.forgotPassword'],
      assignedMockDatasetId: 'login-credentials',
      requiresStoryWrapper: true,
      kotlinSource: `@Composable
@WorkbenchScreen(
    id = "login-screen",
    name = "Login Screen",
    category = "Authentication",
    tags = ["auth", "login", "entry"]
)
fun LoginWorkbenchStory() {
    val workbench = LocalWorkbench.current
    val mock = WorkbenchMocks.current.getJson("login-credentials")
    LoginScreen(
        initialEmail = mock.optString("email"),
        workspace = mock.optString("workspace"),
        onLogin = { workbench.trigger("login.success") },
        onForgotPassword = { workbench.trigger("login.forgotPassword") }
    )
}`,
    },
    {
      id: 'home-screen',
      name: 'Home Screen',
      category: 'Dashboard',
      description: 'Main component catalog feed driven by catalog-products mock JSON with navigation events.',
      tags: ['home', 'catalog', 'dashboard'],
      module: ':feature-dashboard',
      sourcePath: 'sample-app/feature-dashboard/src/main/kotlin/dev/workbench/sample/dashboard/HomeScreen.kt',
      packageName: 'dev.workbench.sample.dashboard',
      functionName: 'HomeWorkbenchStory',
      events: ['home.openProfile', 'home.openSettings', 'home.signOut'],
      assignedMockDatasetId: 'catalog-products',
      kotlinSource: `@Composable
@WorkbenchScreen(
    id = "home-screen",
    name = "Home Screen",
    category = "Dashboard",
    tags = ["home", "catalog", "dashboard"]
)
fun HomeWorkbenchStory() {
    val workbench = LocalWorkbench.current
    val products = WorkbenchMocks.current.getJson("catalog-products")
    HomeScreen(
        products = parseProducts(products),
        onProfileClick = { workbench.trigger("home.openProfile") },
        onSettingsClick = { workbench.trigger("home.openSettings") }
    )
}`,
    },
    {
      id: 'profile-screen',
      name: 'Profile Screen',
      category: 'Account',
      description: 'Authenticated developer profile displaying mock metrics and sign-out / settings events.',
      tags: ['profile', 'account', 'user'],
      module: ':feature-profile',
      sourcePath: 'sample-app/feature-profile/src/main/kotlin/dev/workbench/sample/profile/ProfileScreen.kt',
      packageName: 'dev.workbench.sample.profile',
      functionName: 'ProfileWorkbenchStory',
      events: ['profile.openSettings', 'profile.signOut', 'profile.back'],
      assignedMockDatasetId: 'user-profile-default',
      requiresStoryWrapper: true,
      kotlinSource: `@Composable
@WorkbenchScreen(
    id = "profile-screen",
    name = "Profile Screen",
    category = "Account",
    tags = ["profile", "account", "user"]
)
fun ProfileWorkbenchStory() {
    val workbench = LocalWorkbench.current
    val user = WorkbenchMocks.current.getJson("user-profile-default")
    ProfileScreen(
        user = parseUser(user),
        onSettings = { workbench.trigger("profile.openSettings") },
        onSignOut = { workbench.trigger("profile.signOut") },
        onBack = { workbench.trigger("profile.back") }
    )
}`,
    },
    {
      id: 'settings-screen',
      name: 'Settings Screen',
      category: 'Account',
      description: 'Application preferences screen toggling mock notification and density controls.',
      tags: ['settings', 'preferences'],
      module: ':feature-profile',
      sourcePath: 'sample-app/feature-profile/src/main/kotlin/dev/workbench/sample/profile/SettingsScreen.kt',
      packageName: 'dev.workbench.sample.profile',
      functionName: 'SettingsWorkbenchStory',
      events: ['settings.back', 'settings.signOut'],
      assignedMockDatasetId: 'user-profile-default',
      kotlinSource: `@Composable
@WorkbenchScreen(
    id = "settings-screen",
    name = "Settings Screen",
    category = "Account",
    tags = ["settings", "preferences"]
)
fun SettingsWorkbenchStory() {
    val workbench = LocalWorkbench.current
    SettingsScreen(
        onBack = { workbench.trigger("settings.back") },
        onSignOut = { workbench.trigger("settings.signOut") }
    )
}`,
    },
  ],
  flows: [
    {
      id: 'flow-auth-onboarding',
      name: 'Auth & Core Navigation',
      description: 'Complete interactive path from Login Screen through Home, Profile, and Settings.',
      updatedAt: '2026-12-19',
      nodes: [
        { id: 'n-login', screenId: 'login-screen', label: 'Login Screen', x: 70, y: 150, isStart: true },
        { id: 'n-home', screenId: 'home-screen', label: 'Home Screen', x: 380, y: 150 },
        { id: 'n-profile', screenId: 'profile-screen', label: 'Profile Screen', x: 690, y: 60 },
        { id: 'n-settings', screenId: 'settings-screen', label: 'Settings Screen', x: 690, y: 260 },
      ],
      edges: [
        { id: 'e-1', sourceNodeId: 'n-login', targetNodeId: 'n-home', eventName: 'login.success' },
        { id: 'e-2', sourceNodeId: 'n-home', targetNodeId: 'n-profile', eventName: 'home.openProfile' },
        { id: 'e-3', sourceNodeId: 'n-home', targetNodeId: 'n-settings', eventName: 'home.openSettings' },
        { id: 'e-4', sourceNodeId: 'n-profile', targetNodeId: 'n-settings', eventName: 'profile.openSettings' },
        { id: 'e-5', sourceNodeId: 'n-profile', targetNodeId: 'n-login', eventName: 'profile.signOut' },
      ],
    },
    {
      id: 'flow-account-review',
      name: 'Account & Preferences',
      description: 'Focused flow starting directly at Profile Screen for testing account controls.',
      updatedAt: '2026-12-19',
      nodes: [
        { id: 'a-profile', screenId: 'profile-screen', label: 'Profile Screen', x: 110, y: 140, isStart: true },
        { id: 'a-settings', screenId: 'settings-screen', label: 'Settings Screen', x: 430, y: 140 },
        { id: 'a-home', screenId: 'home-screen', label: 'Home Screen', x: 430, y: 310 },
      ],
      edges: [
        { id: 'ae-1', sourceNodeId: 'a-profile', targetNodeId: 'a-settings', eventName: 'profile.openSettings' },
        { id: 'ae-2', sourceNodeId: 'a-settings', targetNodeId: 'a-home', eventName: 'settings.back' },
      ],
    },
  ],
};
