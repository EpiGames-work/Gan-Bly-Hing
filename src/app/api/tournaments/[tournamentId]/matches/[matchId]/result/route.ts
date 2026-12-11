import { NextResponse } from "next/server";
import { getCurrentUser } from "@/libs/auth/session";
import { HttpStatus, HttpStatusMsg } from "@/libs/http";
import {
    MatchResultSubmissionError,
    submitMatchResult,
} from "@/libs/tournament/submitMatchResult";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export async function POST(
    request: Request,
    context: RouteContext<"/api/tournaments/[tournamentId]/matches/[matchId]/result">,
) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json(
                { error: HttpStatusMsg.UNAUTHORIZED },
                { status: HttpStatus.UNAUTHORIZED },
            );
        }
        if (user.role !== "ADMIN") {
            return NextResponse.json(
                { error: HttpStatusMsg.FORBIDDEN },
                { status: HttpStatus.FORBIDDEN },
            );
        }
        let body: unknown;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: "Corps JSON invalide" },
                { status: HttpStatus.BAD_REQUEST },
            );
        }
        if (
            !isRecord(body) ||
            typeof body.slot1Score !== "number" ||
            typeof body.slot2Score !== "number"
        ) {
            return NextResponse.json(
                { error: "Les scores doivent être fournis" },
                { status: HttpStatus.BAD_REQUEST },
            );
        }
        const { tournamentId, matchId } = await context.params;
        const result = await submitMatchResult({
            tournamentId,
            matchId,
            slot1Score: body.slot1Score,
            slot2Score: body.slot2Score,
        });
        return NextResponse.json(result);
    } catch (error) {
        if (error instanceof MatchResultSubmissionError) {
            return NextResponse.json(
                { error: error.message },
                { status: error.status },
            );
        }
        console.error("Failed to submit match result:", error);
        return NextResponse.json(
            { error: HttpStatusMsg.INTERNAL_SERVER_ERROR },
            { status: HttpStatus.INTERNAL_SERVER_ERROR },
        );
    }
}
