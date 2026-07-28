import { ensureDatabase, getD1 } from "../../../db";
import { isAdminRequest, unauthorized } from "../../../lib/admin-auth";

type IncomingProject = {
  id: string;
  title: string;
  subtitle: string;
  images: [string, string][];
};

export async function GET() {
  try {
    await ensureDatabase();
    const d1 = getD1();
    const [groupsResult, imagesResult] = await Promise.all([
      d1.prepare("SELECT id, title, subtitle FROM project_groups ORDER BY sort_order, created_at").all(),
      d1.prepare("SELECT project_id, src, alt FROM project_images ORDER BY sort_order, created_at").all(),
    ]);
    const images = imagesResult.results as Array<{ project_id: string; src: string; alt: string }>;
    const projects = (groupsResult.results as Array<{ id: string; title: string; subtitle: string }>).map(
      (group) => ({
        id: group.id,
        title: group.title,
        subtitle: group.subtitle,
        images: images
          .filter((image) => image.project_id === group.id)
          .map((image) => [image.src, image.alt] as [string, string]),
      }),
    );
    return Response.json({ projects: projects.length ? projects : null });
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminRequest(request))) return unauthorized();
  try {
    const body = (await request.json()) as { projects?: IncomingProject[] };
    if (!Array.isArray(body.projects)) {
      return Response.json({ error: "Geçersiz proje listesi." }, { status: 400 });
    }
    await ensureDatabase();
    const d1 = getD1();
    const now = new Date().toISOString();
    const statements = [
      d1.prepare("DELETE FROM project_images"),
      d1.prepare("DELETE FROM project_groups"),
    ];

    body.projects.forEach((project, projectIndex) => {
      if (!project.id || !project.title || !Array.isArray(project.images)) return;
      statements.push(
        d1
          .prepare(
            "INSERT INTO project_groups (id, title, subtitle, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
          )
          .bind(project.id, project.title, project.subtitle || "", projectIndex, now, now),
      );
      project.images.forEach((image, imageIndex) => {
        if (!Array.isArray(image) || !image[0]) return;
        const objectKey = getObjectKey(image[0]);
        statements.push(
          d1
            .prepare(
              "INSERT INTO project_images (id, project_id, src, alt, object_key, sort_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
            )
            .bind(
              crypto.randomUUID(),
              project.id,
              image[0],
              image[1] || `${project.title} görseli`,
              objectKey,
              imageIndex,
              now,
            ),
        );
      });
    });

    await d1.batch(statements);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: String(error) }, { status: 500 });
  }
}

function getObjectKey(src: string) {
  if (!src.startsWith("/api/media?key=")) return null;
  try {
    return new URL(src, "https://local.invalid").searchParams.get("key");
  } catch {
    return null;
  }
}
