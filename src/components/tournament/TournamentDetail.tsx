"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { TournamentBracket } from "@/components/tournament/TournamentBracket";

type Team = {
    id: string;
    name: string;
    seed: number | null;
};

type MatchSlot = {
    slotNumber: number;
    teamId: string | null;
    teamName: string | null;
    sourceMatchId: string | null;
};

type MatchResult = {
    slot1Score: number | null;
    slot2Score: number | null;
};

type Match = {
    id: string;
    roundNumber: number;
    position: number;
    status: string;
    slots: MatchSlot[];
    result: MatchResult | null;
};

type Stage = {
    id: string;
    name: string;
    format: string;
    matches: Match[];
};

type TournamentDetailData = {
    tournament: {
        id: string;
        name: string;
        status: string;
        gameName: string;
    };
    isAdmin: boolean;
    teams: Team[];
    stages: Stage[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function isNullableNumber(value: unknown): value is number | null {
    return value === null || typeof value === "number";
}

function parseTournamentDetail(value: unknown): TournamentDetailData | null {
    if (!isRecord(value) || !isRecord(value.tournament)) return null;

    const tournament = value.tournament;
    if (
        typeof tournament.id !== "string" ||
        typeof tournament.name !== "string" ||
        typeof tournament.status !== "string" ||
        typeof tournament.gameName !== "string" ||
        typeof value.isAdmin !== "boolean" ||
        !Array.isArray(value.teams) ||
        !Array.isArray(value.stages)
    ) {
        return null;
    }

    const teams = value.teams.filter(
        (team): team is Team =>
            isRecord(team) &&
            typeof team.id === "string" &&
            typeof team.name === "string" &&
            (typeof team.seed === "number" || team.seed === null),
    );

    if (teams.length !== value.teams.length) return null;

    const stages = value.stages.filter((stage): stage is Stage => {
        if (
            !isRecord(stage) ||
            typeof stage.id !== "string" ||
            typeof stage.name !== "string" ||
            typeof stage.format !== "string" ||
            !Array.isArray(stage.matches)
        ) {
            return false;
        }

        return stage.matches.every((match) => {
            if (
                !isRecord(match) ||
                typeof match.id !== "string" ||
                typeof match.roundNumber !== "number" ||
                typeof match.position !== "number" ||
                typeof match.status !== "string" ||
                !Array.isArray(match.slots)
            ) {
                return false;
            }

            const slotsValid = match.slots.every(
                (slot) =>
                    isRecord(slot) &&
                    typeof slot.slotNumber === "number" &&
                    (typeof slot.teamId === "string" || slot.teamId === null) &&
                    (typeof slot.teamName === "string" ||
                        slot.teamName === null) &&
                    (typeof slot.sourceMatchId === "string" ||
                        slot.sourceMatchId === null),
            );
            const resultValid =
                match.result === null ||
                (isRecord(match.result) &&
                    isNullableNumber(match.result.slot1Score) &&
                    isNullableNumber(match.result.slot2Score));

            return slotsValid && resultValid;
        });
    });
    if (stages.length !== value.stages.length) return null;

    return {
        tournament: {
            id: tournament.id,
            name: tournament.name,
            status: tournament.status,
            gameName: tournament.gameName,
        },
        isAdmin: value.isAdmin,
        teams,
        stages,
    };
}

function errorMessage(payload: unknown, fallback: string) {
    return isRecord(payload) && typeof payload.error === "string"
        ? payload.error
        : fallback;
}

function TournamentMatch({
    match,
    tournamentId,
    isAdmin,
    onSaved,
    roundLabel,
}: {
    match: Match;
    tournamentId: string;
    isAdmin: boolean;
    onSaved: () => void;
    roundLabel?: string;
}) {
    const [error, setError] = useState<string | null>(null);
    const [isPending, setIsPending] = useState(false);
    const slots = [...match.slots].sort(
        (first, second) => first.slotNumber - second.slotNumber,
    );
    const teamsReady =
        slots.length === 2 && slots.every((slot) => slot.teamId !== null);
    const canSubmit =
        isAdmin &&
        teamsReady &&
        (match.status === "SCHEDULED" || match.status === "LIVE");

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const slot1Score = Number(form.get("slot1Score"));
        const slot2Score = Number(form.get("slot2Score"));
        setError(null);
        setIsPending(true);

        try {
            const response = await fetch(
                `/api/tournaments/${encodeURIComponent(tournamentId)}/matches/${encodeURIComponent(match.id)}/result`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ slot1Score, slot2Score }),
                },
            );
            const payload: unknown = await response.json();

            if (!response.ok) {
                setError(
                    errorMessage(payload, "Impossible d'enregistrer le score."),
                );
                return;
            }

            onSaved();
        } catch {
            setError("Impossible de contacter le serveur.");
        } finally {
            setIsPending(false);
        }
    }

    return (
        <article className="h-full rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900">
            <h3 className="truncate text-sm font-semibold">
                {roundLabel ?? `Tour ${match.roundNumber}`} · Match{" "}
                {match.position}
            </h3>
            <ol className="mt-2 space-y-1 text-sm">
                {slots.map((slot) => (
                    <li
                        key={slot.slotNumber}
                        className="flex min-w-0 justify-between gap-2 border-b border-zinc-100 py-1 last:border-0 dark:border-zinc-800"
                    >
                        <span className="truncate">
                            {slot.teamName ??
                                (match.status === "SKIP"
                                    ? "Exempt"
                                    : "À déterminer")}
                        </span>
                        {match.result &&
                            (slot.slotNumber === 1
                                ? match.result.slot1Score
                                : match.result.slot2Score) !== null && (
                                <span className="font-semibold">
                                    {slot.slotNumber === 1
                                        ? match.result.slot1Score
                                        : match.result.slot2Score}
                                </span>
                            )}
                    </li>
                ))}
            </ol>
            {match.status === "SKIP" && (
                <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-400">
                    {" "}
                    Équipe qualifiée automatiquement
                </p>
            )}
            {canSubmit && (
                <form
                    onSubmit={onSubmit}
                    className="mt-2 grid grid-cols-2 gap-2"
                >
                    <label className="text-xs">
                        Score 1
                        <input
                            type="number"
                            name="slot1Score"
                            min="0"
                            step="1"
                            required
                            className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-950"
                        />
                    </label>
                    <label className="text-xs">
                        Score 2
                        <input
                            type="number"
                            name="slot2Score"
                            min="0"
                            step="1"
                            required
                            className="mt-1 block w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 dark:border-zinc-700 dark:bg-zinc-950"
                        />
                    </label>
                    <button
                        type="submit"
                        disabled={isPending}
                        className="col-span-2 rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {isPending ? "Enregistrement…" : "Valider le résultat"}
                    </button>
                </form>
            )}
            {error && (
                <p role="alert" className="mt-3 text-sm text-red-600">
                    {error}
                </p>
            )}
        </article>
    );
}

