use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("products", |table| {
            table.id();
            table.string("name");
            table.text("description").nullable();
            table.decimal("price", 8, 2);
            table.timestamps();
        })
        .await
}
