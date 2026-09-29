import { Link, useParams } from 'react-router';
import { SIGN_IDS, ELEMENT, MODALITY } from '../astro/zodiac';
import { BODY_IDS } from '../astro/bodies';
import { ASPECT_TYPES } from '../astro/aspects';
import { SIGNS, ELEMENT_KO, MODALITY_KO } from '../content/signs';
import { PLANETS } from '../content/planets';
import { HOUSES } from '../content/houses';
import { ASPECTS } from '../content/aspects';
import { NATAL } from '../content/natal';

export function LearnIndex() {
  return (
    <div className="learn">
      <h1>배우기</h1>
      <h2>12별자리</h2>
      <div className="cards">{SIGN_IDS.map((id) => <Link key={id} to={`/learn/sign/${id}`} className="card">{SIGNS[id].glyph} {SIGNS[id].ko}</Link>)}</div>
      <h2>행성</h2>
      <div className="cards">{BODY_IDS.map((id) => <Link key={id} to={`/learn/planet/${id}`} className="card">{PLANETS[id].glyph} {PLANETS[id].ko}</Link>)}</div>
      <h2>하우스</h2>
      <div className="cards">{HOUSES.map((h) => <Link key={h.n} to={`/learn/house/${h.n}`} className="card">{h.n} · {h.area}</Link>)}</div>
      <h2>애스펙트</h2>
      <div className="cards">{ASPECT_TYPES.map((t) => <Link key={t} to={`/learn/aspect/${t}`} className="card">{ASPECTS[t].glyph} {ASPECTS[t].ko}</Link>)}</div>
    </div>
  );
}

export function LearnDetail() {
  const { kind, id = '' } = useParams();
  let title = '';
  let sub = '';
  let paras: string[] = [];
  if (kind === 'sign' && Object.hasOwn(SIGNS, id)) {
    const s = SIGNS[id as keyof typeof SIGNS];
    title = `${s.glyph} ${s.ko}`;
    sub = `${ELEMENT_KO[ELEMENT[s.id]]} · ${MODALITY_KO[MODALITY[s.id]]} · 지배 행성 ${PLANETS[s.ruler].ko} · ${s.keywords.join('·')}`;
    paras = [s.body, `태양 ${s.ko}: ${NATAL.sun[s.id]}`, `달 ${s.ko}: ${NATAL.moon[s.id]}`, `상승궁 ${s.ko}: ${NATAL.asc[s.id]}`];
  } else if (kind === 'planet' && Object.hasOwn(PLANETS, id)) {
    const p = PLANETS[id as keyof typeof PLANETS];
    title = `${p.glyph} ${p.ko}`; sub = p.theme; paras = [p.body];
  } else if (kind === 'house' && HOUSES[Number(id) - 1]) {
    const h = HOUSES[Number(id) - 1];
    title = `${h.n}하우스`; sub = h.area; paras = [h.body];
  } else if (kind === 'aspect' && Object.hasOwn(ASPECTS, id)) {
    const a = ASPECTS[id as keyof typeof ASPECTS];
    title = `${a.glyph} ${a.ko} (${a.angle}°)`; sub = a.phrase; paras = [a.body];
  } else {
    return <p>찾는 항목이 없습니다. <Link to="/learn">배우기로 돌아가기</Link></p>;
  }
  return (
    <article className="learn">
      <p><Link to="/learn">← 배우기</Link></p>
      <h1>{title}</h1>
      <p className="keywords">{sub}</p>
      {paras.map((t) => <p key={t}>{t}</p>)}
    </article>
  );
}
