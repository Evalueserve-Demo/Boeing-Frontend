/** Browser-safe runtime config. Set VITE_API_BASE_URL and VITE_USE_MOCKS=false to hit a real backend. */
export const env = {
  apiBaseUrl: import.meta.env["VITE_API_BASE_URL"] ?? "/api",
  useMocks: import.meta.env["VITE_USE_MOCKS"] !== "false",
  timeoutMs: 15_000,
} as const;
