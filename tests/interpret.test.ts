import { describe, it, expect } from 'vitest';
import { NATAL } from '../src/content/natal';
import { placementText, ascText, aspectText } from '../src/content/interpret';
import { SIGN_IDS } from '../src/astro/zodiac';

describe('NATAL 36문단', () => {
  it('빈칸이 없다', () => {
    for (const k of ['sun', 'moon', 'asc'] as const) {
      for (const s of SIGN_IDS) expect(NATAL[k][s].length).toBeGreaterThan(80);
    }
  });
  it('문단끼리 겹치지 않는다', () => {
    const all = (['sun', 'moon', 'asc'] as const).flatMap((k) => SIGN_IDS.map((s) => NATAL[k][s]));
    expect(new Set(all).size).toBe(36);
  });
});

describe('placementText', () => {
  it('태양은 직접 쓴 문단을 앞에 둔다', () => {
    const t = placementText('sun', 'leo', 5);
    expect(t[0]).toBe(NATAL.sun.leo);
    expect(t.join(' ')).toContain('5하우스');
  });
  it('금성은 조합 문장', () => {
    const t = placementText('venus', 'taurus', null);
    expect(t.join(' ')).toContain('황소자리');
    expect(t.join(' ')).toContain('사랑과 좋아하는 것');
    expect(t.join(' ')).not.toContain('하우스');
  });
});

describe('ascText', () => {
  it('상승궁 문단', () => {
    expect(ascText('libra')[0]).toBe(NATAL.asc.libra);
  });
});

describe('aspectText', () => {
  it('출생 차트', () => {
    const s = aspectText({ a: 'moon', b: 'saturn', type: 'square', orb: 2.4 }, { mode: 'natal' });
    expect(s).toContain('달과 토성');
    expect(s).toContain('사분');
    expect(s).toContain('2.4°');
  });
  it('트랜짓', () => {
    const s = aspectText({ a: 'jupiter', b: 'sun', type: 'trine', orb: 0.5 }, { mode: 'transit' });
    expect(s).toContain('지금 하늘의 목성');
  });
  it('궁합', () => {
    const s = aspectText({ a: 'venus', b: 'mars', type: 'conjunction', orb: 1 }, { mode: 'synastry', nameA: '민지', nameB: '준호' });
    expect(s).toContain('준호');
    expect(s).toContain('민지');
  });
});
