import { getPopularLeagues } from "@/lib/rapid-leagues";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const ligas = await getPopularLeagues();
    return Response.json(
      { ligas },
      { headers: { "Cache-Control": "private, max-age=600" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/ligas failed", e);
    return Response.json({ error: "Error interno" }, { status: 502 });
  }
}
