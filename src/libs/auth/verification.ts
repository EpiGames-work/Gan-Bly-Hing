import { appUrl } from "@/libs/appUrl";
import {
    ACCOUNT_CONFIRM_SUBJECT,
    TOKEN_DURATION_MS,
} from "@/libs/auth/auth.config";
import { generateToken } from "@/libs/auth/session";
import { db } from "@/prisma/db";
import { sendMail } from "../smtp/smtp";
import { ACCOUNT_CONFIRM_API_ROUTE } from "./auth.api";

export async function deleteVerificationToken(token: string) {
    return await db.orm.public.VerificationToken.whereUnique({
        token,
    }).delete();
}

export async function getVerificationToken(token: string) {
    return await db.orm.public.VerificationToken.whereUnique({ token }).first();
}

export async function sendVerificationEmail(userId: string, email: string) {
    const { token, expiresAt } = await generateToken(TOKEN_DURATION_MS);

    await db.orm.public.VerificationToken.create({ token, userId, expiresAt });

    const verificationUrl = appUrl(
        `${ACCOUNT_CONFIRM_API_ROUTE}?token=${encodeURIComponent(token)}`,
    ).toString();

    const html = `
        <p>Confirm your account by clicking the link below : </p>
        <a href="${verificationUrl}">Confirm account</a>
        <p>Link expires in 24 hours.</p>
    `;

    await sendMail(email, ACCOUNT_CONFIRM_SUBJECT, html);
}
