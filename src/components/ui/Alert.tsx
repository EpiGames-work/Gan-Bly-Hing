import type { ReactNode } from "react";

type AlertProps = {
    tone?: "error" | "success" | "info";
    children: ReactNode;
};

const TONES = {
    error: "border-red-300 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200",
    success:
        "border-green-300 bg-green-50 text-green-800 dark:border-green-900 dark:bg-green-950 dark:text-green-200",
    info: "border-zinc-300 bg-zinc-50 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200",
};

export function Alert({ tone = "info", children }: AlertProps) {
    return (
        <div
            role={tone === "error" ? "alert" : "status"}
            className={`rounded-md border px-3 py-2 text-sm ${TONES[tone]}`}
        >
            {children}
        </div>
    );
}
