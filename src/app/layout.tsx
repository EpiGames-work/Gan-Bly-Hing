import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { type ReactNode, Suspense } from "react";
import { CurrentUserProvider } from "@/providers/CurrentUserProvider";
import "./globals.css";
import { AuthNav } from "@/components/auth/AuthNav";
import Footer from "@/components/Footer";
import Header from "@/components/Header";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Gan-Bly-Hing",
    description: "E-sport tournament planning and (fictional) predictions",
};

function Prerendered({
    nav,
    children,
}: {
    nav?: ReactNode;
    children?: ReactNode;
}) {
    return (
        <>
            <Header nav={nav} />
            <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-black">
                {children}
            </main>
            <Footer />
        </>
    );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col font-sans">
                <Suspense fallback={<Prerendered />}>
                    <CurrentUserProvider>
                        <Prerendered nav={<AuthNav />}>{children}</Prerendered>
                    </CurrentUserProvider>
                </Suspense>
            </body>
        </html>
    );
}
