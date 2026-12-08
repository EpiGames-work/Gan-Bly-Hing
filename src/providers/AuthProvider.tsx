"use client";

import { createContext, type ReactNode, useMemo, useState } from "react";
import type { PublicUser } from "@/libs/auth/publicUser";

export type AuthContextProps = {
    user: PublicUser | null;
    isAuthenticated: boolean;
    setUser: (user: PublicUser | null) => void;
};

export const AuthContext = createContext<AuthContextProps | null>(null);

type AuthProviderProps = {
    initialUser: PublicUser | null;
    children: ReactNode;
};

export function AuthProvider({ initialUser, children }: AuthProviderProps) {
    const [user, setUser] = useState<PublicUser | null>(initialUser);
    const [prevInitialId, setPrevInitialId] = useState(initialUser?.id);

    if (initialUser?.id !== prevInitialId) {
        setPrevInitialId(initialUser?.id);
        setUser(initialUser);
    }

    const val = useMemo<AuthContextProps>(
        () => ({ user, isAuthenticated: user !== null, setUser }),
        [user],
    );

    return <AuthContext value={val}>{children}</AuthContext>;
}
