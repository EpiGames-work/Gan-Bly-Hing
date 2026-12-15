"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { PasswordField } from "@/components/ui/PasswordField";
import { TextField } from "@/components/ui/TextField";
import { useRegister } from "@/hooks/auth/useRegister";
import { MINIMUM_PASSWORD_LENGTH } from "@/libs/auth/auth.config";

export function RegisterForm() {
    const { register, isPending, error, registered } = useRegister();

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);

        const username = String(form.get("username") ?? "").trim();
        const email = String(form.get("email") ?? "").trim();
        const password = String(form.get("password") ?? "");

        await register({ email, username, password });
    }

    if (registered) {
        return (
            <div className="flex flex-col gap-4">
                <Alert tone="success">
                    Account created successfully. Please check your inbox.
                </Alert>
                <Link
                    href="/login"
                    className="rounded-md bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                    Sign in
                </Link>
            </div>
        );
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
            {error && <Alert tone="error">{error}</Alert>}

            <TextField
                label="Username"
                name="username"
                autoComplete="username"
                required
                minLength={3}
                maxLength={20}
                pattern="^[a-zA-Z0-9_]+"
                hint="3-20 characters, letters, numbers, and _ only"
            />
            <TextField
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                required
            />
            <PasswordField
                label="Password"
                name="password"
                autoComplete="new-password"
                required
                minLength={MINIMUM_PASSWORD_LENGTH}
                hint={`>= ${MINIMUM_PASSWORD_LENGTH} characters`}
            />

            <Button type="submit" disabled={isPending}>
                {isPending ? "Creating account..." : "Create account"}
            </Button>

            <p className="text-center text-sm text-zinc-500">
                Already have an account ?{" "}
                <Link href="/login" className="font-medium underline">
                    Sign in
                </Link>
            </p>
        </form>
    );
}
