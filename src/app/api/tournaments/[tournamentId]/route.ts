import { NextResponse } from "next/server";
import { getCurrentUser } from "@/libs/auth/session";
import { HttpStatus, HttpStatusMsg } from "@/libs/http";
import { db } from "@/prisma/db";

export async function GET(
    _request: Request,
    context: RouteContext<"/api/tournaments/[tournamentId]">,
) {
    try {
        const { tournamentId } = await context.params;
        const tournament = await db.orm.public.Tournament.whereUnique({
            id: tournamentId,
        })
            .include("game")
            .first();
        if (!tournament) {
            return NextResponse.json(
                { error: HttpStatusMsg.NOT_FOUND },
                { status: HttpStatus.NOT_FOUND },
            );
        }
        const user = await getCurrentUser();
        const isAdmin = user?.role === "ADMIN";
        if (
            tournament.visibility === "PRIVATE" &&
            !isAdmin &&
            user?.id !== tournament.organizerId
        ) {
            return NextResponse.json(
                { error: HttpStatusMsg.NOT_FOUND },
                { status: HttpStatus.NOT_FOUND },
            );
        }
        const registrations = await db.orm.public.TournamentRegistration.where({
            tournamentId,
            status: "REGISTERED",
        }).all();
        const teams = await Promise.all(
            registrations.map(async (registration) => {
                const team = await db.orm.public.Team.whereUnique({
                    id: registration.teamId,
                }).first();

                return {
                    id: registration.teamId,
                    name: team?.name ?? "Équipe inconnue",
                    seed: registration.seed,
                };
            }),
        );

        const stages = await db.orm.public.Stage.where({
            tournamentId,
        }).all();
        const stageDetails = await Promise.all(
            stages.map(async (stage) => {
                const matches = await db.orm.public.Match.where({
                    stageId: stage.id,
                }).all();
                const matchDetails = await Promise.all(
                    matches.map(async (match) => {
                        const slots = await db.orm.public.MatchSlot.where({
                            matchId: match.id,
                        }).all();
                        const result =
                            await db.orm.public.MatchResult.whereUnique({
                                matchId: match.id,
                            }).first();

                        return {
                            id: match.id,
                            roundNumber: match.roundNumber,
                            position: match.position,
                            status: match.status,
                            slots: await Promise.all(
                                slots.map(async (slot) => {
                                    const team = slot.teamId
                                        ? await db.orm.public.Team.whereUnique({
                                              id: slot.teamId,
                                          }).first()
                                        : null;

                                    return {
                                        slotNumber: slot.slotNumber,
                                        teamId: slot.teamId,
                                        teamName: team?.name ?? null,
                                        sourceMatchId: slot.sourceMatchId,
                                    };
                                }),
                            ),
                            result: result
                                ? {
                                      slot1Score: result.slot1Score,
                                      slot2Score: result.slot2Score,
                                  }
                                : null,
                        };
                    }),
                );

                return {
                    id: stage.id,
                    name: stage.name,
                    format: stage.format,
                    matches: matchDetails,
                };
            }),
        );
        return NextResponse.json({
            tournament: {
                id: tournament.id,
                name: tournament.name,
                status: tournament.status,
                gameName: tournament.game.name,
            },
            isAdmin,
            teams,
            stages: stageDetails,
        });
    } catch (error) {
        console.error("Failed to fetch tournament details:", error);
        return NextResponse.json(
            { error: HttpStatusMsg.INTERNAL_SERVER_ERROR },
            { status: HttpStatus.INTERNAL_SERVER_ERROR },
        );
    }
}
