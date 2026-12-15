"use client";

import { useConfirmationStatus } from "@/hooks/auth/useAccountConfirmed";
import type { ConfirmationFailure } from "@/libs/auth/auth.config";
import { Alert } from "../ui/Alert";

const FAILURE_MESSAGES: Record<ConfirmationFailure, string> = {
    missing: "The confirmation link is incomplete or missing",
    invalid: "The confirmation link is invalid or has already been used",
    expired: "This confirmation link has expired. Please request a new one.",
};

export function ConfirmationNotice() {
    const status = useConfirmationStatus();

    if (status.state === "confirmed") {
        return <Alert tone="success">Account sucessfully confirmed</Alert>;
    }

    if (status.state === "failed") {
        return <Alert tone="error">{FAILURE_MESSAGES[status.reason]}</Alert>;
    }

    return null;
}
