import { rapidGet } from "./rapidfootball";

export interface RapidLeague {
  id: number;
  countryid: number;
  name: string;
  localizedName: string;
}

interface PopularResponse {
  popular: RapidLeague[];
}

/** Ligas populares (para el home y /ligas). */
export async function getPopularLeagues(): Promise<RapidLeague[]> {
  const res = await rapidGet<PopularResponse>("football-popular-leagues", {}, 3600);
  return res?.popular ?? [];
}

/** Todas las ligas con país. */
export async function getAllLeagues(): Promise<RapidLeague[]> {
  const res = await rapidGet<{ leagues: RapidLeague[] }>(
    "football-get-all-leagues-with-countries",
    {},
    86400,
  );
  return res?.leagues ?? [];
}

export interface RapidCountry {
  id: number;
  name: string;
  localizedName?: string;
  code?: string;
  flag?: string;
}

/** Todos los países de fútbol. */
export async function getAllCountries(): Promise<RapidCountry[]> {
  const res = await rapidGet<{ countries: RapidCountry[] }>(
    "football-get-all-countries",
    {},
    86400,
  );
  return res?.countries ?? [];
}

/** Logo de una liga por id (devuelve URL o null). */
export async function getLeagueLogo(id: number): Promise<string | null> {
  try {
    const res = await rapidGet<{ url?: string; logo?: string }>(
      "football-get-league-logo",
      { leagueId: id },
      86400,
    );
    return res?.url ?? res?.logo ?? null;
  } catch {
    return null;
  }
}

/** Logo de un equipo por id. */
export async function getTeamLogo(id: number): Promise<string | null> {
  try {
    const res = await rapidGet<{ url?: string; logo?: string }>(
      "football-team-logo",
      { teamId: id },
      86400,
    );
    return res?.url ?? res?.logo ?? null;
  } catch {
    return null;
  }
}
