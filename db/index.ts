import { env } from "cloudflare:workers";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "./schema";

let schemaReady: Promise<void> | null = null;

export function getD1() {
  if (!env.DB) throw new Error("D1 binding `DB` is unavailable.");
  return env.DB;
}

export function getMediaBucket() {
  if (!env.MEDIA) throw new Error("R2 binding `MEDIA` is unavailable.");
  return env.MEDIA;
}

export function getDb() {
  return drizzle(getD1(), { schema });
}

export function ensureDatabase() {
  if (!schemaReady) {
    const d1 = getD1();
    schemaReady = d1.batch([
      d1.prepare("CREATE TABLE IF NOT EXISTS site_settings (id INTEGER PRIMARY KEY, payload TEXT NOT NULL, updated_at TEXT NOT NULL)"),
      d1.prepare("CREATE TABLE IF NOT EXISTS project_groups (id TEXT PRIMARY KEY, title TEXT NOT NULL, subtitle TEXT NOT NULL, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)"),
      d1.prepare("CREATE TABLE IF NOT EXISTS project_images (id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES project_groups(id) ON DELETE CASCADE, src TEXT NOT NULL, alt TEXT NOT NULL, object_key TEXT, sort_order INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)"),
      d1.prepare("CREATE INDEX IF NOT EXISTS project_images_project_id_idx ON project_images(project_id)"),
      d1.prepare("CREATE TABLE IF NOT EXISTS quote_requests (id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT, project_type TEXT NOT NULL, location TEXT, note TEXT, status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL, updated_at TEXT NOT NULL)"),
      d1.prepare("CREATE INDEX IF NOT EXISTS quote_requests_created_at_idx ON quote_requests(created_at DESC)"),
      d1.prepare("CREATE INDEX IF NOT EXISTS quote_requests_status_idx ON quote_requests(status)"),
    ]).then(() => undefined).catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
}
