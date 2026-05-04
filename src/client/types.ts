export type TableCopySelectionMenuAction = 'copy' | 'copyRow' | 'copyColumn';

export interface TableCopySelectionConfig {
  enabled: boolean;
  enableSelection: boolean;
  enableContextMenu: boolean;
  enableCopyRow: boolean;
  enableCopyColumn: boolean;
  excludeActionColumn: boolean;
  cellSeparator: string;
  rowSeparator: string;
  clearOnEsc: boolean;
}

export interface CellCoordinate {
  rowIndex: number;
  colIndex: number;
  rowKey: string;
}

export interface SelectionRange {
  anchor: CellCoordinate;
  focus: CellCoordinate;
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
}

export interface TableSnapshotRow {
  rowKey: string;
  rowIndex: number;
}

export interface LogicalColumnMeta {
  key: string;
  title: string;
  dataIndex: string;
  selectable: boolean;
  copyable: boolean;
  domIndex: number;
}

export interface TableSnapshot {
  rows: TableSnapshotRow[];
  columns: LogicalColumnMeta[];
  cells: Map<string, HTMLTableCellElement>;
}

export interface ContextMenuState {
  open: boolean;
  x: number;
  y: number;
  target: CellCoordinate | null;
}
