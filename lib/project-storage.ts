export type ProjectImage = [string, string];
export type ProjectGroup = {
  id: string;
  title: string;
  subtitle: string;
  images: ProjectImage[];
};

const DB_NAME = "asil-admin-db";
const STORE_NAME = "content";
const PROJECTS_KEY = "project-groups";

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadProjectGroups(fallback: ProjectGroup[]): Promise<ProjectGroup[]> {
  if (typeof window === "undefined") return fallback;
  const db = await database();
  return new Promise((resolve) => {
    const request = db.transaction(STORE_NAME).objectStore(STORE_NAME).get(PROJECTS_KEY);
    request.onsuccess = () => resolve(request.result || fallback);
    request.onerror = () => resolve(fallback);
  });
}

export async function saveProjectGroups(groups: ProjectGroup[]) {
  const db = await database();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(groups, PROJECTS_KEY);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  window.dispatchEvent(new CustomEvent("asil-projects-updated"));
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