export function TournamentDetail({ tournamentId }: { tournamentId: string }) {
    const [detail, setDetail] = useState<TournamentDetailData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [isPending, setIsPending] = useState(false);

    const loadDetail = useCallback(async () => {
        try {
            const response = await fetch(
                `/api/tournaments/${encodeURIComponent(tournamentId)}`,
                { cache: "no-store" },
            );
            const payload: unknown = await response.json();

            if (!response.ok) {
                throw new Error(
                    errorMessage(payload, "Impossible de charger le tournoi."),
                );
            }

            const parsed = parseTournamentDetail(payload);
            if (!parsed) {
                throw new Error("Réponse invalide reçue du serveur.");
            }

            setDetail(parsed);
            setError(null);
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : "Impossible de charger le tournoi.",
            );
        } finally {
            setLoading(false);
        }
    }, [tournamentId]);

    useEffect(() => {
        void loadDetail();
    }, [loadDetail]);

    async function sendAction(
        path: string,
        body?: Record<string, string>,
    ): Promise<boolean> {
        setActionError(null);
        setIsPending(true);

        try {
            const response = await fetch(path, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                ...(body ? { body: JSON.stringify(body) } : {}),
            });
            const payload: unknown = await response.json();

            if (!response.ok) {
                setActionError(
                    errorMessage(
                        payload,
                        "L'action n'a pas pu être effectuée.",
                    ),
                );
                return false;
            }

            await loadDetail();
            return true;
        } catch {
            setActionError("Impossible de contacter le serveur.");
            return false;
        } finally {
            setIsPending(false);
        }
    }

    async function addTeam(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        const success = await sendAction(
            `/api/tournaments/${encodeURIComponent(tournamentId)}/teams`,
            { teamName: String(formData.get("teamName") ?? "") },
        );
        if (success) form.reset();
    }

    if (loading) return <p>Chargement du tournoi…</p>;
    if (error) {
        return (
            <div className="space-y-4">
                <p role="alert" className="text-red-600">
                    {error}
                </p>
                <Link
                    href="/tournaments"
                    className="font-semibold text-indigo-600 hover:underline"
                >
                    Retour aux tournois
                </Link>
            </div>
        );
    }
    if (!detail) return null;

    const matches = detail.stages.flatMap((stage) => stage.matches);
    const bracketGenerated = matches.length > 0;
    const canManage =
        detail.isAdmin && detail.tournament.status === "REGISTRATION_OPEN";

    return (
        <>
            <Link
                href="/tournaments"
                className="text-sm font-semibold text-indigo-600 hover:underline"
            >
                ← Retour aux tournois
            </Link>
            <header>
                <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
                    {detail.tournament.gameName}
                </p>
                <h1 className="mt-2 text-4xl font-bold tracking-tight">
                    {detail.tournament.name}
                </h1>
                <p className="mt-3 text-zinc-600 dark:text-zinc-400">
                    {detail.teams.length} équipe(s) inscrite(s)
                </p>
            </header>

            {detail.isAdmin && (
                <section className="w-full space-y-5 rounded-xl border border-indigo-200 bg-white p-6 dark:border-indigo-900 dark:bg-zinc-950">
                    <h2 className="text-xl font-semibold">
                        Administration du tournoi
                    </h2>
                    {canManage && !bracketGenerated && (
                        <>
                            <form
                                onSubmit={addTeam}
                                className="flex flex-wrap items-end gap-3"
                            >
                                <label className="text-sm">
                                    Ajouter une équipe
                                    <input
                                        type="text"
                                        name="teamName"
                                        minLength={2}
                                        maxLength={40}
                                        required
                                        className="mt-1 block w-64 rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
                                        placeholder="Nom de l'équipe"
                                    />
                                </label>
                                <button
                                    type="submit"
                                    disabled={isPending}
                                    className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-semibold hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
                                >
                                    Ajouter
                                </button>
                            </form>
                            <button
                                type="button"
                                disabled={isPending || detail.teams.length < 2}
                                onClick={() =>
                                    void sendAction(
                                        `/api/tournaments/${encodeURIComponent(tournamentId)}/bracket`,
                                    )
                                }
                                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                                {isPending
                                    ? "Génération…"
                                    : "Générer l'arbre à élimination directe"}
                            </button>
                            {detail.teams.length < 2 && (
                                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                                    Ajoute au moins deux équipes pour générer
                                    l'arbre.
                                </p>
                            )}
                        </>
                    )}
                    {bracketGenerated && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            L'arbre est généré. Les équipes et les inscriptions
                            ne peuvent plus être modifiées.
                        </p>
                    )}
                    {actionError && (
                        <p role="alert" className="text-sm text-red-600">
                            {actionError}
                        </p>
                    )}
                </section>
            )}

            <section className="w-full space-y-4">
                <h2 className="text-2xl font-semibold">Équipes inscrites</h2>
                {detail.teams.length === 0 ? (
                    <p className="text-zinc-600 dark:text-zinc-400">
                        Aucune équipe inscrite.
                    </p>
                ) : (
                    <ol className="grid gap-3 sm:grid-cols-2">
                        {detail.teams.map((team) => (
                            <li
                                key={team.id}
                                className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
                            >
                                <span className="font-semibold">
                                    {team.name}
                                </span>
                                {team.seed !== null && (
                                    <span className="ml-2 text-sm text-zinc-500">
                                        Tête de série {team.seed}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>
                )}
            </section>

            <section className="w-full space-y-5">
                <h2 className="text-2xl font-semibold">Arbre et résultats</h2>
                {detail.stages.length === 0 ||
                detail.stages.every((stage) => stage.matches.length === 0) ? (
                    <p className="text-zinc-600 dark:text-zinc-400">
                        L'arbre n'a pas encore été généré.
                    </p>
                ) : (
                    detail.stages.map((stage) => (
                        <div key={stage.id} className="space-y-4">
                            {stage.format !== "SINGLE_ELIMINATION" && (
                                <h3 className="text-lg font-semibold">
                                    {stage.name}
                                </h3>
                            )}
                            {stage.matches.length === 0 ? (
                                <p className="text-sm text-zinc-500">
                                    Aucun match pour cette étape.
                                </p>
                            ) : stage.format === "SINGLE_ELIMINATION" ? (
                                <TournamentBracket
                                    stage={stage}
                                    renderMatch={(match, roundLabel) => (
                                        <TournamentMatch
                                            match={match}
                                            tournamentId={tournamentId}
                                            isAdmin={detail.isAdmin}
                                            roundLabel={roundLabel}
                                            onSaved={() => {
                                                void loadDetail();
                                            }}
                                        />
                                    )}
                                />
                            ) : (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {[...stage.matches]
                                        .sort(
                                            (first, second) =>
                                                first.roundNumber -
                                                    second.roundNumber ||
                                                first.position -
                                                    second.position,
                                        )
                                        .map((match) => (
                                            <TournamentMatch
                                                key={match.id}
                                                match={match}
                                                tournamentId={tournamentId}
                                                isAdmin={detail.isAdmin}
                                                onSaved={() => {
                                                    void loadDetail();
                                                }}
                                            />
                                        ))}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </section>
        </>
    );
}
