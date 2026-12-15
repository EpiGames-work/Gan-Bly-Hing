import type { ReactNode } from "react";

type CardProps = {
    title: string;
    children: ReactNode;
};

export function Card({ title, children }: CardProps) {
    return (
        <section className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
            <h1 className="mb-5 text-2xl font-semibold tracking-tight">
                {title}
            </h1>
            {children}
        </section>
    );
}
