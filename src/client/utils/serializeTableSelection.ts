import { CellCoordinate, SelectionRange, TableCopySelectionConfig, TableSnapshot } from '../types';
import extractCellText from './extractCellText';
import { getSnapshotCellKey } from './buildTableSnapshot';

const getCellElement = (snapshot: TableSnapshot, rowIndex: number, colIndex: number) => {
  return snapshot.cells.get(getSnapshotCellKey(rowIndex, colIndex)) || null;
};

const getCellText = (snapshot: TableSnapshot, rowIndex: number, colIndex: number) => {
  return extractCellText(getCellElement(snapshot, rowIndex, colIndex));
};

export const serializeCell = (snapshot: TableSnapshot, coordinate: CellCoordinate) => {
  return getCellText(snapshot, coordinate.rowIndex, coordinate.colIndex);
};

export const serializeRow = (
  snapshot: TableSnapshot,
  coordinate: CellCoordinate,
  config: Pick<TableCopySelectionConfig, 'cellSeparator'>,
) => {
  return snapshot.columns
    .map((column, colIndex) => (column.copyable ? getCellText(snapshot, coordinate.rowIndex, colIndex) : null))
    .filter((value): value is string => value !== null)
    .join(config.cellSeparator);
};

export const serializeRows = (
  snapshot: TableSnapshot,
  selection: SelectionRange,
  config: Pick<TableCopySelectionConfig, 'cellSeparator' | 'rowSeparator'>,
) => {
  const lines: string[] = [];

  for (let rowIndex = selection.startRow; rowIndex <= selection.endRow; rowIndex += 1) {
    const rowValues = snapshot.columns
      .map((column, colIndex) => (column.copyable ? getCellText(snapshot, rowIndex, colIndex) : null))
      .filter((value): value is string => value !== null);

    lines.push(rowValues.join(config.cellSeparator));
  }

  return lines.join(config.rowSeparator);
};

export const serializeColumn = (
  snapshot: TableSnapshot,
  coordinate: CellCoordinate,
  config: Pick<TableCopySelectionConfig, 'rowSeparator'>,
) => {
  if (!snapshot.columns[coordinate.colIndex]?.copyable) {
    return '';
  }

  return snapshot.rows.map((row) => getCellText(snapshot, row.rowIndex, coordinate.colIndex)).join(config.rowSeparator);
};

export const serializeColumns = (
  snapshot: TableSnapshot,
  selection: SelectionRange,
  config: Pick<TableCopySelectionConfig, 'cellSeparator' | 'rowSeparator'>,
) => {
  const lines: string[] = [];

  snapshot.rows.forEach((row) => {
    const rowValues: string[] = [];

    for (let colIndex = selection.startCol; colIndex <= selection.endCol; colIndex += 1) {
      if (!snapshot.columns[colIndex]?.copyable) {
        continue;
      }

      rowValues.push(getCellText(snapshot, row.rowIndex, colIndex));
    }

    lines.push(rowValues.join(config.cellSeparator));
  });

  return lines.join(config.rowSeparator);
};

export const serializeSelection = (
  snapshot: TableSnapshot,
  selection: SelectionRange,
  config: Pick<TableCopySelectionConfig, 'cellSeparator' | 'rowSeparator'>,
) => {
  const lines: string[] = [];

  for (let rowIndex = selection.startRow; rowIndex <= selection.endRow; rowIndex += 1) {
    const rowValues: string[] = [];

    for (let colIndex = selection.startCol; colIndex <= selection.endCol; colIndex += 1) {
      if (!snapshot.columns[colIndex]?.copyable) {
        continue;
      }

      rowValues.push(getCellText(snapshot, rowIndex, colIndex));
    }

    lines.push(rowValues.join(config.cellSeparator));
  }

  return lines.join(config.rowSeparator);
};

export default serializeSelection;
