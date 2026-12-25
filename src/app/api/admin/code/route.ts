import { createToken, isMasterCode } from "@/lib/server/admin-auth";
import { fail, guard, readJson, reply } from "@/lib/server/http";

export async function POST(request: Request) {
  const refused = await guard(request, "code");
  if (refused) return refused;

  const { code } = await readJson(request);
  if (!isMasterCode(code)) return fail(401, "Wrong code");
  return reply({ setupToken: createToken("setup") });
}
