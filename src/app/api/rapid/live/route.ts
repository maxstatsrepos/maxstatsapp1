import { getLiveMatches } from "@/lib/rapid-matches";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const matches = await getLiveMatches();
    return Response.json(
      { matches },
      { headers: { "Cache-Control": "private, max-age=30" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/live failed", e);
    return Response.json({ error: "Error interno" }, { status: 502 });
  }
}
