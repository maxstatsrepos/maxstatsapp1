import { getAllLeagues, getPopularLeagues } from "@/lib/rapid-leagues";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const countryIdRaw = new URL(req.url).searchParams.get("countryId");
  const countryId = Number(countryIdRaw ?? "");

  try {
    if (Number.isInteger(countryId) && countryId > 0) {
      const all = await getAllLeagues();
      const ligas = all
        .filter((l) => l.countryId === countryId)
        .sort((a, b) =>
          (a.localizedName || a.name).localeCompare(b.localizedName || b.name),
        );
      return Response.json(
        { ligas },
        { headers: { "Cache-Control": "private, max-age=3600" } },
      );
    }

    const ligas = await getPopularLeagues();
    return Response.json(
      { ligas },
      { headers: { "Cache-Control": "private, max-age=600" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/ligas failed", e);
    return Response.json(
      { error: (e as Error).message || "Error interno" },
      { status: 502 },
    );
  }
}
