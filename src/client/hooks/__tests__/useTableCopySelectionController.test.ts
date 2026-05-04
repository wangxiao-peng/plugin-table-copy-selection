import { isSelectionReapplyTarget } from '../useTableCopySelectionController';

describe('useTableCopySelectionController helpers', () => {
  it('reapplies selection when moving over the table or portal context menu', () => {
    document.body.innerHTML = `
      <div id=root><table><tbody><tr><td id=cell>Alice</td></tr></tbody></table></div>
      <div id=menu><button id=copy>Copy</button></div>
      <div id=outside></div>
    `;

    const root = document.getElementById('root');
    const menu = document.getElementById('menu');
    const cell = document.getElementById('cell');
    const copyButton = document.getElementById('copy');
    const outside = document.getElementById('outside');

    expect(isSelectionReapplyTarget(root, menu, cell)).toBe(true);
    expect(isSelectionReapplyTarget(root, menu, copyButton)).toBe(true);
    expect(isSelectionReapplyTarget(root, menu, outside)).toBe(false);
  });
});
