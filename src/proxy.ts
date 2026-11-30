import { NextRequest, NextResponse } from "next/server";
import { isAdminToken, maintenancePage, maintenanceState, openInMaintenance } from "./lib/maintenance";

// Manutenzione (vedi lib/maintenance), poi wiki.argh.space/<x>  ->  /wiki/<x>   (admin, api e asset restano invariati)
export async function proxy(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  const { pathname } = req.nextUrl;
  if (!openInMaintenance(pathname)) {
    const m = await maintenanceState();
    if (m.on && !(await isAdminToken(req.cookies.get("argh_admin_session")?.value))) {
      const lang = (req.cookies.get("lang")?.value ?? req.headers.get("accept-language") ?? "it").startsWith("en") ? "en" : "it";
      return new NextResponse(maintenancePage(lang, m.message), {
        status: 503, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "600" },
      });
    }
  }
  if (host.startsWith("wiki.") && !/^\/(admin|wiki|account|novita|dashboard|percorso|verifica|slide|unsubscribe|privacy|cookie|_next|api)(\/|$)/.test(pathname) && !pathname.includes(".")) {
    const url = req.nextUrl.clone();
    url.pathname = "/wiki" + (pathname === "/" ? "" : pathname);
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
