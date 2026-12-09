"use client";

import { useSearchParams } from "next/navigation";

export function useAccountonfirmed() {
    return useSearchParams().get("confirmed") === "true";
}
