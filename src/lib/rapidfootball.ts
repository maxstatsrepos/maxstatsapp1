import { cacheGet, cacheSet } from "./football";

const HOST =
  process.env.RAPIDAPI_HOST || "free-api-live-football-data.p.rapidapi.com";
const BASE = `https://${HOST}`;

/**
 * Cliente genérico para la API de RapidAPI (free-api-live-football-data).
 * Cachea en la tabla `cache` usando la misma que football-data.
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

  const cached = await cacheGet<T>(cacheKey, ttl);
  if (cached) return cached;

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

  const data = (await r.json()) as T;
  await cacheSet(cacheKey, data);
  return data;
}
