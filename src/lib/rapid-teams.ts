import { rapidGet } from "./rapidfootball";

interface TeamLogoRes {
  url?: string;
  logo?: string;
  image?: string;
  team?: { logo?: string; image?: string };
}

/**
 * Devuelve la URL del logo de un equipo por id.
 * Cachea 7 días.
 */
export async function getTeamLogo(teamId: number): Promise<string | null> {
  try {
    const res = await rapidGet<TeamLogoRes>(
      "football-team-logo",
      { teamId },
      7 * 86400,
    );
    return (
      res?.url ??
      res?.logo ??
      res?.image ??
      res?.team?.logo ??
      res?.team?.image ??
      null
    );
  } catch {
    return null;
  }
}
