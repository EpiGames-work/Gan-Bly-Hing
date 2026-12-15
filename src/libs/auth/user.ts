import { USERNAME_REGEXP } from "@/libs/auth/auth.config";
import { hashPassword } from "@/libs/auth/password";
import { db } from "@/prisma/db";

export function isUsernameValid(username: unknown): username is string {
    return typeof username === "string" && USERNAME_REGEXP.test(username);
}

export async function usernameExists(username: string) {
    return (
        (await db.orm.public.User.whereUnique({ username }).first()) !== null
    );
}

export async function createUser(
    email: string,
    username: string,
    password: string,
) {
    const passwordHash = await hashPassword(password);
    return await db.orm.public.User.create({ email, username, passwordHash });
}

export async function confirmUser(id: string, confirmed = true) {
    return await db.orm.public.User.whereUnique({ id }).update({ confirmed });
}
