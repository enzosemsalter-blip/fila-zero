import { getSessionUser, type SessionUser } from "@/lib/auth/session";

export async function requireStaffForSlug(slug: string): Promise<{
  user: SessionUser | null;
  authorized: boolean;
}> {
  const user = await getSessionUser();
  if (!user) return { user: null, authorized: false };

  const authorized =
    user.role === "ADMIN" ||
    user.staffEstablishments.some((s) => s.establishmentSlug === slug);

  return { user, authorized };
}
