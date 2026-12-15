"use client";

import { useSearchParams } from "next/navigation";
import {
    CONFIRMATION_FAILURES,
    type ConfirmationFailure,
} from "@/libs/auth/auth.config";

export function useAccountConfirmed() {
    return useSearchParams().get("confirmed") === "true";
}

export type ConfirmationStatus =
    | { state: "none" }
    | { state: "confirmed" }
    | { state: "failed"; reason: ConfirmationFailure };

export function useConfirmationStatus(): ConfirmationStatus {
    const params = useSearchParams();
    const confirmed = params.get("confirmed");
    if (confirmed === "true") return { state: "confirmed" };
    if (confirmed !== "false") return { state: "none" };

    const raw = params.get("reason");
    const reason = CONFIRMATION_FAILURES.find((r) => r === raw) ?? "invalid";
    return { state: "failed", reason };
}
