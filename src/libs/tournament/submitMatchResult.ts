import { db } from "@/prisma/db";

type SubmitMatchResultInput = {
    tournamentId: string;
    matchId: string;
    slot1Score: number;
    slot2Score: number;
};

export class MatchResultSubmissionError extends Error {
    constructor(
        message: string,
        readonly status: 400 | 404 | 409,
    ) {
        super(message);
        this.name = "MatchResultSubmissionError";
    }
}

export async function submitMatchResult({
    tournamentId,
    matchId,
    slot1Score,
    slot2Score,
}: SubmitMatchResultInput) {
    if (
        !Number.isSafeInteger(slot1Score) ||
        !Number.isSafeInteger(slot2Score) ||
        slot1Score < 0 ||
        slot2Score < 0
    ) {
        throw new MatchResultSubmissionError(
            "Les scores doivent être des entiers positifs ou nuls",
            400,
        );
    }

    if (slot1Score === slot2Score) {
        throw new MatchResultSubmissionError(
            "Un match à élimination directe ne peut pas se terminer par une égalité",
            400,
        );
    }

    return db.transaction(async (tx) => {
        const match = await tx.orm.public.Match.where({ id: matchId })
            .forUpdate()
            .first();

        if (!match) {
            throw new MatchResultSubmissionError("Match introuvable", 404);
        }

        const stage = await tx.orm.public.Stage.where({
            id: match.stageId,
        }).first();

        if (!stage || stage.tournamentId !== tournamentId) {
            throw new MatchResultSubmissionError("Match introuvable", 404);
        }

        if (stage.format !== "SINGLE_ELIMINATION") {
            throw new MatchResultSubmissionError(
                "La saisie de résultats n'est pas disponible pour ce format",
                409,
            );
        }

        if (match.status !== "SCHEDULED" && match.status !== "LIVE") {
            throw new MatchResultSubmissionError(
                "Ce match ne peut pas recevoir de résultat",
                409,
            );
        }

        const existingResult = await tx.orm.public.MatchResult.whereUnique({
            matchId,
        }).first();

        if (existingResult) {
            throw new MatchResultSubmissionError(
                "Un résultat existe déjà pour ce match",
                409,
            );
        }

        const slots = await tx.orm.public.MatchSlot.where({ matchId }).all();
        const slot1 = slots.find((slot) => slot.slotNumber === 1);
        const slot2 = slots.find((slot) => slot.slotNumber === 2);

        if (!slot1?.teamId || !slot2?.teamId) {
            throw new MatchResultSubmissionError(
                "Les deux équipes doivent être déterminées avant la saisie du résultat",
                409,
            );
        }

        const winnerTeamId =
            slot1Score > slot2Score ? slot1.teamId : slot2.teamId;

        await tx.orm.public.MatchResult.create({
            matchId,
            slot1Score,
            slot2Score,
            winnerTeamId,
        });
        await tx.orm.public.Match.whereUnique({ id: matchId }).update({
            status: "COMPLETED",
        });

        const nextRoundSlots = await tx.orm.public.MatchSlot.where({
            sourceMatchId: matchId,
        }).all();

        for (const slot of nextRoundSlots) {
            if (slot.teamId && slot.teamId !== winnerTeamId) {
                throw new MatchResultSubmissionError(
                    "Le match suivant contient déjà une autre équipe",
                    409,
                );
            }

            await tx.orm.public.MatchSlot.whereUnique({ id: slot.id }).update({
                teamId: winnerTeamId,
            });
        }

        return { winnerTeamId };
    });
}
