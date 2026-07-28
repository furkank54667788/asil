import { getMediaBucket } from "../../../db";
import { isAdminRequest, unauthorized } from "../../../lib/admin-auth";

export async function GET(request: Request) {
  try {
    const key = new URL(request.url).searchParams.get("key");
    if (!key) return new Response("Görsel bulunamadı.", { status: 404 });
    const object = await getMediaBucket().get(key);
    if (!object) return new Response("Görsel bulunamadı.", { status: 404 });
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    headers.set("cache-control", "public, max-age=31536000");
    return new Response(object.body, { headers });
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  try {
    const key = new URL(request.url).searchParams.get("key");
    if (!key) return Response.json({ ok: true });
    await getMediaBucket().delete(key);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
