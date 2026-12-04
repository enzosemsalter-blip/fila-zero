import type { SessionUser } from "@/lib/auth/session";
import { StickyNavbar } from "@/components/product/StickyNavbar";

export function Navbar({
  user,
  activePath = "/",
}: {
  user: SessionUser | null;
  activePath?: string;
}) {
  const summary = user
    ? {
        id: user.id,
        name: user.name,
        isStaff:
          user.role === "ADMIN" || user.staffEstablishments.length > 0,
      }
    : null;

  return <StickyNavbar user={summary} activePath={activePath} />;
}
