import { rapidGet } from "./rapidfootball";

export async function getEventOdds(eventId: number): Promise<unknown | null> {
  try {
    return await rapidGet<unknown>(
      "football-event-odds",
      { eventId },
      300,
    );
  } catch {
    return null;
  }
}
