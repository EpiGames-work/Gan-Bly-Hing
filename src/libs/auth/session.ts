import { randomBytes } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import {
    SESSION_COOKIE_NAME,
    SESSION_DURATION_MS,
    SESSION_TOKEN_BYTES,
} from "@/libs/auth/auth.config";
import { db } from "@/prisma/db";

export async function generateToken(expireMS: number) {
    const token = randomBytes(SESSION_TOKEN_BYTES).toString("hex");
    const expiresAt = new Date(Date.now() + expireMS);
    return { token, expiresAt };
}

export async function createSession(userId: string) {
    const { token, expiresAt } = await generateToken(SESSION_DURATION_MS);

    await db.orm.public.Session.create({ token, userId, expiresAt });

    return { token, expiresAt };
}

export async function deleteSession(token: string) {
    await db.orm.public.Session.where({ token }).deleteAll();
}

export async function getSessionUser(token: string) {
    await io();

    const session = await db.orm.public.Session.whereUnique({ token })
        .include("user")
        .first();

    if (
        !session ||
        !session.user.confirmed ||
        session.user.deletionScheduledAt
    ) {
        return null;
    }

    if (session.expiresAt < new Date()) {
        await db.orm.public.Session.where({ token }).delete();
        return null;
    }

    return session.user;
}

export async function getCurrentUser() {
    const stored = await cookies();
    const token = stored.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    return getSessionUser(token);
}
