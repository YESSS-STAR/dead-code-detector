import type { ModuleFacts } from './model';

type Input = { path: string; facts: ModuleFacts };

export function projectCandidates(inputs: readonly Input[]): Map<string, { index: 0 | 1; start: number; end: number }[]> {
  const candidates = new Map<string, { index: 0 | 1; start: number; end: number }[]>();
  if (inputs.some(input => input.facts.opaque)) return candidates;
  const paths = new Set(inputs.map(input => input.path));
  const use = new Map<string, Set<string>>();
  const known = ['.ts', '.tsx', '.js', '.jsx', '.mts', '.cts', '.mjs', '.cjs'];
  for (const { path, facts } of inputs) {
    for (const imported of facts.imports) {
      const parts = path.split('/').slice(0, -1);
      for (const segment of imported.specifier.split('/')) {
        if (segment === '..') parts.pop();
        else if (segment && segment !== '.') parts.push(segment);
      }
      const target = parts.join('/');
      const resolved = new Set([target, ...known.map(ext => target + ext), ...known.map(ext => target + '/index' + ext)]);
      const mappings: Record<string, string[]> = { js: ['ts', 'tsx', 'jsx'], mjs: ['mts'], cjs: ['cts'], jsx: ['tsx'] };
      const suffix = target.match(/\.(\w+)$/)?.[1];
      if (suffix) for (const ext of mappings[suffix] ?? []) resolved.add(target.slice(0, -suffix.length) + ext);
      for (const match of resolved) {
        if (!paths.has(match)) continue;
        const names = use.get(match) ?? new Set<string>();
        for (const name of imported.names === '*' ? ['*'] : imported.names) names.add(name);
        use.set(match, names);
      }
    }
  }
  for (const { path, facts } of inputs) {
    if (!facts.explicitModule || !facts.exports.length) continue;
    const names = use.get(path);
    const suggestions: { index: 0 | 1; start: number; end: number }[] = [];
    if (!names) {
      const { start, end } = facts.exports[0];
      suggestions.push({ index: 0, start, end });
    } else if (!names.has('*')) {
      for (const member of facts.exports) if (!names.has(member.name)) suggestions.push({ index: 1, ...member });
    }
    if (suggestions.length) candidates.set(path, suggestions);
  }
  return candidates;
}
