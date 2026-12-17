import Constants from 'expo-constants';
import { Platform } from 'react-native';

function extractHostFromUri(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;

  try {
    if (trimmed.includes('://')) {
      const parsed = new URL(trimmed);
      return parsed.hostname || null;
    }
  } catch {
    // fallback to host:port parsing below
  }

  const hostPart = trimmed.split('/')[0]?.split(':')[0]?.trim();
  return hostPart || null;
}


function resolveApiUrl(): string {
  // Web di laptop menggunakan localhost agar session cookie konsisten.
  if (Platform.OS === 'web') {
    return 'http://localhost:4000';
  }

  // Aplikasi native (Android/iOS) menggunakan IP LAN laptop.
  const envUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, '');
  }

  const constantsAny = Constants as unknown as {
    expoConfig?: { hostUri?: string };
    expoGoConfig?: { debuggerHost?: string };
    manifest2?: { extra?: { expoClient?: { hostUri?: string } } };
    linkingUri?: string;
  };

  const detectedHost =
    extractHostFromUri(constantsAny.expoConfig?.hostUri) ||
    extractHostFromUri(constantsAny.expoGoConfig?.debuggerHost) ||
    extractHostFromUri(constantsAny.manifest2?.extra?.expoClient?.hostUri) ||
    extractHostFromUri(constantsAny.linkingUri);

  return `http://${detectedHost || '192.168.11.7'}:4000`;
}


export const API_URL = resolveApiUrl();

export class NetworkConnectionError extends Error {
  readonly url: string;

  constructor(message: string, url: string) {
    super(message);
    this.name = 'NetworkConnectionError';
    this.url = url;
  }
}

export function isNetworkConnectionError(error: unknown): boolean {
  if (error instanceof NetworkConnectionError) return true;
  if (!(error instanceof Error)) return false;
  const msg = error.message.toLowerCase();
  return (
    msg.includes('connectexception') ||
    msg.includes('network request failed') ||
    msg.includes('failed to fetch') ||
    msg.includes('timed out') ||
    msg.includes('timeout') ||
    msg.includes('tidak dapat terhubung ke server')
  );
}

export interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
}

export async function apiRequest(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<Response> {
  const { timeoutMs = 15000, signal: externalSignal, ...fetchOptions } = options;
  const normalizedPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const targetUrl = `${API_URL}${normalizedPath}`;

  const controller = new AbortController();
  let timedOut = false;

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timer);
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    return await fetch(targetUrl, {
      ...fetchOptions,
      signal: controller.signal,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
    });
  } catch (err) {
    if (timedOut) {
      throw new NetworkConnectionError(
        `Koneksi ke server backend (${API_URL}) habis waktu. Pastikan backend aktif di port 4000 dan HP terhubung ke Wi-Fi yang sama.`,
        targetUrl,
      );
    }

    const detail =
      err instanceof Error && err.message ? ` (${err.message})` : '';
    throw new NetworkConnectionError(
      `Tidak dapat terhubung ke server backend (${API_URL}). Pastikan backend berjalan di port 4000 dan dapat diakses dari perangkat ini.${detail}`,
      targetUrl,
    );
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}
