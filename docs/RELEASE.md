# Dead Code Detector 1.0.0

Find unused declarations and unreachable code with TypeScript compiler analysis.

- Find unused local declarations, parameters, imports and private members.
- Report unreachable statements after unconditional control flow such as return and throw.
- Optionally review potential unused modules and exports from static relative imports.
- Preview individual or grouped removal of unused block-local literal constants, then approve an undoable edit.

**Languages** · JavaScript, TypeScript, JSX and TSX.

**Platforms** · Universal desktop VSIX targeting VS Code 1.100+. See the repository’s validation notes and workflow runs for evidence. Browser and virtual workspaces are unsupported.

**Install** · Download the VSIX asset. In VS Code, open Extensions → the three-dot menu → **Install from VSIX…**. From a terminal use `code --install-extension path-to-file.vsix` or `codium --install-extension path-to-file.vsix`.

**Integrity** · Compare the downloaded file’s SHA-256 against the attached `SHA256SUMS`.

## Known limitations

- Compiler checks run per file. They do not load a project’s `tsconfig.json`, build plugins, packages or ambient declarations.
- An unused result represents lexical evidence. Framework discovery, callbacks, private access via reflection and decorators can require manual review. Direct `eval` downgrades the file’s unused diagnostics to potential.
- The opt-in workspace graph considers relative imports, literal dynamic imports and re-exports. It suspends project findings when it sees an opaque dynamic import or when the scan has skips or hits a limit. Aliases, package consumers, public API obligations and framework conventions can add unseen references.
- Unreachable functions, exhaustive impossible-branch proofs, asset and dependency analysis, and redundant re-export rules are outside this release.
