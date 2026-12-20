import { rapidGet } from "./rapidfootball";

export interface RapidLeague {
  id: number;
  countryId: number;
  name: string;
  localizedName?: string;
  longName?: string;
  shortName?: string;
  nameForURL?: string;
  hasStandings?: boolean;
  hasStats?: boolean;
  hasLiveStandings?: boolean;
  totalGames?: number;
  liveGames?: number;
  popularityRank?: number;
  hasActiveGames?: boolean;
  currentSeasonNum?: number;
  currentStageNum?: number;
  imageVersion?: number;
  color?: string;
  isActive?: boolean;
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

export async function getPopularLeagues(): Promise<RapidLeague[]> {
  const res = await rapidGet<PopularRes>("football-popular-leagues", {}, 3600);
  return (res?.popular ?? []) as RapidLeague[];
}

export async function getAllLeagues(): Promise<RapidLeague[]> {
  const res = await rapidGet<AllLeaguesRes>(
    "football-get-all-leagues-with-countries",
    {},
    86400,
  );
  return res?.leagues ?? [];
}

export async function getAllCountries(): Promise<RapidCountry[]> {
  const res = await rapidGet<CountriesRes>(
    "football-get-all-countries",
    {},
    86400,
  );
  return res?.countries ?? [];
}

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
