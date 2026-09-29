import { Link } from 'react-router';
import type { Chart } from '../astro/chart';
import type { Aspect } from '../astro/aspects';
import type { BodyPos } from '../astro/bodies';
import { houseOf } from '../astro/houses';
import { degInSign, signOf } from '../astro/zodiac';
import type { Selection } from '../wheel/Wheel';
import { SIGNS } from '../content/signs';
import { PLANETS } from '../content/planets';
import { HOUSES } from '../content/houses';
import { ASPECTS } from '../content/aspects';
import { ascText, aspectText, placementText, type AspectContext } from '../content/interpret';

type Props = {
  chart: Chart;
  outer?: BodyPos[];
  aspects: Aspect[];
  ctx: AspectContext;
  selection: Selection | null;
};

export const fmtDeg = (lon: number) => {
  const d = degInSign(lon);
  return `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`;
};

export function DetailPanel({ chart, outer, aspects, ctx, selection }: Props) {
  if (!selection) {
    return (
      <aside className="panel">
        <h2>휠을 눌러 보세요</h2>
        <p>별자리 칸, 하우스 번호, 행성 기호, 애스펙트 선을 누르면 그 자리로 확대해 들어가고 여기에 해설이 열립니다.</p>
        {chart.houses && <p className="muted">{ascText(signOf(chart.houses.asc))[1]}</p>}
      </aside>
    );
  }
  const cusps = chart.houses?.cusps ?? null;

  if (selection.kind === 'sign') {
    const s = SIGNS[selection.id];
    const here = chart.bodies.filter((b) => signOf(b.lon) === selection.id);
    return (
      <aside className="panel">
        <h2>{s.glyph} {s.ko} <small>{s.latin}</small></h2>
        <p className="keywords">{s.keywords.join(' · ')}</p>
        <p>{s.body}</p>
        {here.length > 0 && <p>이 칸에 있는 천체: {here.map((b) => PLANETS[b.id].ko).join(', ')}</p>}
        {chart.houses && signOf(chart.houses.asc) === selection.id && ascText(selection.id).map((t) => <p key={t}>{t}</p>)}
        <Link to={`/learn/sign/${s.id}`}>사전에서 더 보기</Link>
      </aside>
    );
  }

  if (selection.kind === 'house') {
    const h = HOUSES[selection.n - 1];
    if (!h) return null;
    const here = cusps ? chart.bodies.filter((b) => houseOf(b.lon, cusps) === selection.n) : [];
    return (
      <aside className="panel">
        <h2>{h.n}하우스 <small>{h.area}</small></h2>
        <p>{h.body}</p>
        {cusps && <p className="muted">시작점: {SIGNS[signOf(cusps[h.n - 1])].ko} {fmtDeg(cusps[h.n - 1])}</p>}
        <p>{here.length ? `이 하우스의 천체: ${here.map((b) => PLANETS[b.id].ko).join(', ')}` : '비어 있는 하우스입니다. 비어 있어도 시작점 별자리와 그 지배 행성이 이 영역을 이끕니다.'}</p>
        <Link to={`/learn/house/${h.n}`}>사전에서 더 보기</Link>
      </aside>
    );
  }

  if (selection.kind === 'body') {
    const list = selection.ring === 'inner' ? chart.bodies : outer ?? [];
    const b = list.find((x) => x.id === selection.id);
    if (!b) return null;
    const p = PLANETS[b.id];
    const sign = signOf(b.lon);
    const house = cusps ? houseOf(b.lon, cusps) : null;
    const pool = ctx.mode === 'natal' ? chart.aspects : aspects;
    const related = pool.filter((a) =>
      selection.ring === 'outer' ? a.a === b.id : ctx.mode === 'natal' ? a.a === b.id || a.b === b.id : a.b === b.id);
    const who = selection.ring === 'outer' ? (ctx.mode === 'transit' ? '지금 하늘의 ' : ctx.mode === 'synastry' ? `${ctx.nameB}님의 ` : '') : '';
    return (
      <aside className="panel">
        <h2>{p.glyph} {who}{p.ko} <small>{SIGNS[sign].ko} {fmtDeg(b.lon)}{b.retro && b.id !== 'node' ? ' · 역행' : ''}</small></h2>
        {placementText(b.id, sign, house).map((t) => <p key={t}>{t}</p>)}
        {related.length > 0 && (
          <ul className="aspect-list">{related.map((a, i) => <li key={i}>{aspectText(a, ctx)}</li>)}</ul>
        )}
        <Link to={`/learn/planet/${p.id}`}>사전에서 더 보기</Link>
      </aside>
    );
  }

  const a = aspects[selection.index];
  if (!a) return null;
  const k = ASPECTS[a.type];
  return (
    <aside className="panel">
      <h2>{k.glyph} {k.ko} <small>{k.angle}°</small></h2>
      <p>{aspectText(a, ctx)}</p>
      <p>{k.body}</p>
      <Link to={`/learn/aspect/${k.id}`}>사전에서 더 보기</Link>
    </aside>
  );
}
