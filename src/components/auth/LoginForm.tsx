"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useLogin } from "@/hooks/auth/useLogin";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { TextField } from "../ui/TextField";
import { ConfirmationNotice } from "./ConfirmationNotice";

export function LoginForm() {
    const { login, isPending, error, needsConfirmation } = useLogin({
        redirectTo: "/",
    });

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = new FormData(e.currentTarget);

        const email = String(form.get("email") ?? "").trim();
        const password = String(form.get("password") ?? "");

        await login({ email: email, password: password });
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <ConfirmationNotice />

            {error && (
                <Alert tone="error">
                    {error}
                    {needsConfirmation &&
                        ". Please check your email for a confirmation link."}
                </Alert>
            )}

            <TextField
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                required
            />
            <TextField
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
            />

            <Button type="submit" disabled={isPending}>
                {isPending ? "Signing in..." : "Sign in"}
            </Button>

            <p className="text-center text-sm text-zinc-500">
                Don't have an account?{" "}
                <Link href="/register" className="font-medium underline">
                    Create an account
                </Link>
            </p>
        </form>
    );
}
