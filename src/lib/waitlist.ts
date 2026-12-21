import { browserCountry } from "./browser-country";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/** POST {NEXT_PUBLIC_API_URL}/waitlist with { email, country? }. */
export async function joinWaitlist(email: string): Promise<void> {
  if (!API_URL) throw new Error("Signups aren't open yet. Please check back soon.");

  const country = await browserCountry();
  const response = await fetch(`${API_URL}/waitlist`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, country }),
  }).catch(() => null);

  if (!response?.ok) throw new Error("We couldn't add you just now. Please try again.");
}
