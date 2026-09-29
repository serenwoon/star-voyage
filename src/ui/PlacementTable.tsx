import type { Chart } from '../astro/chart';
import { houseOf } from '../astro/houses';
import { signOf } from '../astro/zodiac';
import { PLANETS } from '../content/planets';
import { SIGNS } from '../content/signs';
import { fmtDeg } from './DetailPanel';
import type { Selection } from '../wheel/Wheel';

export function PlacementTable({ chart, onSelect }: { chart: Chart; onSelect: (s: Selection) => void }) {
  const cusps = chart.houses?.cusps;
  return (
    <table className="placements">
      <thead><tr><th>천체</th><th>별자리</th><th>도수</th>{cusps && <th>하우스</th>}</tr></thead>
      <tbody>
        {chart.bodies.map((b) => {
          const pick = () => onSelect({ kind: 'body', id: b.id, ring: 'inner' });
          return (
          <tr key={b.id} className="pick" onClick={pick}>
            <td>
              <button type="button" className="link" onClick={(e) => { e.stopPropagation(); pick(); }}>
                {PLANETS[b.id].glyph} {PLANETS[b.id].ko}{b.retro && b.id !== 'node' ? ' R' : ''}
              </button>
            </td>
            <td>{SIGNS[signOf(b.lon)].ko}</td>
            <td>{fmtDeg(b.lon)}</td>
            {cusps && <td>{houseOf(b.lon, cusps)}</td>}
          </tr>
          );
        })}
        {chart.houses && (
          <>
            <tr><td>상승궁(ASC)</td><td>{SIGNS[signOf(chart.houses.asc)].ko}</td><td>{fmtDeg(chart.houses.asc)}</td><td>{houseOf(chart.houses.asc, chart.houses.cusps)}</td></tr>
            <tr><td>중천(MC)</td><td>{SIGNS[signOf(chart.houses.mc)].ko}</td><td>{fmtDeg(chart.houses.mc)}</td><td>{houseOf(chart.houses.mc, chart.houses.cusps)}</td></tr>
          </>
        )}
      </tbody>
    </table>
  );
}
