import { Suspense } from "react";
import { TournamentDetail } from "@/components/tournament/TournamentDetail";

async function TournamentPageContent({
    params,
}: {
    params: PageProps<"/tournaments/[tournamentId]">["params"];
}) {
    const { tournamentId } = await params;

    return <TournamentDetail tournamentId={tournamentId} />;
}

export default function TournamentDetailPage({
    params,
}: PageProps<"/tournaments/[tournamentId]">) {
    return (
        <section className="w-full max-w-5xl space-y-8">
            <Suspense fallback={<p>Chargement du tournoi…</p>}>
                <TournamentPageContent params={params} />
            </Suspense>
        </section>
    );
}
