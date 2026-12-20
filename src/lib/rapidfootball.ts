import { cacheGet, cacheSet } from "./football";

const HOST =
  process.env.RAPIDAPI_HOST || "free-api-live-football-data.p.rapidapi.com";
const BASE = `https://${HOST}`;

interface RapidEnvelope<T> {
  status?: string;
  response?: T;
}

/**
 * Cliente genérico para la API de RapidAPI (free-api-live-football-data).
 * Desenvuelve { status, response } y cachea en la tabla `cache`.
 */
export async function rapidGet<T>(
  endpoint: string,
  params: Record<string, string | number> = {},
  ttl = 300,
): Promise<T> {
  const key = process.env.RAPIDAPI_KEY;
  if (!key) throw new Error("Falta RAPIDAPI_KEY en el servidor");

  const qs = Object.entries(params)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([k, v]) => `${k}=${v}`)
    .join("&");
  const cacheKey = `rapid:${endpoint}?${qs}`;

  const cached = await cacheGet<RapidEnvelope<T>>(cacheKey, ttl);
  if (cached) {
    return (cached.response ?? (cached as unknown as T));
  }

  const url = `${BASE}/${endpoint.replace(/^\//, "")}${qs ? `?${qs}` : ""}`;
  const r = await fetch(url, {
    headers: {
      "X-RapidAPI-Key": key,
      "X-RapidAPI-Host": HOST,
    },
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });

  if (!r.ok) {
    const txt = await r.text().catch(() => "");
    throw new Error(`RapidFootball ${r.status}: ${txt.slice(0, 200)}`);
  }

  const data = (await r.json()) as RapidEnvelope<T>;
  await cacheSet(cacheKey, data);
  return (data.response ?? (data as unknown as T));
}
