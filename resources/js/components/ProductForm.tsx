import { Form } from '@inertiajs/react';
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';

import { imageUrl, type Product } from '@/types/product';

interface Props {
    action: string;
    method: 'post' | 'put';
    product?: Product;
    submitLabel: string;
}

const fieldClass = 'border border-[#e3e3e0] bg-white px-3 py-2 text-sm outline-none focus:border-[#1b1b18]';

export default function ProductForm({ action, method, product, submitLabel }: Props) {
    return (
        <Form action={action} method={method} className="flex max-w-xl flex-col gap-6">
            {({ errors, processing }) => (
                <>
                    <Field label="Name" error={text(errors, 'name')}>
                        <input name="name" defaultValue={product?.name} required className={fieldClass} />
                    </Field>
                    <Field label="Price" error={text(errors, 'price')}>
                        <input
                            name="price"
                            inputMode="decimal"
                            defaultValue={product ? String(product.price) : ''}
                            placeholder="0.00"
                            required
                            className={fieldClass}
                        />
                    </Field>
                    <Field label="Description" error={text(errors, 'description')}>
                        <textarea
                            name="description"
                            defaultValue={product?.description ?? ''}
                            rows={4}
                            className={fieldClass}
                        />
                    </Field>
                    {product && product.images.length > 0 && (
                        <fieldset className="flex flex-col gap-3">
                            <legend className="text-sm font-medium">Current images</legend>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {product.images.map((image) => (
                                    <label key={image.id} className="flex flex-col gap-2 text-xs text-[#706f6c]">
                                        <img
                                            src={imageUrl(image.path)}
                                            alt=""
                                            className="aspect-square w-full border border-[#e3e3e0] object-cover"
                                        />
                                        <span className="flex items-center gap-2">
                                            <input type="checkbox" name="remove[]" value={image.id} />
                                            Remove
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </fieldset>
                    )}
                    <Field
                        label={product ? 'Add images' : 'Images'}
                        error={text(errors, 'images') ?? text(errors, 'images.0')}
                    >
                        <ImagePicker required={!product} />
                        <span className="text-xs text-[#706f6c]">
                            JPEG, PNG, GIF, WebP, or BMP. Up to 4 images, 2 MB each.
                            {product ? ' Keep at least one image.' : ''}
                        </span>
                    </Field>
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-fit bg-[#1b1b18] px-4 py-2 text-sm text-white disabled:opacity-50"
                    >
                        {processing ? 'Saving…' : submitLabel}
                    </button>
                </>
            )}
        </Form>
    );
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return (
        <label className="flex flex-col gap-2 text-sm">
            <span className="font-medium">{label}</span>
            {children}
            {error && <span className="text-[#F53003]">{error}</span>}
        </label>
    );
}

function ImagePicker({ required }: { required: boolean }) {
    const urls = useRef<string[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);

    function onChange(event: ChangeEvent<HTMLInputElement>) {
        urls.current.forEach((url) => URL.revokeObjectURL(url));
        urls.current = [...(event.target.files ?? [])].map((file) => URL.createObjectURL(file));
        setPreviews(urls.current);
    }

    useEffect(() => {
        return () => {
            urls.current.forEach((url) => URL.revokeObjectURL(url));
        };
    }, []);

    return (
        <>
            <input
                type="file"
                name="images[]"
                accept="image/jpeg,image/png,image/gif,image/webp,image/bmp"
                multiple
                required={required}
                onChange={onChange}
                className="text-sm file:mr-3 file:border-0 file:bg-[#f5f5f4] file:px-3 file:py-2 file:text-sm"
            />
            {previews.length > 0 && (
                <div className="grid grid-cols-4 gap-3">
                    {previews.map((url) => (
                        <img key={url} src={url} alt="" className="aspect-square w-full object-cover" />
                    ))}
                </div>
            )}
        </>
    );
}

function text(errors: object, field: string) {
    const value = (errors as Record<string, unknown>)[field];

    return typeof value === 'string' ? value : undefined;
}
