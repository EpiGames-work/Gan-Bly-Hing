"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Tournament = {
    id: string;
    name: string;
    status: string;
    startsAt: string | null;
    game: { name: string };
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isTournament(value: unknown): value is Tournament {
    return (
        isRecord(value) &&
        typeof value.id === "string" &&
        typeof value.name === "string" &&
        typeof value.status === "string" &&
        (value.startsAt === null || typeof value.startsAt === "string") &&
        isRecord(value.game) &&
        typeof value.game.name === "string"
    );
}

function statusLabel(status: string) {
    switch (status) {
        case "REGISTRATION_OPEN":
            return "Inscriptions ouvertes";
        case "IN_PROGRESS":
            return "En cours";
        case "COMPLETED":
            return "Terminé";
        default:
            return status;
    }
}

export function TournamentList() {
    const [tournaments, setTournaments] = useState<Tournament[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const loadTournaments = useCallback(async () => {
        try {
            const response = await fetch("/api/tournaments", {
                cache: "no-store",
            });
            const payload: unknown = await response.json();

            if (!response.ok) {
                throw new Error("Impossible de charger les tournois.");
            }
            if (
                !isRecord(payload) ||
                !Array.isArray(payload.tournaments) ||
                !payload.tournaments.every(isTournament)
            ) {
                throw new Error("Réponse invalide reçue du serveur.");
            }

            setTournaments(payload.tournaments);
            setError(null);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "Impossible de charger les tournois.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadTournaments();
    }, [loadTournaments]);

    if (loading) return <p>Chargement des tournois…</p>;
    if (error) return <p role="alert">{error}</p>;
    if (tournaments.length === 0) {
        return <p>Aucun tournoi public pour le moment.</p>;
    }

    return (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {tournaments.map((tournament) => (
                <article
                    key={tournament.id}
                    className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                >
                    <p className="text-xs font-semibold tracking-wider text-zinc-500">
                        {tournament.game.name}
                    </p>
                    <h2 className="mt-4 text-xl font-semibold">
                        {tournament.name}
                    </h2>
                    <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                        {statusLabel(tournament.status)}
                    </p>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                        {tournament.startsAt
                            ? new Date(tournament.startsAt).toLocaleDateString(
                                  "fr-FR",
                              )
                            : "Date à définir"}
                    </p>
                    <Link
                        href={`/tournaments/${encodeURIComponent(tournament.id)}`}
                        className="mt-5 inline-flex rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        Voir le tournoi
                    </Link>
                </article>
            ))}
        </div>
    );
}
