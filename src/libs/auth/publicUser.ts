export const USER_ROLES = ["ADMIN", "PLAYER", "SPECTATOR"] as const; // Was better in prisma 7
export type UserRole = (typeof USER_ROLES)[number];

export type PublicUser = {
    id: string;
    email: string;
    username: string;
    role: UserRole;
};

export function toPublicUser(user: PublicUser): PublicUser {
    return {
        id: user.id,
        email: user.email,
        username: user.username,
        role: user.role,
    };
}
