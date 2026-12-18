import ts from 'typescript';
import { ModuleFacts } from './model';

export function moduleFacts(file: ts.SourceFile): ModuleFacts {
  const facts: ModuleFacts = { explicitModule: ts.isExternalModule(file), opaque: false, imports: [], exports: [] };
  const add = (specifier: ts.Expression | undefined, names: string[] | '*') => {
    if (!specifier || !ts.isStringLiteralLike(specifier)) { facts.opaque = true; return; }
    if (specifier.text.startsWith('./') || specifier.text.startsWith('../')) {
      facts.imports.push({ specifier: specifier.text, names });
    }
  };
  const exported = (name: ts.Identifier, externalName = name.text) => {
    facts.exports.push({ name: externalName, start: name.getStart(file), end: name.end });
  };
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      const bindings = clause?.namedBindings;
      if (bindings && ts.isNamespaceImport(bindings)) add(node.moduleSpecifier, '*');
      else {
        const names = clause?.name ? ['default'] : [];
        if (bindings) for (const member of bindings.elements) names.push(member.propertyName?.text ?? member.name.text);
        add(node.moduleSpecifier, names);
      }
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
      add(node.moduleSpecifier, node.exportClause && ts.isNamedExports(node.exportClause)
        ? node.exportClause.elements.map(member => member.propertyName?.text ?? member.name.text) : '*');
    } else if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
      add(node.arguments[0], '*');
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) &&
        ts.isStringLiteral(node.argument.literal)) {
      add(node.argument.literal, '*');
    }
    if (node.parent === file && ts.canHaveModifiers(node)) {
      const flags = ts.getModifiers(node);
      if (flags?.some(flag => flag.kind === ts.SyntaxKind.ExportKeyword)) {
        const defaultExport = flags.some(flag => flag.kind === ts.SyntaxKind.DefaultKeyword);
        if (ts.isVariableStatement(node)) {
          for (const binding of node.declarationList.declarations) if (ts.isIdentifier(binding.name)) exported(binding.name);
        } else if ((ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) ||
            ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node) ||
            ts.isEnumDeclaration(node)) && node.name) {
          exported(node.name, defaultExport ? 'default' : node.name.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return facts;
}
