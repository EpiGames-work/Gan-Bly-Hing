"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

export function CreateTournamentForm() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [isPending, setIsPending] = useState(false);

    async function onSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const formElement = event.currentTarget;
        const form = new FormData(formElement);

        setError(null);
        setIsPending(true);

        try {
            const response = await fetch("/api/tournaments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: form.get("name"),
                    gameName: form.get("gameName"),
                    description: form.get("description"),
                    startsAt: form.get("startsAt") || null,
                }),
            });
            const result: unknown = await response.json();

            if (!response.ok) {
                const message =
                    typeof result === "object" &&
                    result !== null &&
                    "error" in result &&
                    typeof result.error === "string"
                        ? result.error
                        : "Impossible de créer le tournoi.";
                setError(message);
                return;
            }

            formElement.reset();
            router.refresh();
        } catch {
            setError("Impossible de contacter le serveur.");
        } finally {
            setIsPending(false);
        }
    }

    return (
        <form
            onSubmit={onSubmit}
            className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
        >
            <h2 className="text-xl font-semibold">Créer un tournoi</h2>
            {error && <Alert tone="error">{error}</Alert>}
            <TextField
                label="Nom du tournoi"
                name="name"
                required
                minLength={3}
                maxLength={100}
            />
            <TextField
                label="Jeu"
                name="gameName"
                required
                minLength={2}
                maxLength={80}
                placeholder="Ex. Valorant"
            />
            <TextField
                label="Description"
                name="description"
                maxLength={1000}
            />
            <TextField
                label="Date de début"
                name="startsAt"
                type="datetime-local"
            />
            <Button type="submit" disabled={isPending}>
                {isPending ? "Création..." : "Créer le tournoi"}
            </Button>
        </form>
    );
}
