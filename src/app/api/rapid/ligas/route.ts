import { getAllLeagues } from "@/lib/rapid-leagues";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const ligas = await getAllLeagues();
    return Response.json(
      { ligas },
      { headers: { "Cache-Control": "private, max-age=3600" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/ligas failed", e);
    return Response.json(
      { error: (e as Error).message || "Error interno" },
      { status: 502 },
    );
  }
}
