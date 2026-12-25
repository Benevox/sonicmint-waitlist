import { login } from "@/lib/server/admin-auth";
import { fail, guard, parseEmail, readJson, reply } from "@/lib/server/http";

export async function POST(request: Request) {
  const refused = await guard(request, "login");
  if (refused) return refused;

  const body = await readJson(request);
  const email = parseEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  const token = email && password.length <= 128 ? await login(email, password) : null;
  return token ? reply({ token }) : fail(401, "Wrong email or password");
}
