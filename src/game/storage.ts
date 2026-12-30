import { SAVE_STORAGE_KEY } from './constants';
import type { SavePayload } from './types';

export function saveCampaign(payload: SavePayload): void {
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota / private browsing errors
  }
}

export function loadCampaign(): SavePayload | null {
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavePayload;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.kittens)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearCampaign(): void {
  try {
    localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function encodeSaveCode(payload: SavePayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return 'KHTD1:' + btoa(bin);
}

export function decodeSaveCode(code: string): SavePayload | null {
  try {
    const trimmed = code.trim();
    if (!trimmed.startsWith('KHTD1:')) return null;
    const bin = atob(trimmed.slice(6));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as SavePayload;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.kittens)) return null;
    return parsed;
  } catch {
    return null;
  }
}
