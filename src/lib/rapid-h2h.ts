import { rapidGet } from "./rapidfootball";
import type { H2H } from "./model";

interface H2HMatch {
  home: { id: number; name: string };
  away: { id: number; name: string };
  status?: {
    utcTime?: string;
    scoreStr?: [number, number];
  };
  finished?: boolean;
}

interface H2HRes {
  lineup: {
    summary?: [number, number, number];
    matches: H2HMatch[];
  };
}

export async function getH2H(
  teamA: number,
  teamB: number,
): Promise<H2H | null> {
  try {
    const res = await rapidGet<H2HRes>(
      "football-get-head-to-head",
      { teamId1: teamA, teamId2: teamB },
      86400,
    );
    const matches = res?.lineup?.matches ?? [];
    if (!matches.length) return null;

    let wa = 0, wb = 0, dr = 0;
    for (const m of matches) {
      const score = m.status?.scoreStr;
      if (!score || score.length < 2) continue;
      const [fh, fa] = score;
      const aLocal = m.home.id === teamA;
      if (fh === fa) dr++;
      else if ((aLocal && fh > fa) || (!aLocal && fa > fh)) wa++;
      else wb++;
    }
    const t = wa + wb + dr;
    if (!t) return null;

    return {
      partidos: t,
      wins_a: wa,
      wins_b: wb,
      draws: dr,
      win_rate_a: wa / t,
      win_rate_b: wb / t,
      draw_rate: dr / t,
    };
  } catch {
    return null;
  }
}
