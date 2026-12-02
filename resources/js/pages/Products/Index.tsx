import { Head, Link } from '@inertiajs/react';

import Catalog from '@/layouts/Catalog';
import { imageUrl, money, type PageLink, type Product } from '@/types/product';

interface Props {
    products: {
        data: Product[];
        links: PageLink[];
        last_page: number;
    };
}

export default function Index({ products }: Props) {
    return (
        <Catalog>
            <Head title="Products" />
            <div className="flex items-end justify-between gap-6">
                <div>
                    <h1 className="font-serif text-4xl tracking-tight">Products</h1>
                    <p className="mt-2 text-sm text-[#706f6c]">A small catalog of things for sale.</p>
                </div>
            </div>
            {products.data.length === 0 ? (
                <div className="mt-10 border border-dashed border-[#e3e3e0] px-6 py-16 text-center">
                    <p className="text-sm text-[#706f6c]">No products yet.</p>
                    <Link href="/products/create" className="mt-4 inline-block text-sm underline underline-offset-4">
                        Add the first one
                    </Link>
                </div>
            ) : (
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {products.data.map((product) => (
                        <Link key={product.id} href={`/products/${product.id}`} className="group flex flex-col gap-3">
                            {product.images[0] ? (
                                <img
                                    src={imageUrl(product.images[0].path)}
                                    alt=""
                                    className="aspect-square w-full border border-[#e3e3e0] object-cover"
                                />
                            ) : (
                                <div className="aspect-square w-full border border-[#e3e3e0] bg-[#f5f5f4]" />
                            )}
                            <span className="flex items-baseline justify-between gap-3">
                                <span className="font-medium group-hover:underline">{product.name}</span>
                                <span className="text-sm text-[#706f6c]">{money(product.price)}</span>
                            </span>
                        </Link>
                    ))}
                </div>
            )}
            {products.last_page > 1 && (
                <nav className="mt-10 flex flex-wrap gap-2 text-sm">
                    {products.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={index}
                                href={link.url}
                                className={
                                    link.active
                                        ? 'border border-[#1b1b18] px-3 py-1'
                                        : 'border border-[#e3e3e0] px-3 py-1 text-[#706f6c]'
                                }
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={index}
                                className="border border-transparent px-3 py-1 text-[#706f6c]"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ),
                    )}
                </nav>
            )}
        </Catalog>
    );
}
