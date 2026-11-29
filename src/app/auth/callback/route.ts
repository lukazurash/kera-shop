import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/validation";

// Landing page for the email confirmation link: swaps the one-time code for a session.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  if (code) {
    const { createSessionClient } = await import("@/lib/supabase/server");
    const { error } = await (await createSessionClient()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
  }
  return NextResponse.redirect(new URL("/login?error=link", request.url));
}
