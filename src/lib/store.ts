export type Profile = { id: string; name: string; date: string; time: string | null; cityId: string };

const LIST = 'sv.profiles';
const CURRENT = 'sv.current';

export function loadProfiles(): Profile[] {
  try {
    const raw = localStorage.getItem(LIST);
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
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
