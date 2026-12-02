import { Head, Link } from '@inertiajs/react';

import ProductForm from '@/components/ProductForm';
import Catalog from '@/layouts/Catalog';

export default function Create() {
    return (
        <Catalog>
            <Head title="New product" />
            <Link href="/products" className="text-sm text-[#706f6c] hover:text-[#1b1b18]">
                Back to products
            </Link>
            <h1 className="mt-4 font-serif text-4xl tracking-tight">New product</h1>
            <div className="mt-8">
                <ProductForm action="/products" method="post" submitLabel="Create product" />
            </div>
        </Catalog>
    );
}
