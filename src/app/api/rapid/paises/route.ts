import { getAllCountries } from "@/lib/rapid-leagues";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const paises = await getAllCountries();
    return Response.json(
      { paises },
      { headers: { "Cache-Control": "private, max-age=3600" } },
    );
  } catch (e) {
    console.error("GET /api/rapid/paises failed", e);
    return Response.json({ error: "Error interno" }, { status: 502 });
  }
}
