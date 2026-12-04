import { cookies } from "next/headers";
import { prisma, withDbRead, withDbWrite } from "@/lib/db";
import {
  generateOpaqueToken,
  signPayload,
  verifySignedPayload,
} from "@/lib/auth/crypto";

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

interface SignedSessionPayload {
  sid: string;
  exp: number;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    emailVerifiedAt: string | null;
    staffEstablishments: SessionUser["staffEstablishments"];
  };
}

function mapUserToSessionUser(user: {
  id: number;
  name: string;
  email: string;
  role: string;
  emailVerifiedAt: Date | null;
  staffRoles: {
    role: string;
    establishment: { id: number; slug: string; name: string };
  }[];
}): SessionUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    emailVerifiedAt: user.emailVerifiedAt,
    staffEstablishments: user.staffRoles.map((sr) => ({
      establishmentId: sr.establishment.id,
      establishmentSlug: sr.establishment.slug,
      establishmentName: sr.establishment.name,
      role: sr.role,
    })),
  };
}

export async function createUserSession(userId: number): Promise<string> {
  const sessionId = generateOpaqueToken(24);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  const user = await withDbWrite(async () => {
    const [found] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        include: {
          staffRoles: {
            include: {
              establishment: {
                select: { id: true, slug: true, name: true },
              },
            },
          },
        },
      }),
      prisma.session.create({
        data: {
          id: sessionId,
          userId,
          expiresAt,
        },
      }),
    ]);
    return found;
  });

  const sessionUser: SessionUser | null = user
    ? mapUserToSessionUser(user)
    : null;

  const cookieValue = sessionUser
    ? signPayload<SignedSessionPayload>({
        sid: sessionId,
        exp: expiresAt.getTime(),
        user: {
          ...sessionUser,
          emailVerifiedAt: sessionUser.emailVerifiedAt
            ? sessionUser.emailVerifiedAt.toISOString()
            : null,
        },
      })
    : sessionId;

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
    secure: process.env.NODE_ENV === "production",
  });

  return cookieValue;
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (raw) {
    const signed = verifySignedPayload<SignedSessionPayload>(raw);
    const sid = signed?.sid ?? raw;
    await withDbWrite(() => prisma.session.deleteMany({ where: { id: sid } }));
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const signed = verifySignedPayload<SignedSessionPayload>(raw);

  if (signed) {
    if (signed.exp < Date.now()) {
      return null;
    }

    const dbUser = await withDbRead(() =>
      prisma.user.findUnique({
        where: { id: signed.user.id },
        include: {
          staffRoles: {
            include: {
              establishment: {
                select: { id: true, slug: true, name: true },
              },
            },
          },
        },
      })
    );

    if (dbUser) {
      return mapUserToSessionUser(dbUser);
    }

    return {
      ...signed.user,
      emailVerifiedAt: signed.user.emailVerifiedAt
        ? new Date(signed.user.emailVerifiedAt)
        : null,
    };
  }

  // Compatibilidade com tokens opacos simples gravados apenas em SQLite
  const session = await withDbRead(
    () =>
      prisma.session.findUnique({
        where: { id: raw },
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
      }),
    { forceFresh: true }
  );

  if (!session || session.expiresAt.getTime() < Date.now()) {
    return null;
  }

  return mapUserToSessionUser(session.user);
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
