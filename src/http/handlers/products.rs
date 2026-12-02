use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::numeric::Decimal;
use laravel::prelude::*;
use laravel::storage;
use laravel::validation::invalid;

use crate::models::{Product, ProductImage};

#[laravel::input(fills = Product)]
#[validate(anyone)]
pub struct NewProduct {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(5000))]
    pub description: Option<String>,
    #[validate(required, decimal(0, 2), min_value(0), max_value(999999.99))]
    pub price: Decimal,
    #[fill(skip)]
    #[validate(required, image, max_kilobytes(2048), min_items(1), max_items(4))]
    pub images: Vec<UploadedFile>,
}

#[laravel::input(fills = Product)]
#[validate(anyone)]
pub struct ProductChanges {
    #[validate(required, max_length(255))]
    pub name: String,
    #[validate(max_length(5000))]
    pub description: Option<String>,
    #[validate(required, decimal(0, 2), min_value(0), max_value(999999.99))]
    pub price: Decimal,
    #[fill(skip)]
    #[validate(image, max_kilobytes(2048), max_items(4))]
    pub images: Option<Vec<UploadedFile>>,
    #[fill(skip)]
    #[serde(default)]
    pub remove: Vec<i64>,
}

pub async fn index() -> laravel::Result<Page> {
    let products = Product::query()
        .with(Product::images.query(|images| images.order_by(ProductImage::id)))
        .order_by(Product::id.desc())
        .paginate(12)
        .await?;

    Ok(inertia::render("Products/Index", props! { products }))
}

pub async fn create() -> Page {
    inertia::render("Products/Create", props! {})
}

pub async fn store(Valid(form): Valid<NewProduct>) -> laravel::Result<Redirect> {
    let product = create!(Product { ..&form }).await?;

    store_images(&product, &form.images).await?;
    inertia::flash("toast", "Product created.")?;

    Ok(redirect!(show, &product))
}

pub async fn show(mut product: Product) -> laravel::Result<Page> {
    load_images(&mut product).await?;

    Ok(inertia::render("Products/Show", props! { product }))
}

pub async fn edit(mut product: Product) -> laravel::Result<Page> {
    load_images(&mut product).await?;

    Ok(inertia::render("Products/Edit", props! { product }))
}

pub async fn update(mut product: Product, Valid(form): Valid<ProductChanges>) -> laravel::Result<Redirect> {
    let kept = product
        .images()
        .filter(ProductImage::id.is_not_in(&form.remove))
        .count()
        .await?;
    let adding = form.images.as_ref().map_or(0, Vec::len);

    if kept == 0 && adding == 0 {
        invalid!(images => "Keep at least one image, or upload a new one.");
    }

    update!(product { ..&form }).await?;

    if let Some(images) = &form.images {
        store_images(&product, images).await?;
    }

    if !form.remove.is_empty() {
        let removing = product
            .images()
            .filter(ProductImage::id.is_in(&form.remove))
            .get()
            .await?;
        let paths = removing.iter().map(|image| image.path.clone()).collect::<Vec<_>>();

        for image in removing {
            image.delete().await?;
        }

        delete_files(&paths).await?;
    }

    inertia::flash("toast", "Product updated.")?;

    Ok(redirect!(show, &product))
}

pub async fn destroy(product: Product) -> laravel::Result<Redirect> {
    let paths = product
        .images()
        .get()
        .await?
        .into_iter()
        .map(|image| image.path)
        .collect::<Vec<_>>();

    product.delete().await?;
    delete_files(&paths).await?;
    inertia::flash("toast", "Product deleted.")?;

    Ok(redirect!(index))
}

async fn load_images(product: &mut Product) -> laravel::Result<()> {
    product
        .load(Product::images.query(|images| images.order_by(ProductImage::id)))
        .await
}

async fn store_images(product: &Product, files: &[UploadedFile]) -> laravel::Result<()> {
    for file in files {
        let path = file.store("products").disk("public").await?;

        create!(product.images() { path }).await?;
    }

    Ok(())
}

async fn delete_files(paths: &[String]) -> laravel::Result<()> {
    if paths.is_empty() {
        return Ok(());
    }

    let disk = storage::disk("public")?;

    for path in paths {
        disk.delete(path).await?;
    }

    Ok(())
}
