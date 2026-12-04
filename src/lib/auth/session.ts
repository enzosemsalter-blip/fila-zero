import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { generateOpaqueToken } from "@/lib/auth/crypto";

export const SESSION_COOKIE_NAME = "fz_session";
export const GUEST_TICKET_COOKIE_NAME = "fz_guest_ticket";

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 14; // 14 dias

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: string;
  emailVerifiedAt: Date | null;
  staffEstablishments: {
    establishmentId: number;
    establishmentSlug: string;
    establishmentName: string;
    role: string;
  }[];
}

export async function createUserSession(userId: number): Promise<string> {
  const sessionId = generateOpaqueToken(32);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await prisma.session.create({
    data: {
      id: sessionId,
      userId,
      expiresAt,
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    secure: process.env.NODE_ENV === "production",
  });

  return sessionId;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (sessionId) {
    await prisma.session.deleteMany({ where: { id: sessionId } });
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionId) return null;

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      user: {
        include: {
          staffRoles: {
            include: {
              establishment: {
                select: { id: true, slug: true, name: true },
              },
            },
          },
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
    emailVerifiedAt: session.user.emailVerifiedAt,
    staffEstablishments: session.user.staffRoles.map((sr) => ({
      establishmentId: sr.establishment.id,
      establishmentSlug: sr.establishment.slug,
      establishmentName: sr.establishment.name,
      role: sr.role,
    })),
  };
}

export async function setGuestTicketCookie(ticketId: number): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(GUEST_TICKET_COOKIE_NAME, String(ticketId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12, // 12 horas
    secure: process.env.NODE_ENV === "production",
  });
}

export async function getGuestTicketId(): Promise<number | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(GUEST_TICKET_COOKIE_NAME)?.value;
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function clearGuestTicketCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(GUEST_TICKET_COOKIE_NAME);
}
