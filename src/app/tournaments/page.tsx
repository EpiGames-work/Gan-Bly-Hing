import { CreateTournamentModal } from "@/components/tournament/CreateTournamentModal";
import { TournamentList } from "@/components/tournament/TournamentList";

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

            <CreateTournamentModal />
            <TournamentList />
        </section>
    );
}
