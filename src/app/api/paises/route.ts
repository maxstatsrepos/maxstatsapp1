import { getAllLeagues, getAllCountries } from "@/lib/rapid-leagues";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [paises, ligas] = await Promise.all([
      getAllCountries(),
      getAllLeagues().catch(() => []),
    ]);

    const byCountry: Record<number, { id: number; name: string; count: number }[]> = {};
    for (const l of ligas) {
      const cid = l.countryId;
      if (!cid) continue;
      const arr = byCountry[cid] ?? [];
      arr.push({ id: l.id, name: l.localizedName || l.name, count: l.totalGames ?? 0 });
      byCountry[cid] = arr;
    }

    const out = paises
      .filter((p) => p.id && p.name)
      .map((p) => ({
        id: p.id,
        name: p.localizedName || p.name,
        code: p.code ?? null,
        flag: p.flag ?? null,
        leagues: (byCountry[p.id] ?? []).sort((a, b) => a.name.localeCompare(b.name)),
      }))
      .filter((p) => p.leagues.length > 0)
      .sort((a, b) => a.name.localeCompare(b.name));

    return Response.json(
      { paises: out },
      { headers: { "Cache-Control": "private, max-age=3600" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/paises failed", e);
    return Response.json(
      { error: (e as Error).message || "Error interno" },
      { status: 502 },
    );
  }
}
