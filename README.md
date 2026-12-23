# Compose Workbench

**An interactive Storybook, Flow Builder, Design System Explorer, and multi-module Kotlin/KSP project generator for Jetpack Compose.**

Compose Workbench gives Android teams a fast browser-based workspace to browse and tweak Jetpack Compose component previews, manage visual states and offline mock JSON fixtures, wire screens into interactive navigation flows, and export a ready-to-build multi-module Kotlin/KSP/Gradle/Android Studio plugin scaffold alongside versioned `.compose-workbench/` configuration files.

![Compose Workbench Overview](src/assets/images/readme_overview_1798035225302.jpg)

---

## Visual Tour

### Component Explorer & Live Preview
Browse annotated components by category, toggle Light/Dark mode, themes, device presets, orientation, LTR/RTL direction, and font scale, edit parameters interactively, manage named visual states, and inspect Kotlin source alongside KSP registry output.

![Compose Workbench Component Explorer](src/assets/images/readme_components_1798035226018.jpg)

### Visual Flow Builder & Interactive Flow Runner
Drag registered screen nodes onto the canvas, connect named events (such as `login.success`, `home.openProfile`, and `profile.openSettings`), inspect unconnected-event diagnostics, and run flows interactively with a back stack, reset button, and timestamped event log.

![Compose Workbench Flow Builder](src/assets/images/readme_flow_builder_1798035229235.jpg)

### Design System Explorer
Inspect registered `@WorkbenchTheme` Light/Dark color palettes (click any swatch to copy its hex value), typography scales, shape radii, and spacing tokens.

![Compose Workbench Design System Explorer](src/assets/images/readme_design_system_1798035228043.jpg)

> *Note: The images above are generated concept previews stored in `src/assets/images/`. Feel free to replace them with actual screenshots captured from the running app at `http://localhost:3000`.*

---

## Features

- **Overview** — Inspect multi-module project topology, catalog counts, recently viewed items, and active diagnostics (unsupported automatic parameters, duplicate IDs, and toolchain version mismatches).
- **Component Explorer** — Browse components by category, search by name/ID/tag, manage favorites, and create or rename custom categories without editing Kotlin source files (double-click any category to rename).
- **Live Preview Controls** — Switch registered themes, Light/Dark mode, device sizes (Compact, Phone, Tablet), orientation (Portrait/Landscape), LTR/RTL direction, font scale (`0.85x`–`1.4x`), and optional app-theme wrapping.
- **Properties, Named States & Code Tabs** — Adjust auto-mapped Kotlin parameters (`String`, nullable `String?`, `Boolean`, `Int`, `Float`, `Double`, `Enum`, and callback triggers), save/duplicate/rename/delete named visual states, bind mock datasets, and inspect Kotlin source alongside KSP registry output.
- **Unsupported Parameter Diagnostics** — Includes a sample diagnostic entry (`BiometricPromptHost`) showing actionable warnings and recommended Story wrapper code when parameters cannot be synthesized automatically.
- **Screen Gallery** — Preview registered `@WorkbenchScreen` Story wrappers with live assigned mock JSON datasets and inspect their Kotlin Story code.
- **Visual Flow Builder & Interactive Flow Runner** — Drag screen nodes, pan/zoom the canvas, auto-organize layouts, manage multiple flows, designate a Start Screen, connect named events with SVG Bézier connectors, review unconnected-event diagnostics, and run flows interactively.
- **Offline Mock Data Manager** — Create, edit, duplicate, delete, import, and export JSON datasets with real-time syntax validation and a collapsible structure tree.
- **Design System Explorer** — Inspect registered `@WorkbenchTheme` Light/Dark color palettes, typography scale, shape radii, and spacing tokens.
- **Build & Export (Mode A & Mode B)** — Choose between **Embedded Showcase APK** (`:app`, debug-only) and **Standalone Showcase APK** (library modules only), toggle included Gradle modules, preview generated source files, and download a real `.zip` archive containing the multi-module project scaffold, docs, and your live `.compose-workbench/` config.
- **Settings & Persistence** — Configure project name, Light/Dark IDE appearance, browser `localStorage` auto-save, and Kotlin/KSP/AGP/Gradle/Compose BOM compatibility checks.

