import { buildSelectionStyles } from '../TableCopySelectionProvider';

describe('TableCopySelectionProvider styles', () => {
  const token = {
    controlItemBgActive: '#selected',
    colorPrimaryBg: '#active',
    colorPrimary: '#primary',
    paddingXXS: 4,
    paddingXS: 8,
    paddingSM: 12,
    colorBorderSecondary: '#border',
    borderRadiusLG: 8,
    colorBgElevated: '#surface',
    boxShadowSecondary: '0 0 4px rgba(0, 0, 0, 0.1)',
    borderRadius: 4,
    controlItemBgHover: '#hover',
    colorTextDescription: '#description',
    marginSM: 8,
  };

  it('keeps selected cells visible when Ant table row hover is active', () => {
    const styles = buildSelectionStyles(token);

    expect(styles).toContain(
      '.nb-table-copy-selection .ant-table-tbody > tr:hover > td.nb-table-copy-selection-selected-cell',
    );
    expect(styles).toContain(
      '.nb-table-copy-selection .ant-table-tbody > tr > td.ant-table-cell-row-hover.nb-table-copy-selection-selected-cell',
    );
    expect(styles).toContain(
      '.nb-table-copy-selection .ant-table-tbody > tr > td.ant-table-cell-row-hover.nb-table-copy-selection-active-cell',
    );
  });
});
