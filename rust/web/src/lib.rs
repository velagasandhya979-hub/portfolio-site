//! Everything on the site that moves or responds, compiled to WebAssembly.
//! The pages themselves are plain HTML (see ../gen); this only adds behaviour.

mod assistant;
mod dom;
mod film;
mod forms;
mod motion;
mod name;
mod shell;
mod travel;

use wasm_bindgen::prelude::wasm_bindgen;

#[wasm_bindgen(start)]
pub fn start() {
    shell::theme();
    shell::menu();
    assistant::start();
    travel::start();
    dom::keep();
    page();
}

/// What belongs to one page: started again after each move to another.
fn page() {
    shell::accordion();
    forms::brief();
    forms::reorder();
    motion::reveal();
    motion::depth();
    motion::process();
    motion::experiments();
    name::start();
    film::start();
}
