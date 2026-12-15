"use client";

import { type ComponentProps, useState } from "react";
import { TextField } from "@/components/ui/TextField";

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, "type">;

export function PasswordField(props: PasswordFieldProps) {
    const [visible, setVisible] = useState(false);

    return (
        <TextField
            {...props}
            type={visible ? "text" : "password"}
            trailing={
                <button
                    type="button"
                    onClick={() => setVisible((v) => !v)}
                    aria-pressed={visible}
                    aria-controls={props.name}
                    aria-label={visible ? "Hide password" : "Show password"}
                    className="rounded px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                >
                    {visible ? "Hide" : "Show"}
                </button>
            }
        />
    );
}
