export type Profile = { id: string; name: string; date: string; time: string | null; cityId: string };

const LIST = 'sv.profiles';
const CURRENT = 'sv.current';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;

// 손으로 고쳤거나 옛 형식으로 남은 항목이 화면을 깨뜨리지 않도록 모양이 맞는 것만 받는다
function isProfile(x: unknown): x is Profile {
  if (typeof x !== 'object' || x === null) return false;
  const p = x as Record<string, unknown>;
  return typeof p.id === 'string' && typeof p.name === 'string' && typeof p.cityId === 'string'
    && typeof p.date === 'string' && DATE.test(p.date)
    && (p.time === null || (typeof p.time === 'string' && TIME.test(p.time)));
}

export function loadProfiles(): Profile[] {
  try {
    const raw = localStorage.getItem(LIST);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter(isProfile) : [];
  } catch {
    return [];
  }
}

export function saveProfiles(list: Profile[]): void {
  try { localStorage.setItem(LIST, JSON.stringify(list)); } catch { /* 저장이 막힌 브라우저에서는 이번 방문 동안만 유지 */ }
}

export function loadCurrent(): string | null {
  try { return localStorage.getItem(CURRENT); } catch { return null; }
}

export function saveCurrent(id: string | null): void {
  try {
    if (id) localStorage.setItem(CURRENT, id);
    else localStorage.removeItem(CURRENT);
  } catch { /* 위와 같음 */ }
}

export function clearStored(): void {
  try {
    localStorage.removeItem(LIST);
    localStorage.removeItem(CURRENT);
  } catch { /* 저장소가 막혀 있으면 지울 것도 없다 */ }
}
