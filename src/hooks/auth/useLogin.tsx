"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useAuth } from "@/hooks/auth/useAuth";
import { ACCOUNT_LOGIN_API_ROUTE } from "@/libs/auth/auth.api";
import type { PublicUser } from "@/libs/auth/publicUser";
import { HttpStatus } from "@/libs/http";
import { useAuthRequest } from "./useAuthRequest";

export type LoginInput = {
    email: string;
    password: string;
};

type UseLoginOptions = {
    redirectTo?: string;
    onSuccess?: (user: PublicUser) => void;
};

export function useLogin({ redirectTo, onSuccess }: UseLoginOptions = {}) {
    const router = useRouter();
    const { setUser } = useAuth();
    const { run, isPending, error, status, reset } = useAuthRequest<
        LoginInput,
        PublicUser
    >(ACCOUNT_LOGIN_API_ROUTE);

    const login = useCallback(
        async (input: LoginInput) => {
            const res = await run(input);
            if (res.ok) {
                setUser(res.data);
                onSuccess?.(res.data);
                if (redirectTo) router.push(redirectTo);
                else router.refresh();
            }
            return res;
        },
        [run, setUser, onSuccess, redirectTo, router],
    );

    return {
        login,
        isPending,
        error,
        reset,
        invalidCredentials: status === HttpStatus.UNAUTHORIZED,
        needsConfirmation: status === HttpStatus.FORBIDDEN,
    };
}
