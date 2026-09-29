import { describe, it, expect, afterEach, vi } from 'vitest';
import { newId } from '../src/lib/id';

describe('newId', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('randomUUID가 없어도 서로 다른 문자열', () => {
    vi.stubGlobal('crypto', {});
    const a = newId(); const b = newId();
    expect(a).toBeTruthy();
    expect(a).not.toBe(b);
  });
  it('randomUUID가 있으면 그것을 쓴다', () => {
    vi.stubGlobal('crypto', { randomUUID: () => 'fixed' });
    expect(newId()).toBe('fixed');
  });
});
