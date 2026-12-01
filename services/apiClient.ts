import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_STORAGE_KEY = "@nimbus_session";

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: string;
}

export const getApiBaseUrl = (): string | null => {
  const url = process.env.EXPO_PUBLIC_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
};

export const isApiConfigured = (): boolean => Boolean(getApiBaseUrl());

async function getAuthHeader(): Promise<Record<string, string>> {
  try {
    const raw = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed?.token) {
      return { Authorization: `Bearer ${parsed.token}` };
    }
  } catch {
    // ignore storage read error
  }
  return {};
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<ApiResponse<T>> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return { ok: false, status: 0, error: "API URL not configured" };
  }

  const { timeoutMs = 5000, headers, ...rest } = options;
  const authHeader = await getAuthHeader();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...rest,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...authHeader,
        ...(headers as Record<string, string> | undefined),
      },
    });

    const text = await response.text();
    const json = text ? JSON.parse(text) : undefined;

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        error: json?.detail || json?.error || `HTTP ${response.status}`,
      };
    }

    return { ok: true, status: response.status, data: json as T };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      error: err?.name === "AbortError" ? "Request timed out" : err?.message || "Network error",
    };
  } finally {
    clearTimeout(timer);
  }
}
