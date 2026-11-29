import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|favicon.svg|manifest.json|sw.js|logo-icon.svg|logo-text.svg|images/|icons/|mascot/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
