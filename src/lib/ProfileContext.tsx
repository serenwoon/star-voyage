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
      const next = [...profiles.filter((x) => x.id !== p.id), p];
      setProfiles(next); saveProfiles(next);
      setCurrentId(p.id); saveCurrent(p.id);
    },
    add(p) {
      const next = [...profiles.filter((x) => x.id !== p.id), p];
      setProfiles(next); saveProfiles(next);
    },
    select(id) { setCurrentId(id); saveCurrent(id); },
    remove(id) {
      const next = profiles.filter((x) => x.id !== id);
      setProfiles(next); saveProfiles(next);
      if (currentId === id) { setCurrentId(null); saveCurrent(null); }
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
