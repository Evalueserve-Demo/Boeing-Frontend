import axios, { type AxiosAdapter } from "axios";
import { env } from "@/config/env";
import { toApiError } from "./errors";
import { mockAdapter } from "@/mocks/adapter";

let authToken: string | null = null;
export const setAuthToken = (token: string | null) => {
  authToken = token;
};

/** Endpoints served by the app's own server routes (src/routes/api), even while mocks are on. */
const SERVER_ROUTES = new Set(["/dashboard/summary"]);
const networkAdapter = axios.getAdapter(axios.defaults.adapter);
const adapter: AxiosAdapter = (config) =>
  import.meta.env.MODE !== "test" && SERVER_ROUTES.has((config.url ?? "").split("?")[0] ?? "") && !new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).has("mock")
    ? networkAdapter(config)
    : mockAdapter(config);

/** The only Axios instance in the app. Components never import this; services do. */
export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.timeoutMs,
  headers: { Accept: "application/json" },
  ...(env.useMocks ? { adapter } : {}),
});

apiClient.interceptors.request.use((config) => {
  if (authToken) config.headers.set("Authorization", `Bearer ${authToken}`);
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (err: unknown) => Promise.reject(toApiError(err)),
);
