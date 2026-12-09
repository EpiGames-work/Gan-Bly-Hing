"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
    ABORTED_ERROR,
    NETWORK_ERROR,
    UNKNOWN_ERROR,
} from "@/hooks/auth/errors";

export type AuthRequestResult<TData> =
    | { ok: true; status: number; data: TData }
    | { ok: false; status: number; error: string };

function getErrorFrom(payload: unknown): string {
    if (
        typeof payload === "object" &&
        payload !== null &&
        "error" in payload &&
        typeof payload.error === "string" &&
        payload.error.length > 0
    ) {
        return payload.error;
    }
    return UNKNOWN_ERROR;
}

export function useAuthRequest<TBody, TData>(url: string) {
    const [isPending, setIsPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<number | null>(null);
    const controllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        controllerRef.current?.abort();
    }, []);

    const run = useCallback(
        async (body?: TBody): Promise<AuthRequestResult<TData>> => {
            controllerRef.current?.abort();
            const controller = new AbortController();
            controllerRef.current = controller;

            setIsPending(true);
            setError(null);
            setStatus(null);

            try {
                const resHeaders = body
                    ? { "Content-Type": "application/json" }
                    : undefined;
                const resBody = body ? JSON.stringify(body) : undefined;

                const res = await fetch(url, {
                    method: "POST",
                    headers: resHeaders,
                    body: resBody,
                    credentials: "same-origin",
                    signal: controller.signal,
                });
                const payload: unknown = await res.json().catch(() => null);

                setStatus(res.status);

                if (!res.ok) {
                    const message = getErrorFrom(payload);
                    setError(message);
                    return { ok: false, status: res.status, error: message };
                }
                return { ok: true, status: res.status, data: payload as TData };
            } catch {
                if (controller.signal.aborted) {
                    return { ok: false, status: 0, error: ABORTED_ERROR };
                }
                setError(NETWORK_ERROR);
                return { ok: false, status: 0, error: NETWORK_ERROR };
            } finally {
                if (controllerRef.current === controller) {
                    controllerRef.current = null;
                    setIsPending(false);
                }
            }
        },
        [url],
    );

    const reset = useCallback(() => {
        setError(null);
        setStatus(null);
    }, []);

    return { run, isPending, error, status, reset };
}
