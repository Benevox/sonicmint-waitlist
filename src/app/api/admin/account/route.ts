import { createAdmin, hasToken, login } from "@/lib/server/admin-auth";
import { fail, guard, parseEmail, readJson, reply } from "@/lib/server/http";

export async function POST(request: Request) {
  const refused = await guard(request, "account");
  if (refused) return refused;
  if (!hasToken(request, "setup")) return fail(401, "Enter the master code again");

  const body = await readJson(request);
  const email = parseEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  if (!email) return fail(400, "Enter a valid email address.");
  if (password.length < 10 || password.length > 128) return fail(400, "Use a password of 10 to 128 characters.");

  if (!(await createAdmin(email, password))) return fail(409, "An account with that email already exists");
  return reply({ token: await login(email, password) });
}
