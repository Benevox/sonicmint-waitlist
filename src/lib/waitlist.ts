import { browserCountry } from "./browser-country";

/** POST /api/waitlist with { email, country? }. */
export async function joinWaitlist(email: string): Promise<void> {
  const country = await browserCountry();
  const response = await fetch("/api/waitlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, country }),
  }).catch(() => null);

  if (response?.status === 503) throw new Error("Signups aren't open yet. Please check back soon.");
  if (!response?.ok) throw new Error("We couldn't add you just now. Please try again.");
}
