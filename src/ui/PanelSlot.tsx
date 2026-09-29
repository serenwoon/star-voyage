import { useEffect, useRef, type ReactNode } from 'react';
import type { Selection } from '../wheel/Wheel';

// 해설 패널 자리. 넓은 화면에서는 오른쪽 칸에 붙어 있고,
// 휴대폰 폭에서는 휠 바로 아래에 오며 무언가를 고르면 패널이 보이도록 스크롤한다.
export function PanelSlot({ selection, children }: { selection: Selection | null; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!selection) return;
    if (typeof window.matchMedia !== 'function' || !window.matchMedia('(max-width: 900px)').matches) return;
    ref.current?.scrollIntoView({ block: 'nearest' });
  }, [selection]);
  return <div className="panel-slot" ref={ref}>{children}</div>;
}
