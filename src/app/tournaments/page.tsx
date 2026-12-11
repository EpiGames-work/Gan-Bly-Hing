import { CreateTournamentForm } from "@/components/tournament/CreateTournamentForm";
import { getCurrentUser } from "@/libs/auth/session";
import { db } from "@/prisma/db";

function statusLabel(status: string) {
    switch (status) {
        case "REGISTRATION_OPEN":
            return "Inscriptions ouvertes";
        case "IN_PROGRESS":
            return "En cours";
        case "LIVE":
            return "En direct";
        case "COMPLETED":
            return "Terminé";
        case "CANCELLED":
            return "Annulé";
        default:
            return status;
    }
}

export default async function TournamentsPage() {
    const user = await getCurrentUser();

    const tournaments = await db.orm.public.Tournament.where({
        visibility: "PUBLIC",
    })
        .include("game")
        .all();

    const visibleTournaments = tournaments.filter(
        (tournament) =>
            tournament.status !== "DRAFT" && tournament.status !== "CANCELLED",
    );

    return (
        <section className="w-full max-w-6xl space-y-8">
            <header>
                {user && <CreateTournamentForm />}
                <p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">
                    Compétitions
                </p>
                <h1 className="mt-2 text-4xl font-bold tracking-tight">
                    Tournois
                </h1>
                <p className="mt-3 text-zinc-600 dark:text-zinc-400">
                    Découvre les tournois et suis leur progression.
                </p>
            </header>

            {visibleTournaments.length === 0 ? (
                <p className="rounded-lg border border-zinc-200 p-6 text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
                    Aucun tournoi public pour le moment.
                </p>
            ) : (
                <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {visibleTournaments.map((tournament) => (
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
                                    ? tournament.startsAt.toLocaleDateString(
                                          "fr-FR",
                                      )
                                    : "Date à définir"}
                            </p>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
