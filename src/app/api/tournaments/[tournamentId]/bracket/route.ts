import { NextResponse } from "next/server";
import { getCurrentUser } from "@/libs/auth/session";
import { HttpStatus, HttpStatusMsg } from "@/libs/http";
import { TournamentManagementError } from "@/libs/tournament/managementError";
import { persistSingleEliminationBracket } from "@/libs/tournament/persistBracket";
import { db } from "@/prisma/db";

export async function POST(
    _request: Request,
    context: RouteContext<"/api/tournaments/[tournamentId]/bracket">,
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
        const { tournamentId } = await context.params;
        const stageId = await db.transaction(async (tx) => {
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
                    "Le tournoi doit être ouvert aux inscriptions",
                    409,
                );
            }
            const registrations =
                await tx.orm.public.TournamentRegistration.where({
                    tournamentId,
                    status: "REGISTERED",
                }).all();
            if (registrations.length < 2) {
                throw new TournamentManagementError(
                    "Ajoute au moins deux équipes avant de générer l'arbre",
                    409,
                );
            }
            if (
                registrations.some((registration) => registration.seed === null)
            ) {
                throw new TournamentManagementError(
                    "Chaque équipe doit avoir une tête de série",
                    409,
                );
            }
            const stages = await tx.orm.public.Stage.where({
                tournamentId,
            }).all();
            const stage = stages.find(
                (item) => item.format === "SINGLE_ELIMINATION",
            );

            if (stages.length > 0 && !stage) {
                throw new TournamentManagementError(
                    "Ce tournoi possède déjà une étape d'un autre format",
                    409,
                );
            }
            const selectedStage =
                stage ??
                (await tx.orm.public.Stage.create({
                    name: "Élimination directe",
                    position:
                        stages.reduce(
                            (maxPosition, item) =>
                                Math.max(maxPosition, item.position),
                            0,
                        ) + 1,
                    format: "SINGLE_ELIMINATION",
                    tournamentId,
                }));
            const existingMatch = await tx.orm.public.Match.where({
                stageId: selectedStage.id,
            }).first();
            if (existingMatch) {
                throw new TournamentManagementError(
                    "L'arbre de ce tournoi est déjà généré",
                    409,
                );
            }
            return selectedStage.id;
        });

        const matchIds = await persistSingleEliminationBracket(stageId);
        return NextResponse.json(
            {
                stageId,
                matchCount: Object.keys(matchIds).length,
            },
            { status: 201 },
        );
    } catch (error) {
        if (error instanceof TournamentManagementError) {
            return NextResponse.json(
                { error: error.message },
                { status: error.status },
            );
        }
        console.error("Failed to generate tournament bracket:", error);
        return NextResponse.json(
            { error: HttpStatusMsg.INTERNAL_SERVER_ERROR },
            { status: HttpStatus.INTERNAL_SERVER_ERROR },
        );
    }
}
