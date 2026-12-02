import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { getDataMode, setDataMode, type DataMode } from '@/config/env';

interface DataModeContextValue {
  mode: DataMode;
  switchMode: (next: DataMode) => void;
}

const DataModeContext = createContext<DataModeContextValue | null>(null);

export function DataModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<DataMode>(() => getDataMode());

  const switchMode = useCallback((next: DataMode) => {
    setDataMode(next);
    setMode(next);
  }, []);

  return (
    <DataModeContext.Provider value={{ mode, switchMode }}>
      {children}
    </DataModeContext.Provider>
  );
}

export function useDataMode() {
  const ctx = useContext(DataModeContext);
  if (!ctx) throw new Error('useDataMode must be used within DataModeProvider');
  return ctx;
}
