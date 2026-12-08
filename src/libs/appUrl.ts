export function getAppUrl(fallback?: string): string {
    const url =
        process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL || fallback;
    if (!url) throw new Error("APP_URL not set");
    return url.replace(/\/+$/, "");
}

export function appUrl(path: string, fallback?: string): URL {
    return new URL(path, `${getAppUrl(fallback)}/`);
}
