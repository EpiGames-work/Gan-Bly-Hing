type Tournament = {
    name: string;
    game: string;
    date: string;
    format: string;
    status: "Inscriptions ouvertes" | "À venir" | "En cours";
    teams: string;
};

const tournaments: Tournament[] = [
    {
        name: "Valorant Open",
        game: "VALORANT",
        date: "20 décembre 2026",
        format: "Élimination simple",
        status: "Inscriptions ouvertes",
        teams: "8 / 16 équipes",
    },
    {
        name: "Rocket League Cup",
        game: "ROCKET LEAGUE",
        date: "10 janvier 2027",
        format: "Élimination simple",
        status: "À venir",
        teams: "0 / 8 équipes",
    },
    {
        name: "League Championship",
        game: "LEAGUE OF LEGENDS",
        date: "En cours",
        format: "Phase de groupes",
        status: "En cours",
        teams: "12 équipes",
    },
];

const statusStyles: Record<Tournament["status"], string> = {
    "Inscriptions ouvertes": "bg-emerald-100 text-emerald-800",
    "À venir": "bg-blue-100 text-blue-800",
    "En cours": "bg-amber-100 text-amber-800",
};

export default function TournamentsPage() {
    return (
        <section className="w-full max-w-6xl space-y-8">
            <header>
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

            <p className="rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
                Données de démonstration : les tournois ne sont pas encore
                chargés depuis la base.
            </p>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {tournaments.map((tournament) => (
                    <article
                        key={tournament.name}
                        className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <p className="text-xs font-semibold tracking-wider text-zinc-500">
                                {tournament.game}
                            </p>
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[tournament.status]}`}
                            >
                                {tournament.status}
                            </span>
                        </div>

                        <h2 className="mt-4 text-xl font-semibold">
                            {tournament.name}
                        </h2>

                        <dl className="mt-5 space-y-3 text-sm text-zinc-600 dark:text-zinc-400">
                            <div className="flex justify-between gap-4">
                                <dt>Date</dt>
                                <dd>{tournament.date}</dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt>Format</dt>
                                <dd>{tournament.format}</dd>
                            </div>
                            <div className="flex justify-between gap-4">
                                <dt>Équipes</dt>
                                <dd>{tournament.teams}</dd>
                            </div>
                        </dl>
                    </article>
                ))}
            </div>
        </section>
    );
}
