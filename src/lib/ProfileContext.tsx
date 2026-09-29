import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { HouseSystem } from '../astro/houses';
import { loadCurrent, loadProfiles, saveCurrent, saveProfiles, type Profile } from './store';

type Ctx = {
  profiles: Profile[];
  current: Profile | null;
  upsert(p: Profile): void;
  add(p: Profile): void;
  select(id: string): void;
  remove(id: string): void;
  system: HouseSystem;
  setSystem(s: HouseSystem): void;
};

const ProfileCtx = createContext<Ctx | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[]>(loadProfiles);
  const [currentId, setCurrentId] = useState<string | null>(loadCurrent);
  const [system, setSystem] = useState<HouseSystem>('placidus');

  const value = useMemo<Ctx>(() => ({
    profiles,
    current: profiles.find((p) => p.id === currentId) ?? null,
    upsert(p) {
      setProfiles((prev) => { const next = [...prev.filter((x) => x.id !== p.id), p]; saveProfiles(next); return next; });
      setCurrentId(p.id); saveCurrent(p.id);
    },
    add(p) {
      setProfiles((prev) => { const next = [...prev.filter((x) => x.id !== p.id), p]; saveProfiles(next); return next; });
    },
    select(id) { setCurrentId(id); saveCurrent(id); },
    remove(id) {
      setProfiles((prev) => { const next = prev.filter((x) => x.id !== id); saveProfiles(next); return next; });
      setCurrentId((cur) => { if (cur === id) { saveCurrent(null); return null; } return cur; });
    },
    system,
    setSystem,
  }), [profiles, currentId, system]);

  return <ProfileCtx.Provider value={value}>{children}</ProfileCtx.Provider>;
}

export function useProfiles(): Ctx {
  const v = useContext(ProfileCtx);
  if (!v) throw new Error('ProfileProvider 밖');
  return v;
}
