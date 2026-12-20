import { rapidGet } from "@/lib/rapidfootball";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await rapidGet<unknown>(
      "football-popular-leagues",
      {},
      3600,
    );
    return Response.json({ ok: true, sample: data });
  } catch (e) {
    console.error("rapid ping failed", e);
    return Response.json(
      { ok: false, error: (e as Error).message },
      { status: 502 },
    );
  }
}
