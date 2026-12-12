
import { apiRequest } from "@/services/api";
import type { Event } from "@/types/event";

export async function fetchEvents(): Promise<Event[]> {
  const response = await apiRequest("/api/events");

  if (!response.ok) {
    throw new Error("Gagal mengambil event");
  }

  return response.json();
}
