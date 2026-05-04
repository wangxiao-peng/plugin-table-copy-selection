import { MutableRefObject, useCallback, useEffect, useRef, useState } from 'react';
import { TABLE_COPY_SELECTION_CLASSNAMES } from '../constants';
import { CellCoordinate, ContextMenuState, SelectionRange, TableCopySelectionConfig, TableCopySelectionMenuAction } from '../types';
import {
  buildTableSnapshot,
  getSnapshotCellKey,
  serializeCell,
  serializeColumn,
  serializeColumns,
  serializeRow,
  serializeRows,
  serializeSelection,
  writeTextToClipboard,
} from '../utils';

const DEFAULT_CONTEXT_MENU: ContextMenuState = {
  open: false,
  x: 0,
  y: 0,
  target: null,
};

const INTERACTIVE_SELECTOR = [
  'a',
  'button',
  'input',
  'textarea',
  'select',
  '[contenteditable=true]',
  '.ant-btn',
  '.nb-action-link',
  '.ant-select-selector',
  '.ant-picker',
  '.ant-checkbox-wrapper',
].join(',');

type CopyOperation = TableCopySelectionMenuAction | 'copySelection';

interface UseTableCopySelectionControllerOptions {
  containerRef: MutableRefObject<HTMLDivElement | null>;
  config: TableCopySelectionConfig;
  disabled?: boolean;
  dataVersion?: unknown;
  onCopySuccess?: () => void;
  onCopyError?: (error: unknown) => void;
  onEmptySelection?: () => void;
}

const getElementTarget = (target: EventTarget | null) => {
  if (target instanceof Element) {
    return target;
  }

  if (target instanceof Node) {
    return target.parentElement;
  }

  return null;
};

const isInteractiveTarget = (target: EventTarget | null) => {
  const element = getElementTarget(target);
  return !!element?.closest(INTERACTIVE_SELECTOR);
};

const isEditableElement = (element: Element | null) => {
  if (!element) {
    return false;
  }

  return (
    element.matches('input, textarea, select') ||
    element.getAttribute('contenteditable') === 'true' ||
    !!element.closest('[contenteditable=true]')
  );
};

const createSelectionRange = (anchor: CellCoordinate, focus: CellCoordinate): SelectionRange => ({
  anchor,
  focus,
  startRow: Math.min(anchor.rowIndex, focus.rowIndex),
  endRow: Math.max(anchor.rowIndex, focus.rowIndex),
  startCol: Math.min(anchor.colIndex, focus.colIndex),
  endCol: Math.max(anchor.colIndex, focus.colIndex),
});

const isSameCell = (left: CellCoordinate | null | undefined, right: CellCoordinate | null | undefined) => {
  return !!left && !!right && left.rowIndex === right.rowIndex && left.colIndex === right.colIndex && left.rowKey === right.rowKey;
};

const isCoordinateInsideSelection = (coordinate: CellCoordinate, selection: SelectionRange | null) => {
  if (!selection) {
    return false;
  }

  return (
    coordinate.rowIndex >= selection.startRow &&
    coordinate.rowIndex <= selection.endRow &&
    coordinate.colIndex >= selection.startCol &&
    coordinate.colIndex <= selection.endCol
  );
};

export const isSelectionReapplyTarget = (root: Node | null, menu: Node | null, target: Node | null) => {
  if (!target) {
    return false;
  }

  return !!root?.contains(target) || !!menu?.contains(target);
};

