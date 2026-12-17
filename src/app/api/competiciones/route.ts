import { apiGet } from "@/lib/football";

export const dynamic = "force-dynamic";

interface FDCompetition {
  id: number;
  name: string;
  code: string | null;
  emblem: string | null;
  area?: { name?: string };
}

export async function GET() {
  try {
    const data = await apiGet<{ competitions: FDCompetition[] }>(
      "competitions",
      undefined,
      86400,
    );
    const competiciones = (data.competitions ?? []).map((c) => ({
      id: String(c.id),
      code: c.code ?? "",
      nombre: c.name,
      pais: c.area?.name ?? "",
    }));
    return Response.json({ competiciones });
  } catch (e) {
    console.error("GET /api/competiciones failed", e);
    return Response.json({ error: "Error interno" }, { status: 502 });
  }
}
