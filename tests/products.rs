use std::str::FromStr;

use app::http::handlers::products;
use app::models::{Product, ProductImage};
use laravel::http::client::Attachment;
use laravel::numeric::Decimal;
use laravel::storage;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_can_browse_products(app: Application) -> laravel::Result<()> {
    let product = Product::factory()
        .has(Product::images, ProductImage::factory())
        .create()
        .await?;

    app.get("/products")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Products/Index")
        .equals("products.data.0.name", product.name.clone())
        .has("products.data.0.images.0.path");

    app.get(route!(products::show, &product)?)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Products/Show")
        .equals("product.name", product.name.clone());

    app.get(route!(products::create)?)
        .await
        .assert_ok()
        .assert_inertia()
        .component("Products/Create");

    Ok(())
}

#[laravel::test]
async fn guests_can_create_a_product_with_images(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("public")?;

    app.post("/products")
        .attach("images[]", Attachment::fake_image("kettle.png", 64, 64))
        .attach("images[]", Attachment::fake_image("detail.png", 64, 64))
        .form([
            ("name", "Ceramic pour-over"),
            ("description", "A calm morning cup."),
            ("price", "42.50"),
        ])
        .await
        .assert_redirect();

    let product = Product::query()
        .filter(Product::name.eq("Ceramic pour-over"))
        .first()
        .await?
        .expect("product");
    let images = product.images().get().await?;

    assert_eq!(product.description.as_deref(), Some("A calm morning cup."));
    assert_eq!(product.price, Decimal::from_str("42.50")?);
    assert_eq!(images.len(), 2);

    for image in &images {
        disk.assert_exists(&image.path).await;
    }

    Ok(())
}

#[laravel::test]
async fn creating_a_product_requires_a_name_price_and_image(app: Application) -> laravel::Result<()> {
    app.post("/products")
        .from("/products/create")
        .form([("name", ""), ("price", "-1")])
        .await
        .assert_redirect_back_with_errors(&["name", "price", "images"]);

    app.assert_database_count("products", 0).await;

    Ok(())
}

#[laravel::test]
async fn guests_can_replace_a_product_image(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("public")?;

    app.post("/products")
        .attach("images[]", Attachment::fake_image("front.png", 32, 32))
        .attach("images[]", Attachment::fake_image("back.png", 32, 32))
        .form([("name", "Stone mug"), ("price", "18.00")])
        .await
        .assert_redirect();

    let product = Product::query()
        .filter(Product::name.eq("Stone mug"))
        .first()
        .await?
        .expect("product");
    let images = product.images().order_by(ProductImage::id).get().await?;
    let removed = &images[0];

    let edit = route!(products::edit, &product)?;

    app.put(route!(products::update, &product)?)
        .from(&edit)
        .attach("images[]", Attachment::fake_image("side.png", 32, 32))
        .form([
            ("name", "Stone mug"),
            ("description", "Speckled glaze."),
            ("price", "20.00"),
            ("remove[]", &removed.id.to_string()),
        ])
        .await
        .assert_redirect_to(route!(products::show, &product)?);

    let product = Product::find_or_fail(product.id).await?;
    let images = product.images().get().await?;

    assert_eq!(product.description.as_deref(), Some("Speckled glaze."));
    assert_eq!(product.price, Decimal::from_str("20.00")?);
    assert_eq!(images.len(), 2);
    assert!(images.iter().all(|image| image.id != removed.id));
    disk.assert_missing(&removed.path).await;

    Ok(())
}

#[laravel::test]
async fn a_product_keeps_at_least_one_image(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("public")?;
    let product = Product::factory()
        .has(Product::images, ProductImage::factory())
        .create()
        .await?;
    let image = product.images.first().expect("image");

    let edit = route!(products::edit, &product)?;

    app.put(route!(products::update, &product)?)
        .from(&edit)
        .form([
            ("name", "Renamed"),
            ("price", "10.00"),
            ("remove[]", &image.id.to_string()),
        ])
        .await
        .assert_redirect_back_with_errors(&["images"]);

    let product = Product::find_or_fail(product.id).await?;

    assert_ne!(product.name, "Renamed");
    assert_eq!(product.images().count().await?, 1);

    Ok(())
}

#[laravel::test]
async fn guests_can_delete_a_product_and_its_images(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("public")?;

    app.post("/products")
        .attach("images[]", Attachment::fake_image("kettle.png", 32, 32))
        .form([("name", "Travel kettle"), ("price", "64.00")])
        .await
        .assert_redirect();

    let product = Product::query()
        .filter(Product::name.eq("Travel kettle"))
        .first()
        .await?
        .expect("product");
    let image = product.images().first().await?.expect("image");

    app.delete(route!(products::destroy, &product)?)
        .await
        .assert_redirect_to(route!(products::index)?);

    app.assert_model_missing(&product).await;
    app.assert_database_count("product_images", 0).await;
    disk.assert_missing(&image.path).await;

    Ok(())
}
