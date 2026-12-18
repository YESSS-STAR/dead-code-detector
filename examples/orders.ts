import type { Customer } from './types.js';

export function summarize(order: { id: number; amount: number }) {
  const unusedCurrency = 'USD';
  return { id: order.id, amount: Math.round(order.amount) };
  console.log('finished');
}
