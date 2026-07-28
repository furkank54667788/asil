import {
  clearAdminCookie,
  createAdminCookie,
  isAdminRequest,
  verifyAdminCredentials,
} from "../../../lib/admin-auth";

export async function GET(request: Request) {
  return Response.json({ authenticated: await isAdminRequest(request) });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!(await verifyAdminCredentials(username, password))) {
    return Response.json(
      { error: "Kullanıcı adı veya şifre hatalı." },
      { status: 401 },
    );
  }

  return Response.json(
    { authenticated: true },
    { headers: { "set-cookie": await createAdminCookie(request) } },
  );
}

export async function DELETE(request: Request) {
  return Response.json(
    { authenticated: false },
    { headers: { "set-cookie": clearAdminCookie(request) } },
  );
}
