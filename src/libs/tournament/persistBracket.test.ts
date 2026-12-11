import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { db } from "@/prisma/db";
import { persistSingleEliminationBracket } from "./persistBracket";

test("persists a five-team bracket and advances skipped teams", async () => {
    const suffix = randomUUID().replaceAll("-", "");
    let organizerId: string | undefined;
    let gameId: string | undefined;
    let tournamentId: string | undefined;
    const teamIds: string[] = [];

    try {
        const organizer = await db.orm.public.User.create({
            email: `bracket-${suffix}@example.test`,
            username: `t_${suffix.slice(0, 16)}`,
            passwordHash: "integration-test-only",
        });
        organizerId = organizer.id;

        const game = await db.orm.public.Game.create({
            name: `Bracket test ${suffix}`,
        });
        gameId = game.id;

        const tournament = await db.orm.public.Tournament.create({
            name: `Bracket test ${suffix}`,
            gameId: game.id,
            organizerId: organizer.id,
        });
        tournamentId = tournament.id;

        for (let seed = 1; seed <= 5; seed += 1) {
            const team = await db.orm.public.Team.create({
                name: `Team ${seed} ${suffix}`,
                captainId: organizer.id,
            });
            teamIds.push(team.id);

            await db.orm.public.TeamMember.create({
                userId: organizer.id,
                teamId: team.id,
            });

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

        const persistedIds = await persistSingleEliminationBracket(stage.id);

        const matches = await db.orm.public.Match.where({
            stageId: stage.id,
        }).all();

        assert.equal(Object.keys(persistedIds).length, 7);
        assert.equal(matches.length, 7);

        const firstRound = matches.filter((match) => match.roundNumber === 1);
        const skippedMatches = firstRound.filter(
            (match) => match.status === "SKIP",
        );

        assert.equal(firstRound.length, 4);
        assert.equal(skippedMatches.length, 3);

        const skippedWinners: string[] = [];

        for (const match of skippedMatches) {
            const slots = await db.orm.public.MatchSlot.where({
                matchId: match.id,
            }).all();

            assert.equal(slots.length, 2);

            const teamSlot = slots.find((slot) => slot.teamId !== null);
            assert.ok(teamSlot?.teamId);
            skippedWinners.push(teamSlot.teamId);

            const result = await db.orm.public.MatchResult.whereUnique({
                matchId: match.id,
            }).first();

            assert.equal(result?.winnerTeamId, teamSlot.teamId);
        }

        assert.deepEqual(skippedWinners.sort(), teamIds.slice(0, 3).sort());

        for (const match of matches.filter((item) => item.roundNumber > 1)) {
            const slots = await db.orm.public.MatchSlot.where({
                matchId: match.id,
            }).all();

            assert.equal(slots.length, 2);
            assert.ok(slots.every((slot) => slot.sourceMatchId !== null));
        }

        for (const match of skippedMatches) {
            const result = await db.orm.public.MatchResult.whereUnique({
                matchId: match.id,
            }).first();
            const nextRoundSlot = await db.orm.public.MatchSlot.where({
                sourceMatchId: match.id,
            }).first();

            assert.equal(nextRoundSlot?.teamId, result?.winnerTeamId);
        }
    } finally {
        if (tournamentId) {
            const matches = await db.orm.public.Match.where({
                stageId:
                    (
                        await db.orm.public.Stage.where({
                            tournamentId,
                        }).first()
                    )?.id ?? "",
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
