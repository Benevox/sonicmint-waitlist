import { hasToken } from "@/lib/server/admin-auth";
import { isConfigured } from "@/lib/server/db";
import { fail, reply } from "@/lib/server/http";
import { waitlistStats } from "@/lib/server/stats";

export async function GET(request: Request) {
  // Reading the header first keeps this route from being prerendered.
  const allowed = request.headers.has("authorization");
  if (!isConfigured()) return fail(503, "The database isn't set up yet.");
  if (!allowed || !hasToken(request, "admin")) return fail(401, "Sign in again");

  return reply(await waitlistStats());
}
