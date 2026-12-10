import assert from "node:assert/strict";
import { test } from "node:test";
import { generateSingleEliminationBracket } from "./bracket";

function teams(count: number) {
    return Array.from({ length: count }, (_, index) => ({
        teamId: `team-${index + 1}`,
        seed: index + 1,
    }));
}

test("generates an elimination bracket for four teams", () => {
    const rounds = generateSingleEliminationBracket(teams(4));

    assert.deepEqual(
        rounds.map((round) => round.length),
        [2, 1],
    );
    assert.equal(rounds.flat().length, 3);
    assert.ok(rounds.flat().every((match) => match.status === "SCHEDULED"));
});

test("gives three byes to the top seeds when there are five teams", () => {
    const rounds = generateSingleEliminationBracket(teams(5));

    assert.deepEqual(
        rounds.map((round) => round.length),
        [4, 2, 1],
    );

    const byeTeamIds = rounds[0]
        .filter((match) => match.status === "SKIP")
        .flatMap((match) =>
            match.slots
                .filter((slot) => slot.kind === "team")
                .map((slot) => (slot.kind === "team" ? slot.teamId : "")),
        )
        .sort();

    assert.deepEqual(byeTeamIds, ["team-1", "team-2", "team-3"]);
});

test("rejects duplicate seeds", () => {
    assert.throws(
        () =>
            generateSingleEliminationBracket([
                { teamId: "team-1", seed: 1 },
                { teamId: "team-2", seed: 1 },
            ]),
        /Seeds must be unique/,
    );
});
