import type { Rule } from './model';

export const rules: Rule[] = [
  {
    id: 'DC001', category: 'Unused declarations', title: 'Unused local declaration',
    severity: 'low', confidence: 'confirmed',
    explanation: 'The TypeScript compiler found no reads of this declaration within its lexical scope.',
    conditions: 'This applies to module-local declarations, parameters, imports and private members where compiler analysis can establish a lexical scope. JavaScript reflection or framework conventions may still matter.',
    suggestion: 'Review the declaration and its initializer for side effects before removing it.',
    reference: 'https://www.typescriptlang.org/tsconfig/noUnusedLocals.html'
  },
  {
    id: 'DC002', category: 'Control flow', title: 'Unreachable statement',
    severity: 'medium', confidence: 'confirmed',
    explanation: 'The TypeScript compiler determined that normal control flow cannot reach this statement.',
    conditions: 'Examples include statements after unconditional returns and throws. The compiler does not report all branches that require evaluating a runtime value.',
    suggestion: 'Check for a misplaced control-flow statement before removing unreachable code.',
    reference: 'https://www.typescriptlang.org/tsconfig/allowUnreachableCode.html'
  }
];
 
export const projectRules: Rule[] = [
  {
    id: 'DC101', category: 'Project references', title: 'Module has no observed importer',
    severity: 'low', confidence: 'potential',
    explanation: 'No supported static relative import in this workspace scan resolves to the module.',
    conditions: 'Entry points, aliases, package consumers, framework discovery, assets and computed imports can reference this module outside the observed graph.',
    suggestion: 'Check public entry points and framework configuration before considering removal.'
  },
  {
    id: 'DC102', category: 'Project references', title: 'Export has no observed importer',
    severity: 'low', confidence: 'potential',
    explanation: 'The module has observed imports, but none names this export.',
    conditions: 'Package consumers, reflection, path aliases and framework conventions can access the export independently.',
    suggestion: 'Check consumers and public API commitments before considering removal.'
  }
];
