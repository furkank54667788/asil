import { ensureDatabase, getD1 } from "../../../db";
import { isAdminRequest, unauthorized } from "../../../lib/admin-auth";

export async function GET() {
  try {
    await ensureDatabase();
    const row = await getD1()
      .prepare("SELECT payload FROM site_settings WHERE id = ?")
      .bind(1)
      .first<{ payload: string }>();
    return Response.json({ settings: row ? JSON.parse(row.payload) : null });
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  try {
    const settings = await request.json();
    if (!settings || typeof settings !== "object") {
      return Response.json({ error: "Geçersiz ayarlar." }, { status: 400 });
    }
    await ensureDatabase();
    await getD1()
      .prepare(
        "INSERT INTO site_settings (id, payload, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = excluded.updated_at",
      )
      .bind(1, JSON.stringify(settings), new Date().toISOString())
      .run();
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
