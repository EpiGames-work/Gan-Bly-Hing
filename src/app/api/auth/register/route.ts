import { type NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/libs/auth/password";
import { createUser } from "@/libs/auth/user";
import { canRegisterWith, validateRegisterInfo } from "@/libs/auth/validate";
import { sendVerificationEmail } from "@/libs/auth/verification";
import { HttpStatus, HttpStatusMsg } from "@/libs/http";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { email, password, username } = body ?? {};

        const error = validateRegisterInfo(email, password, username);

        if (error) {
            return NextResponse.json(
                { error: error },
                { status: HttpStatus.BAD_REQUEST },
            );
        }

        const rError = await canRegisterWith(email, username);

        if (rError) {
            return NextResponse.json(
                { error: error },
                { status: HttpStatus.BAD_REQUEST },
            );
        }

        const user = await createUser(email, username, password);

        await sendVerificationEmail(user.id, user.email);

        return NextResponse.json(
            {
                id: user.id,
                email: user.email,
                username: user.username,
                message: "You may need to confirm your account.",
            },
            { status: HttpStatus.OK },
        );
    } catch (e) {
        return NextResponse.json(
            { error: HttpStatusMsg.INTERNAL_SERVER_ERROR },
            { status: HttpStatus.BAD_GATEWAY },
        );
    }
}
