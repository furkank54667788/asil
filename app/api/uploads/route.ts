import { getMediaBucket } from "../../../db";
import { isAdminRequest, unauthorized } from "../../../lib/admin-auth";

const MAX_FILE_SIZE = 12 * 1024 * 1024;

export async function POST(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  try {
    const form = await request.formData();
    const file = form.get("file");
    const projectId = String(form.get("projectId") || "project");
    if (!(file instanceof File) || !file.type.startsWith("image/")) {
      return Response.json({ error: "Geçerli bir görsel seçin." }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return Response.json({ error: "Görsel en fazla 12 MB olabilir." }, { status: 413 });
    }

    const safeProject = projectId.replace(/[^a-zA-Z0-9_-]/g, "-");
    const extension = file.name.includes(".") ? file.name.split(".").pop() : "jpg";
    const key = `projects/${safeProject}/${crypto.randomUUID()}.${extension}`;
    await getMediaBucket().put(key, file.stream(), {
      httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000" },
      customMetadata: { originalName: file.name },
    });
    return Response.json({
      image: [`/api/media?key=${encodeURIComponent(key)}`, file.name],
    });
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 });
  }
}
