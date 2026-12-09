import type { InputHTMLAttributes, ReactNode } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    name: string;
    hint?: string;
    trailing?: ReactNode;
};

export function TextField({
    label,
    name,
    hint,
    trailing,
    ...props
}: TextFieldProps) {
    const hintId = hint ? `${name}-hint` : undefined;

    return (
        <div className="flex flex-col gap-1 text-sm">
            <label htmlFor={name} className="font-medium">
                {label}
            </label>
            <div className="relative">
                <input
                    id={name}
                    name={name}
                    aria-describedby={hintId}
                    className={`w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-base outline-none focus:border-zinc-900 focus:ring-2 focus:ring-zinc-900/10 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-zinc-100 ${trailing ? "pr-16" : ""}`}
                    {...props}
                />
                {trailing && (
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2">
                        {trailing}
                    </div>
                )}
            </div>
            {hint && (
                <span id={hintId} className="text-xs text-zinc-500">
                    {hint}
                </span>
            )}
        </div>
    );
}
