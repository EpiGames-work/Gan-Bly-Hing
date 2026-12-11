import { NextResponse } from "next/server";
import { getCurrentUser } from "@/libs/auth/session";
import { HttpStatus, HttpStatusMsg } from "@/libs/http";
import { db } from "@/prisma/db";

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

export async function GET() {
    try {
        const rows = await db.orm.public.Tournament.where({
            visibility: "PUBLIC",
        })
            .include("game")
            .all();

        const tournaments = rows
            .filter(
                (tournament) =>
                    tournament.status !== "DRAFT" &&
                    tournament.status !== "CANCELLED",
            )
            .map((tournament) => ({
                id: tournament.id,
                name: tournament.name,
                status: tournament.status,
                startsAt: tournament.startsAt?.toISOString() ?? null,
                game: { name: tournament.game.name },
            }));

        return NextResponse.json({ tournaments });
    } catch (error) {
        console.error("Failed to fetch tournaments:", error);
        return NextResponse.json(
            { error: HttpStatusMsg.INTERNAL_SERVER_ERROR },
            { status: HttpStatus.INTERNAL_SERVER_ERROR },
        );
    }
}

export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { error: HttpStatusMsg.UNAUTHORIZED },
                { status: HttpStatus.UNAUTHORIZED },
            );
        }
        let body: unknown;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: "Corps JSON invalide" },
                { status: HttpStatus.BAD_REQUEST },
            );
        }
        if (!isRecord(body)) {
            return NextResponse.json(
                { error: "Données invalides" },
                { status: HttpStatus.BAD_REQUEST },
            );
        }
        const { name, gameName, description, startsAt, publishImmediately } =
            body;
        if (
            typeof name !== "string" ||
            name.trim().length < 3 ||
            name.trim().length > 100 ||
            typeof gameName !== "string" ||
            gameName.trim().length < 2 ||
            gameName.trim().length > 80
        ) {
            return NextResponse.json(
                { error: "Nom du tournoi ou du jeu invalide" },
                { status: HttpStatus.BAD_REQUEST },
            );
        }
        if (
            description !== undefined &&
            description !== null &&
            typeof description !== "string"
        ) {
            return NextResponse.json(
                { error: "Description invalide" },
                { status: HttpStatus.BAD_REQUEST },
            );
        }
        let startDate: Date | null = null;
        if (startsAt !== undefined && startsAt !== null && startsAt !== "") {
            if (
                typeof startsAt !== "string" ||
                !Number.isFinite(Date.parse(startsAt))
            ) {
                return NextResponse.json(
                    { error: "Date de début invalide" },
                    { status: HttpStatus.BAD_REQUEST },
                );
            }
            startDate = new Date(startsAt);
        }
        if (typeof publishImmediately !== "boolean") {
            return NextResponse.json(
                { error: "Choix de publication invalide" },
                { status: HttpStatus.BAD_REQUEST },
            );
        }
        const tournament = await db.transaction(async (tx) => {
            const normalizedGameName = gameName.trim();
            const existingGame = await tx.orm.public.Game.whereUnique({
                name: normalizedGameName,
            }).first();

            const game =
                existingGame ??
                (await tx.orm.public.Game.create({
                    name: normalizedGameName,
                }));

            return tx.orm.public.Tournament.create({
                name: name.trim(),
                description:
                    typeof description === "string"
                        ? description.trim() || null
                        : null,
                startsAt: startDate,
                status: publishImmediately ? "REGISTRATION_OPEN" : "DRAFT",
                gameId: game.id,
                organizerId: user.id,
            });
        });

        return NextResponse.json(
            { id: tournament.id, name: tournament.name },
            { status: 201 },
        );
    } catch (error) {
        console.error("Failed to create tournament:", error);
        return NextResponse.json(
            { error: HttpStatusMsg.INTERNAL_SERVER_ERROR },
            { status: HttpStatus.INTERNAL_SERVER_ERROR },
        );
    }
}
