import { DEFAULT_TABLE_COPY_SELECTION_CONFIG } from '../../constants';
import { CellCoordinate, SelectionRange } from '../../types';
import { buildTableSnapshot } from '../buildTableSnapshot';
import {
  serializeCell,
  serializeColumn,
  serializeColumns,
  serializeRow,
  serializeRows,
  serializeSelection,
} from '../serializeTableSelection';

describe('serializeTableSelection', () => {
  const config = {
    ...DEFAULT_TABLE_COPY_SELECTION_CONFIG,
    cellSeparator: '\t',
    rowSeparator: '\n',
  };

  const buildFixtureSnapshot = () => {
    document.body.innerHTML = `
      <div class=ant-table-wrapper>
        <div class=ant-table-header>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
              </tr>
            </thead>
          </table>
        </div>
        <div class=ant-table-body>
          <table>
            <tbody class=ant-table-tbody>
              <tr data-row-key=1>
                <td>Alice</td>
                <td>Admin</td>
              </tr>
              <tr data-row-key=2>
                <td>Bob</td>
                <td>User</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    return buildTableSnapshot(document.body, { excludeActionColumn: true });
  };

  it('serializes a cell, row, column, and rectangular selection', () => {
    const snapshot = buildFixtureSnapshot();
    const firstCell: CellCoordinate = { rowIndex: 0, colIndex: 0, rowKey: '1' };
    const secondColumn: CellCoordinate = { rowIndex: 0, colIndex: 1, rowKey: '1' };
    const selection: SelectionRange = {
      anchor: firstCell,
      focus: { rowIndex: 1, colIndex: 1, rowKey: '2' },
      startRow: 0,
      endRow: 1,
      startCol: 0,
      endCol: 1,
    };

    expect(serializeCell(snapshot, firstCell)).toBe('Alice');
    expect(serializeRow(snapshot, firstCell, config)).toBe('Alice\tAdmin');
    expect(serializeColumn(snapshot, secondColumn, config)).toBe('Admin\nUser');
    expect(serializeSelection(snapshot, selection, config)).toBe('Alice\tAdmin\nBob\tUser');
  });

  it('serializes complete rows and columns covered by the selection', () => {
    document.body.innerHTML = `
      <div class=ant-table-wrapper>
        <div class=ant-table-header>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Team</th>
              </tr>
            </thead>
          </table>
        </div>
        <div class=ant-table-body>
          <table>
            <tbody class=ant-table-tbody>
              <tr data-row-key=1>
                <td>Alice</td>
                <td>Admin</td>
                <td>Alpha</td>
              </tr>
              <tr data-row-key=2>
                <td>Bob</td>
                <td>User</td>
                <td>Beta</td>
              </tr>
              <tr data-row-key=3>
                <td>Carol</td>
                <td>Guest</td>
                <td>Gamma</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    const snapshot = buildTableSnapshot(document.body, { excludeActionColumn: true });
    const selection: SelectionRange = {
      anchor: { rowIndex: 0, colIndex: 0, rowKey: '1' },
      focus: { rowIndex: 1, colIndex: 1, rowKey: '2' },
      startRow: 0,
      endRow: 1,
      startCol: 0,
      endCol: 1,
    };

    expect(serializeRows(snapshot, selection, config)).toBe('Alice\tAdmin\tAlpha\nBob\tUser\tBeta');
    expect(serializeColumns(snapshot, selection, config)).toBe('Alice\tAdmin\nBob\tUser\nCarol\tGuest');
  });
});
