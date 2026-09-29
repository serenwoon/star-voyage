import { useEffect, useMemo, useRef, type KeyboardEvent } from 'react';
import { select } from 'd3-selection';
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom';
import 'd3-transition';
import type { BodyId, BodyPos } from '../astro/bodies';
import type { Houses } from '../astro/houses';
import type { AspectType } from '../astro/aspects';
import { ELEMENT, SIGN_IDS, type SignId } from '../astro/zodiac';
import { norm } from '../astro/angles';
import { SIGNS } from '../content/signs';
import { PLANETS } from '../content/planets';
import { ASPECTS } from '../content/aspects';
import { sectorPath, spread, toXY } from './geometry';
import './wheel.css';

export type Selection =
  | { kind: 'sign'; id: SignId }
  | { kind: 'house'; n: number }
  | { kind: 'body'; id: BodyId; ring: 'inner' | 'outer' }
  | { kind: 'aspect'; index: number };
export type AspectLine = { lonA: number; lonB: number; type: AspectType };

type Props = {
  bodies: BodyPos[];
  houses: Houses | null;
  outer?: BodyPos[];
  lines: AspectLine[];
  selection: Selection | null;
  onSelect: (s: Selection | null) => void;
  label: string;
};

const Z_OUT = 300;
const Z_IN = 262;

