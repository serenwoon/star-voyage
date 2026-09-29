import { useState, type FormEvent } from 'react';
import { cityById, type City } from '../lib/cities';
import type { Profile } from '../lib/store';
import { newId } from '../lib/id';
import { CitySearch } from './CitySearch';

type Props = { initial?: Profile; submitLabel: string; onSubmit: (p: Profile) => void };

export function BirthForm({ initial, submitLabel, onSubmit }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [time, setTime] = useState(initial?.time ?? '12:00');
  const [unknown, setUnknown] = useState(initial ? initial.time === null : false);
  const [city, setCity] = useState<City | null>(initial ? cityById(initial.cityId) : null);
  const ready = !!date && !!city && (unknown || !!time);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!ready || !city) return;
    onSubmit({ id: initial?.id ?? newId(), name: name.trim() || '이름 없음', date, time: unknown ? null : time, cityId: city.id });
  }

  return (
    <form className="birth-form" onSubmit={submit}>
      <label>이름<input value={name} onChange={(e) => setName(e.target.value)} placeholder="별명도 괜찮아요" /></label>
      <label>생년월일<input type="date" required value={date} min="1900-01-01" max="2100-12-31" onChange={(e) => setDate(e.target.value)} /></label>
      <label>태어난 시각<input type="time" value={time} disabled={unknown} onChange={(e) => setTime(e.target.value)} /></label>
      <label className="check"><input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} />시각을 몰라요</label>
      <div className="field"><span>출생 도시</span><CitySearch value={city} onChange={setCity} /></div>
      <button type="submit" disabled={!ready}>{submitLabel}</button>
      <p className="muted small">입력한 정보는 이 브라우저에만 저장되고 어디로도 전송되지 않습니다.</p>
    </form>
  );
}
