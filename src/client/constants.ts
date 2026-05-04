import { TableCopySelectionConfig } from './types';

export const TABLE_COPY_SELECTION_COMPONENT_NAME = 'TableCopySelectionTable';

export const TABLE_COPY_SELECTION_CONFIG_KEY = 'tableCopySelection';

export const DEFAULT_TABLE_COPY_SELECTION_CONFIG: TableCopySelectionConfig = {
  enabled: true,
  enableSelection: true,
  enableContextMenu: true,
  enableCopyRow: true,
  enableCopyColumn: true,
  excludeActionColumn: true,
  cellSeparator: '\t',
  rowSeparator: '\n',
  clearOnEsc: true,
};

export const TABLE_COPY_SELECTION_CLASSNAMES = {
  container: 'nb-table-copy-selection',
  activeCell: 'nb-table-copy-selection-active-cell',
  selectedCell: 'nb-table-copy-selection-selected-cell',
  contextMenu: 'nb-table-copy-selection-context-menu',
} as const;
