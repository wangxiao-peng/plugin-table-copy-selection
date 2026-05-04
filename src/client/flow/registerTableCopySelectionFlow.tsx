import React from 'react';
import { TableBlockModel } from '@nocobase/client';
import { tExpr } from '../locale';
import { TABLE_COPY_SELECTION_CONFIG_KEY } from '../constants';
import { TableCopySelectionConfig } from '../types';
import { TableCopySelectionProvider } from '../components';
import {
  TABLE_COPY_SELECTION_FLOW_KEY,
  TABLE_COPY_SELECTION_FLOW_STEP_KEY,
  normalizeTableCopySelectionParams,
} from './constants';

const renderComponent = TableBlockModel.prototype.renderComponent;

const FlowTableCopySelectionRenderer = ({ model, children }: { model: TableBlockModel; children: React.ReactNode }) => {
  const params = normalizeTableCopySelectionParams(
    model.getStepParams(TABLE_COPY_SELECTION_FLOW_KEY, TABLE_COPY_SELECTION_FLOW_STEP_KEY),
  );
  const config = params as Partial<TableCopySelectionConfig>;
  const disabled = config.enabled === false;

  return (
    <TableCopySelectionProvider config={config} disabled={disabled}>
      {children}
    </TableCopySelectionProvider>
  );
};

const registerFlowSettings = () => {
  TableBlockModel.registerFlow({
    key: TABLE_COPY_SELECTION_FLOW_KEY,
    title: tExpr('Table copy selection'),
    divider: 'top',
    defaultParams: {
      [TABLE_COPY_SELECTION_FLOW_STEP_KEY]: {
        enabled: true,
        enableSelection: true,
        enableContextMenu: true,
        enableCopyRow: true,
        enableCopyColumn: true,
        excludeActionColumn: true,
        cellSeparator: '\t',
        rowSeparator: '\n',
        clearOnEsc: true,
      },
    },
    steps: {
      [TABLE_COPY_SELECTION_FLOW_STEP_KEY]: {
        title: tExpr('Enable table copy selection'),
        uiMode: {
          type: 'switch',
          key: 'enabled',
        },
        defaultParams: {
          enabled: true,
        },
        handler(ctx, params) {
          ctx.model.setProps(TABLE_COPY_SELECTION_CONFIG_KEY, params);
        },
      },
    },
  });
};

const patchTableRender = () => {
  if ((TableBlockModel.prototype.renderComponent as any).__tableCopySelectionPatched) {
    return;
  }

  const patchedRenderComponent = function tableCopySelectionRenderComponent(this: TableBlockModel) {
    return <FlowTableCopySelectionRenderer model={this}>{renderComponent.call(this)}</FlowTableCopySelectionRenderer>;
  };

  (patchedRenderComponent as any).__tableCopySelectionPatched = true;
  TableBlockModel.prototype.renderComponent = patchedRenderComponent;
};

export const registerTableCopySelectionFlow = () => {
  registerFlowSettings();
  patchTableRender();
};



