"use client";

import { useCallback, useState } from "react";
import { useAuthRequest } from "@/hooks/auth/useAuthRequest";
import { ACCOUNT_REGISTER_API_ROUTE } from "@/libs/auth/auth.api";
import type { PublicUser } from "@/libs/auth/publicUser";

export type RegisterInput = {
    email: string;
    username: string;
    password: string;
};

export type RegisterResponse = PublicUser & { message: string };

type UseRegisterOptions = {
    onSuccess?: (user: RegisterResponse) => void;
};

export function useRegister({ onSuccess }: UseRegisterOptions = {}) {
    const [registered, setRegistered] = useState<RegisterResponse | null>(null);
    const { run, isPending, error, reset } = useAuthRequest<
        RegisterInput,
        RegisterResponse
    >(ACCOUNT_REGISTER_API_ROUTE);

    const register = useCallback(
        async (input: RegisterInput) => {
            setRegistered(null);
            const res = await run(input);
            if (res.ok) {
                setRegistered(res.data);
                onSuccess?.(res.data);
            }
            return res;
        },
        [run, onSuccess],
    );

    return { register, isPending, error, reset, registered };
}
