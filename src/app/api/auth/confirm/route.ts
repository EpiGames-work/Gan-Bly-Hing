import { type NextRequest, NextResponse } from "next/server";
import { TOKEN_COOKIE_NAME } from "@/libs/auth/auth.config";
import { confirmUser } from "@/libs/auth/user";
import {
    deleteVerificationToken,
    getVerificationToken,
} from "@/libs/auth/verification";
import { HttpStatus } from "@/libs/http";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get(TOKEN_COOKIE_NAME);

    if (!token) {
        return NextResponse.json(
            { error: "No token provided" },
            { status: HttpStatus.BAD_REQUEST },
        );
    }

    const verificationToken = await getVerificationToken(token);

    if (!verificationToken) {
        return NextResponse.json(
            { error: "Invalid/Expired token" },
            { status: HttpStatus.BAD_REQUEST },
        );
    }

    if (verificationToken.expiresAt < new Date()) {
        await deleteVerificationToken(token);
        return NextResponse.json(
            { error: "Expired token" },
            { status: HttpStatus.BAD_REQUEST },
        );
    }

    await confirmUser(verificationToken.userId);
    await deleteVerificationToken(token);

    return NextResponse.redirect(new URL("/login?confirmed=true", req.url));
}
