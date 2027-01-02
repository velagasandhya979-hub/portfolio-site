# Pixel Studios, in Rust

The same website as the one in the folder above, written in Rust instead of
TypeScript: same pages, same words, same look, same 3D film, same chatbot.

**This is a separate copy.** The live site still comes from `../src` (Next.js).
Nothing in this folder is used by it, and changing one does not change the other.

## What is Rust here, and what isn't

| Part | Made with |
| ---- | --------- |
| The 15 pages | Rust writes them as plain HTML when you build |
| Menu, theme switch, chatbot, brief form, page changes, scroll effects, particle name | Rust, compiled to WebAssembly |
| The 3D film | Rust, drawing straight on the graphics chip (WebGL2), no 3D library |
| Colours, sizes, spacing | CSS (Tailwind). Browsers only read styles as CSS |
| JavaScript | Three small bits Rust can't replace: a generated loader, the line that starts it, and the line that picks the theme before the page shows |

## Folders

| Folder | What is in it |
| ------ | ------------- |
| `core/` | **The content**: texts, prices, projects, and what the chatbot says |
| `gen/`  | Turns the content into HTML pages |
| `web/`  | Everything that moves or reacts in the browser |
| `styles/` | The CSS |
| `static/` | Images, fonts and icons. The build also makes a small version of each screenshot for phones |
| `dist/` | The finished site. Made by the build, never edit it |

## Changing something

| To change | Open |
| --------- | ---- |
| Prices | `core/src/pricing.rs` |
| Services | `core/src/services.rs` |
| Projects | `core/src/projects.rs` |
| Email, WhatsApp, menu | `core/src/site.rs` |
| Chatbot answers | `core/src/assistant.rs` and `core/src/conversation.rs` |
| Words on a page | the page's file in `gen/src/pages/` |

Then build again (below). Prices change everywhere at once: pages, form and chatbot.

## Building it on your computer

Install once:

1. Rust, from <https://rustup.rs>
2. The browser target: `rustup target add wasm32-unknown-unknown`
3. The loader generator: `cargo install wasm-bindgen-cli --version 0.2.104`
   (it has to be this version, the same as in `web/Cargo.toml`)
4. Node.js, only for the Tailwind command that makes the CSS
5. A C compiler, only to make the small screenshots (Linux and Mac usually have
   one; on Windows the Rust installer offers it)

Build it (on Windows, in Git Bash):

```bash
./build.sh
```

Look at it, with any small web server. With Python, for example, this one and
then <http://localhost:8000> (on Windows it is `py` instead of `python3`):

```bash
python3 -m http.server 8000 -d dist
```

Check the chatbot and the 3D maths:

```bash
cargo test
```

## Putting it online

It runs at <https://pixel-studios-rust.vercel.app>, in its own Vercel project
(`pixel-studios-rust`), separate from the live site. `vercel-build.sh` installs
Rust on Vercel's machine and then runs `build.sh`. `vercel.json` holds the rest:
addresses without `.html`, security headers and caching.

A push does not update it by itself. It has to be deployed again.

The pages name the live site as the original, so this copy doesn't compete with
it on Google. Set `SITE_URL` when building if this version ever becomes the main
one.
