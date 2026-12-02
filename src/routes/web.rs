use laravel::prelude::*;
use laravel::routing::resource;

use crate::http::handlers::{products, welcome};

pub fn routes(route: &mut Router) {
    route.get("/", welcome::show);
    resource!(products);

    route.fallback(async || laravel::abort(404));
}
