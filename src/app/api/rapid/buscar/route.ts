import { rapidGet } from "@/lib/rapidfootball";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (!q) return Response.json({ results: [] });

  try {
    const res = await rapidGet<unknown>(
      "football-all-search",
      { query: q },
      300,
    );
    return Response.json({ results: res ?? {} });
  } catch (e) {
    console.error("GET /api/rapid/buscar failed", e);
    return Response.json({ error: "Error interno" }, { status: 502 });
  }
}
