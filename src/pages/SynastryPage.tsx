import { useEffect, useMemo, useState } from 'react';
import { useProfiles } from '../lib/ProfileContext';
import { profileChart } from '../lib/profileChart';
import { chartPoints, pointLon } from '../astro/chart';
import { crossAspects } from '../astro/aspects';
import { Wheel, type Selection } from '../wheel/Wheel';
import { DetailPanel } from '../ui/DetailPanel';
import { BirthForm } from '../ui/BirthForm';
import { aspectText } from '../content/interpret';

export function SynastryPage() {
  const { profiles, add, system } = useProfiles();
  const [aId, setA] = useState(profiles[0]?.id ?? '');
  const [bId, setB] = useState(profiles[1]?.id ?? '');
  const [adding, setAdding] = useState(profiles.length < 2);
  const [sel, setSel] = useState<Selection | null>(null);
  useEffect(() => { setSel(null); }, [system]);
  const A = profiles.find((p) => p.id === aId);
  const B = profiles.find((p) => p.id === bId);
  const ca = useMemo(() => (A ? profileChart(A, system) : null), [A, system]);
  const cb = useMemo(() => (B ? profileChart(B, system) : null), [B, system]);

  const aspects = useMemo(() => (ca && cb ? crossAspects(chartPoints(cb), chartPoints(ca)) : []), [ca, cb]);
  const lines = useMemo(
    () => (ca && cb ? aspects.map((x) => ({ lonA: pointLon(cb, x.a), lonB: pointLon(ca, x.b), type: x.type })) : []),
    [ca, cb, aspects],
  );
  const same = !!A && A === B;
  const ctx = useMemo(() => ({ mode: 'synastry' as const, nameA: A?.name ?? '', nameB: B?.name ?? '' }), [A?.name, B?.name]);

  return (
    <div className="split">
      <section>
        <h1>궁합</h1>
        <div className="pickers">
          <label>안쪽(나)
            <select value={aId} onChange={(e) => { setA(e.target.value); setSel(null); }}>
              <option value="">고르기</option>
              {profiles.map((p) => <option key={p.id} value={p.id} disabled={p.id === bId}>{p.name}</option>)}
            </select>
          </label>
          <label>바깥(상대)
            <select value={bId} onChange={(e) => { setB(e.target.value); setSel(null); }}>
              <option value="">고르기</option>
              {profiles.map((p) => <option key={p.id} value={p.id} disabled={p.id === aId}>{p.name}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => setAdding((v) => !v)}>{adding ? '닫기' : '사람 추가'}</button>
        </div>
        {adding && <BirthForm submitLabel="저장" onSubmit={(p) => { add(p); if (!A) setA(p.id); else setB(p.id); setSel(null); setAdding(false); }} />}
        {ca && cb && A && B && !same ? (
          <>
            <Wheel bodies={ca.bodies} houses={ca.houses} outer={cb.bodies} lines={lines} selection={sel} onSelect={setSel} label={`${A.name}님과 ${B.name}님의 궁합 차트`} />
            <h2>두 사람 사이의 애스펙트 {aspects.length}개</h2>
            <ol className="aspect-list">
              {aspects.map((x, i) => (
                <li key={i}><button type="button" className="link" onClick={() => setSel({ kind: 'aspect', index: i })}>
                  {aspectText(x, ctx)}
                </button></li>
              ))}
            </ol>
          </>
        ) : <p className="muted">두 사람을 고르면 안쪽에 나, 바깥에 상대의 차트를 겹쳐 그립니다.</p>}
      </section>
      {ca && cb && A && B && !same && (
        <DetailPanel chart={ca} outer={cb.bodies} aspects={aspects} ctx={ctx} selection={sel} />
      )}
    </div>
  );
}
