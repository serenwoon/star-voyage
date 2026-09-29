import { describe, it, expect, beforeEach } from 'vitest';
import { loadProfiles, saveProfiles } from '../src/lib/store';

class MemoryStorage {
  data = new Map<string, string>();
  getItem(k: string) { return this.data.get(k) ?? null; }
  setItem(k: string, v: string) { this.data.set(k, v); }
  removeItem(k: string) { this.data.delete(k); }
}

describe('store', () => {
  beforeEach(() => { (globalThis as any).localStorage = new MemoryStorage(); });

  it('저장한 걸 되읽는다', () => {
    const p = { id: '1', name: '나', date: '1990-05-15', time: null, cityId: '1835848' };
    saveProfiles([p]);
    expect(loadProfiles()).toEqual([p]);
  });
  it('저장소가 막혀도 빈 목록', () => {
    (globalThis as any).localStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
    expect(loadProfiles()).toEqual([]);
    expect(() => saveProfiles([])).not.toThrow();
  });
  it('깨진 JSON이면 빈 목록', () => {
    localStorage.setItem('sv.profiles', '{');
    expect(loadProfiles()).toEqual([]);
  });
});
