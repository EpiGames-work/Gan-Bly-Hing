"use client";

import type { ReactNode } from "react";

type BracketSlot = {
    slotNumber: number;
    teamId: string | null;
    teamName: string | null;
    sourceMatchId: string | null;
};

type BracketMatch = {
    id: string;
    roundNumber: number;
    position: number;
    status: string;
    slots: BracketSlot[];
    result: {
        slot1Score: number | null;
        slot2Score: number | null;
    } | null;
};

type BracketStage = {
    name: string;
    matches: BracketMatch[];
};

type BracketNode = {
    match: BracketMatch;
    x: number;
    y: number;
};

const CARD_WIDTH = 230;
const CARD_HEIGHT = 190;
const ROUND_GAP = 40;
const ROW_GAP = 220;
const COLUMN_STRIDE = CARD_WIDTH + ROUND_GAP;

function getRoundLabel(roundNumber: number, finalRound: number) {
    const distanceFromFinal = finalRound - roundNumber;
    switch (distanceFromFinal) {
        case 0:
            return "Finale";
        case 1:
            return "Demi-finales";
        case 2:
            return "Quarts de finale";
        case 3:
            return "Huitièmes de finale";
        case 4:
            return "Seizièmes de finale";
        default:
            return `Tour ${roundNumber}`;
    }
}

function getWinner(match: BracketMatch) {
    if (
        !match.result ||
        match.result.slot1Score === null ||
        match.result.slot2Score === null ||
        match.result.slot1Score === match.result.slot2Score
    ) {
        return null;
    }

    const winningSlot =
        match.result.slot1Score > match.result.slot2Score ? 1 : 2;
    return match.slots.find((slot) => slot.slotNumber === winningSlot)
        ?.teamName;
}

export function TournamentBracket({
    stage,
    renderMatch,
}: {
    stage: BracketStage;
    renderMatch: (match: BracketMatch, roundLabel: string) => ReactNode;
}) {
    const finalRound = Math.max(
        ...stage.matches.map((match) => match.roundNumber),
    );
    const firstRoundMatchCount = stage.matches.filter(
        (match) => match.roundNumber === 1,
    ).length;
    const roundCount = Math.max(0, finalRound - 1);
    const boardHeight =
        finalRound === 1
            ? CARD_HEIGHT
            : Math.max(CARD_HEIGHT, firstRoundMatchCount * ROW_GAP);
    const boardWidth = roundCount
        ? roundCount * COLUMN_STRIDE + CARD_WIDTH
        : CARD_WIDTH;

    const nodes: BracketNode[] = stage.matches.map((match) => {
        if (match.roundNumber === finalRound) {
            return {
                match,
                x: roundCount * COLUMN_STRIDE,
                y: (boardHeight - CARD_HEIGHT) / 2,
            };
        }

        const centerY =
            (match.position - 0.5) * 2 ** (match.roundNumber - 1) * ROW_GAP;

        return {
            match,
            x: (match.roundNumber - 1) * COLUMN_STRIDE,
            y: centerY - CARD_HEIGHT / 2,
        };
    });

    const nodesByMatchId = new Map(nodes.map((node) => [node.match.id, node]));
    const connectors: string[] = [];

    for (const destination of nodes) {
        for (const slot of destination.match.slots) {
            if (!slot.sourceMatchId) continue;

            const source = nodesByMatchId.get(slot.sourceMatchId);
            if (!source) continue;

            const startX = source.x + CARD_WIDTH;
            const endX = destination.x;
            const startY = source.y + CARD_HEIGHT / 2;
            const endY = destination.y + CARD_HEIGHT / 2;
            const middleX = (startX + endX) / 2;

            connectors.push(
                `M ${startX} ${startY} H ${middleX} V ${endY} H ${endX}`,
            );
        }
    }

    const finalMatch = stage.matches.find(
        (match) => match.roundNumber === finalRound,
    );
    const winner = finalMatch ? getWinner(finalMatch) : null;

    return (
        <div className="w-full space-y-4">
            <h3 className="text-lg font-semibold">{stage.name}</h3>
            <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-slate-950 p-5 dark:border-zinc-800">
                <div
                    className="relative mx-auto"
                    style={{ width: boardWidth, height: boardHeight }}
                >
                    <svg
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        width={boardWidth}
                        height={boardHeight}
                    >
                        {connectors.map((path, index) => (
                            <path
                                key={`${index}-${path}`}
                                d={path}
                                fill="none"
                                stroke="#64748b"
                                strokeWidth="2"
                            />
                        ))}
                    </svg>
                    {nodes.map((node) => (
                        <div
                            key={node.match.id}
                            className="absolute z-10"
                            style={{
                                left: node.x,
                                top: node.y,
                                width: CARD_WIDTH,
                                minHeight: CARD_HEIGHT,
                            }}
                        >
                            {renderMatch(
                                node.match,
                                getRoundLabel(
                                    node.match.roundNumber,
                                    finalRound,
                                ),
                            )}
                        </div>
                    ))}
                </div>
            </div>
            {winner && (
                <p className="text-center font-semibold text-amber-700 dark:text-amber-400">
                    🏆 Champion : {winner}
                </p>
            )}
        </div>
    );
}
