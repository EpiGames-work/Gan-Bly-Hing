import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Card } from "@/components/ui/Card";
import { getCurrentUser } from "@/libs/auth/session";

export const metadata: Metadata = { title: "Register · Gan-Bly-Hing" };

export default async function RegisterPage() {
    if (await getCurrentUser()) redirect("/");

    return (
        <Card title="Create an account">
            <RegisterForm />
        </Card>
    );
}
