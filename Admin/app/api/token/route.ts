// app/api/token/route.ts
// Route handler internal — baca session cookie server-side dan return token.
// Hanya bisa dipanggil dari browser yang sudah login (cookie ikut otomatis).

import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const SESSION_COOKIE = 'krs_admin_session';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value ?? null;

  if (!token) {
    return NextResponse.json({ token: null }, { status: 401 });
  }

  return NextResponse.json({ token });
}
