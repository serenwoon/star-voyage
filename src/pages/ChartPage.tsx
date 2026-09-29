import { useMemo, useState } from 'react';
import { Navigate } from 'react-router';
import { useProfiles } from '../lib/ProfileContext';
import { profileChart } from '../lib/profileChart';
import { cityById } from '../lib/cities';
import { pointLon, withoutAngles } from '../astro/chart';
import { Wheel, type Selection } from '../wheel/Wheel';
import { DetailPanel } from '../ui/DetailPanel';
import { Balance } from '../ui/Balance';
import { PlacementTable } from '../ui/PlacementTable';
import { PanelSlot } from '../ui/PanelSlot';
import { aspectText } from '../content/interpret';

const NATAL = { mode: 'natal' } as const;

export function ChartPage() {
  const { current, system, setSystem } = useProfiles();
  const [sel, setSel] = useState<Selection | null>(null);
  const chart = useMemo(() => (current ? profileChart(current, system) : null), [current, system]);
  const shown = useMemo(() => (chart ? withoutAngles(chart.aspects) : []), [chart]);
  const lines = useMemo(
    () => (chart ? shown.map((a) => ({ lonA: pointLon(chart, a.a), lonB: pointLon(chart, a.b), type: a.type })) : []),
    [chart, shown],
  );
  if (!current || !chart) return <Navigate to="/" replace />;
  const city = cityById(current.cityId)!;

  return (
    <div className="split stack">
      <section className="stack-main">
        <h1>{current.name}님의 출생 차트</h1>
        <p className="muted">{current.date} {current.time ?? '(시각 모름)'} · {city.ko}</p>
        {chart.timeStatus === 'gap' && <p className="warn">서머타임 전환으로 존재하지 않는 시각이라 전환 전 시간으로 계산했습니다.</p>}
        {chart.timeStatus === 'overlap' && <p className="warn">서머타임 종료로 두 번 있는 시각이라 앞쪽 시각으로 계산했습니다.</p>}
        {!chart.timeKnown && <p className="warn">시각을 몰라 정오 기준으로 계산했고 하우스·상승궁은 뺐습니다. 달은 하루에 약 13° 움직여 별자리가 바뀔 수 있습니다.</p>}
        {chart.houses?.fallback && <p className="warn">위도가 높아 Placidus를 계산할 수 없어 홀사인 하우스로 바꿨습니다.</p>}
        {chart.timeKnown && (
          <label className="system">하우스 체계
            <select value={system} onChange={(e) => setSystem(e.target.value as 'placidus' | 'whole')}>
              <option value="placidus">Placidus</option>
              <option value="whole">홀사인</option>
            </select>
          </label>
        )}
        <Wheel bodies={chart.bodies} houses={chart.houses} lines={lines} selection={sel} onSelect={setSel} label={`${current.name}님의 출생 차트`} />
      </section>
      <PanelSlot selection={sel}>
        <DetailPanel chart={chart} aspects={shown} ctx={NATAL} selection={sel} />
      </PanelSlot>
      <section className="stack-rest">
        <Balance bodies={chart.bodies} />
        <PlacementTable chart={chart} onSelect={setSel} />
        <h2>애스펙트 {shown.length}개</h2>
        <ol className="aspect-list">
          {shown.map((a, i) => (
            <li key={i}><button type="button" className="link" onClick={() => setSel({ kind: 'aspect', index: i })}>{aspectText(a, NATAL)}</button></li>
          ))}
        </ol>
      </section>
    </div>
  );
}
