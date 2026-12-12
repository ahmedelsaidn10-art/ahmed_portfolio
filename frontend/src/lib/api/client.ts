const API_BASE_URL = "/api";

type ApiRequestOptions = Omit<RequestInit, "credentials">;
const publicGetCache = new Map<string, { expiresAt: number; value: unknown }>();
const publicGetCacheTtlMs = 15_000;

export class ApiRequestError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
    this.name = "ApiRequestError";
  }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const normalizedPath = path.replace(/^\/+/, "");
  const method = (options.method ?? "GET").toUpperCase();
  const cacheKey = `${API_BASE_URL}/${normalizedPath}`;
  const canUsePublicCache = typeof window !== "undefined" && method === "GET" && normalizedPath.startsWith("public/");
  if (canUsePublicCache) {
    const cached = publicGetCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) return cached.value as T;
    publicGetCache.delete(cacheKey);
  }
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}/${normalizedPath}`, {
    ...options,
    ...(canUsePublicCache ? { cache: "no-store" as const } : {}),
    credentials: "include",
    headers: {
      ...(options.body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const payload = (await response.json().catch(() => null)) as (T & { error?: { code?: string; message?: string } }) | null;
  if (!response.ok) throw new ApiRequestError(payload?.error?.message ?? `API request failed (${response.status})`, response.status, payload?.error?.code);
  if (payload === null) throw new Error("API returned an empty or invalid JSON response");
  if (method !== "GET") publicGetCache.clear();
  else if (canUsePublicCache) publicGetCache.set(cacheKey, { expiresAt: Date.now() + publicGetCacheTtlMs, value: payload });
  return payload;
}
