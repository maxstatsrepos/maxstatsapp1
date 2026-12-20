import { rapidGet } from "./rapidfootball";

export interface RapidLeague {
  id: number;
  countryId: number;
  name: string;
  longName?: string;
  shortName?: string;
  nameForURL?: string;
  hasStandings?: boolean;
  hasBrackets?: boolean;
  hasStats?: boolean;
  hasTransfers?: boolean;
  hasLiveStandings?: boolean;
  hasStandingsGroups?: boolean;
  hasBets?: boolean;
  totalGames?: number;
  liveGames?: number;
  popularityRank?: number;
  hasActiveGames?: boolean;
  tableName?: string;
  currentSeasonNum?: number;
  currentStageNum?: number;
  competitorsType?: number;
  imageVersion?: number;
  hideOnCatalog?: boolean;
  hideOnSearch?: boolean;
  hasCurrentStageStandings?: boolean;
  hasHistory?: boolean;
  isActive?: boolean;
  color?: string;
  currentPhaseName?: string;
}

export interface RapidCountry {
  id: number;
  name: string;
  localizedName?: string;
  code?: string;
  flag?: string;
}

interface PopularRes {
  popular: RapidLeague[];
}

interface AllLeaguesRes {
  leagues: RapidLeague[];
}

interface CountriesRes {
  countries: RapidCountry[];
}

/** Ligas populares. */
export async function getPopularLeagues(): Promise<RapidLeague[]> {
  const res = await rapidGet<PopularRes>("football-popular-leagues", {}, 3600);
  return (res?.popular ?? []).map((l) => ({
    ...l,
    localizedName: l.name,
  })) as RapidLeague[];
}

/** Todas las ligas con país. */
export async function getAllLeagues(): Promise<RapidLeague[]> {
  const res = await rapidGet<AllLeaguesRes>(
    "football-get-all-leagues-with-countries",
    {},
    86400,
  );
  return res?.leagues ?? [];
}

/** Todos los países. */
export async function getAllCountries(): Promise<RapidCountry[]> {
  const res = await rapidGet<CountriesRes>(
    "football-get-all-countries",
    {},
    86400,
  );
  return res?.countries ?? [];
}

/** Logo de liga por id. */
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

/** Temporadas de una liga. */
export async function getLeagueSeasons(id: number): Promise<number[]> {
  try {
    const res = await rapidGet<{ seasons?: { season: number }[] }>(
      "football-league-all-seasons",
      { leagueId: id },
      86400,
    );
    return (res?.seasons ?? []).map((s) => s.season);
  } catch {
    return [];
  }
}
