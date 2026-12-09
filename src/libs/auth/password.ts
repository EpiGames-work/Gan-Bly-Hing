import argon2 from "argon2";
import { MINIMUM_PASSWORD_LENGTH } from "@/libs/auth/auth.config";

export function isPasswordValid(password: unknown): password is string {
    return (
        typeof password === "string" &&
        password.length >= MINIMUM_PASSWORD_LENGTH
    );
}

export async function verifyPassword(hash: string, attempt: string) {
    return await argon2.verify(hash, attempt);
}

export async function hashPassword(password: string) {
    return await argon2.hash(password); // TODO: Rmb to set a more secure config :) also this can throw
}
