"use client";

import { Button } from "@/components/ui/Button";
import { useLogout } from "@/hooks/auth/useLogout";

export function LogoutButton() {
    const { logout, isPending } = useLogout({ redirectTo: "/" });

    return (
        <Button variant="secondary" onClick={logout} disabled={isPending}>
            {isPending ? "Signing out..." : "Sign out"}
        </Button>
    );
}
