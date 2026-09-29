import { describe, it, expect } from 'vitest';

describe('시험 환경', () => {
  it('IANA 시간대를 안다', () => {
    const f = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul' });
    expect(f.resolvedOptions().timeZone).toBe('Asia/Seoul');
  });
});
