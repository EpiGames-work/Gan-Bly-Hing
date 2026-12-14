import { generateSingleEliminationBracket } from "@/libs/tournament/bracket";
import { db } from "@/prisma/db";

export async function persistSingleEliminationBracket(stageId: string) {
    return db.transaction(async (tx) => {
        const stage = await tx.orm.public.Stage.where({ id: stageId })
            .forUpdate()
            .first();

        if (!stage) {
            throw new Error("Stage not found");
        }
        if (stage.format !== "SINGLE_ELIMINATION") {
            throw new Error("Stage is not single elimination");
        }

        const existingMatch = await tx.orm.public.Match.where({
            stageId,
        }).first();

        if (existingMatch) {
            throw new Error("This stage already has matches");
        }

        const registrations = await tx.orm.public.TournamentRegistration.where({
            tournamentId: stage.tournamentId,
            status: "REGISTERED",
        }).all();

        const seededTeams = registrations.map((registration) => {
            if (registration.seed === null) {
                throw new Error("Every registered team needs a seed");
            }

            return {
                teamId: registration.teamId,
                seed: registration.seed,
            };
        });

        const rounds = generateSingleEliminationBracket(seededTeams);
        const matchIds = new Map<string, string>();
        const skippedWinners: Array<{ matchId: string; teamId: string }> = [];

        for (const round of rounds) {
            for (const plannedMatch of round) {
                const match = await tx.orm.public.Match.create({
                    stageId,
                    roundNumber: plannedMatch.roundNumber,
                    position: plannedMatch.position,
                    status: plannedMatch.status,
                });

                matchIds.set(plannedMatch.key, match.id);

                for (const [index, slot] of plannedMatch.slots.entries()) {
                    let teamId: string | null = null;
                    let sourceMatchId: string | null = null;

                    if (slot.kind === "team") {
                        teamId = slot.teamId;
                    } else if (slot.kind === "winner") {
                        const sourceId = matchIds.get(slot.sourceMatchKey);
                        if (!sourceId) {
                            throw new Error(
                                `Source match not found: ${slot.sourceMatchKey}`,
                            );
                        }
                        sourceMatchId = sourceId;
                    }

                    await tx.orm.public.MatchSlot.create({
                        matchId: match.id,
                        slotNumber: index + 1,
                        teamId,
                        sourceMatchId,
                    });
                }

                if (plannedMatch.status === "SKIP") {
                    const advancingTeam = plannedMatch.slots.find(
                        (slot) => slot.kind === "team",
                    );

                    if (!advancingTeam || advancingTeam.kind !== "team") {
                        throw new Error("A skipped match must have one team");
                    }

                    await tx.orm.public.MatchResult.create({
                        matchId: match.id,
                        winnerTeamId: advancingTeam.teamId,
                    });
                    skippedWinners.push({
                        matchId: match.id,
                        teamId: advancingTeam.teamId,
                    });
                }
            }
        }

        for (const skippedWinner of skippedWinners) {
            const nextRoundSlots = await tx.orm.public.MatchSlot.where({
                sourceMatchId: skippedWinner.matchId,
            }).all();

            for (const slot of nextRoundSlots) {
                await tx.orm.public.MatchSlot.whereUnique({
                    id: slot.id,
                }).update({ teamId: skippedWinner.teamId });
            }
        }

        return Object.fromEntries(matchIds);
    });
}
