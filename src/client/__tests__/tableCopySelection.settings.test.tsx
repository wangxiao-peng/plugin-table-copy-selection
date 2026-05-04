import {
  buildTableCopySelectionSchemaPatch,
  findTableSchema,
  getTableCopySelectionConfig,
} from '../settings/tableCopySelectionSettings';

describe('tableCopySelectionSettings helpers', () => {
  it('finds nested table schema and builds enable patch', () => {
    const fieldSchema = {
      type: 'void',
      properties: {
        block: {
          type: 'void',
          properties: {
            table: {
              type: 'void',
              'x-uid': 'table-uid',
              'x-component': 'TableV2',
              'x-component-props': {
                tableCopySelection: {
                  enabled: false,
                  enableContextMenu: false,
                },
                size: 'small',
              },
            },
          },
        },
      },
    };

    const tableSchema = findTableSchema(fieldSchema);
    expect(tableSchema?.['x-uid']).toBe('table-uid');
    expect(getTableCopySelectionConfig(tableSchema).enableContextMenu).toBe(false);

    const patch = buildTableCopySelectionSchemaPatch(tableSchema, {
      enabled: true,
      enableContextMenu: true,
    });

    expect(patch['x-component']).toBe('TableCopySelectionTable');
    expect(patch['x-component-props'].size).toBe('small');
    expect(patch['x-component-props'].tableCopySelection.enabled).toBe(true);
    expect(patch['x-component-props'].tableCopySelection.enableContextMenu).toBe(true);
  });
});
