import { clearCookie, destroySession } from "@/lib/server/core";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    await destroySession(req);
  } catch {
    /* sessiya allaqachon o'chirilgan */
  }
  const res = Response.json({ ok: true });
  res.headers.set("Set-Cookie", clearCookie());
  return res;
}
