import React, { ReactNode, useCallback, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { App } from 'antd';
import { useToken } from '@nocobase/client';
import {
  DEFAULT_TABLE_COPY_SELECTION_CONFIG,
  TABLE_COPY_SELECTION_CLASSNAMES,
} from '../constants';
import { useTableCopySelectionController } from '../hooks';
import { useT } from '../locale';
import { TableCopySelectionConfig, TableCopySelectionMenuAction } from '../types';

const MENU_ACTIONS: Array<{
  action: TableCopySelectionMenuAction;
  titleKey: string;
  visible: (config: TableCopySelectionConfig) => boolean;
}> = [
  {
    action: 'copy',
    titleKey: 'Copy',
    visible: () => true,
  },
  {
    action: 'copyRow',
    titleKey: 'Copy row',
    visible: (config) => config.enableCopyRow,
  },
  {
    action: 'copyColumn',
    titleKey: 'Copy column',
    visible: (config) => config.enableCopyColumn,
  },
];

export const buildSelectionStyles = (token: any) => {
  return `
    .${TABLE_COPY_SELECTION_CLASSNAMES.container} .${TABLE_COPY_SELECTION_CLASSNAMES.selectedCell},
    .${TABLE_COPY_SELECTION_CLASSNAMES.container} .ant-table-tbody > tr:hover > td.${TABLE_COPY_SELECTION_CLASSNAMES.selectedCell},
    .${TABLE_COPY_SELECTION_CLASSNAMES.container} .ant-table-tbody > tr > td.ant-table-cell-row-hover.${TABLE_COPY_SELECTION_CLASSNAMES.selectedCell} {
      background: ${token.controlItemBgActive} !important;
    }

    .${TABLE_COPY_SELECTION_CLASSNAMES.container} .${TABLE_COPY_SELECTION_CLASSNAMES.activeCell},
    .${TABLE_COPY_SELECTION_CLASSNAMES.container} .ant-table-tbody > tr:hover > td.${TABLE_COPY_SELECTION_CLASSNAMES.activeCell},
    .${TABLE_COPY_SELECTION_CLASSNAMES.container} .ant-table-tbody > tr > td.ant-table-cell-row-hover.${TABLE_COPY_SELECTION_CLASSNAMES.activeCell} {
      background: ${token.colorPrimaryBg} !important;
      box-shadow: inset 0 0 0 1px ${token.colorPrimary} !important;
    }

    .${TABLE_COPY_SELECTION_CLASSNAMES.contextMenu} {
      position: fixed;
      min-width: 168px;
      padding: ${token.paddingXXS}px;
      border: 1px solid ${token.colorBorderSecondary};
      border-radius: ${token.borderRadiusLG}px;
      background: ${token.colorBgElevated};
      box-shadow: ${token.boxShadowSecondary};
    }

    .${TABLE_COPY_SELECTION_CLASSNAMES.contextMenu} button {
      width: 100%;
      border: 0;
      padding: ${token.paddingXS}px ${token.paddingSM}px;
      background: transparent;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-radius: ${token.borderRadius}px;
      cursor: pointer;
      text-align: left;
    }

    .${TABLE_COPY_SELECTION_CLASSNAMES.contextMenu} button:hover {
      background: ${token.controlItemBgHover};
    }

    .${TABLE_COPY_SELECTION_CLASSNAMES.contextMenu} .nb-table-copy-selection-shortcut {
      color: ${token.colorTextDescription};
      margin-left: ${token.marginSM}px;
    }
  `;
};

export interface TableCopySelectionProviderProps {
  children: ReactNode;
  config?: Partial<TableCopySelectionConfig>;
  dataVersion?: unknown;
  disabled?: boolean;
}

export const TableCopySelectionProvider = ({
  children,
  config: configProp,
  dataVersion,
  disabled = false,
}: TableCopySelectionProviderProps) => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const { token } = useToken();
  const { message } = App.useApp();
  const t = useT();
  const config = useMemo<TableCopySelectionConfig>(
    () => ({
      ...DEFAULT_TABLE_COPY_SELECTION_CONFIG,
      ...(configProp || {}),
    }),
    [configProp],
  );

  const handleCopySuccess = useCallback(() => {
    message.success(t('Copied'));
  }, [message, t]);

  const handleCopyError = useCallback(() => {
    message.error(t('Copy failed'));
  }, [message, t]);

  const handleEmptySelection = useCallback(() => {
    message.warning(t('No active selection'));
  }, [message, t]);

  const { contextMenu, menuRef, handleMenuAction } = useTableCopySelectionController({
    containerRef: wrapperRef,
    config,
    disabled: disabled || !config.enabled,
    dataVersion,
    onCopySuccess: handleCopySuccess,
    onCopyError: handleCopyError,
    onEmptySelection: handleEmptySelection,
  });

  return (
    <div ref={wrapperRef} className={TABLE_COPY_SELECTION_CLASSNAMES.container}>
      <style>{buildSelectionStyles(token)}</style>
      {children}
      {contextMenu.open && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={menuRef}
              className={TABLE_COPY_SELECTION_CLASSNAMES.contextMenu}
              style={{ left: contextMenu.x, top: contextMenu.y, zIndex: token.zIndexPopupBase + 10 }}
            >
              {MENU_ACTIONS.filter((item) => item.visible(config)).map((item) => (
                <button key={item.action} type={'button'} onClick={() => void handleMenuAction(item.action)}>
                  <span>{t(item.titleKey)}</span>
                  {item.action === 'copy' ? <span className={'nb-table-copy-selection-shortcut'}>Ctrl+C</span> : null}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
};

export default TableCopySelectionProvider;
