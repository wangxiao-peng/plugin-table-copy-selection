import { buildTableSnapshot, getSnapshotCellKey } from '../buildTableSnapshot';

describe('buildTableSnapshot', () => {
  it('builds rows, cells, and excludes selector and action columns', () => {
    document.body.innerHTML = `
      <div class=ant-table-wrapper>
        <div class=ant-table-header>
          <table>
            <thead>
              <tr>
                <th class=ant-table-selection-column></th>
                <th>Name</th>
                <th></th>
              </tr>
            </thead>
          </table>
        </div>
        <div class=ant-table-body>
          <table>
            <tbody class=ant-table-tbody>
              <tr data-row-key=1>
                <td class=ant-table-selection-column><input type=checkbox /></td>
                <td>Alice</td>
                <td><button type=button>View</button></td>
              </tr>
              <tr data-row-key=2>
                <td class=ant-table-selection-column><input type=checkbox /></td>
                <td>Bob</td>
                <td><button type=button>Delete</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;

    const snapshot = buildTableSnapshot(document.body, { excludeActionColumn: true });

    expect(snapshot.rows).toHaveLength(2);
    expect(snapshot.columns).toHaveLength(3);
    expect(snapshot.columns[0].copyable).toBe(false);
    expect(snapshot.columns[1].copyable).toBe(true);
    expect(snapshot.columns[2].copyable).toBe(false);
    expect(snapshot.cells.get(getSnapshotCellKey(1, 1))?.textContent).toContain('Bob');
  });
});
