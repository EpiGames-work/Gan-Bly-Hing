import { db } from "@/prisma/db";

export async function deleteVerificationToken(token: string) {
    return await db.orm.public.VerificationToken.whereUnique({
        token,
    }).delete();
}

export async function getVerificationToken(token: string) {
    return await db.orm.public.VerificationToken.whereUnique({ token }).first();
}
