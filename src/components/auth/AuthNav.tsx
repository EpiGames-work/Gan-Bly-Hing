"use client";

import Link from "next/link";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { useAuth } from "@/hooks/auth/useAuth";

export function AuthNav() {
    const { user } = useAuth();

    if (user) {
        return (
            <div className="flex items-center gap-3 text-sm">
                <span className="text-zinc-500">
                    Signed in as {user.username}
                </span>
                <LogoutButton />
            </div>
        );
    }

    return (
        <nav className="flex items-center gap-4 text-sm font-medium">
            <Link href="/login" className="hover:underline">
                Sign in
            </Link>
            <Link
                href="/register"
                className="rounded-md bg-zinc-900 px-3 py-1.5 text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
            >
                Register
            </Link>
        </nav>
    );
}
