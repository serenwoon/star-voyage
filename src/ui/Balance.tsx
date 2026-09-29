import { useMemo } from 'react';
import type { BodyPos } from '../astro/bodies';
import { balance } from '../astro/balance';
import { ELEMENT_KO, MODALITY_KO } from '../content/signs';

export function Balance({ bodies }: { bodies: BodyPos[] }) {
  const b = useMemo(() => balance(bodies), [bodies]);
  return (
    <section className="balance" aria-label="원소와 양태 분포">
      {(['element', 'modality'] as const).map((kind) => (
        <div key={kind}>
          <h3>{kind === 'element' ? '원소' : '양태'}</h3>
          {Object.entries(b[kind]).map(([key, n]) => (
            <div className="bar-row" key={key}>
              <span>{kind === 'element' ? ELEMENT_KO[key as keyof typeof ELEMENT_KO] : MODALITY_KO[key as keyof typeof MODALITY_KO]}</span>
              <span className={`bar ${key}`} style={{ width: `${Math.min(n * 10, 100)}%` }} />
              <span className="num">{n}</span>
            </div>
          ))}
        </div>
      ))}
    </section>
  );
}
