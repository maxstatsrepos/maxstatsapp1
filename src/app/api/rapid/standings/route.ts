import { getStandingAll } from "@/lib/rapid-standings";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const leagueId = Number(sp.get("leagueId") ?? "");
  const season = sp.get("season") ?? undefined;
  if (!Number.isInteger(leagueId)) {
    return Response.json({ error: "Falta leagueId" }, { status: 400 });
  }
  try {
    const rows = await getStandingAll(leagueId, season);
    return Response.json(
      { rows },
      { headers: { "Cache-Control": "private, max-age=3600" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/standings failed", e);
    return Response.json(
      { error: (e as Error).message || "Error interno" },
      { status: 502 },
    );
  }
}
