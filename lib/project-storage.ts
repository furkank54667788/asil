export type ProjectImage = [string, string];
export type ProjectGroup = {
  id: string;
  title: string;
  subtitle: string;
  images: ProjectImage[];
};

export async function loadProjectGroups(fallback: ProjectGroup[]): Promise<ProjectGroup[]> {
  try {
    const response = await fetch("/api/projects", { cache: "no-store" });
    if (!response.ok) throw new Error("Projeler alınamadı.");
    const { projects } = await response.json();
    return Array.isArray(projects) ? projects : fallback;
  } catch {
    return fallback;
  }
}

export async function saveProjectGroups(groups: ProjectGroup[]) {
  const response = await fetch("/api/projects", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ projects: groups }),
  });
  if (!response.ok) throw new Error("Projeler kaydedilemedi.");
  window.dispatchEvent(new CustomEvent("asil-projects-updated"));
}

export async function uploadProjectImage(file: File, projectId: string): Promise<ProjectImage> {
  const form = new FormData();
  form.append("file", file);
  form.append("projectId", projectId);
  const response = await fetch("/api/uploads", { method: "POST", body: form });
  if (!response.ok) throw new Error("Fotoğraf yüklenemedi.");
  const { image } = await response.json();
  return image as ProjectImage;
}

export async function deleteProjectImage(src: string) {
  if (!src.startsWith("/api/media?key=")) return;
  await fetch(src, { method: "DELETE" });
}
