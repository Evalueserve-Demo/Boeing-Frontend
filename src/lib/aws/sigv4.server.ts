/**
 * Server-only SigV4 client for the private API Gateway (execute-api).
 * Credentials: AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY(/AWS_SESSION_TOKEN) when set,
 * otherwise the ECS task role via the container credentials endpoint. Never import from client code.
 */
import { AwsClient } from "aws4fetch";

const SERVICE = "execute-api";
const DEFAULT_REGION = "us-gov-west-1";
const TIMEOUT_MS = 10_000;

interface Creds { accessKeyId: string; secretAccessKey: string; sessionToken?: string; expiresAt?: number }
let cached: Creds | null = null;

async function ecsTaskRoleCreds(): Promise<Creds | null> {
  const rel = process.env["AWS_CONTAINER_CREDENTIALS_RELATIVE_URI"];
  const full = process.env["AWS_CONTAINER_CREDENTIALS_FULL_URI"];
  const url = rel ? `http://169.254.170.2${rel}` : full;
  if (!url) return null;
  const token = process.env["AWS_CONTAINER_AUTHORIZATION_TOKEN"];
  const res = await fetch(url, { headers: token ? { Authorization: token } : {}, signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`ECS credentials endpoint returned ${res.status}`);
  const j = (await res.json()) as { AccessKeyId: string; SecretAccessKey: string; Token?: string; Expiration?: string };
  return {
    accessKeyId: j.AccessKeyId,
    secretAccessKey: j.SecretAccessKey,
    ...(j.Token ? { sessionToken: j.Token } : {}),
    ...(j.Expiration ? { expiresAt: Date.parse(j.Expiration) } : {}),
  };
}

async function getCredentials(): Promise<Creds | null> {
  const id = process.env["AWS_ACCESS_KEY_ID"];
  const secret = process.env["AWS_SECRET_ACCESS_KEY"];
  if (id && secret) {
    const token = process.env["AWS_SESSION_TOKEN"];
    return { accessKeyId: id, secretAccessKey: secret, ...(token ? { sessionToken: token } : {}) };
  }
  if (cached && (!cached.expiresAt || cached.expiresAt - Date.now() > 5 * 60_000)) return cached;
  cached = await ecsTaskRoleCreds();
  return cached;
}

export class BackendError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

/** True when BACKEND_API_URL is configured. */
export const backendConfigured = () => Boolean(process.env["BACKEND_API_URL"]);

/** Signed request to `${BACKEND_API_URL}${path}`. Returns parsed JSON or throws BackendError. */
export async function backendRequest<T>(path: string, init: { method?: string; query?: Record<string, string>; body?: unknown } = {}): Promise<T> {
  const base = process.env["BACKEND_API_URL"];
  if (!base) throw new BackendError(503, "Backend is not configured");
  const creds = await getCredentials();
  if (!creds) throw new BackendError(503, "AWS credentials are not available");

  const url = new URL(base.replace(/\/+$/, "") + path);
  for (const [k, v] of Object.entries(init.query ?? {})) url.searchParams.set(k, v);

  const aws = new AwsClient({ ...creds, service: SERVICE, region: process.env["AWS_REGION"] ?? DEFAULT_REGION });
  const method = init.method ?? "GET";
  let res: Response;
  try {
    res = await aws.fetch(url.toString(), {
      method,
      headers: { Accept: "application/json", ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}) },
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    const timedOut = e instanceof Error && e.name === "TimeoutError";
    console.error(`[backend] ${method} ${path} failed:`, timedOut ? "timeout" : e instanceof Error ? e.message : "unknown");
    throw new BackendError(timedOut ? 504 : 502, timedOut ? "Backend timed out" : "Backend unreachable");
  }
  if (!res.ok) {
    console.error(`[backend] ${method} ${path} -> ${res.status}`);
    const msg: Record<number, string> = { 400: "Bad request", 401: "Not authorized", 403: "Access denied", 404: "Not found", 429: "Too many requests" };
    throw new BackendError(res.status, msg[res.status] ?? "Backend error");
  }
  return (await res.json()) as T;
}
