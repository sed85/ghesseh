export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export function withBasePath(path: string): string {
  if (!path.startsWith('/')) return path;
  if (!BASE_PATH) return path;
  if (path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}`;
}

export const SERVER_CONFIG = {
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1',
};

export interface NativeServerBridge {
  getServerUrl: () => string;
  getDefaultServerUrl: () => string;
  setServerUrl: (url: string) => void;
  resetToOffline: () => void;
  isNativeApk: () => boolean;
}

export function getNativeBridge(): NativeServerBridge | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as { GhessehNativeBridge?: NativeServerBridge };
  return win.GhessehNativeBridge ?? null;
}
