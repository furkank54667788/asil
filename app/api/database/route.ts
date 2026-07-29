import { ensureDatabase, getD1 } from "../../../db";
import { isAdminRequest, unauthorized } from "../../../lib/admin-auth";

type ManagedTable =
  | "site_settings"
  | "project_groups"
  | "project_images"
  | "quote_requests";

const managedTables = new Set<ManagedTable>([
  "site_settings",
  "project_groups",
  "project_images",
  "quote_requests",
]);

function clean(value: unknown, max = 1000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

async function snapshot() {
  const db = getD1();
  const [settings, groups, images, quotes] = await Promise.all([
    db.prepare("SELECT id, payload, updated_at AS updatedAt FROM site_settings ORDER BY id").all(),
    db.prepare("SELECT id, title, subtitle, sort_order AS sortOrder, created_at AS createdAt, updated_at AS updatedAt FROM project_groups ORDER BY sort_order, created_at").all(),
    db.prepare("SELECT id, project_id AS groupId, src, alt, sort_order AS sortOrder, created_at AS createdAt FROM project_images ORDER BY project_id, sort_order, created_at").all(),
    db.prepare("SELECT id, name, phone, email, project_type AS projectType, location, note, status, created_at AS createdAt, updated_at AS updatedAt FROM quote_requests ORDER BY created_at DESC").all(),
  ]);

  return {
    stats: {
      settings: settings.results?.length ?? 0,
      projects: groups.results?.length ?? 0,
      images: images.results?.length ?? 0,
      quotes: quotes.results?.length ?? 0,
    },
    tables: {
      site_settings: settings.results ?? [],
      project_groups: groups.results ?? [],
      project_images: images.results ?? [],
      quote_requests: quotes.results ?? [],
    },
    generatedAt: new Date().toISOString(),
  };
}

export async function GET(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  await ensureDatabase();
  const data = await snapshot();
  const exportRequested = new URL(request.url).searchParams.get("export") === "1";

  if (exportRequested) {
    const date = new Date().toISOString().slice(0, 10);
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "content-disposition": `attachment; filename="asil-veritabani-${date}.json"`,
      },
    });
  }

  return Response.json(data);
}

export async function PATCH(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  await ensureDatabase();
  const body = await request.json().catch(() => ({}));
  const table = clean(body.table, 40) as ManagedTable;
  const id = clean(body.id, 120);
  if (!managedTables.has(table) || !id) {
    return Response.json({ error: "Geçersiz tablo veya kayıt." }, { status: 400 });
  }

  const db = getD1();
  const now = new Date().toISOString();
  if (table === "project_groups") {
    const title = clean(body.title, 160);
    const subtitle = clean(body.subtitle, 300);
    if (!title) return Response.json({ error: "Proje adı boş bırakılamaz." }, { status: 400 });
    await db.prepare("UPDATE project_groups SET title = ?, subtitle = ?, updated_at = ? WHERE id = ?")
      .bind(title, subtitle, now, id).run();
  } else if (table === "project_images") {
    await db.prepare("UPDATE project_images SET alt = ? WHERE id = ?")
      .bind(clean(body.alt, 300), id).run();
  } else if (table === "quote_requests") {
    const status = clean(body.status, 20);
    if (!["new", "read", "contacted", "closed"].includes(status)) {
      return Response.json({ error: "Geçersiz talep durumu." }, { status: 400 });
    }
    await db.prepare("UPDATE quote_requests SET status = ?, updated_at = ? WHERE id = ?")
      .bind(status, now, id).run();
  } else {
    return Response.json({ error: "Site ayarları İçerik bölümünden yönetilir." }, { status: 400 });
  }

  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  await ensureDatabase();
  const url = new URL(request.url);
  const table = clean(url.searchParams.get("table"), 40) as ManagedTable;
  const id = clean(url.searchParams.get("id"), 120);
  if (!managedTables.has(table) || !id || table === "site_settings") {
    return Response.json({ error: "Bu kayıt silinemez." }, { status: 400 });
  }

  const db = getD1();
  if (table === "project_groups") {
    await db.batch([
      db.prepare("DELETE FROM project_images WHERE project_id = ?").bind(id),
      db.prepare("DELETE FROM project_groups WHERE id = ?").bind(id),
    ]);
  } else if (table === "project_images") {
    await db.prepare("DELETE FROM project_images WHERE id = ?").bind(id).run();
  } else {
    await db.prepare("DELETE FROM quote_requests WHERE id = ?").bind(id).run();
  }

  return Response.json({ ok: true });
}
