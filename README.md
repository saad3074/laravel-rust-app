<p align="center"><a href="https://laravel.com/rust" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

# Laravel Rust Products CRUD

A public CRUD application for managing products with [Laravel for Rust](https://laravel.com/rust).

## Technologies

- Laravel for Rust
- Rust
- Inertia
- React
- TypeScript
- PostgreSQL

## Features

- Create products
- Read product details
- Update products
- Delete products
- Product images
- Product management pages

## Tags

`#Laravel` `#Rust` `#CRUD` `#Products` `#OpenSource`

## Getting started

Install Rust, Node.js, and the [Laravel CLI](https://laravel.com/rust/docs/installation), then point `.env` at a PostgreSQL database. Create the tables and start the app:

```shell
laravel migrate
laravel dev
```

`laravel dev` starts the web server, a queue worker, and Vite together. Saving Rust files, `Cargo.toml`, or `.env` rebuilds and restarts the server. Frontend edits hot-reload.

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). The welcome page links to the catalog at [/products](http://127.0.0.1:8000/products).

Run a single process on its own with `npm run dev:server`, `npm run dev:queue`, or `npm run dev:vite`. Application commands such as `laravel route:list` go through the Laravel CLI.

## Product catalog

The catalog is public. This app does not ship login pages yet.

| Action | Method | URI |
| --- | --- | --- |
| List | `GET` | `/products` |
| Create form | `GET` | `/products/create` |
| Store | `POST` | `/products` |
| Show | `GET` | `/products/{product}` |
| Edit form | `GET` | `/products/{product}/edit` |
| Update | `PUT`, `PATCH` | `/products/{product}` |
| Delete | `DELETE` | `/products/{product}` |

A product has a name, an optional description, a price with up to two decimal places, and between one and four images. Each image must be a JPEG, PNG, GIF, WebP, or BMP of at most 2 MB. Uploads are stored on the `public` disk under `products/` and served from `/storage`. Editing can add images and remove existing ones, and a product always keeps at least one image. Deleting a product removes its image files.

| Piece | Location |
| --- | --- |
| Handlers | `src/http/handlers/products.rs` |
| Routes | `src/routes/web.rs` |
| Model | `src/models/product.rs` |
| Migrations | `database/migrations/` |
| Pages | `resources/js/pages/Products/` |

## Tests

```shell
cargo test --test products
```

## Framework

Laravel for Rust documentation lives at [laravel.com/rust/docs](https://laravel.com/rust/docs). Local development is covered in the [development guide](https://laravel.com/rust/docs/development).

Laravel for Rust is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).
