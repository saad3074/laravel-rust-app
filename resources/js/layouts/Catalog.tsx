import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

export default function Catalog({ children }: { children: ReactNode }) {
    const toast = usePage().flash.toast;

    return (
        <div className="min-h-screen bg-[#FDFDFC] text-[#1b1b18]">
            <header className="border-b border-[#e3e3e0] bg-white">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-5">
                    <Link href="/products" className="font-serif text-2xl tracking-tight">
                        Catalog
                    </Link>
                    <nav className="flex items-center gap-6 text-sm">
                        <Link href="/" className="text-[#706f6c] transition hover:text-[#1b1b18]">
                            Home
                        </Link>
                        <Link href="/products/create" className="bg-[#1b1b18] px-4 py-2 text-white">
                            New product
                        </Link>
                    </nav>
                </div>
            </header>
            {typeof toast === 'string' && (
                <div className="mx-auto max-w-5xl px-6 pt-6">
                    <p className="border border-[#e3e3e0] bg-white px-4 py-3 text-sm">{toast}</p>
                </div>
            )}
            <main className="mx-auto max-w-5xl px-6 py-10">{children}</main>
        </div>
    );
}
