"use client";

import { useSearchParams } from "next/navigation";

export function useAccountConfirmed() {
    return useSearchParams().get("confirmed") === "true";
}
