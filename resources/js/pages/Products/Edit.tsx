import { Head, Link } from '@inertiajs/react';

import ProductForm from '@/components/ProductForm';
import Catalog from '@/layouts/Catalog';
import type { Product } from '@/types/product';

interface Props {
    product: Product;
}

export default function Edit({ product }: Props) {
    return (
        <Catalog>
            <Head title={`Edit ${product.name}`} />
            <Link href={`/products/${product.id}`} className="text-sm text-[#706f6c] hover:text-[#1b1b18]">
                Back to {product.name}
            </Link>
            <h1 className="mt-4 font-serif text-4xl tracking-tight">Edit product</h1>
            <div className="mt-8">
                <ProductForm
                    action={`/products/${product.id}`}
                    method="put"
                    product={product}
                    submitLabel="Save changes"
                />
            </div>
        </Catalog>
    );
}
