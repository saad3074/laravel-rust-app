use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct Product {
    pub id: i64,
    pub name: String,
    pub description: Option<String>,
    pub price: Decimal,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_many]
    pub images: HasMany<ProductImage>,
}

#[model]
pub struct ProductImage {
    pub id: i64,
    pub product_id: i64,
    pub path: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub product: BelongsTo<Product>,
}

#[factory(Product)]
pub struct ProductFactory;

impl ProductFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Product> {
        create!(Product {
            name: fake.words(3),
            description: fake.sentence(),
            price: fake.decimal(1..=500, 2),
        })
    }
}

#[factory(ProductImage)]
pub struct ProductImageFactory;

impl ProductImageFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<ProductImage> {
        create!(ProductImage {
            product: Product::factory(),
            path: format!("products/{}.png", fake.alphanumeric(20)),
        })
    }
}
