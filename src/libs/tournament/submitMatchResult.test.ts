import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { db } from "@/prisma/db";
import { persistSingleEliminationBracket } from "./persistBracket";
import {
    MatchResultSubmissionError,
    submitMatchResult,
} from "./submitMatchResult";

test("records an elimination result and advances its winner", async () => {
    const suffix = randomUUID().replaceAll("-", "");
    let organizerId: string | undefined;
    let gameId: string | undefined;
    let tournamentId: string | undefined;
    const teamIds: string[] = [];

    try {
        const organizer = await db.orm.public.User.create({
            email: `result-${suffix}@example.test`,
            username: `r_${suffix.slice(0, 16)}`,
            passwordHash: "integration-test-only",
        });
        organizerId = organizer.id;

        const game = await db.orm.public.Game.create({
            name: `Result test ${suffix}`,
        });
        gameId = game.id;

        const tournament = await db.orm.public.Tournament.create({
            name: `Result test ${suffix}`,
            gameId: game.id,
            organizerId: organizer.id,
        });
        tournamentId = tournament.id;

        for (let seed = 1; seed <= 4; seed += 1) {
            const team = await db.orm.public.Team.create({
                name: `Team ${seed} ${suffix}`,
                captainId: organizer.id,
            });
            teamIds.push(team.id);

            await db.orm.public.TournamentRegistration.create({
                tournamentId: tournament.id,
                teamId: team.id,
                seed,
            });
        }

        const stage = await db.orm.public.Stage.create({
            name: "Elimination",
            position: 1,
            format: "SINGLE_ELIMINATION",
            tournamentId: tournament.id,
        });
        await persistSingleEliminationBracket(stage.id);

        const firstRoundMatch = await db.orm.public.Match.where({
            stageId: stage.id,
            roundNumber: 1,
            position: 1,
        }).first();
        assert.ok(firstRoundMatch);

        const slots = await db.orm.public.MatchSlot.where({
            matchId: firstRoundMatch.id,
        }).all();
        const slot1 = slots.find((slot) => slot.slotNumber === 1);
        assert.ok(slot1?.teamId);

        await assert.rejects(
            submitMatchResult({
                tournamentId: tournament.id,
                matchId: firstRoundMatch.id,
                slot1Score: 1,
                slot2Score: 1,
            }),
            MatchResultSubmissionError,
        );

        const { winnerTeamId } = await submitMatchResult({
            tournamentId: tournament.id,
            matchId: firstRoundMatch.id,
            slot1Score: 2,
            slot2Score: 1,
        });

        assert.equal(winnerTeamId, slot1.teamId);

        const result = await db.orm.public.MatchResult.whereUnique({
            matchId: firstRoundMatch.id,
        }).first();
        const completedMatch = await db.orm.public.Match.whereUnique({
            id: firstRoundMatch.id,
        }).first();
        const nextRoundSlot = await db.orm.public.MatchSlot.where({
            sourceMatchId: firstRoundMatch.id,
        }).first();

        assert.equal(result?.slot1Score, 2);
        assert.equal(result?.slot2Score, 1);
        assert.equal(completedMatch?.status, "COMPLETED");
        assert.equal(nextRoundSlot?.teamId, winnerTeamId);
    } finally {
        if (tournamentId) {
            const stages = await db.orm.public.Stage.where({
                tournamentId,
            }).all();

            for (const stage of stages) {
                const matches = await db.orm.public.Match.where({
                    stageId: stage.id,
                }).all();

                for (const match of matches) {
                    await db.orm.public.MatchSlot.where({
                        matchId: match.id,
                    }).deleteAll();
                }

                for (const match of matches) {
                    await db.orm.public.Match.whereUnique({
                        id: match.id,
                    }).delete();
                }
            }

            await db.orm.public.Tournament.whereUnique({
                id: tournamentId,
            }).delete();
        }

        for (const teamId of teamIds) {
            await db.orm.public.Team.whereUnique({ id: teamId }).delete();
        }

        if (gameId) {
            await db.orm.public.Game.whereUnique({ id: gameId }).delete();
        }

        if (organizerId) {
            await db.orm.public.User.whereUnique({ id: organizerId }).delete();
        }
    }
});
