import extractCellText from './extractCellText';

const ACTION_CONTENT_SELECTOR = 'a, button, [role=button], .ant-btn, .nb-action-link, .ant-dropdown-trigger';
const SPECIAL_COLUMN_CLASSES = ['ant-table-selection-column', 'ant-table-row-expand-icon-cell'];
const ACTION_COLUMN_TITLES = new Set(['操作', 'Actions', 'Action']);

export interface IsCopyableColumnOptions {
  headerCell?: HTMLTableCellElement | null;
  cells?: HTMLTableCellElement[];
  excludeActionColumn?: boolean;
}

const hasSpecialColumnClass = (element: Element | null | undefined) => {
  if (!element) {
    return false;
  }

  return SPECIAL_COLUMN_CLASSES.some((className) => element.classList.contains(className));
};

const looksLikeActionColumn = (
  headerCell: HTMLTableCellElement | null | undefined,
  cells: HTMLTableCellElement[],
  excludeActionColumn: boolean,
) => {
  if (!excludeActionColumn || cells.length === 0) {
    return false;
  }

  const headerText = extractCellText(headerCell);
  const cellTexts = cells.map((cell) => extractCellText(cell));
  if (ACTION_COLUMN_TITLES.has(headerText)) {
    return true;
  }

  const interactiveCells = cells.filter((cell) => !!cell.querySelector(ACTION_CONTENT_SELECTOR));
  const nonEmptyCellCount = cellTexts.filter(Boolean).length;

  if (!headerText && nonEmptyCellCount === 0) {
    return true;
  }

  if (interactiveCells.length === 0) {
    return false;
  }

  if (!headerText && nonEmptyCellCount <= interactiveCells.length) {
    return true;
  }

  return interactiveCells.length === cells.length && cellTexts.every((text) => text.length <= 32);
};

export const isCopyableColumn = ({ headerCell, cells = [], excludeActionColumn = true }: IsCopyableColumnOptions) => {
  if (hasSpecialColumnClass(headerCell) || cells.some((cell) => hasSpecialColumnClass(cell))) {
    return false;
  }

  if (looksLikeActionColumn(headerCell, cells, excludeActionColumn)) {
    return false;
  }

  return true;
};

export default isCopyableColumn;

