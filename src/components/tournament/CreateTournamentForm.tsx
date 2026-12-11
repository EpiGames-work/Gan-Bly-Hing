"use client";

import { type FormEvent, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

export function CreateTournamentForm() {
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
                    publishImmediately: form.get("publishImmediately") === "on",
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
            window.location.reload();
        } catch {
            setError("Impossible de contacter le serveur.");
        } finally {
            setIsPending(false);
        }
    }

    return (
        <form onSubmit={onSubmit} className="space-y-4 p-6">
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
            <label className="flex items-center gap-2 text-sm">
                <input
                    type="checkbox"
                    name="publishImmediately"
                    defaultChecked
                    className="size-4"
                />
                Publier dès la création (ouvrir les inscriptions)
            </label>
            <Button type="submit" disabled={isPending}>
                {isPending ? "Création..." : "Créer le tournoi"}
            </Button>
        </form>
    );
}
