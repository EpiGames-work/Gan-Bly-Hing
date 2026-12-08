import { emailExists, isEmailValid } from "@/libs/auth/email";
import { isPasswordValid } from "@/libs/auth/password";
import { isUsernameValid, usernameExists } from "@/libs/auth/user";

export function validateLogin(
    email: unknown,
    password: unknown,
): string | null {
    if (!email) {
        return "Missing email";
    }

    if (!password) {
        return "Missing password";
    }

    if (!isEmailValid(email)) {
        return "Invalid email format";
    }

    return null;
}

export function validateRegisterInfo(
    email: unknown,
    password: unknown,
    username: unknown,
): string | null {
    if (
        !username ||
        typeof username !== "string" ||
        username.trim().length === 0
    ) {
        return "Missing username";
    }

    if (!email) {
        return "Missing email";
    }

    if (!password) {
        return "Missing password";
    }

    if (!isEmailValid(email)) {
        return "Invalid email";
    }

    if (!isUsernameValid(username)) {
        return "Invalid username";
    }

    if (!isPasswordValid(password)) {
        return "Invalid password";
    }

    return null;
}

export async function canRegisterWith(
    email: string,
    username: string,
): Promise<string | null> {
    if (await emailExists(email)) {
        return "Cannot use this email";
    }

    if (await usernameExists(username)) {
        return "Cannot use this username";
    }

    return null;
}
