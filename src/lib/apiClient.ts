const DEFAULT_API_BASE_URL = "http://localhost:5000/api/v1";

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  return (configured || DEFAULT_API_BASE_URL).replace(/\/$/, "");
}

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, string[]>;
  public readonly requestId?: string;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, string[]>,
    requestId?: string
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<{ accessToken: string | null; data: unknown } | null> | null = null;
let onSessionExpiredCallback: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setOnSessionExpired(cb: (() => void) | null): void {
  onSessionExpiredCallback = cb;
}

export async function refreshSessionSingleFlight<T = unknown>(): Promise<T | null> {
  if (refreshPromise) {
    const existing = await refreshPromise;
    return (existing?.data as T) ?? null;
  }

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });

      if (!response.ok) {
        inMemoryAccessToken = null;
        return null;
      }

      const payload = (await response.json()) as {
        success?: boolean;
        data?: { accessToken?: string } & Record<string, unknown>;
      };

      const nextToken = payload?.data?.accessToken ?? null;
      inMemoryAccessToken = nextToken;
      return { accessToken: nextToken, data: payload?.data ?? null };
    } catch {
      inMemoryAccessToken = null;
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  const result = await refreshPromise;
  return (result?.data as T) ?? null;
}

async function performSingleFlightRefresh(): Promise<string | null> {
  if (refreshPromise) {
    const existing = await refreshPromise;
    return existing?.accessToken ?? null;
  }
  const data = await refreshSessionSingleFlight<{ accessToken?: string }>();
  return data?.accessToken ?? inMemoryAccessToken ?? null;
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  skipAuth?: boolean;
  retryOnUnauthorized?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    headers = {},
    signal,
    skipAuth = false,
    retryOnUnauthorized = true,
  } = options;

  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${getApiBaseUrl()}${cleanPath}`;

  const requestHeaders: Record<string, string> = {
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...headers,
  };

  if (!skipAuth && !inMemoryAccessToken && refreshPromise && retryOnUnauthorized) {
    await refreshPromise;
  }

  if (!skipAuth && inMemoryAccessToken) {
    requestHeaders.Authorization = `Bearer ${inMemoryAccessToken}`;
  }

  const execute = () =>
    fetch(url, {
      method,
      credentials: "include",
      headers: requestHeaders,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      ...(signal ? { signal } : {}),
    });

  let response = await execute();

  if (
    response.status === 401 &&
    !skipAuth &&
    retryOnUnauthorized &&
    !cleanPath.startsWith("/auth/login") &&
    !cleanPath.startsWith("/auth/refresh")
  ) {
    const refreshedToken = await performSingleFlightRefresh();
    if (refreshedToken) {
      requestHeaders.Authorization = `Bearer ${refreshedToken}`;
      response = await execute();
    } else {
      onSessionExpiredCallback?.();
    }
  }

  let parsedBody: {
    success?: boolean;
    data?: T;
    error?: {
      code?: string;
      message?: string;
      details?: Record<string, string[]>;
    };
    requestId?: string;
  } | null = null;

  try {
    parsedBody = await response.json();
  } catch {
    parsedBody = null;
  }

  if (!response.ok || !parsedBody?.success) {
    throw new ApiClientError(
      response.status,
      parsedBody?.error?.code || "API_ERROR",
      parsedBody?.error?.message || `Request failed with status ${response.status}`,
      parsedBody?.error?.details,
      parsedBody?.requestId
    );
  }

  return parsedBody.data as T;
}

export const apiClient = {
  get: <T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: Omit<ApiRequestOptions, "method" | "body">) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};
