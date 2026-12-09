import Link from "next/link";

export default function Header({ nav }: { nav?: React.ReactNode }) {
    return (
        <header className="flex h-14 items-center justify-between border-b border-zinc-200 px-6 dark:border-zinc-800">
            <Link href="/" className="font-semibold tracking-tight">
                Gan-Bly-Hing
            </Link>
            {nav}
        </header>
    );
}
