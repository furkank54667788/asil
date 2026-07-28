const COOKIE_NAME = "asil_admin_session";
const SESSION_SECONDS = 8 * 60 * 60;

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || "";

function constantTimeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

async function sessionToken() {
  const value = `${ADMIN_USERNAME}:${ADMIN_PASSWORD}:${SESSION_SECRET}`;
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function readCookie(request: Request, name: string) {
  const cookies = request.headers.get("cookie") || "";
  for (const part of cookies.split(";")) {
    const [key, ...value] = part.trim().split("=");
    if (key === name) return decodeURIComponent(value.join("="));
  }
  return "";
}

export async function verifyAdminCredentials(username: string, password: string) {
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !SESSION_SECRET) return false;
  return (
    constantTimeEqual(username, ADMIN_USERNAME) &&
    constantTimeEqual(password, ADMIN_PASSWORD)
  );
}

export async function isAdminRequest(request: Request) {
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !SESSION_SECRET) return false;
  const supplied = readCookie(request, COOKIE_NAME);
  const expected = await sessionToken();
  return constantTimeEqual(supplied, expected);
}

export async function createAdminCookie(request: Request) {
  const secure =
    new URL(request.url).protocol === "https:" || process.env.NODE_ENV === "production";
  return `${COOKIE_NAME}=${encodeURIComponent(await sessionToken())}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure ? "; Secure" : ""}`;
}

export function clearAdminCookie(request: Request) {
  const secure =
    new URL(request.url).protocol === "https:" || process.env.NODE_ENV === "production";
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure ? "; Secure" : ""}`;
}

export function unauthorized() {
  return Response.json(
    { error: "Bu işlem için yönetici girişi gerekli." },
    { status: 401 },
  );
}
