import { extractCellText } from '../extractCellText';

describe('extractCellText', () => {
  it('normalizes nested visible text and skips hidden content', () => {
    document.body.innerHTML = `
      <table>
        <tbody>
          <tr>
            <td id=target>
              Alpha
              <span>Beta</span>
              <span style=display:none>Hidden</span>
              <span aria-hidden=true>Ignore me</span>
              <br />
              Gamma
            </td>
          </tr>
        </tbody>
      </table>
    `;

    const cell = document.getElementById('target');
    expect(extractCellText(cell)).toBe('Alpha Beta Gamma');
  });
});
