'use client';
import { useQuery } from '@tanstack/react-query';
import * as React from 'react';
import { api } from './api';
import { useAuth } from './auth';
import type { FarmSummary } from './types';

interface FarmCtx {
  farms: FarmSummary[];
  farmId: string | null;
  farm: FarmSummary | null;
  setFarmId: (id: string) => void;
  isLoading: boolean;
}

const Ctx = React.createContext<FarmCtx | null>(null);
const KEY = 'agrogenius.farm';

const farmListeners = new Set<() => void>();

function subscribeFarm(onChange: () => void) {
  farmListeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    farmListeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

function readFarmId(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; /* armazenamento indisponível */
  }
}

function writeFarmId(id: string) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* ignorar */
  }
  farmListeners.forEach((l) => l());
}

/** Propriedade ativa (seleção do utilizador guardada apenas como conveniência local). */
export function FarmProvider({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const q = useQuery({ queryKey: ['farms'], queryFn: () => api<FarmSummary[]>('/farms'), enabled: status === 'authenticated' });
  // No servidor não há localStorage: o valor real entra na hidratação do cliente.
  const farmId = React.useSyncExternalStore(subscribeFarm, readFarmId, () => null);

  const farms = q.data ?? [];
  const valid = farms.find((f) => f.id === farmId) ? farmId : (farms[0]?.id ?? null);

  const setFarmId = React.useCallback((id: string) => writeFarmId(id), []);

  return (
    <Ctx.Provider value={{ farms, farmId: valid, farm: farms.find((f) => f.id === valid) ?? null, setFarmId, isLoading: q.isLoading }}>
      {children}
    </Ctx.Provider>
  );
}

export function useFarm() {
  const c = React.useContext(Ctx);
  if (!c) throw new Error('useFarm fora do FarmProvider');
  return c;
}
