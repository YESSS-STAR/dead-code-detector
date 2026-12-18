import type { ExtensionContext } from 'vscode';
import { activateProduct } from './product';

export function activate(context: ExtensionContext): void {
  activateProduct(context, { namespace: 'deadCodeDetector', title: 'Dead Code Detector', safeRemoval: true });
}
