import { TableCopySelectionConfig } from '../types';

export const TABLE_COPY_SELECTION_FLOW_KEY = 'tableCopySelectionSettings';
export const TABLE_COPY_SELECTION_FLOW_STEP_KEY = 'tableCopySelection';

export type TableCopySelectionFlowParams = Partial<TableCopySelectionConfig>;

export const normalizeTableCopySelectionParams = (
  params?: TableCopySelectionFlowParams | null,
): Partial<TableCopySelectionConfig> => ({
  ...(params || {}),
});
