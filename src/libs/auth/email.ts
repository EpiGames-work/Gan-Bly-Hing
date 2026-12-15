import { EMAIL_REGEXP } from "@/libs/auth/auth.config";
import { db } from "@/prisma/db";

export function isEmailValid(email: unknown): email is string {
    return typeof email === "string" && EMAIL_REGEXP.test(email);
}

export async function emailExists(email: string) {
    return (await db.orm.public.User.whereUnique({ email }).first()) !== null;
}

export async function getUserFromEmail(email: string) {
    return await db.orm.public.User.whereUnique({ email }).first();
}
