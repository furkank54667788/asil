import { ensureDatabase, getD1 } from "../../../db";
import { isAdminRequest, unauthorized } from "../../../lib/admin-auth";

const statuses = new Set(["new", "read", "contacted", "closed"]);

function clean(value: unknown, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function GET(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  await ensureDatabase();
  const result = await getD1()
    .prepare("SELECT id, name, phone, email, project_type AS projectType, location, note, status, created_at AS createdAt, updated_at AS updatedAt FROM quote_requests ORDER BY created_at DESC")
    .all();
  return Response.json({ requests: result.results ?? [] });
}

export async function POST(request: Request) {
  await ensureDatabase();
  const body = await request.json().catch(() => ({}));
  const name = clean(body.name, 100);
  const phone = clean(body.phone, 40);
  const email = clean(body.email, 160);
  const projectType = clean(body.projectType, 120);
  const location = clean(body.location, 160);
  const note = clean(body.note, 1500);

  if (!name || !phone || !projectType) {
    return Response.json({ error: "Ad soyad, telefon ve proje türü zorunludur." }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await getD1()
    .prepare("INSERT INTO quote_requests (id, name, phone, email, project_type, location, note, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'new', ?, ?)")
    .bind(id, name, phone, email || null, projectType, location || null, note || null, now, now)
    .run();

  return Response.json({ ok: true, id }, { status: 201 });
}

export async function PATCH(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  await ensureDatabase();
  const body = await request.json().catch(() => ({}));
  const id = clean(body.id, 80);
  const status = clean(body.status, 20);
  if (!id || !statuses.has(status)) {
    return Response.json({ error: "Geçersiz talep veya durum." }, { status: 400 });
  }
  await getD1()
    .prepare("UPDATE quote_requests SET status = ?, updated_at = ? WHERE id = ?")
    .bind(status, new Date().toISOString(), id)
    .run();
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  await ensureDatabase();
  const id = new URL(request.url).searchParams.get("id")?.trim();
  if (!id) return Response.json({ error: "Talep kimliği gerekli." }, { status: 400 });
  await getD1().prepare("DELETE FROM quote_requests WHERE id = ?").bind(id).run();
  return Response.json({ ok: true });
}
