import type { ReactNode } from "react";
import { toPublicUser } from "@/libs/auth/publicUser";
import { getCurrentUser } from "@/libs/auth/session";
import { AuthProvider } from "@/providers/AuthProvider";

export async function CurrentUserProvider({
    children,
}: {
    children: ReactNode;
}) {
    const user = await getCurrentUser();
    const initialUser = user ? toPublicUser(user) : null;

    return <AuthProvider initialUser={initialUser}>{children}</AuthProvider>;
}