export const useTableCopySelectionController = ({
  containerRef,
  config,
  disabled = false,
  dataVersion,
  onCopySuccess,
  onCopyError,
  onEmptySelection,
}: UseTableCopySelectionControllerOptions) => {
  const [selection, setSelection] = useState<SelectionRange | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState>(DEFAULT_CONTEXT_MENU);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const selectionRef = useRef<SelectionRange | null>(null);
  const contextMenuRef = useRef<ContextMenuState>(DEFAULT_CONTEXT_MENU);
  const draggingRef = useRef(false);
  const bodyUserSelectRef = useRef<string>('');
  const reapplyFrameRef = useRef<number | null>(null);

  const closeContextMenu = useCallback(() => {
    setContextMenu(DEFAULT_CONTEXT_MENU);
  }, []);

  const clearSelection = useCallback(() => {
    selectionRef.current = null;
    setSelection(null);
    closeContextMenu();
  }, [closeContextMenu]);

  const getSnapshot = useCallback(() => {
    return buildTableSnapshot(containerRef.current, { excludeActionColumn: config.excludeActionColumn });
  }, [config.excludeActionColumn, containerRef]);

  const removeSelectionClasses = useCallback(() => {
    const root = containerRef.current;
    if (!root) {
      return;
    }

    root
      .querySelectorAll(`.${TABLE_COPY_SELECTION_CLASSNAMES.selectedCell}, .${TABLE_COPY_SELECTION_CLASSNAMES.activeCell}`)
      .forEach((element) => {
        element.classList.remove(
          TABLE_COPY_SELECTION_CLASSNAMES.selectedCell,
          TABLE_COPY_SELECTION_CLASSNAMES.activeCell,
        );
      });
  }, [containerRef]);

  const applySelectionClasses = useCallback(
    (nextSelection: SelectionRange | null) => {
      removeSelectionClasses();

      if (!nextSelection || disabled) {
        return;
      }

      const snapshot = getSnapshot();
      for (let rowIndex = nextSelection.startRow; rowIndex <= nextSelection.endRow; rowIndex += 1) {
        for (let colIndex = nextSelection.startCol; colIndex <= nextSelection.endCol; colIndex += 1) {
          if (!snapshot.columns[colIndex]?.selectable) {
            continue;
          }

          snapshot.cells
            .get(getSnapshotCellKey(rowIndex, colIndex))
            ?.classList.add(TABLE_COPY_SELECTION_CLASSNAMES.selectedCell);
        }
      }

      snapshot.cells
        .get(getSnapshotCellKey(nextSelection.focus.rowIndex, nextSelection.focus.colIndex))
        ?.classList.add(TABLE_COPY_SELECTION_CLASSNAMES.activeCell);
    },
    [disabled, getSnapshot, removeSelectionClasses],
  );

  const reapplyCurrentSelection = useCallback(() => {
    applySelectionClasses(disabled ? null : selectionRef.current);
  }, [applySelectionClasses, disabled]);

  const scheduleSelectionReapply = useCallback(() => {
    if (!selectionRef.current || reapplyFrameRef.current !== null) {
      return;
    }

    reapplyFrameRef.current = requestAnimationFrame(() => {
      reapplyFrameRef.current = requestAnimationFrame(() => {
        reapplyFrameRef.current = null;
        reapplyCurrentSelection();
      });
    });
  }, [reapplyCurrentSelection]);

  const resolveColumnIndexByGeometry = useCallback(
    (cell: HTMLTableCellElement, rowIndex: number) => {
      const snapshot = getSnapshot();
      const targetRect = cell.getBoundingClientRect();
      const targetCenter = targetRect.left + targetRect.width / 2;
      let bestMatch = -1;
      let bestDistance = Number.POSITIVE_INFINITY;

      snapshot.columns.forEach((column, colIndex) => {
        if (!column.selectable) {
          return;
        }

        const snapshotCell = snapshot.cells.get(getSnapshotCellKey(rowIndex, colIndex));
        if (!snapshotCell) {
          return;
        }

        const rect = snapshotCell.getBoundingClientRect();
        const cellCenter = rect.left + rect.width / 2;
        const distance = targetCenter >= rect.left && targetCenter <= rect.right ? 0 : Math.abs(cellCenter - targetCenter);

        if (distance < bestDistance) {
          bestMatch = colIndex;
          bestDistance = distance;
        }
      });

      return bestMatch;
    },
    [getSnapshot],
  );

  const resolveCoordinateFromTarget = useCallback(
    (target: EventTarget | null) => {
      const snapshot = getSnapshot();
      const element = getElementTarget(target);
      const cell = element?.closest('td') as HTMLTableCellElement | null;
      const row = cell?.closest('tr[data-row-key]') as HTMLTableRowElement | null;

      if (!cell || !row) {
        return null;
      }

      const rowKey = row.dataset.rowKey || '';
      const rowIndex = snapshot.rows.findIndex((record) => record.rowKey === rowKey);
      if (rowIndex < 0) {
        return null;
      }

      let colIndex = snapshot.columns.findIndex(
        (_, currentColIndex) => snapshot.cells.get(getSnapshotCellKey(rowIndex, currentColIndex)) === cell,
      );

      if (colIndex < 0) {
        colIndex = resolveColumnIndexByGeometry(cell, rowIndex);
      }

      if (colIndex < 0 || !snapshot.columns[colIndex]?.selectable) {
        return null;
      }

      return {
        rowIndex,
        colIndex,
        rowKey,
      };
    },
    [getSnapshot, resolveColumnIndexByGeometry],
  );

  const restoreBodyUserSelect = useCallback(() => {
    if (typeof document === 'undefined') {
      return;
    }

    document.body.style.userSelect = bodyUserSelectRef.current;
  }, []);

  const disableBodyUserSelect = useCallback(() => {
    if (typeof document === 'undefined') {
      return;
    }

    bodyUserSelectRef.current = document.body.style.userSelect;
    document.body.style.userSelect = 'none';
  }, []);

  const performCopy = useCallback(
    async (action: CopyOperation) => {
      const snapshot = getSnapshot();
      const nextSelection = selectionRef.current;
      const menuTarget = contextMenuRef.current.target;
      const target = menuTarget || nextSelection?.focus || nextSelection?.anchor || null;

      try {
        let text = '';

        if (action === 'copySelection') {
          if (!nextSelection) {
            onEmptySelection?.();
            return;
          }

          text = serializeSelection(snapshot, nextSelection, config);
        } else if (action === 'copy') {
          if (!target) {
            onEmptySelection?.();
            return;
          }

          if (nextSelection && isCoordinateInsideSelection(target, nextSelection)) {
            text = serializeSelection(snapshot, nextSelection, config);
          } else {
            text = serializeCell(snapshot, target);
          }
        } else if (action === 'copyRow') {
          if (!target) {
            onEmptySelection?.();
            return;
          }

          text = nextSelection ? serializeRows(snapshot, nextSelection, config) : serializeRow(snapshot, target, config);
        } else if (action === 'copyColumn') {
          if (!target) {
            onEmptySelection?.();
            return;
          }

          text = nextSelection ? serializeColumns(snapshot, nextSelection, config) : serializeColumn(snapshot, target, config);
        }

        await writeTextToClipboard(text);
        onCopySuccess?.();
      } catch (error) {
        onCopyError?.(error);
      } finally {
        closeContextMenu();
      }
    },
    [closeContextMenu, config, getSnapshot, onCopyError, onCopySuccess, onEmptySelection],
  );

  const handleMenuAction = useCallback(
    async (action: TableCopySelectionMenuAction) => {
      await performCopy(action);
    },
    [performCopy],
  );

  useEffect(() => {
    selectionRef.current = selection;
    contextMenuRef.current = contextMenu;
  }, [contextMenu, selection]);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      applySelectionClasses(disabled ? null : selection);
    });

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [applySelectionClasses, dataVersion, disabled, selection]);

  useEffect(() => {
    if (disabled) {
      clearSelection();
      removeSelectionClasses();
    }
  }, [clearSelection, disabled, removeSelectionClasses]);

  useEffect(() => {
    clearSelection();
  }, [clearSelection, dataVersion]);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || disabled) {
      return;
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (event.button !== 0 || !config.enableSelection || isInteractiveTarget(event.target)) {
        return;
      }

      const coordinate = resolveCoordinateFromTarget(event.target);
      if (!coordinate) {
        return;
      }

      event.preventDefault();
      closeContextMenu();
      draggingRef.current = true;
      disableBodyUserSelect();

      const nextSelection = createSelectionRange(coordinate, coordinate);
      selectionRef.current = nextSelection;
      setSelection(nextSelection);
    };

    const handleMouseMove = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!draggingRef.current) {
        if (isSelectionReapplyTarget(root, menuRef.current, target)) {
          scheduleSelectionReapply();
        }

        return;
      }

      const coordinate = resolveCoordinateFromTarget(event.target);
      if (!coordinate) {
        return;
      }

      setSelection((previousSelection) => {
        const anchor = previousSelection?.anchor || coordinate;
        if (isSameCell(previousSelection?.focus, coordinate)) {
          return previousSelection;
        }

        const nextSelection = createSelectionRange(anchor, coordinate);
        selectionRef.current = nextSelection;
        return nextSelection;
      });
    };

    const handleMouseUp = () => {
      draggingRef.current = false;
      restoreBodyUserSelect();
      requestAnimationFrame(() => {
        requestAnimationFrame(reapplyCurrentSelection);
      });
    };

    const handleContextMenu = (event: MouseEvent) => {
      if (!config.enableContextMenu || isInteractiveTarget(event.target)) {
        return;
      }

      const coordinate = resolveCoordinateFromTarget(event.target);
      if (!coordinate) {
        return;
      }

      event.preventDefault();
      setSelection((previousSelection) => {
        const currentSelection = selectionRef.current || previousSelection;
        if (isCoordinateInsideSelection(coordinate, currentSelection)) {
          return currentSelection;
        }

        const nextSelection = createSelectionRange(coordinate, coordinate);
        selectionRef.current = nextSelection;
        return nextSelection;
      });
      setContextMenu({
        open: true,
        x: event.clientX,
        y: event.clientY,
        target: coordinate,
      });
    };

    const handleDocumentMouseDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (target && menuRef.current?.contains(target)) {
        return;
      }

      if (target && root.contains(target)) {
        if (isInteractiveTarget(event.target)) {
          closeContextMenu();
        }

        return;
      }

      clearSelection();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableElement(document.activeElement)) {
        return;
      }

      if (config.clearOnEsc && event.key === 'Escape') {
        clearSelection();
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'c') {
        if (!selectionRef.current) {
          return;
        }

        event.preventDefault();
        void performCopy('copySelection');
      }
    };

    root.addEventListener('mousedown', handleMouseDown);
    root.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('mousedown', handleDocumentMouseDown, true);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      root.removeEventListener('mousedown', handleMouseDown);
      root.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mousedown', handleDocumentMouseDown, true);
      document.removeEventListener('keydown', handleKeyDown);
      if (reapplyFrameRef.current !== null) {
        cancelAnimationFrame(reapplyFrameRef.current);
        reapplyFrameRef.current = null;
      }
      restoreBodyUserSelect();
    };
  }, [
    clearSelection,
    closeContextMenu,
    config.clearOnEsc,
    config.enableContextMenu,
    config.enableSelection,
    containerRef,
    disableBodyUserSelect,
    disabled,
    performCopy,
    reapplyCurrentSelection,
    resolveCoordinateFromTarget,
    scheduleSelectionReapply,
    restoreBodyUserSelect,
  ]);

  useEffect(() => {
    if (!contextMenu.open) {
      return;
    }

    const handleDismiss = () => closeContextMenu();
    window.addEventListener('resize', handleDismiss);
    document.addEventListener('scroll', handleDismiss, true);

    return () => {
      window.removeEventListener('resize', handleDismiss);
      document.removeEventListener('scroll', handleDismiss, true);
    };
  }, [closeContextMenu, contextMenu.open]);

  return {
    contextMenu,
    menuRef,
    clearSelection,
    handleMenuAction,
  };
};

export default useTableCopySelectionController;
