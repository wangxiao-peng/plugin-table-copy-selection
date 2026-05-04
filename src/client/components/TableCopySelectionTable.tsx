import React, { useMemo } from 'react';
import { TableV2, useDesignable, withDynamicSchemaProps } from '@nocobase/client';
import {
  DEFAULT_TABLE_COPY_SELECTION_CONFIG,
  TABLE_COPY_SELECTION_CONFIG_KEY,
} from '../constants';
import { TableCopySelectionConfig } from '../types';
import { TableCopySelectionProvider } from './TableCopySelectionProvider';

export const TableCopySelectionTable = withDynamicSchemaProps((props) => {
  const { designable } = useDesignable();
  const config = useMemo<TableCopySelectionConfig>(
    () => ({
      ...DEFAULT_TABLE_COPY_SELECTION_CONFIG,
      ...(props?.[TABLE_COPY_SELECTION_CONFIG_KEY] || {}),
    }),
    [props?.[TABLE_COPY_SELECTION_CONFIG_KEY]],
  );
  const disabled = designable || !config.enabled;

  return (
    <TableCopySelectionProvider config={config} disabled={disabled} dataVersion={props?.value}>
      <TableV2 {...props} />
    </TableCopySelectionProvider>
  );
});

TableCopySelectionTable.displayName = 'TableCopySelectionTable';

export default TableCopySelectionTable;

