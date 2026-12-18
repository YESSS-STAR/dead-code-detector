import ts from 'typescript';
import { Analysis, finding } from './model';
import { rules } from './rules';
export { rules } from './rules';
import { moduleFacts } from "./project";

const unused = new Set([6133, 6192, 6196, 6198, 6199, 6205]);

export function analyze(file: string, source: string, disabled: readonly string[] = []): Analysis {
  const options: ts.CompilerOptions = {
    allowJs: true,
    checkJs: true,
    jsx: ts.JsxEmit.Preserve,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ESNext,
    allowUnreachableCode: false,
    noUnusedLocals: true,
    noUnusedParameters: true,
    noLib: true,
    noResolve: true,
    types: []
  };
  const parsed = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true);
  const host: ts.CompilerHost = {
    getSourceFile: name => name === file ? parsed : undefined,
    getDefaultLibFileName: () => '',
    writeFile: () => undefined,
    getCurrentDirectory: () => '/',
    getCanonicalFileName: name => name,
    useCaseSensitiveFileNames: () => true,
    getNewLine: () => '\n',
    fileExists: name => name === file,
    readFile: name => name === file ? source : undefined
  };
  const program = ts.createProgram([file], options, host);
  const syntax = program.getSyntacticDiagnostics(parsed)[0];
  if (syntax) return { findings: [], invalid: ts.flattenDiagnosticMessageText(syntax.messageText, ' ') };
  const diagnostics = program.getSemanticDiagnostics(parsed);
  let hasEval = false;
  const checkEval = (node: ts.Node): void => {
    if (ts.isIdentifier(node) && node.text === 'eval') hasEval = true;
    else if (!hasEval) ts.forEachChild(node, checkEval);
  };
  checkEval(parsed);
  const results = new Map<string, ReturnType<typeof finding>>();
  for (const diagnostic of diagnostics) {
    const rule = diagnostic.code === 7027 ? rules[1] : unused.has(diagnostic.code) ? rules[0] : undefined;
    if (!rule || disabled.includes(rule.id) || diagnostic.start === undefined || !diagnostic.length) continue;
    const start = diagnostic.start;
    const end = start + diagnostic.length;
    const result = finding(rule, start, end);
    if (rule.id === 'DC001' && hasEval) result.confidence = 'potential';
    // A literal const in a block has neither initializer effects nor export semantics.
    if (diagnostic.code === 6133 && !hasEval) {
      const visit = (node: ts.Node): void => {
        if (start < node.getFullStart() || end > node.end) return;
        if (ts.isVariableStatement(node) && ts.isBlock(node.parent) && !node.modifiers?.length &&
            node.declarationList.flags & ts.NodeFlags.Const && node.declarationList.declarations.length === 1) {
          const [declaration] = node.declarationList.declarations;
          const value = declaration.initializer;
          if (ts.isIdentifier(declaration.name) && declaration.name.getStart(parsed) === start &&
              value && (ts.isNumericLiteral(value) || ts.isStringLiteral(value) ||
              value.kind === ts.SyntaxKind.TrueKeyword || value.kind === ts.SyntaxKind.FalseKeyword ||
              value.kind === ts.SyntaxKind.NullKeyword) &&
              !/\/[/\*]/.test(node.getFullText(parsed))) {
            result.removal = { start: node.getStart(parsed), end: node.end };
          }
        } else ts.forEachChild(node, visit);
      };
      visit(parsed);
    }
    results.set(`${rule.id}:${start}:${end}`, result);
  }
  return { findings: [...results.values()], module: moduleFacts(parsed) };
}
