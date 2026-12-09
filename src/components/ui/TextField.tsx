import type { InputHTMLAttributes } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    name: string;
    hint?: string;
};

export function TextField({ label, name, hint, ...props }: TextFieldProps) {
    const hintId = hint ? `${name}-hint` : undefined;
    return (
        <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">{label}</span>
            <input
                id={name}
                name={name}
                aria-describedby={hintId}
                className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-base outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-100"
                {...props}
            />
            {hint && (
                <span id={hintId} className="text-xs text-zinc-500">
                    {hint}
                </span>
            )}
        </label>
    );
}
