import { connection } from "next/server";
import { getUpcomingEvents } from "@/lib/civic-events";
import CivicEngagementClient from "./CivicEngagementClient";

export default async function CivicEngagementPage() {
  // Render on each request so past events drop off without a redeploy
  await connection();
  return <CivicEngagementClient events={getUpcomingEvents()} />;
}