export function Wheel({ bodies, houses, outer, lines, selection, onSelect, label }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gRef = useRef<SVGGElement>(null);
  const zRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);
  const asc = houses?.asc ?? 0;
  const two = !!outer;
  const rInner = two ? 190 : 222;
  const rOuter = 242;
  const rAspect = two ? 125 : 150;

  const innerShown = useMemo(() => spread(bodies.map((b) => b.lon), 7), [bodies]);
  const outerShown = useMemo(() => (outer ? spread(outer.map((b) => b.lon), 7) : []), [outer]);

  useEffect(() => {
    const svg = select(svgRef.current!);
    const z = zoom<SVGSVGElement, unknown>()
      .scaleExtent([1, 4])
      .on('zoom', (e) => gRef.current?.setAttribute('transform', e.transform.toString()));
    svg.call(z);
    zRef.current = z;
    return () => { svg.interrupt(); svg.on('.zoom', null); };
  }, []);

  const focusPoint = useMemo((): [number, number] | null => {
    if (!selection) return null;
    if (selection.kind === 'sign') return toXY(SIGN_IDS.indexOf(selection.id) * 30 + 15, (Z_IN + Z_OUT) / 2, asc);
    if (selection.kind === 'house' && houses) {
      const s = houses.cusps[selection.n - 1];
      const e = houses.cusps[selection.n % 12];
      return toXY(s + norm(e - s) / 2, rAspect + 40, asc);
    }
    if (selection.kind === 'body') {
      const list = selection.ring === 'inner' ? bodies : outer ?? [];
      const shown = selection.ring === 'inner' ? innerShown : outerShown;
      const i = list.findIndex((b) => b.id === selection.id);
      return i < 0 ? null : toXY(shown[i], selection.ring === 'inner' ? rInner : rOuter, asc);
    }
    return null;
  }, [selection, asc, houses, bodies, outer, innerShown, outerShown, rAspect, rInner]);

  useEffect(() => {
    const z = zRef.current;
    if (!z) return;
    const svg = select(svgRef.current!);
    const k = 2.2;
    const t = focusPoint ? zoomIdentity.translate(-focusPoint[0] * k, -focusPoint[1] * k).scale(k) : zoomIdentity;
    svg.transition().duration(600).call(z.transform, t);
  }, [focusPoint]);

  // 휠의 각 요소를 키보드·화면 낭독기로도 고를 수 있게 하는 공통 속성
  const pick = (s: Selection, name: string) => ({
    tabIndex: 0,
    role: 'button',
    'aria-label': name,
    'aria-pressed': isSel(s),
    onClick: () => onSelect(s),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(s); }
    },
  });

  const isSel = (s: Selection) => {
    const c = selection;
    if (!c || c.kind !== s.kind) return false;
    switch (s.kind) {
      case 'sign': return c.kind === 'sign' && c.id === s.id;
      case 'house': return c.kind === 'house' && c.n === s.n;
      case 'body': return c.kind === 'body' && c.id === s.id && c.ring === s.ring;
      case 'aspect': return c.kind === 'aspect' && c.index === s.index;
    }
  };

  return (
    <div className="wheel">
      <svg ref={svgRef} viewBox="-320 -320 640 640" role="group" aria-label={label}>
        <g ref={gRef}>
          {SIGN_IDS.map((id, i) => {
            const sel: Selection = { kind: 'sign', id };
            const [tx, ty] = toXY(i * 30 + 15, (Z_IN + Z_OUT) / 2, asc);
            return (
              <g key={id} className={`sign ${ELEMENT[id]} ${isSel(sel) ? 'on' : ''}`} {...pick(sel, SIGNS[id].ko)}>
                <path d={sectorPath(Z_IN, Z_OUT, i * 30, i * 30 + 30, asc)} />
                <text x={tx} y={ty}>{SIGNS[id].glyph}</text>
              </g>
            );
          })}
          <circle r={rAspect} className="aspect-ring" />
          {houses?.cusps.map((c, i) => {
            const [x0, y0] = toXY(c, rAspect, asc);
            const [x1, y1] = toXY(c, Z_IN, asc);
            const next = houses.cusps[(i + 1) % 12];
            const [nx, ny] = toXY(c + norm(next - c) / 2, rAspect + 14, asc);
            const sel: Selection = { kind: 'house', n: i + 1 };
            // 사분면 하우스(Placidus)에서만 1·4·7·10 커스프가 곧 각도다. 홀사인 커스프는 별자리 경계일 뿐이다
            const angle = houses.system === 'placidus' && (i === 0 || i === 3 || i === 6 || i === 9);
            return (
              <g key={i} className={`house ${isSel(sel) ? 'on' : ''}`} {...pick(sel, `${i + 1}하우스`)}>
                <path d={sectorPath(rAspect, Z_IN, c, c + norm(next - c), asc)} className="hit" />
                <line x1={x0} y1={y0} x2={x1} y2={y1} className={angle ? 'angle' : ''} />
                <text x={nx} y={ny}>{i + 1}</text>
              </g>
            );
          })}
          {houses && [
            { lon: houses.asc, tag: 'ASC' }, { lon: houses.asc + 180, tag: null },
            { lon: houses.mc, tag: 'MC' }, { lon: houses.mc + 180, tag: null },
          ].map(({ lon, tag }, i) => {
            const [x0, y0] = toXY(lon, rAspect, asc);
            const [x1, y1] = toXY(lon, Z_IN, asc);
            const [lx, ly] = toXY(lon, Z_OUT + 11, asc);
            return (
              <g key={`axis-${i}`} className="axis" aria-hidden="true">
                <line x1={x0} y1={y0} x2={x1} y2={y1} />
                {tag && <text x={lx} y={ly}>{tag}</text>}
              </g>
            );
          })}
          {lines.map((l, i) => {
            const [x0, y0] = toXY(l.lonA, rAspect, asc);
            const [x1, y1] = toXY(l.lonB, rAspect, asc);
            const sel: Selection = { kind: 'aspect', index: i };
            return (
              <line key={i} x1={x0} y1={y0} x2={x1} y2={y1}
                className={`aspect ${ASPECTS[l.type].nature} ${isSel(sel) ? 'on' : ''}`}
                {...pick(sel, `애스펙트 ${i + 1}: ${ASPECTS[l.type].ko}`)} />
            );
          })}
          {[{ list: bodies, shown: innerShown, r: rInner, ring: 'inner' as const },
            ...(outer ? [{ list: outer, shown: outerShown, r: rOuter, ring: 'outer' as const }] : [])]
            .map(({ list, shown, r, ring }) => list.map((b, i) => {
              const [x, y] = toXY(shown[i], r, asc);
              const [tx, ty] = toXY(b.lon, ring === 'inner' ? rAspect : Z_IN, asc);
              const sel: Selection = { kind: 'body', id: b.id, ring };
              return (
                <g key={`${ring}-${b.id}`} className={`body ${ring} ${isSel(sel) ? 'on' : ''}`}
                  {...pick(sel, `${two ? (ring === 'inner' ? '안쪽 ' : '바깥 ') : ''}${PLANETS[b.id].ko}${b.retro && b.id !== 'node' ? ' 역행' : ''}`)}>
                  <line x1={tx} y1={ty} x2={x} y2={y} className="tick" />
                  <circle cx={x} cy={y} r={13} />
                  <text x={x} y={y}>{PLANETS[b.id].glyph}</text>
                  {b.retro && b.id !== 'node' && <text x={x + 12} y={y + 11} className="retro">R</text>}
                </g>
              );
            }))}
        </g>
      </svg>
      <button type="button" className="wheel-reset" onClick={() => onSelect(null)}>전체 보기</button>
    </div>
  );
}
