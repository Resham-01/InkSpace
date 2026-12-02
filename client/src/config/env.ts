export type DataMode = 'http' | 'demo';

const MODE_STORAGE_KEY = 'authflow_data_mode';

export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  defaultDemoMode: import.meta.env.VITE_DEMO_MODE === 'true',
};

export function getDataMode(): DataMode {
  try {
    const stored = localStorage.getItem(MODE_STORAGE_KEY);
    if (stored === 'http' || stored === 'demo') return stored;
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return env.defaultDemoMode ? 'demo' : 'http';
}

export function setDataMode(mode: DataMode): void {
  try {
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage access errors
  }
}
