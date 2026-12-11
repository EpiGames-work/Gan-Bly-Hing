"use client";

import { useEffect, useState } from "react";
import { CreateTournamentForm } from "@/components/tournament/CreateTournamentForm";
import { Button } from "@/components/ui/Button";

export function CreateTournamentModal() {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") setIsOpen(false);
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    return (
        <>
            <Button onClick={() => setIsOpen(true)}>Créer un tournoi</Button>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <button
                        type="button"
                        aria-label="Fermer la fenêtre de création du tournoi"
                        className="absolute inset-0 cursor-default border-0 bg-black/70 p-0"
                        onClick={() => setIsOpen(false)}
                    />

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="create-tournament-title"
                        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-950"
                    >
                        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
                            <h2
                                id="create-tournament-title"
                                className="text-xl font-semibold"
                            >
                                Créer un tournoi
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="rounded px-3 py-1 text-sm text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                            >
                                Fermer
                            </button>
                        </div>
                        <CreateTournamentForm />
                    </div>
                </div>
            )}
        </>
    );
}
