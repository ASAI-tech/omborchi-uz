import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, assertTenant, err, jsonResponse } from "@/lib/server/core";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

/** Faylni autentifikatsiyadan o'tgan va o'z muassasasiga tegishli foydalanuvchiga qaytaradi. */
export async function GET(req: Request, ctx: Ctx) {
  try {
    const { id } = await ctx.params;
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");
    const [file] = await db.select().from(t.files).where(eq(t.files.id, Number(id)));
    if (!file) throw err(404, "NOT_FOUND", "Fayl topilmadi");
    assertTenant(s, file.institutionId);
    const full = path.join(process.cwd(), "uploads", file.institutionId, file.path);
    if (!existsSync(full)) throw err(404, "FILE_MISSING", "Fayl serverda mavjud emas");
    const buf = readFileSync(full);
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": file.mime ?? "application/octet-stream",
        "Content-Length": String(buf.length),
        "Cache-Control": "private, max-age=0, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (e) {
    return jsonResponse(e);
  }
}
