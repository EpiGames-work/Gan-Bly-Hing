export const SESSION_DURATION_MS = 24 * 60 * 60 * 1000;
export const TOKEN_DURATION_MS = SESSION_DURATION_MS;

export const SESSION_TOKEN_BYTES = 32;
export const SESSION_COOKIE_NAME = "session";

export const TOKEN_COOKIE_NAME = "token";

export const MINIMUM_PASSWORD_LENGTH = 8;
export const USERNAME_REGEXP = /^[a-zA-Z0-9_]{3,20}$/;
export const EMAIL_REGEXP =
    /^(?=.{1,254}$)[a-zA-Z0-9_%+-]+(\.[a-zA-Z0-9_%+-]+)*@[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

export const ACCOUNT_CONFIRM_SUBJECT = "Account confirmation";

export const CONFIRMATION_FAILURES = ["missing", "invalid", "expired"] as const;
export type ConfirmationFailure = (typeof CONFIRMATION_FAILURES)[number];
