import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { computeChart, pointLon, withoutAngles } from '../astro/chart';
import { useProfiles } from '../lib/ProfileContext';
import { BirthForm } from '../ui/BirthForm';
import { DetailPanel } from '../ui/DetailPanel';
import { Wheel, type Selection } from '../wheel/Wheel';

const NATAL = { mode: 'natal' } as const;

export function HomePage() {
  const { upsert, profiles, select, remove } = useProfiles();
  const nav = useNavigate();
  const [sel, setSel] = useState<Selection | null>(null);
  const example = useMemo(() => computeChart({ date: '2000-01-01', time: '12:00', lat: 37.5665, lon: 126.978, tz: 'Asia/Seoul', system: 'placidus' }), []);
  // 선 배열과 패널의 aspects 배열은 인덱스가 같아야 한다({kind:'aspect', index})
  const shown = useMemo(() => withoutAngles(example.aspects), [example]);
  const lines = useMemo(() => shown.map((a) => ({ lonA: pointLon(example, a.a), lonB: pointLon(example, a.b), type: a.type })), [shown, example]);

  return (
    <div className="split">
      <section>
        <h1>내 하늘로 떠나는 여행</h1>
        <BirthForm submitLabel="차트 그리기" onSubmit={(p) => { upsert(p); nav('/chart'); }} />
        {profiles.length > 0 && (
          <div className="saved">
            <h3>저장한 차트</h3>
            {profiles.map((p) => (
              <span key={p.id} className="saved-item">
                <button type="button" onClick={() => { select(p.id); nav('/chart'); }}>{p.name}</button>
                <button type="button" className="del" aria-label={`${p.name}님의 출생 정보 삭제`}
                  onClick={() => { if (window.confirm(`${p.name}님의 출생 정보를 이 브라우저에서 지울까요?`)) remove(p.id); }}>삭제</button>
              </span>
            ))}
          </div>
        )}
      </section>
      <section>
        <p className="muted">예시 차트 — 2000년 1월 1일 정오, 서울</p>
        <Wheel bodies={example.bodies} houses={example.houses} lines={lines} selection={sel} onSelect={setSel} label="예시 출생 차트" />
        <DetailPanel chart={example} aspects={shown} ctx={NATAL} selection={sel} />
      </section>
    </div>
  );
}
