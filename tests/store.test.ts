import { describe, it, expect, beforeEach } from 'vitest';
import { clearStored, loadCurrent, loadProfiles, saveCurrent, saveProfiles } from '../src/lib/store';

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
  it('형식이 맞지 않는 항목은 버린다', () => {
    const ok = { id: '1', name: '나', date: '1990-05-15', time: '07:30', cityId: '1835848' };
    const noTime = { id: '2', name: '너', date: '1991-01-02', time: null, cityId: '1835848' };
    localStorage.setItem('sv.profiles', JSON.stringify([
      ok, noTime, null, 42, 'x', [],
      { ...ok, id: 3 },
      { ...ok, name: undefined },
      { ...ok, cityId: 1835848 },
      { ...ok, date: '1990-5-15' },
      { ...ok, date: undefined },
      { ...ok, time: '7:30' },
      { ...ok, time: undefined },
    ]));
    expect(loadProfiles()).toEqual([ok, noTime]);
  });
  it('배열이 아니면 빈 목록', () => {
    localStorage.setItem('sv.profiles', '{"id":"1"}');
    expect(loadProfiles()).toEqual([]);
  });
  it('저장한 정보를 모두 지운다', () => {
    saveProfiles([{ id: '1', name: '나', date: '1990-05-15', time: null, cityId: '1835848' }]);
    saveCurrent('1');
    clearStored();
    expect(loadProfiles()).toEqual([]);
    expect(loadCurrent()).toBeNull();
    (globalThis as any).localStorage = { removeItem() { throw new Error('blocked'); } };
    expect(() => clearStored()).not.toThrow();
  });
});
