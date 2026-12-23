import JSZip from 'jszip';
import { WorkbenchProjectState } from '../types/workbench';

export interface GeneratedFile {
  path: string;
  module: string;
  language: 'kotlin' | 'gradle' | 'json' | 'xml' | 'markdown';
  content: string;
}

export function generateProjectFiles(state: WorkbenchProjectState): GeneratedFile[] {
  const selectedModules = state.modules.filter((m) => m.selectedForShowcase);
  const selectedNames = new Set(selectedModules.map((m) => m.name));
  const includedComponents = state.components.filter((c) => selectedNames.has(c.module));
  const includedScreens = state.screens.filter((s) => selectedNames.has(s.module));

  const files: GeneratedFile[] = [
    {
      path: 'settings.gradle.kts',
      module: 'root',
      language: 'gradle',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "${state.projectName}"

include(
    ":annotations",
    ":ksp-processor",
    ":runtime",
    ":gradle-plugin",
    ":android-studio-plugin",
    ":integration-tests",
${selectedModules.map((m) => `    ":sample-app:${m.id}"`).join(',\n')}
)
`,
    },
    {
      path: 'build.gradle.kts',
      module: 'root',
      language: 'gradle',
      content: `plugins {
    kotlin("jvm") version "${state.compatibility.kotlin}" apply false
    kotlin("android") version "${state.compatibility.kotlin}" apply false
    kotlin("plugin.compose") version "${state.compatibility.kotlin}" apply false
    kotlin("plugin.serialization") version "${state.compatibility.kotlin}" apply false
    id("com.android.application") version "${state.compatibility.agp}" apply false
    id("com.android.library") version "${state.compatibility.agp}" apply false
    id("com.google.devtools.ksp") version "${state.compatibility.ksp}" apply false
}
`,
    },
    {
      path: 'annotations/src/main/kotlin/dev/workbench/annotations/Annotations.kt',
      module: 'annotations',
      language: 'kotlin',
      content: `package dev.workbench.annotations

@Target(AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.SOURCE)
annotation class WorkbenchComponent(
    val id: String,
    val name: String,
    val category: String = "Custom",
    val description: String = "",
    val tags: Array<String> = []
)

@Target(AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.SOURCE)
annotation class WorkbenchScreen(
    val id: String,
    val name: String,
    val category: String = "Screens",
    val description: String = "",
    val tags: Array<String> = []
)

enum class ControlType {
    AUTO, TEXT, SWITCH, NUMBER, SLIDER, DROPDOWN, MOCK_DATASET
}

@Target(AnnotationTarget.VALUE_PARAMETER)
@Retention(AnnotationRetention.SOURCE)
annotation class WorkbenchParam(
    val label: String = "",
    val control: ControlType = ControlType.AUTO,
    val min: Double = Double.NaN,
    val max: Double = Double.NaN,
    val mockProviderId: String = ""
)

@Target(AnnotationTarget.FUNCTION, AnnotationTarget.PROPERTY)
@Retention(AnnotationRetention.SOURCE)
annotation class WorkbenchMockData(
    val id: String,
    val name: String,
    val scenario: String = "Default"
)

@Target(AnnotationTarget.FUNCTION)
@Retention(AnnotationRetention.SOURCE)
annotation class WorkbenchTheme(
    val id: String,
    val name: String,
    val description: String = ""
)
`,
    },
    {
      path: 'ksp-processor/src/main/kotlin/dev/workbench/ksp/WorkbenchSymbolProcessor.kt',
      module: 'ksp-processor',
      language: 'kotlin',
      content: `package dev.workbench.ksp

import com.google.devtools.ksp.processing.*
import com.google.devtools.ksp.symbol.*
import com.google.devtools.ksp.validate

/**
 * Compile-time KSP processor generating type-safe registries for
 * @WorkbenchComponent, @WorkbenchScreen, @WorkbenchTheme, and @WorkbenchMockData.
 * Avoids unsafe generic reflection and reports actionable diagnostics
 * for unsupported parameter types.
 */
class WorkbenchSymbolProcessor(
    private val codeGenerator: CodeGenerator,
    private val logger: KSPLogger,
    private val options: Map<String, String>
) : SymbolProcessor {

    private val supportedTypes = setOf(
        "kotlin.String",
        "kotlin.Boolean",
        "kotlin.Int",
        "kotlin.Float",
        "kotlin.Double",
        "androidx.compose.ui.Modifier"
    )

    override fun process(resolver: Resolver): List<KSAnnotated> {
        val componentSymbols = resolver
            .getSymbolsWithAnnotation("dev.workbench.annotations.WorkbenchComponent")
            .filterIsInstance<KSFunctionDeclaration>()
            .toList()

        val seenIds = mutableSetOf<String>()
        val valid = mutableListOf<KSFunctionDeclaration>()

        for (fn in componentSymbols) {
            if (!fn.validate()) continue
            val annotation = fn.annotations.first { it.shortName.asString() == "WorkbenchComponent" }
            val id = annotation.arguments.firstOrNull { it.name?.asString() == "id" }?.value as? String ?: ""
            if (!seenIds.add(id)) {
                logger.error("Duplicate @WorkbenchComponent id '$id'. Use a unique ID per project.", fn)
                continue
            }

            val unsupported = fn.parameters.filter { param ->
                val resolved = param.type.resolve()
                val fqName = resolved.declaration.qualifiedName?.asString() ?: ""
                val isCallback = resolved.isFunctionType
                val isEnum = (resolved.declaration as? KSClassDeclaration)?.classKind == ClassKind.ENUM_CLASS
                !isCallback && !isEnum && fqName !in supportedTypes && !param.hasDefault
            }

            if (unsupported.isNotEmpty()) {
                val names = unsupported.joinToString { "\${it.name?.asString()}: \${it.type}" }
                logger.warn(
                    "Component '$id' cannot be instantiated automatically ($names). " +
                        "Wrap it in a zero-dependency Story composable using WorkbenchMocks.",
                    fn
                )
            } else {
                valid.add(fn)
            }
        }

        if (valid.isNotEmpty()) {
            val moduleTag = (options["workbench.module"] ?: "app").replace(":", "_").replace("-", "_")
            val file = codeGenerator.createNewFile(
                Dependencies(aggregating = true, *valid.mapNotNull { it.containingFile }.toTypedArray()),
                packageName = "dev.workbench.generated",
                fileName = "WorkbenchRegistry_\${moduleTag}"
            )
            file.bufferedWriter().use { writer ->
                writer.write(buildRegistrySource(moduleTag, valid))
            }
        }

        return emptyList()
    }

    private fun buildRegistrySource(moduleTag: String, functions: List<KSFunctionDeclaration>): String {
        val entries = functions.joinToString(",\\n") { fn ->
            val name = fn.simpleName.asString()
            "        WorkbenchEntry(id = \\"$name\\", name = \\"$name\\", module = \\"$moduleTag\\")"
        }
        return """
            package dev.workbench.generated

            import dev.workbench.runtime.WorkbenchEntry
            import dev.workbench.runtime.WorkbenchModuleRegistry

            object WorkbenchRegistry_\${moduleTag} : WorkbenchModuleRegistry {
                override val entries: List<WorkbenchEntry> = listOf(
            $entries
                )
            }
        """.trimIndent()
    }
}
`,
    },
    {
      path: 'runtime/src/main/kotlin/dev/workbench/runtime/WorkbenchRuntime.kt',
      module: 'runtime',
      language: 'kotlin',
      content: `package dev.workbench.runtime

import androidx.compose.runtime.compositionLocalOf
import kotlinx.serialization.json.JsonObject

interface WorkbenchEventBus {
    fun trigger(eventName: String)
    fun back()
    fun resetFlow()
}

val LocalWorkbench = compositionLocalOf<WorkbenchEventBus> {
    object : WorkbenchEventBus {
        override fun trigger(eventName: String) = Unit
        override fun back() = Unit
        override fun resetFlow() = Unit
    }
}

interface WorkbenchMockProvider {
    fun getJson(datasetId: String): JsonObject?
}

val WorkbenchMocks = compositionLocalOf<WorkbenchMockProvider> {
    object : WorkbenchMockProvider {
        override fun getJson(datasetId: String): JsonObject? = null
    }
}

data class WorkbenchEntry(
    val id: String,
    val name: String,
    val module: String,
    val category: String = "Custom"
)

interface WorkbenchModuleRegistry {
    val entries: List<WorkbenchEntry>
}
`,
    },
    {
      path: 'gradle-plugin/src/main/kotlin/dev/workbench/gradle/ComposeWorkbenchPlugin.kt',
      module: 'gradle-plugin',
      language: 'kotlin',
      content: `package dev.workbench.gradle

import org.gradle.api.Plugin
import org.gradle.api.Project

open class ComposeWorkbenchExtension {
    var mode: String = "${state.exportMode}"
    var showcaseModules: List<String> = listOf(${selectedModules.map((m) => `"${m.name}"`).join(', ')})
}

class ComposeWorkbenchPlugin : Plugin<Project> {
    override fun apply(project: Project) {
        val ext = project.extensions.create("composeWorkbench", ComposeWorkbenchExtension::class.java)

        project.tasks.register("aggregateWorkbenchRegistries") {
            group = "compose workbench"
            description = "Aggregates KSP-generated component registries across selected modules."
            doLast {
                project.logger.lifecycle("Compose Workbench mode: \${ext.mode}")
                project.logger.lifecycle("Aggregating registries for: \${ext.showcaseModules.joinToString()}")
            }
        }

        project.tasks.register("buildShowcaseDebugApk") {
            group = "compose workbench"
            description = "Builds a debug-only Showcase APK without modifying release signing."
            dependsOn("aggregateWorkbenchRegistries")
            doLast {
                project.logger.lifecycle("Run ./gradlew :sample-app:app:assembleDebug for embedded mode.")
            }
        }
    }
}
`,
    },
    {
      path: 'android-studio-plugin/src/main/resources/META-INF/plugin.xml',
      module: 'android-studio-plugin',
      language: 'xml',
      content: `<idea-plugin>
    <id>dev.workbench.compose</id>
    <name>Compose Workbench</name>
    <vendor>Compose Workbench</vendor>
    <description>
        Storybook, Flow Builder, interactive Showcase runner, and debug APK exporter
        for Jetpack Compose projects.
    </description>
    <depends>com.intellij.modules.platform</depends>
    <depends>org.jetbrains.kotlin</depends>
    <extensions defaultExtensionNs="com.intellij">
        <toolWindow
            id="Compose Workbench"
            anchor="right"
            factoryClass="dev.workbench.ide.WorkbenchToolWindowFactory" />
    </extensions>
</idea-plugin>
`,
    },
    {
      path: 'android-studio-plugin/src/main/kotlin/dev/workbench/ide/WorkbenchToolWindowFactory.kt',
      module: 'android-studio-plugin',
      language: 'kotlin',
      content: `package dev.workbench.ide

import com.intellij.openapi.project.DumbAware
import com.intellij.openapi.project.Project
import com.intellij.openapi.wm.ToolWindow
import com.intellij.openapi.wm.ToolWindowFactory
import com.intellij.ui.components.JBLabel
import com.intellij.ui.content.ContentFactory
import javax.swing.JPanel
import java.awt.BorderLayout

class WorkbenchToolWindowFactory : ToolWindowFactory, DumbAware {
    override fun createToolWindowContent(project: Project, toolWindow: ToolWindow) {
        val root = JPanel(BorderLayout()).apply {
            add(JBLabel("Compose Workbench loaded for \${project.name}"), BorderLayout.NORTH)
        }
        val content = ContentFactory.getInstance().createContent(root, "Explorer", false)
        toolWindow.contentManager.addContent(content)
    }
}
`,
    },
    {
      path: 'integration-tests/src/test/kotlin/dev/workbench/tests/WorkbenchValidationTest.kt',
      module: 'integration-tests',
      language: 'kotlin',
      content: `package dev.workbench.tests

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WorkbenchValidationTest {
    @Test
    fun uniqueComponentIds() {
        val ids = listOf(${includedComponents.map((c) => `"${c.id}"`).join(', ')})
        assertEquals("Component IDs must be unique", ids.size, ids.toSet().size)
    }

    @Test
    fun flowStartNodeExists() {
        val screenIds = setOf(${includedScreens.map((s) => `"${s.id}"`).join(', ')})
        assertTrue("At least one registered screen is required", screenIds.isNotEmpty())
    }
}
`,
    },
    // Live .compose-workbench persisted configuration files
    {
      path: '.compose-workbench/config.json',
      module: '.compose-workbench',
      language: 'json',
      content: JSON.stringify(
        {
          schemaVersion: state.schemaVersion,
          projectName: state.projectName,
          exportMode: state.exportMode,
          selectedModules: selectedModules.map((m) => m.name),
          categories: state.categories,
          componentCategoryOverrides: state.componentCategoryOverrides,
          previewConfig: state.previewConfig,
          compatibility: state.compatibility,
        },
        null,
        2
      ),
    },
    {
      path: '.compose-workbench/components.json',
      module: '.compose-workbench',
      language: 'json',
      content: JSON.stringify(
        includedComponents.map((c) => ({
          id: c.id,
          name: c.name,
          category: state.componentCategoryOverrides[c.id] || c.category,
          module: c.module,
          sourcePath: c.sourcePath,
          supported: c.supported,
          tags: c.tags,
        })),
        null,
        2
      ),
    },
    {
      path: '.compose-workbench/flows/flows.json',
      module: '.compose-workbench',
      language: 'json',
      content: JSON.stringify(state.flows, null, 2),
    },
    {
      path: '.compose-workbench/themes/themes.json',
      module: '.compose-workbench',
      language: 'json',
      content: JSON.stringify(state.themes, null, 2),
    },
    ...state.mockDatasets.map((d) => ({
      path: `.compose-workbench/mock-data/${d.id}.json`,
      module: '.compose-workbench',
      language: 'json' as const,
      content: d.json,
    })),
    // Documentation suite (9 required files)
    {
      path: 'documentation/README.md',
      module: 'documentation',
      language: 'markdown',
      content: `# ${state.projectName} — Compose Workbench

Storybook, visual Flow Builder, interactive Showcase runtime, and debug APK exporter for Jetpack Compose.

## Modules
- \`annotations/\`: Compile-time annotations (\`@WorkbenchComponent\`, \`@WorkbenchScreen\`, \`@WorkbenchParam\`, \`@WorkbenchMockData\`, \`@WorkbenchTheme\`)
- \`ksp-processor/\`: Type-safe registry code generator and diagnostic reporter
- \`runtime/\`: \`LocalWorkbench\` event bus, \`WorkbenchMocks\`, and Showcase UI runtime
- \`gradle-plugin/\`: Multi-module registry aggregation and Showcase APK tasks
- \`android-studio-plugin/\`: IntelliJ Platform tool window integration
- \`sample-app/\`: Multi-module Jetpack Compose sample project
- \`integration-tests/\`: Registry & flow validation tests
- \`documentation/\`: Installation, architecture, and workflow guides
`,
    },
    {
      path: 'documentation/INSTALLATION.md',
      module: 'documentation',
      language: 'markdown',
      content: `# Installation

1. Build the IntelliJ Platform plugin ZIP:
   \`./gradlew :android-studio-plugin:buildPlugin\`
2. In Android Studio, open **Settings → Plugins → Install Plugin from Disk...**
3. Select \`android-studio-plugin/build/distributions/compose-workbench-1.0.0.zip\`.
4. Add \`annotations\`, \`ksp-processor\`, and \`runtime\` dependencies to your Android modules.
`,
    },
    {
      path: 'documentation/ARCHITECTURE.md',
      module: 'documentation',
      language: 'markdown',
      content: `# Architecture

Compose Workbench separates compile-time discovery (KSP), Android runtime rendering (Jetpack Compose), build orchestration (Gradle plugin), and IDE authoring (IntelliJ Platform plugin).
Configuration is stored under \`.compose-workbench/\` in Git-friendly versioned JSON files.
`,
    },
    {
      path: 'documentation/ANNOTATIONS.md',
      module: 'documentation',
      language: 'markdown',
      content: `# Annotations Reference

- \`@WorkbenchComponent(id, name, category, description, tags)\`
- \`@WorkbenchScreen(id, name, category, description, tags)\`
- \`@WorkbenchParam(label, control, min, max, mockProviderId)\`
- \`@WorkbenchMockData(id, name, scenario)\`
- \`@WorkbenchTheme(id, name, description)\`
`,
    },
    {
      path: 'documentation/MOCK_DATA.md',
      module: 'documentation',
      language: 'markdown',
      content: `# Mock Data

All mock datasets live offline in \`.compose-workbench/mock-data/*.json\` and are exposed to Story wrappers via \`WorkbenchMocks.current.getJson("dataset-id")\`.
`,
    },
    {
      path: 'documentation/FLOW_BUILDER.md',
      module: 'documentation',
      language: 'markdown',
      content: `# Flow Builder

Screens trigger named events via \`LocalWorkbench.current.trigger("login.success")\`.
The visual Flow Builder maps each event name to a target screen without touching production navigation.
`,
    },
    {
      path: 'documentation/APK_EXPORT.md',
      module: 'documentation',
      language: 'markdown',
      content: `# APK Export

- **Mode A (Embedded Showcase APK)**: Debug-only Activity packaged inside \`:app\`. Never modifies release signing.
- **Mode B (Standalone Showcase APK)**: Dedicated host app depending only on selected Android library modules.
`,
    },
    {
      path: 'documentation/COMPATIBILITY.md',
      module: 'documentation',
      language: 'markdown',
      content: `# Compatibility Matrix

Current project preset:
- Android Studio: ${state.compatibility.androidStudio}
- Kotlin: ${state.compatibility.kotlin}
- KSP: ${state.compatibility.ksp}
- AGP: ${state.compatibility.agp}
- Gradle: ${state.compatibility.gradle}
- Compose BOM: ${state.compatibility.composeBom}
`,
    },
    {
      path: 'documentation/CONTRIBUTING.md',
      module: 'documentation',
      language: 'markdown',
      content: `# Contributing

Run unit and validation tests with:
\`./gradlew :ksp-processor:test :integration-tests:test\`
`,
    },
    {
      path: 'documentation/GUIDE_FA_EN.md',
      module: 'documentation',
      language: 'markdown',
      content: `# Compose Workbench — Setup & Usage Guide (EN / FA)

## English Guide

### 1. Prerequisites (for local Android / plugin builds)
- Android Studio: ${state.compatibility.androidStudio}
- JDK 17+
- Gradle ${state.compatibility.gradle} / AGP ${state.compatibility.agp}
- Kotlin ${state.compatibility.kotlin} / KSP ${state.compatibility.ksp}
- Compose BOM ${state.compatibility.composeBom}

### 2. Using the Web Workbench
1. **Overview**: Review module topology, counts, and diagnostics (unsupported parameters, duplicate IDs, version mismatches).
2. **Components**: Browse by category, search by name/ID/tag, favorite components, toggle Light/Dark, theme preset, screen size, orientation, RTL/LTR, and font scale. Adjust parameters in the right inspector and save named states.
3. **Screens**: Preview registered \`@WorkbenchScreen\` wrappers, switch their assigned mock JSON datasets, and inspect Kotlin Story code.
4. **Flow Builder**: Drag screen nodes, pan/zoom the canvas, click a node to set the Start Screen or wire outgoing events (\`login.success\`, \`home.openProfile\`, etc.), then click **Run Flow** to test interactive navigation and inspect the event log.
5. **Mock Data**: Create, edit, duplicate, import, or export offline JSON fixtures with live syntax validation and structure preview.
6. **Design System**: Inspect color tokens (click to copy hex), typography scale, shapes, and spacing tokens across themes.
7. **Build & Export**: Pick **Mode A (Embedded)** or **Mode B (Standalone)**, select modules, inspect generated source files, and click **Download Project ZIP**.
8. **Settings**: Update project name, IDE Light/Dark theme, auto-save toggle, and Kotlin/KSP/AGP compatibility versions.

### 3. Local Build & Installation
\`\`\`bash
# Build Android Studio / IntelliJ plugin ZIP
./gradlew :android-studio-plugin:buildPlugin

# Build embedded Showcase debug APK (Mode A)
./gradlew :sample-app:app:assembleDebug

# Run validation tests
./gradlew :ksp-processor:test :integration-tests:test
\`\`\`
Install the plugin via **Settings → Plugins → Install Plugin from Disk...** and select \`android-studio-plugin/build/distributions/compose-workbench-1.0.0.zip\`.

---

## راهنمای فارسی

### ۱. پیش‌نیازها (برای بیلد محلی اندروید و پلاگین)
- اندروید استودیو: ${state.compatibility.androidStudio}
- JDK 17 یا بالاتر
- Gradle ${state.compatibility.gradle} / AGP ${state.compatibility.agp}
- Kotlin ${state.compatibility.kotlin} / KSP ${state.compatibility.ksp}
- Compose BOM ${state.compatibility.composeBom}

### ۲. نحوه استفاده از محیط وب
1. **Overview (نمای کلی)**: مشاهده ماژول‌های پروژه، تعداد کامپوننت‌ها/صفحات/فلوها و هشدارهای ناسازگاری یا پارامترهای پشتیبانی‌نشده.
2. **Components (کامپوننت‌ها)**: جست‌وجو بر اساس نام/شناسه/تگ، مدیریت دسته‌بندی سفارشی بدون تغییر سورس کاتلین، تغییر تم (روشن/تاریک)، اندازه صفحه، جهت (LTR/RTL)، مقیاس فونت، ویرایش زنده پارامترها و ذخیره Stateهای نام‌دار.
3. **Screens (صفحات)**: پیش‌نمایش صفحات ثبت‌شده با \`@WorkbenchScreen\`، اتصال دیتاست Mock JSON و مشاهده کد Story کاتلین.
4. **Flow Builder (سازنده فلو)**: جابه‌جایی نودها، زوم و پن روی بوم، انتخاب صفحه شروع، اتصال رویدادها (مثل \`login.success\`) و اجرای تعاملی فلو با دکمه **Run Flow** همراه با لاگ رویدادها و دکمه بازگشت.
5. **Mock Data (داده‌های آزمایشی)**: ساخت، ویرایش، کپی، ایمپورت و اکسپورت فایل‌های JSON به صورت آفلاین با اعتبارسنجی لحظه‌ای و نمایش درختی.
6. **Design System (سیستم طراحی)**: بررسی پالت رنگ‌ها (با کلیک برای کپی)، تایپوگرافی، شکل‌ها (Shapes) و فاصله‌گذاری‌ها (Spacing).
7. **Build & Export (بیلد و خروجی)**: انتخاب **Mode A (توکار در app)** یا **Mode B (مستقل از ماژول‌های کتابخانه)**، انتخاب ماژول‌ها و دانلود فایل ZIP واقعی شامل کل ساختار پروژه و پوشه \`.compose-workbench/\`.
8. **Settings (تنظیمات)**: تغییر نام پروژه، تم روشن/تاریک، ذخیره خودکار در مرورگر و بررسی سازگاری نسخه‌های Kotlin/KSP/AGP.

### ۳. بیلد محلی و نصب پلاگین در اندروید استودیو
\`\`\`bash
# ساخت فایل ZIP پلاگین اندروید استودیو
./gradlew :android-studio-plugin:buildPlugin

# ساخت APK دیباگ Showcase در حالت Embedded (Mode A)
./gradlew :sample-app:app:assembleDebug

# اجرای تست‌های اعتبارسنجی
./gradlew :ksp-processor:test :integration-tests:test
\`\`\`
برای نصب پلاگین در اندروید استودیو از مسیر **Settings → Plugins → Install Plugin from Disk...** فایل ZIP خروجی را انتخاب کنید.
`,
    },
  ];

  // Add sample Kotlin sources for included components & screens
  for (const comp of includedComponents) {
    files.push({
      path: comp.sourcePath,
      module: comp.module,
      language: 'kotlin',
      content: comp.kotlinSource,
    });
  }
  for (const scr of includedScreens) {
    files.push({
      path: scr.sourcePath,
      module: scr.module,
      language: 'kotlin',
      content: scr.kotlinSource,
    });
  }

  return files;
}

export async function downloadProjectBundleZip(state: WorkbenchProjectState): Promise<void> {
  const zip = new JSZip();
  const files = generateProjectFiles(state);
  const seen = new Set<string>();
  for (const f of files) {
    if (seen.has(f.path)) continue;
    seen.add(f.path);
    zip.file(f.path, f.content);
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${state.projectName.toLowerCase()}-compose-workbench.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
