export interface ProductImage {
    id: number;
    path: string;
}

export interface Product {
    id: number;
    name: string;
    description: string | null;
    price: string | number;
    images: ProductImage[];
}

export interface PageLink {
    url: string | null;
    label: string;
    active: boolean;
}

export function imageUrl(path: string) {
    return `/storage/${path}`;
}

export function money(price: string | number) {
    const amount = typeof price === 'number' ? price : Number(price);

    return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
