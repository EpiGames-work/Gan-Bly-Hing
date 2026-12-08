export type PublicUser = {
    id: string;
    email: string;
    username: string;
};

export function toPublicUser(user: PublicUser): PublicUser {
    return { id: user.id, email: user.email, username: user.username };
}
