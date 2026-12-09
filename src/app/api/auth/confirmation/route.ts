import { type NextRequest, NextResponse } from "next/server";
import {
    type ConfirmationFailure,
    TOKEN_COOKIE_NAME,
} from "@/libs/auth/auth.config";
import { confirmUser } from "@/libs/auth/user";
import {
    deleteVerificationToken,
    getVerificationToken,
} from "@/libs/auth/verification";

function redirectToLogin(req: NextRequest, reason?: ConfirmationFailure) {
    const url = new URL("/login", req.url);
    url.searchParams.set("confirmed", reason ? "false" : "true");
    if (reason) {
        url.searchParams.set("reason", reason);
    }
    return NextResponse.redirect(url);
}

export async function GET(req: NextRequest) {
    const token = req.nextUrl.searchParams.get(TOKEN_COOKIE_NAME);
    if (!token) return redirectToLogin(req, "missing");

    try {
        const verificationToken = await getVerificationToken(token);
        if (!verificationToken) return redirectToLogin(req, "invalid");

        if (verificationToken.expiresAt < new Date()) {
            await deleteVerificationToken(token);
            return redirectToLogin(req, "expired");
        }

        await confirmUser(verificationToken.userId);
        await deleteVerificationToken(token);

        return redirectToLogin(req);
    } catch (_e) {
        return redirectToLogin(req, "invalid");
    }
}
