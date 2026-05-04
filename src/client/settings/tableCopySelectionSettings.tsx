import { useFieldSchema } from '@formily/react';
import { SchemaSettingsItemType, useDesignable } from '@nocobase/client';
import { useTranslation } from 'react-i18next';
import {
  DEFAULT_TABLE_COPY_SELECTION_CONFIG,
  TABLE_COPY_SELECTION_COMPONENT_NAME,
  TABLE_COPY_SELECTION_CONFIG_KEY,
} from '../constants';
import { NAMESPACE } from '../locale';
import { TableCopySelectionConfig } from '../types';

const TABLE_COMPONENT_NAMES = new Set(['TableV2', TABLE_COPY_SELECTION_COMPONENT_NAME]);

export const findTableSchema = (schema: any): any => {
  if (!schema) {
    return null;
  }

  if (TABLE_COMPONENT_NAMES.has(schema['x-component'])) {
    return schema;
  }

  if (schema.properties) {
    for (const key of Object.keys(schema.properties)) {
      const result = findTableSchema(schema.properties[key]);
      if (result) {
        return result;
      }
    }
  }

  if (schema.items) {
    return findTableSchema(schema.items);
  }

  return null;
};

const getTableSchema = () => {
  const fieldSchema = useFieldSchema();
  return findTableSchema(fieldSchema);
};

export const getTableCopySelectionConfig = (tableSchema: any): TableCopySelectionConfig => {
  return {
    ...DEFAULT_TABLE_COPY_SELECTION_CONFIG,
    ...(tableSchema?.['x-component-props']?.[TABLE_COPY_SELECTION_CONFIG_KEY] || {}),
  };
};

export const buildTableCopySelectionSchemaPatch = (tableSchema: any, patch: Partial<TableCopySelectionConfig>) => {
  const nextConfig = {
    ...getTableCopySelectionConfig(tableSchema),
    ...patch,
  };

  return {
    'x-uid': tableSchema['x-uid'],
    'x-component': nextConfig.enabled ? TABLE_COPY_SELECTION_COMPONENT_NAME : 'TableV2',
    'x-component-props': {
      ...(tableSchema?.['x-component-props'] || {}),
      [TABLE_COPY_SELECTION_CONFIG_KEY]: nextConfig,
    },
  };
};

const usePatchTableSchema = () => {
  const tableSchema = getTableSchema();
  const { dn } = useDesignable();

  return async (patch: Partial<TableCopySelectionConfig>) => {
    if (!tableSchema) {
      return;
    }

    const nextConfig = {
      ...getTableCopySelectionConfig(tableSchema),
      ...patch,
    };

    await dn.emit('patch', {
      schema: {
        ...buildTableCopySelectionSchemaPatch(tableSchema, nextConfig),
      },
    });

    dn.refresh();
  };
};

const createSwitchItem = (
  name: string,
  titleKey: string,
  key: keyof TableCopySelectionConfig,
  sort: number,
  useVisible?: () => boolean,
): SchemaSettingsItemType => ({
  name,
  type: 'switch',
  sort,
  useVisible,
  useComponentProps() {
    const { t } = useTranslation(NAMESPACE);
    const tableSchema = getTableSchema();
    const patchTableSchema = usePatchTableSchema();
    const config = tableSchema ? getTableCopySelectionConfig(tableSchema) : DEFAULT_TABLE_COPY_SELECTION_CONFIG;

    return {
      title: t(titleKey),
      checked: tableSchema ? !!config[key] : false,
      onChange: async (checked) => {
        await patchTableSchema({ [key]: checked } as Partial<TableCopySelectionConfig>);
      },
    };
  },
});

const createSelectItem = (
  name: string,
  titleKey: string,
  key: keyof Pick<TableCopySelectionConfig, 'cellSeparator' | 'rowSeparator'>,
  options: Array<{ label: string; value: string }>,
  sort: number,
  useVisible?: () => boolean,
): SchemaSettingsItemType => ({
  name,
  type: 'select',
  sort,
  useVisible,
  useComponentProps() {
    const { t } = useTranslation(NAMESPACE);
    const tableSchema = getTableSchema();
    const patchTableSchema = usePatchTableSchema();
    const config = tableSchema ? getTableCopySelectionConfig(tableSchema) : DEFAULT_TABLE_COPY_SELECTION_CONFIG;

    return {
      title: t(titleKey),
      value: config[key],
      options: options.map((option) => ({
        label: option.label,
        value: option.value,
      })),
      onChange: async (value) => {
        await patchTableSchema({ [key]: value } as Partial<TableCopySelectionConfig>);
      },
    };
  },
});

const useFeatureVisible = () => {
  const tableSchema = getTableSchema();
  return !!tableSchema && !!getTableCopySelectionConfig(tableSchema).enabled;
};

export const tableCopySelectionEnableSetting = createSwitchItem(
  'tableCopySelectionEnable',
  'Enable table copy selection',
  'enabled',
  6400,
);

export const tableCopySelectionSelectionSetting = createSwitchItem(
  'tableCopySelectionEnableSelection',
  'Enable free selection',
  'enableSelection',
  6401,
  useFeatureVisible,
);

export const tableCopySelectionContextMenuSetting = createSwitchItem(
  'tableCopySelectionEnableContextMenu',
  'Enable context menu',
  'enableContextMenu',
  6402,
  useFeatureVisible,
);

export const tableCopySelectionCopyRowSetting = createSwitchItem(
  'tableCopySelectionEnableCopyRow',
  'Enable copy row',
  'enableCopyRow',
  6403,
  useFeatureVisible,
);

export const tableCopySelectionCopyColumnSetting = createSwitchItem(
  'tableCopySelectionEnableCopyColumn',
  'Enable copy column',
  'enableCopyColumn',
  6404,
  useFeatureVisible,
);

export const tableCopySelectionExcludeActionSetting = createSwitchItem(
  'tableCopySelectionExcludeActionColumn',
  'Exclude action column',
  'excludeActionColumn',
  6405,
  useFeatureVisible,
);

export const tableCopySelectionCellSeparatorSetting = createSelectItem(
  'tableCopySelectionCellSeparator',
  'Cell separator',
  'cellSeparator',
  [
    { label: 'Tab', value: '\t' },
    { label: 'Comma', value: ',' },
    { label: 'Semicolon', value: ';' },
  ],
  6406,
  useFeatureVisible,
);

export const tableCopySelectionRowSeparatorSetting = createSelectItem(
  'tableCopySelectionRowSeparator',
  'Row separator',
  'rowSeparator',
  [
    { label: 'LF', value: '\n' },
    { label: 'CRLF', value: '\r\n' },
  ],
  6407,
  useFeatureVisible,
);

export const tableCopySelectionEscSetting = createSwitchItem(
  'tableCopySelectionClearOnEsc',
  'Clear selection on Esc',
  'clearOnEsc',
  6408,
  useFeatureVisible,
);

export const tableCopySelectionSettings = [
  tableCopySelectionEnableSetting,
  tableCopySelectionSelectionSetting,
  tableCopySelectionContextMenuSetting,
  tableCopySelectionCopyRowSetting,
  tableCopySelectionCopyColumnSetting,
  tableCopySelectionExcludeActionSetting,
  tableCopySelectionCellSeparatorSetting,
  tableCopySelectionRowSeparatorSetting,
  tableCopySelectionEscSetting,
];
