import { TableCopySelectionConfig, TableSnapshot } from '../types';
import extractCellText from './extractCellText';
import isCopyableColumn from './isCopyableColumn';

const EMPTY_SNAPSHOT: TableSnapshot = {
  rows: [],
  columns: [],
  cells: new Map(),
};

const findMainSection = <T extends Element>(root: ParentNode, selectors: string[]) => {
  for (const selector of selectors) {
    const match = Array.from(root.querySelectorAll<T>(selector)).find(
      (element) => !element.closest('.ant-table-fixed-left') && !element.closest('.ant-table-fixed-right'),
    );

    if (match) {
      return match;
    }
  }

  return null;
};

const getBodyRows = (root: ParentNode) => {
  const tbody = findMainSection<HTMLTableSectionElement>(root, [
    '.ant-table-body tbody.ant-table-tbody',
    '.ant-table-content tbody.ant-table-tbody',
    'tbody.ant-table-tbody',
  ]);

  if (!tbody) {
    return [] as HTMLTableRowElement[];
  }

  return Array.from(tbody.children).filter(
    (element): element is HTMLTableRowElement => element instanceof HTMLTableRowElement && !!element.dataset.rowKey,
  );
};

const getHeaderCells = (root: ParentNode) => {
  const thead = findMainSection<HTMLTableSectionElement>(root, [
    '.ant-table-header thead',
    '.ant-table-content thead',
    'thead',
  ]);

  if (!thead) {
    return [] as HTMLTableCellElement[];
  }

  const rows = Array.from(thead.querySelectorAll('tr')).filter(
    (row) => !row.closest('.ant-table-fixed-left, .ant-table-fixed-right'),
  );
  const lastRow = rows[rows.length - 1];

  if (!lastRow) {
    return [] as HTMLTableCellElement[];
  }

  return Array.from(lastRow.children).filter(
    (element): element is HTMLTableCellElement => element instanceof HTMLTableCellElement,
  );
};

const getRowCells = (row: HTMLTableRowElement) => {
  return Array.from(row.children).filter(
    (element): element is HTMLTableCellElement => element instanceof HTMLTableCellElement && element.tagName === 'TD',
  );
};

export const getSnapshotCellKey = (rowIndex: number, colIndex: number) => `${rowIndex}:${colIndex}`;

export const buildTableSnapshot = (
  root: ParentNode | null | undefined,
  config: Pick<TableCopySelectionConfig, 'excludeActionColumn'>,
): TableSnapshot => {
  if (!root) {
    return EMPTY_SNAPSHOT;
  }

  const rows = getBodyRows(root);
  const headerCells = getHeaderCells(root);
  const rowCellMatrix = rows.map((row) => getRowCells(row));
  const columnCount = Math.max(headerCells.length, ...rowCellMatrix.map((cells) => cells.length), 0);

  const snapshot: TableSnapshot = {
    rows: rows.map((row, rowIndex) => ({
      rowKey: row.dataset.rowKey || String(rowIndex),
      rowIndex,
    })),
    columns: [],
    cells: new Map(),
  };

  for (let colIndex = 0; colIndex < columnCount; colIndex += 1) {
    const headerCell = headerCells[colIndex] || null;
    const columnCells = rowCellMatrix.map((cells) => cells[colIndex]).filter(Boolean);
    const copyable = isCopyableColumn({
      headerCell,
      cells: columnCells,
      excludeActionColumn: config.excludeActionColumn,
    });

    snapshot.columns.push({
      key: headerCell?.dataset.colKey || headerCell?.id || `col-${colIndex}`,
      title: extractCellText(headerCell) || `Column ${colIndex + 1}`,
      dataIndex: headerCell?.dataset.colKey || `col-${colIndex}`,
      selectable: copyable,
      copyable,
      domIndex: colIndex,
    });
  }

  rowCellMatrix.forEach((cells, rowIndex) => {
    cells.forEach((cell, colIndex) => {
      snapshot.cells.set(getSnapshotCellKey(rowIndex, colIndex), cell);
    });
  });

  return snapshot;
};

export default buildTableSnapshot;
