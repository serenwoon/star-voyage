import { useEffect, useMemo, useState } from 'react';
import { Navigate } from 'react-router';
import { bodyPositions } from '../astro/bodies';
import { chartPoints, pointLon } from '../astro/chart';
import { crossAspects } from '../astro/aspects';
import { toUtc } from '../astro/time';
import { useProfiles } from '../lib/ProfileContext';
import { profileChart } from '../lib/profileChart';
import { Wheel, type Selection } from '../wheel/Wheel';
import { DetailPanel } from '../ui/DetailPanel';
import { aspectText } from '../content/interpret';
import { PanelSlot } from '../ui/PanelSlot';

const TRANSIT = { mode: 'transit' } as const;

const localNow = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export function TransitPage() {
  const { current, system } = useProfiles();
  const [when, setWhen] = useState(localNow);
  const [sel, setSel] = useState<Selection | null>(null);
  useEffect(() => { setSel(null); }, [when, current?.id, system]);
  const natal = useMemo(() => (current ? profileChart(current, system) : null), [current, system]);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const skyRes = useMemo(() => {
    const [date, time] = when.split('T');
    const r = toUtc(date, time, tz);
    return { sky: bodyPositions(r.utc), status: r.status };
  }, [when, tz]);
  const sky = skyRes.sky;
  const aspects = useMemo(
    () => (natal ? crossAspects(sky.map((b) => ({ id: b.id, lon: b.lon })), chartPoints(natal)) : []),
    [sky, natal],
  );
  const lines = useMemo(
    () => (natal ? aspects.map((a) => ({ lonA: sky.find((b) => b.id === a.a)!.lon, lonB: pointLon(natal, a.b), type: a.type })) : []),
    [aspects, sky, natal],
  );
  if (!current || !natal) return <Navigate to="/" replace />;

  return (
    <div className="split stack">
      <section className="stack-main">
        <h1>{current.name}님의 트랜짓</h1>
        <label className="system">날짜·시각
          <input type="datetime-local" min="1900-01-01T00:00" max="2100-12-31T23:59" value={when} onChange={(e) => e.target.value && setWhen(e.target.value)} />
          <button type="button" onClick={() => setWhen(localNow())}>지금</button>
        </label>
        {skyRes.status === 'gap' && <p className="warn">서머타임 전환으로 존재하지 않는 시각이라 전환 전 시간으로 계산했습니다.</p>}
        {skyRes.status === 'overlap' && <p className="warn">서머타임 종료로 두 번 있는 시각이라 앞쪽 시각으로 계산했습니다.</p>}
        <p className="muted">바깥 점선 고리가 {tz} 기준 이 시각의 하늘입니다. orb 3° 이내(육분 2°)만 보여 줍니다.</p>
        <Wheel bodies={natal.bodies} houses={natal.houses} outer={sky} lines={lines} selection={sel} onSelect={setSel} label="트랜짓 차트" />
      </section>
      <PanelSlot selection={sel}>
        <DetailPanel chart={natal} outer={sky} aspects={aspects} ctx={TRANSIT} selection={sel} />
      </PanelSlot>
      <section className="stack-rest">
        <h2>지금 걸린 애스펙트 {aspects.length}개</h2>
        <ol className="aspect-list">
          {aspects.map((a, i) => (
            <li key={i}><button type="button" className="link" onClick={() => setSel({ kind: 'aspect', index: i })}>{aspectText(a, TRANSIT)}</button></li>
          ))}
        </ol>
      </section>
    </div>
  );
}
