import { NextResponse } from "next/server";
import { getCurrentUser } from "@/libs/auth/session";
import { HttpStatus, HttpStatusMsg } from "@/libs/http";
import { TournamentManagementError } from "@/libs/tournament/managementError";
import { db } from "@/prisma/db";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export async function POST(
    request: Request,
    context: RouteContext<"/api/tournaments/[tournamentId]/teams">,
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
            typeof body.teamName !== "string" ||
            body.teamName.trim().length < 2 ||
            body.teamName.trim().length > 40
        ) {
            return NextResponse.json(
                { error: "Le nom d'équipe doit contenir 2 à 40 caractères" },
                { status: HttpStatus.BAD_REQUEST },
            );
        }

        const { tournamentId } = await context.params;
        const teamName = body.teamName.trim();
        const team = await db.transaction(async (tx) => {
            const tournament = await tx.orm.public.Tournament.where({
                id: tournamentId,
            })
                .forUpdate()
                .first();
            if (!tournament) {
                throw new TournamentManagementError(
                    HttpStatusMsg.NOT_FOUND,
                    HttpStatus.NOT_FOUND,
                );
            }
            if (tournament.status !== "REGISTRATION_OPEN") {
                throw new TournamentManagementError(
                    "Les inscriptions de ce tournoi sont fermées",
                    409,
                );
            }
            const stages = await tx.orm.public.Stage.where({
                tournamentId,
            }).all();
            for (const stage of stages) {
                const match = await tx.orm.public.Match.where({
                    stageId: stage.id,
                }).first();
                if (match) {
                    throw new TournamentManagementError(
                        "Les équipes ne peuvent plus être modifiées après la génération de l'arbre",
                        409,
                    );
                }
            }
            const registrations =
                await tx.orm.public.TournamentRegistration.where({
                    tournamentId,
                }).all();
            const nextSeed =
                registrations.reduce(
                    (highestSeed, registration) =>
                        Math.max(highestSeed, registration.seed ?? 0),
                    0,
                ) + 1;
            const newTeam = await tx.orm.public.Team.create({
                name: teamName,
                captainId: user.id,
            });
            await tx.orm.public.TeamMember.create({
                userId: user.id,
                teamId: newTeam.id,
            });
            await tx.orm.public.TournamentRegistration.create({
                tournamentId,
                teamId: newTeam.id,
                seed: nextSeed,
            });

            return {
                id: newTeam.id,
                name: newTeam.name,
                seed: nextSeed,
            };
        });

        return NextResponse.json({ team }, { status: 201 });
    } catch (error) {
        if (error instanceof TournamentManagementError) {
            return NextResponse.json(
                { error: error.message },
                { status: error.status },
            );
        }
        console.error("Failed to add tournament team:", error);
        return NextResponse.json(
            { error: HttpStatusMsg.INTERNAL_SERVER_ERROR },
            { status: HttpStatus.INTERNAL_SERVER_ERROR },
        );
    }
}
