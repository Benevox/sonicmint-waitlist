import { isValid } from "i18n-iso-countries";
import { fail, guard, parseEmail, readJson, reply } from "@/lib/server/http";
import { db } from "@/lib/server/db";

const country = (value: unknown) => {
  const code = typeof value === "string" ? value.toUpperCase() : "";
  return code.length === 2 && isValid(code) ? code : null;
};

export async function POST(request: Request) {
  const refused = await guard(request, "join");
  if (refused) return refused;

  const body = await readJson(request);
  const email = parseEmail(body.email);
  if (!email) return fail(400, "Enter a valid email address.");

  // A repeat signup is silently ignored, so the reply never reveals who is on the list.
  await db().waitlistEntry.createMany({
    data: [
      {
        email,
        // The host's IP lookup only covers visitors whose browser sent no country.
        country: country(body.country) ?? country(request.headers.get("x-vercel-ip-country")),
      },
    ],
    skipDuplicates: true,
  });
  return reply({ success: true });
}
