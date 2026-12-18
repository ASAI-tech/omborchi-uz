import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { db } from "@/db";
import * as t from "@/db/schema";
import { readSession, writeAudit, uid, jsonResponse, err } from "@/lib/server/core";

export const dynamic = "force-dynamic";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};
const MAX = 5 * 1024 * 1024;

/** Xavfsiz fayl yuklash: tur tekshiriladi, hajm cheklanadi, fayl public papkaga tushmaydi. */
export async function POST(req: Request) {
  try {
    const s = await readSession(req);
    if (!s) throw err(401, "UNAUTHORIZED", "Tizimga kiring");

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw err(422, "VALIDATION", "Fayl yuborilmagan");
    if (!ALLOWED[file.type]) throw err(422, "BAD_TYPE", "Faqat JPG, PNG, WebP yoki PDF yuklash mumkin");
    if (file.size > MAX) throw err(422, "TOO_LARGE", "Fayl hajmi 5 MB dan oshmasligi kerak");

    const dir = path.join(process.cwd(), "uploads", s.institutionId);
    mkdirSync(dir, { recursive: true });
    const stored = `${uid("f")}.${ALLOWED[file.type]}`;
    writeFileSync(path.join(dir, stored), Buffer.from(await file.arrayBuffer()));

    const [{ id }] = await db
      .insert(t.files)
      .values({
        institutionId: s.institutionId,
        path: stored,
        filename: (file.name || "fayl").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 180),
        mime: file.type,
        size: file.size,
        uploadedBy: s.fio,
      })
      .returning({ id: t.files.id });

    await writeAudit({
      institutionId: s.institutionId,
      actor: s.fio,
      actorId: String(s.userId),
      role: s.role,
      action: "Fayl yuklandi",
      target: file.name,
      next: `#${id} (${file.type}, ${file.size} bayt)`,
    });
    return Response.json({ ok: true, id, url: `/api/files/${id}` });
  } catch (e) {
    return jsonResponse(e);
  }
}
