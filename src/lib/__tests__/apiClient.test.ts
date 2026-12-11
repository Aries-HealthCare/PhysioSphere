import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  apiClient,
  getApiBaseUrl,
  setAccessToken,
} from "@/lib/apiClient";

describe("Frontend centralized apiClient", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    setAccessToken(null);
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("uses configured NEXT_PUBLIC_API_BASE_URL or default local v1 base URL", () => {
    expect(getApiBaseUrl()).toMatch(/\/api\/v1$/);
  });

  it("attaches Bearer token from in-memory store and performs single-flight refresh on 401", async () => {
    setAccessToken("expired-access-token");

    const fetchMock = vi
      .fn()
      // 1st attempt returns 401
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: false,
            error: { code: "TOKEN_INVALID", message: "Expired" },
          }),
          { status: 401 }
        )
      )
      // refresh call succeeds with new accessToken
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: { accessToken: "fresh-access-token" },
          }),
          { status: 200 }
        )
      )
      // retried request succeeds
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            success: true,
            data: { ok: true },
          }),
          { status: 200 }
        )
      );

    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await apiClient.get<{ ok: boolean }>("/auth/me");
    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(3);

    const retryInit = fetchMock.mock.calls[2][1] as RequestInit;
    expect((retryInit.headers as Record<string, string>).Authorization).toBe(
      "Bearer fresh-access-token"
    );
  });
});
