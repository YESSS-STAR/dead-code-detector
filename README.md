<p align="center"><img width="112" src="assets/icon.png" alt="Dead Code Detector logo"></p>
<h1 align="center">Dead Code Detector</h1>
<p align="center">Find unused declarations and unreachable code with TypeScript compiler analysis.</p>
<p align="center">
  <a href="https://github.com/YESSS-STAR/dead-code-detector/actions/workflows/verify.yml"><img alt="Verify workflow" src="https://github.com/YESSS-STAR/dead-code-detector/actions/workflows/verify.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-6551b8"></a>
</p>
<p align="center"><img width="920" src="assets/banner.png" alt="Dead Code Detector · Local static analysis for JavaScript and TypeScript"></p>

- Find unused local declarations, parameters, imports and private members.
- Report unreachable statements after unconditional control flow such as return and throw.
- Optionally review potential unused modules and exports from static relative imports.
- Preview individual or grouped removal of unused block-local literal constants, then approve an undoable edit.

The activity-bar panel and **Problems** link findings to the source. Group by file or category, search, filter, cancel scans and export current findings to JSON, Markdown, CSV or SARIF. Manual scan history shows the most recent ten scans from the session.

## Install

Desktop VS Code 1.100 or later.

### A. Install from GitHub Releases

1. Open [the latest GitHub Release](https://github.com/YESSS-STAR/dead-code-detector/releases/latest).
2. Download the `dead-code-detector-<version>.vsix` asset.
3. Open **Extensions** in VS Code and select the three-dot menu.
4. Choose **Install from VSIX…**, select the downloaded file and reload if prompted.

Compare the VSIX’s SHA-256 with the accompanying `SHA256SUMS` to verify the download.

### B. Install from a terminal

Open a terminal in the directory containing the package. Replace the version below with the downloaded version.

**Windows PowerShell**

```powershell
code --install-extension ".\dead-code-detector-1.0.0.vsix"
Get-FileHash -Algorithm SHA256 ".\dead-code-detector-1.0.0.vsix"
```

**macOS or Linux**

```sh
code --install-extension "./dead-code-detector-1.0.0.vsix"
```

On macOS select **Shell Command: Install 'code' command in PATH** from the Command Palette, then open a new terminal. If the command is unavailable, use the Extensions menu. VSCodium users can substitute `codium` for `code`.

On Linux, including Bazzite, use the Flatpak app’s file picker if the downloaded file is outside its filesystem permissions.

```sh
flatpak run com.visualstudio.code --install-extension "$PWD/dead-code-detector-1.0.0.vsix"
flatpak run com.vscodium.codium --install-extension "$PWD/dead-code-detector-1.0.0.vsix"
```

The app identifiers are documented by [Flathub for VS Code](https://flathub.org/en/apps/com.visualstudio.code) and [VSCodium](https://vscodium.com/install). Flatpak installation still needs validation.

### C. Install from an extension registry

Marketplace and Open VSX publication require publisher access. See [publishing instructions](docs/PUBLISHING.md).

## Quick start

1. Open the [example folder](examples) as a workspace.
2. Select **Dead Code Detector** in the Activity Bar and click **Scan Workspace**.
3. Open a finding to jump to its source. Hover over a finding to read its explanation and suggested action.
4. Use **Ignore Finding** from the findings context menu to dismiss one occurrence. **Reset Ignored Findings** clears saved dismissals for the workspace.

## Supported languages and rules

| Language | Coverage |
| --- | --- |
| JavaScript, ESM, CommonJS | Rules below where applicable |
| TypeScript, MTS, CTS | Rules below where applicable |
| JSX, TSX | JSX-aware parsing and applicable rules below |
| Python, Lua, Luau and other languages | No analyzer in this release |

| ID | Finding | Priority | Evidence |
| --- | --- | --- | --- |
| DC001 | Unused local declarations, imports, parameters and private members | Low | Lexical evidence |
| DC002 | Unreachable statements | Medium | Compiler control-flow evidence |
| DC101 | Module has no observed importer | Low | Potential, opt-in |
| DC102 | Export has no observed importer | Low | Potential, opt-in |

```ts
export function parseCount(value: string) {
  const unusedLabel = "count"; // DC001
  return Number(value);
  console.log(value); // DC002
}
```

Choose **Preview unused literal declaration removal** from the Quick Fix menu. **Preview Selected Removals** works across findings. Review the preview and explicitly approve the edit. Use editor Undo to restore the edits.

With `deadCodeDetector.offerTestTask` enabled, you can choose an existing VS Code **Test** task after an approved edit. If it fails, you can restore the declarations while the edited buffers match the post-edit versions. Save your edits before selecting a test task that reads from disk.

## Platform compatibility

The universal VSIX uses a Node.js workspace extension host and has no platform-specific binaries.

| Environment | Validation |
| --- | --- |
| Bazzite 45 Linux x86-64 | See the [validation notes](docs/VALIDATION.md). |
| Windows, macOS and other Linux distros or architectures | Cross-platform desktop workflow configured. See [workflow runs](https://github.com/YESSS-STAR/dead-code-detector/actions/workflows/verify.yml) for validation. |
| WSL, Remote SSH, Dev Containers and VSCodium | Designed around the workspace extension host. These configurations need validation. |
| Browser-based VS Code and virtual workspaces | Unsupported. Scanning uses filesystem-backed workspaces and Node.js workers. |

## Settings

Search for **Dead Code Detector** in Settings. Each key uses the `deadCodeDetector.` prefix.

| Setting | Default | Behavior |
| --- | --- | --- |
| `mode` | `"save"` | Choose `manual`, `save` or debounced `edit`. |
| `debounceMs` | `550` | Time before analyzing an edited buffer. |
| `exclude` | `[]` | Additional workspace-relative gitignore-style exclusions. |
| `disabledRules` | `[]` | Rule identifiers to suppress. |
| `maxFileBytes` | `512000` | Maximum UTF-8 source bytes per file. |
| `maxFiles` | `5000` | Maximum files checked per workspace root or selected folder. |
| `decorations` | `true` | Theme-aware overview-ruler markers. |
| `projectAnalysis` | `false` | Report potential modules and exports during a full workspace scan. |
| `offerTestTask` | `false` | Offer an existing test task after approving a removal. |

## Limitations and troubleshooting

- Compiler checks run per file. They do not load a project’s `tsconfig.json`, build plugins, packages or ambient declarations.
- An unused result represents lexical evidence. Framework discovery, callbacks, private access via reflection and decorators can require manual review. Direct `eval` downgrades the file’s unused diagnostics to potential.
- The opt-in workspace graph considers relative imports, literal dynamic imports and re-exports. It suspends project findings when it sees an opaque dynamic import or when the scan has skips or hits a limit. Aliases, package consumers, public API obligations and framework conventions can add unseen references.
- Unreachable functions, exhaustive impossible-branch proofs, asset and dependency analysis, and redundant re-export rules are outside this release.
- Workspace scans skip common dependency and build folders, generated files and symlink entries. The ignore matcher handles common directory-local `.gitignore` patterns. Global Git excludes, tracked-file exceptions and some Git wildcard edge cases are outside the scanner’s subset.
- The scanner uses a single worker and caches up to 1,024 results or about 8 MB. It retains up to 250 findings per file and 10,000 per scan. Inspect **Output → Dead Code Detector** for read failures, parse errors and skips.
- Analysis requires a trusted, filesystem-backed workspace. Open editor contents take priority over saved files.
- Analysis, findings and reports stay local. The extension collects no telemetry.

## Develop and contribute

Use Node.js 24.

```sh
npm ci
npm test
npm run test:integration
npm run benchmark
```

The desktop test requires an installed VS Code and a display. Set `VSCODE_CLI` to the desktop binary if needed. See [validation notes](docs/VALIDATION.md), the [contribution guide](CONTRIBUTING.md) and the [MIT license](LICENSE).
