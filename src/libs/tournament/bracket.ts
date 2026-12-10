export interface SeededTeam {
    teamId: string;
    seed: number;
}

export type BracketSlot =
    | { kind: "team"; teamId: string }
    | { kind: "skip" }
    | { kind: "winner"; sourceMatchKey: string };

export interface BracketMatch {
    key: string;
    roundNumber: number;
    position: number;
    status: "SCHEDULED" | "SKIP";
    slots: [BracketSlot, BracketSlot];
}

function getSeedOrder(bracketSize: number): number[] {
    let order = [1, 2];

    for (let size = 4; size <= bracketSize; size *= 2) {
        order = order.flatMap((seed) => [seed, size + 1 - seed]);
    }

    return order;
}

export function generateSingleEliminationBracket(
    input: readonly SeededTeam[],
): BracketMatch[][] {
    if (input.length < 2) {
        throw new Error("At least two teams are required");
    }

    const teamIds = new Set<string>();
    const seeds = new Set<number>();

    for (const team of input) {
        if (!team.teamId.trim()) {
            throw new Error("Team ID must not be empty");
        }
        if (!Number.isInteger(team.seed) || team.seed < 1) {
            throw new Error("Seeds must be positive integers");
        }
        if (teamIds.has(team.teamId)) {
            throw new Error("Team IDs must be unique");
        }
        if (seeds.has(team.seed)) {
            throw new Error("Seeds must be unique");
        }

        teamIds.add(team.teamId);
        seeds.add(team.seed);
    }

    const teams = [...input].sort((a, b) => a.seed - b.seed);
    let bracketSize = 2;

    while (bracketSize < teams.length) {
        bracketSize *= 2;
    }

    const seedOrder = getSeedOrder(bracketSize);
    const firstRound: BracketMatch[] = [];

    for (let index = 0; index < seedOrder.length; index += 2) {
        const slots: [BracketSlot, BracketSlot] = [
            teams[seedOrder[index] - 1]
                ? { kind: "team", teamId: teams[seedOrder[index] - 1].teamId }
                : { kind: "skip" },
            teams[seedOrder[index + 1] - 1]
                ? {
                      kind: "team",
                      teamId: teams[seedOrder[index + 1] - 1].teamId,
                  }
                : { kind: "skip" },
        ];

        firstRound.push({
            key: `r1-m${index / 2 + 1}`,
            roundNumber: 1,
            position: index / 2 + 1,
            status: slots.some((slot) => slot.kind === "skip")
                ? "SKIP"
                : "SCHEDULED",
            slots,
        });
    }

    const rounds = [firstRound];
    let previousRound = firstRound;
    let roundNumber = 2;

    while (previousRound.length > 1) {
        const nextRound: BracketMatch[] = [];

        for (let index = 0; index < previousRound.length; index += 2) {
            const position = index / 2 + 1;

            nextRound.push({
                key: `r${roundNumber}-m${position}`,
                roundNumber,
                position,
                status: "SCHEDULED",
                slots: [
                    {
                        kind: "winner",
                        sourceMatchKey: previousRound[index].key,
                    },
                    {
                        kind: "winner",
                        sourceMatchKey: previousRound[index + 1].key,
                    },
                ],
            });
        }

        rounds.push(nextRound);
        previousRound = nextRound;
        roundNumber += 1;
    }

    return rounds;
}
