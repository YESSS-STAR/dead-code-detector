const assert = require('node:assert/strict');
const test = require('node:test');
const { analyze } = require('../dist/analyzer');
const { projectCandidates } = require('../dist/project-graph');

const scan = (source, file = '/example.ts', disabled = []) => analyze(file, source, disabled).findings;
const names = (source, file) => scan(source, file).map(result => source.slice(result.start, result.end));

test('reports local variables, constants, functions, classes, interfaces, aliases and unused parameters', () => {
  const source = 'export {}; let unusedVar; const unusedConst=1; class UnusedClass {}\n' +
    'interface UnusedShape {} type UnusedAlias=string; function unusedFn(unusedParam: string) {}';
  const results = names(source);
  for (const name of ['unusedVar', 'unusedConst', 'UnusedClass', 'UnusedShape', 'UnusedAlias', 'unusedFn', 'unusedParam']) {
    assert.ok(results.includes(name), name);
  }
});

test('identifies unreachable statements after return and throw', () => {
  const entries = scan('export function f(b: boolean) { if (b) { throw Error(); log(1); } return 4; log(2); }');
  assert.equal(entries.filter(entry => entry.id === 'DC002').length, 2);
});

test('supports JS and JSX and preserves JSX usages and shadowed references', () => {
  assert.ok(names('export {}; let n = 10;', '/example.js').includes('n'));
  const jsx = 'import Widget from "./widget"; import Unused from "./unused"; export const View = () => <Widget />;';
  assert.ok(names(jsx, '/example.jsx').some(name => name.includes('Unused')));
  assert.ok(!names(jsx, '/example.tsx').some(name => name.includes('Widget')));
  const shadow = 'const value = 1; export function f() { const value = 2; return value; }';
  assert.equal(names(shadow).filter(name => name === 'value').length, 1);
});

test('checks private members and does not flag a used private callback', () => {
  const result = names('export class Session { private unused() {} private callback() {} init() { return this.callback.bind(this); } }');
  assert.deepEqual(result, ['unused']);
});

test('safe removal is limited to literal local constants and excludes direct eval', () => {
  const source = 'export function f() { const literal = 1; const sideEffect = fetch("/"); let mutable = 2; return 1; }';
  const removable = scan(source).filter(finding => finding.removal);
  assert.equal(removable.length, 1);
  assert.equal(source.slice(removable[0].removal.start, removable[0].removal.end), 'const literal = 1;');
  const directEval = scan('export function f() { const literal = 1; e\\u0076al("literal"); }');
  assert.equal(directEval[0].removal, undefined);
  assert.equal(directEval[0].confidence, 'potential');
});

test('project heuristics respect named cross-file references and opaque dynamic imports', () => {
  function entry(path, source) { return { path, facts: analyze(path, source).module }; }
  const inputs = [
    entry('/root/main.ts', 'import {used} from "./lib.js"; used();'),
    entry('/root/lib.ts', 'export function used() {} export const other = 1;'),
    entry('/root/orphan.ts', 'export const spare = 1;')
  ];
  const findings = projectCandidates(inputs);
  assert.equal(findings.get('/root/lib.ts')[0].index, 1);
  assert.equal(findings.get('/root/orphan.ts')[0].index, 0);
  assert.equal(projectCandidates([...inputs, entry('/root/dynamic.ts', 'import("./" + name);')]).size, 0);
  const namespaceImport = entry('/root/more.ts', 'void import("./lib");');
  assert.ok(!projectCandidates([...inputs, namespaceImport]).has('/root/lib.ts'));
});

test('disabled rules stay disabled', () => {
  assert.deepEqual(scan('export function run() { const unused = 1; return; void 0; }', '/example.ts', ['DC001', 'DC002']), []);
});