---

## Running the Web Workbench Locally

### Prerequisites
- [Node.js](https://nodejs.org/) 18+ (recommended 20+)
- `npm`

### Setup
```bash
git clone https://github.com/<YOUR_USERNAME>/compose-workbench.git
cd compose-workbench
npm install
npm run dev
```

The workspace starts at `http://localhost:3000`.

### Available Scripts
| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port `3000` |
| `npm run build` | Build the production web bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |

---

## Exported Multi-Module Android Project

Clicking **Export ZIP** (or **Download Project ZIP** inside **Build & Export**) generates a downloadable archive structured as:

```text
compose-workbench-sample/
├── annotations/            # @WorkbenchComponent, @WorkbenchScreen, @WorkbenchParam, @WorkbenchMockData, @WorkbenchTheme
├── ksp-processor/          # Compile-time KSP registry generator and diagnostics
├── runtime/                # LocalWorkbench event bus and WorkbenchMocks runtime APIs
├── gradle-plugin/          # Multi-module registry aggregation and Showcase Gradle tasks
├── android-studio-plugin/  # IntelliJ Platform plugin descriptor (plugin.xml) and ToolWindow scaffold
├── integration-tests/      # Unique ID and flow validation test examples
├── sample-app/             # Annotated Kotlin component and screen source files
├── documentation/          # Guides including bilingual GUIDE_FA_EN.md
└── .compose-workbench/     # Your live config.json, components.json, mock-data/, flows/, and themes/
```

### Default Toolchain Compatibility
| Tool | Version |
| --- | --- |
| Android Studio | Ladybug (2024.2.1+) |
| JDK | 17+ |
| Kotlin | `2.0.21` |
| KSP | `2.0.21-1.0.27` |
| AGP | `8.7.2` |
| Gradle | `8.10.2` |
| Compose BOM | `2024.11.00` |

### Local Android & Plugin Build Commands
After extracting the exported ZIP on a machine with JDK 17+, Gradle, and the Android SDK installed:

```bash
# Build the IntelliJ Platform / Android Studio plugin ZIP
./gradlew :android-studio-plugin:buildPlugin

# Build the embedded Showcase debug APK (Mode A)
./gradlew :sample-app:app:assembleDebug

# Run registry and flow validation tests
./gradlew :ksp-processor:test :integration-tests:test
```

To install the plugin in Android Studio, go to **Settings → Plugins → Install Plugin from Disk...** and select:
`android-studio-plugin/build/distributions/compose-workbench-1.0.0.zip`.

---

## Scope & Current Limitations

- **Browser previews vs. Android runtime:** The web workbench renders interactive React/CSS equivalents of the sample Compose catalog so you can prototype immediately without Android Studio. It does not execute arbitrary Kotlin/Compose bytecode inside the browser.
- **No pre-built APK / Marketplace release:** Because the web environment has no JDK, Gradle, or Android SDK, the app generates real source files and `.compose-workbench/` configuration inside a downloadable ZIP rather than compiling fake APKs. The plugin has not been published to the JetBrains Marketplace.
- **Exported Gradle scaffold:** Check and adjust module dependencies, Gradle wrapper files, and signing/build variants as needed before integrating into an existing production repository.
- **Local-only persistence:** All edits in the web workspace are stored locally in browser `localStorage` and can be exported anytime via `.compose-workbench/` JSON files or the full ZIP bundle.

---

## Tech Stack

- **Web Workbench:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, JSZip
- **Exported Android Scaffold:** Kotlin, KSP, Jetpack Compose, Gradle Kotlin DSL, IntelliJ Platform SDK

---

## Contributing

1. Fork the repository and create a feature branch.
2. Run `npm run lint && npm run build` to verify your changes.
3. Open a pull request describing the change clearly.

---

## License

Add your preferred license (for example, `Apache-2.0` or `MIT`) in a `LICENSE` file at the repository root.
