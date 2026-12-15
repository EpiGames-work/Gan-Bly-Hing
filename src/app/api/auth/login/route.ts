import { type NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/libs/auth/auth.config";
import { getUserFromEmail } from "@/libs/auth/email";
import { verifyPassword } from "@/libs/auth/password";
import { toPublicUser } from "@/libs/auth/publicUser";
import { createSession } from "@/libs/auth/session";
import { validateLogin } from "@/libs/auth/validate";
import { HttpStatus, HttpStatusMsg } from "@/libs/http";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, password } = body ?? {};
        const error = validateLogin(email, password);

        if (error) {
            return NextResponse.json(
                { error: error },
                { status: HttpStatus.BAD_REQUEST },
            );
        }

        const user = await getUserFromEmail(email);
        if (!user || !(await verifyPassword(user.passwordHash, password))) {
            return NextResponse.json(
                { error: "Invalid email or password" },
                { status: HttpStatus.UNAUTHORIZED },
            );
        }

        if (!user.confirmed) {
            return NextResponse.json(
                { error: "You need to confirm your account" },
                { status: HttpStatus.FORBIDDEN },
            );
        }

        // TODO: Cancel account delete stuff here

        const { token, expiresAt } = await createSession(user.id);

        const res = NextResponse.json(toPublicUser(user), {
            status: HttpStatus.OK,
        });

        res.cookies.set(SESSION_COOKIE_NAME, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            expires: expiresAt,
            path: "/",
        });

        return res;
    } catch (_e) {
        return NextResponse.json(
            { error: HttpStatusMsg.INTERNAL_SERVER_ERROR },
            { status: HttpStatus.INTERNAL_SERVER_ERROR },
        );
    }
}

export async function GET() {
    return NextResponse.json({});
}
