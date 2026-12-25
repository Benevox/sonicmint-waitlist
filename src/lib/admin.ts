export type Stats = {
  total: number;
  last7Days: number;
  previous7Days: number;
  weekly: { weekStart: string; count: number }[];
  countries: { country: string; count: number }[];
  unknownCountry: number;
  recent: { email: string; country: string | null; joinedAt: string }[];
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, { body, token }: { body?: unknown; token?: string } = {}): Promise<T> {
  const response = await fetch(`/api/admin/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  }).catch(() => null);

  if (!response) throw new ApiError("Can't reach the server. Check your connection.", 0);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = data?.message || "Something went wrong.";
    throw new ApiError(message, response.status);
  }
  return data as T;
}

export const adminApi = {
  checkCode: (code: string) => request<{ setupToken: string }>("code", { body: { code } }),
  createAccount: (email: string, password: string, setupToken: string) =>
    request<{ token: string }>("account", { body: { email, password }, token: setupToken }),
  login: (email: string, password: string) => request<{ token: string }>("login", { body: { email, password } }),
  stats: (token: string) => request<Stats>("stats", { token }),
};
