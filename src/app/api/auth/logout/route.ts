import { type NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/libs/auth/auth.config";
import { deleteSession } from "@/libs/auth/session";
import { HttpStatus, HttpStatusMsg } from "@/libs/http";

export async function POST(req: NextRequest) {
    try {
        const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;

        if (token) {
            await deleteSession(token);
        }

        const res = NextResponse.json(
            { success: true },
            { status: HttpStatus.OK },
        );
        res.cookies.delete(SESSION_COOKIE_NAME);

        return res;
    } catch (e) {
        return NextResponse.json(
            { error: HttpStatusMsg.INTERNAL_SERVER_ERROR },
            { status: HttpStatus.INTERNAL_SERVER_ERROR },
        );
    }
}

export async function GET(req: NextRequest) {
    return NextResponse.json({});
}
