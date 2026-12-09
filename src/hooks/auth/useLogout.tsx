"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useAuth } from "@/hooks/auth/useAuth";
import { useAuthRequest } from "@/hooks/auth/useAuthRequest";
import { ACCOUNT_LOGOUT_API_ROUTE } from "@/libs/auth/auth.api";

type UseLogoutOptions = {
    redirectTo?: string;
    onSuccess?: () => void;
};

export function useLogout({ redirectTo, onSuccess }: UseLogoutOptions = {}) {
    const router = useRouter();
    const { setUser } = useAuth();
    const { run, isPending, error, reset } = useAuthRequest<undefined, unknown>(
        ACCOUNT_LOGOUT_API_ROUTE,
    );

    const logout = useCallback(async () => {
        const res = await run();
        if (res.ok) {
            setUser(null);
            onSuccess?.();
            if (redirectTo) router.push(redirectTo);
            else router.refresh();
        }
        return res;
    }, [run, setUser, onSuccess, redirectTo, router]);

    return { logout, isPending, error };
}
