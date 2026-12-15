"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/auth/useAuth";

export function Welcome() {
    const { user } = useAuth();

    if (!user) {
        return (
            <div className="flex flex-col items-center gap-4 text-center">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Gan-Bly-Hing
                </h1>
                <p className="max-w-md text-zinc-500">
                    Plan e-sport tournaments and make (fictional) predictions.
                </p>
                <div className="flex gap-3 text-sm font-medium">
                    <Link
                        href="/register"
                        className="rounded-md bg-zinc-900 px-4 py-2 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                    >
                        Get started
                    </Link>
                    <Link
                        href="/login"
                        className="rounded-md border border-zinc-300 px-4 py-2 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                    >
                        Sign in
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-2 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">
                Welcome back, {user.username}
            </h1>
            <p className="text-zinc-500">
                {user.email} @ {user.role.toLowerCase()}
            </p>
        </div>
    );
}
