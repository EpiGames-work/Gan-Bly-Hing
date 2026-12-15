import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { SESSION_COOKIE_NAME } from "@/libs/auth/auth.config";
import { createSession } from "@/libs/auth/session";
import { db } from "@/prisma/db";

test("creates a tournament through the API with a temporary session", async () => {
    const suffix = randomUUID().replaceAll("-", "");
    const email = `tournament-api-${suffix}@example.test`;
    const username = `t_${suffix.slice(0, 16)}`;
    const gameName = `API test game ${suffix}`;
    const tournamentName = `API test tournament ${suffix}`;

    let userId: string | undefined;
    let sessionToken: string | undefined;

    try {
        const user = await db.orm.public.User.create({
            email,
            username,
            passwordHash: "integration-test-only",
            confirmed: true,
        });
        userId = user.id;

        const session = await createSession(user.id);
        sessionToken = session.token;

        const response = await fetch(
            `${process.env.APP_URL ?? "http://localhost:1999"}/api/tournaments`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Cookie: `${SESSION_COOKIE_NAME}=${session.token}`,
                },
                body: JSON.stringify({
                    name: tournamentName,
                    gameName,
                    description: "API integration test",
                }),
            },
        );

        const payload: unknown = await response.json();
        assert.equal(response.status, 201, JSON.stringify(payload));
        assert.ok(
            typeof payload === "object" &&
                payload !== null &&
                "id" in payload &&
                typeof payload.id === "string",
        );

        const created = await db.orm.public.Tournament.whereUnique({
            id: payload.id,
        })
            .include("game")
            .first();

        assert.ok(created);
        assert.equal(created.name, tournamentName);
        assert.equal(created.game.name, gameName);
        assert.equal(created.organizerId, user.id);
    } finally {
        await db.orm.public.Tournament.where({
            name: tournamentName,
        }).deleteAll();

        const game = await db.orm.public.Game.whereUnique({
            name: gameName,
        }).first();
        if (game) {
            await db.orm.public.Game.whereUnique({ id: game.id }).delete();
        }

        if (sessionToken) {
            await db.orm.public.Session.whereUnique({
                token: sessionToken,
            }).delete();
        }

        if (userId) {
            await db.orm.public.User.whereUnique({ id: userId }).delete();
        }
    }
});
