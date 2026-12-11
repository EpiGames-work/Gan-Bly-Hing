import { randomUUID } from "node:crypto";
import { hashPassword } from "@/libs/auth/password";
import { db } from "@/prisma/db";

const suffix = randomUUID().replaceAll("-", "");
const email = `preview-${suffix}@example.test`;

const preview = await db.transaction(async (tx) => {
    const organizer = await tx.orm.public.User.create({
        email,
        username: `p_${suffix.slice(0, 16)}`,
        passwordHash: await hashPassword(randomUUID()),
        confirmed: true,
    });

    const game = await tx.orm.public.Game.create({
        name: `Jeu démo ${suffix.slice(0, 8)}`,
    });

    const tournament = await tx.orm.public.Tournament.create({
        name: `Tournoi démo ${suffix.slice(0, 8)}`,
        description: "Données temporaires pour prévisualiser la page.",
        visibility: "PUBLIC",
        status: "REGISTRATION_OPEN",
        gameId: game.id,
        organizerId: organizer.id,
    });

    return { tournament, game, organizer };
});

console.log({
    tournamentId: preview.tournament.id,
    tournament: preview.tournament.name,
    gameId: preview.game.id,
    organizerId: preview.organizer.id,
});
