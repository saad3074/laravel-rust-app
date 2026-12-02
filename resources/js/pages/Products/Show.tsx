import { Form, Head, Link } from '@inertiajs/react';
import { useState } from 'react';

import Catalog from '@/layouts/Catalog';
import { imageUrl, money, type Product } from '@/types/product';

interface Props {
    product: Product;
}

export default function Show({ product }: Props) {
    const [selected, setSelected] = useState(0);
    const image = product.images[selected] ?? product.images[0];

    return (
        <Catalog>
            <Head title={product.name} />
            <Link href="/products" className="text-sm text-[#706f6c] hover:text-[#1b1b18]">
                Back to products
            </Link>
            <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="flex flex-col gap-3">
                    {image ? (
                        <img
                            src={imageUrl(image.path)}
                            alt={product.name}
                            className="aspect-square w-full border border-[#e3e3e0] object-cover"
                        />
                    ) : (
                        <div className="aspect-square w-full border border-[#e3e3e0] bg-[#f5f5f4]" />
                    )}
                    {product.images.length > 1 && (
                        <div className="grid grid-cols-4 gap-3">
                            {product.images.map((item, index) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setSelected(index)}
                                    className={
                                        index === selected ? 'border border-[#1b1b18]' : 'border border-transparent'
                                    }
                                >
                                    <img
                                        src={imageUrl(item.path)}
                                        alt=""
                                        className="aspect-square w-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
                <div>
                    <h1 className="font-serif text-4xl tracking-tight">{product.name}</h1>
                    <p className="mt-3 text-lg">{money(product.price)}</p>
                    {product.description && (
                        <p className="mt-6 text-sm leading-6 whitespace-pre-line text-[#706f6c]">
                            {product.description}
                        </p>
                    )}
                    <div className="mt-8 flex items-center gap-3">
                        <Link
                            href={`/products/${product.id}/edit`}
                            className="bg-[#1b1b18] px-4 py-2 text-sm text-white"
                        >
                            Edit
                        </Link>
                        <Form
                            action={`/products/${product.id}`}
                            method="delete"
                            onSubmit={(event) => {
                                if (!confirm('Delete this product and its images?')) {
                                    event.preventDefault();
                                }
                            }}
                        >
                            <button type="submit" className="px-4 py-2 text-sm text-[#F53003]">
                                Delete
                            </button>
                        </Form>
                    </div>
                </div>
            </div>
        </Catalog>
    );
}
