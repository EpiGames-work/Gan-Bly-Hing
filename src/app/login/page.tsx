import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Card } from "@/components/ui/Card";
import { getCurrentUser } from "@/libs/auth/session";

export const metadata: Metadata = { title: "Sign in · Gan-Bly-Hing" };

export default async function LoginPage() {
    if (await getCurrentUser()) redirect("/tournaments");

    return (
        <Card title="Sign in">
            <Suspense>
                <LoginForm />
            </Suspense>
        </Card>
    );
}
