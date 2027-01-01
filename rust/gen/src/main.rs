//! Builds the whole website into a folder of static files.
//!
//!   site-gen build <out-dir>   write the pages (build.sh does this last)
//!   site-gen chat              answer questions from stdin (for tests)

mod layout;
mod pages;
mod pictures;
mod room;
mod ui;

use layout::{page, Meta, Site};
use maud::Markup;
use pages::{home, info, legal, work};
use serde_json::json;
use site_core::conversation::{converse, Memory};
use site_core::projects::PROJECTS;
use site_core::site;
use std::hash::{DefaultHasher, Hasher};
use std::io::BufRead;
use std::{fs, path::Path};

fn version(out: &Path) -> String {
    let mut hash = DefaultHasher::new();
    for file in ["site.css", "pkg/site.js", "pkg/site_bg.wasm"] {
        hash.write(&fs::read(out.join(file)).unwrap_or_default());
    }
    format!("{:x}", hash.finish())
}

fn site_url() -> String {
    std::env::var("SITE_URL")
        .or_else(|_| std::env::var("VERCEL_PROJECT_PRODUCTION_URL").map(|host| format!("https://{host}")))
        .unwrap_or_else(|_| "https://pixel-studios-site.vercel.app".into())
        .trim_end_matches('/')
        .to_string()
}

fn write(out: &Path, file: &str, contents: impl AsRef<[u8]>) {
    let path = out.join(file);
    fs::create_dir_all(path.parent().expect("parent folder")).expect("create folder");
    fs::write(path, contents).expect("write file");
}

fn build(out: &Path) {
    pictures::shrink(out).expect("make the small pictures");
    let site = Site { url: site_url(), version: version(out) };
    let url = &site.url;
    let emit = |path: &str, title: Option<&str>, description: &str, main: Markup| {
        let meta = Meta { title: title.map(String::from), description: description.into(), path: Some(path.into()) };
        let file = format!("{}index.html", if path == "/" { String::new() } else { format!("{}/", &path[1..]) });
        write(out, &file, &page(&meta, path, &site, main));
    };

    emit("/", None, site::DESCRIPTION, home::render());
    emit("/work", Some("Work"), "Selected projects: Sandya Silks, an online saree boutique, plus demo sites for a real estate business, a gym and a dental clinic.", work::index());
    for (i, project) in PROJECTS.iter().enumerate() {
        let title = format!("{}: case study", project.name);
        emit(&format!("/work/{}", project.slug), Some(&title), project.summary, work::case_study(project, &PROJECTS[(i + 1) % PROJECTS.len()]));
    }
    emit("/services", Some("Services"), "AI website development, basic and advanced AI chatbots, and automation for small businesses, each scoped around what your business needs.", info::services_page());
    emit("/pricing", Some("Pricing"), &info::pricing_description(), info::pricing_page());
    emit("/about", Some("About"), &info::about_description(), info::about_page());
    emit("/experiments", Some("Experiments"), "A small lab of interface experiments: magnetic buttons, rolling text, tilt cards, hover masks and drag-to-reorder lists.", info::experiments_page());
    emit("/contact", Some("Start a project"), "Send a short project brief for a website, AI chatbot or automation, and get a reply with questions or a written quote.", info::contact_page());
    emit("/terms", Some("Terms & Conditions"), legal::TERMS_DESCRIPTION, legal::terms());
    emit("/privacy", Some("Privacy Policy"), legal::PRIVACY_DESCRIPTION, legal::privacy());
    emit("/refund-policy", Some("Refund & Cancellation Policy"), legal::REFUND_DESCRIPTION, legal::refund());

    let missing = Meta { title: Some("Page not found".into()), description: site::DESCRIPTION.into(), path: None };
    write(out, "404.html", &page(&missing, "/404", &site, info::not_found()));

    let entry = |path: &str, priority: &str| format!("<url>\n<loc>{url}{}</loc>\n<priority>{priority}</priority>\n</url>\n", if path == "/" { "" } else { path });
    let mut sitemap = String::from("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");
    for (_, href, _) in site::NAV {
        sitemap += &entry(href, if *href == "/" { "1" } else { "0.8" });
    }
    for project in PROJECTS {
        sitemap += &entry(&format!("/work/{}", project.slug), "0.7");
    }
    for (_, href) in site::LEGAL {
        sitemap += &entry(href, "0.2");
    }
    sitemap += "</urlset>\n";
    write(out, "sitemap.xml", &sitemap);
    write(out, "robots.txt", &format!("User-Agent: *\nAllow: /\n\nSitemap: {url}/sitemap.xml\n"));

    let icon = |file: &str, size: u32| json!({ "src": file, "sizes": format!("{size}x{size}"), "type": "image/png" });
    let mut maskable = icon("/icon-maskable-512.png", 512);
    maskable["purpose"] = json!("maskable");
    let manifest = json!({
        "name": site::NAME,
        "short_name": site::NAME,
        "description": site::DESCRIPTION,
        "start_url": "/",
        "display": "browser",
        "background_color": "#E1E5EA",
        "theme_color": "#15181C",
        "icons": [icon("/icon-192.png", 192), icon("/icon-512.png", 512), maskable],
    });
    write(out, "manifest.webmanifest", &manifest.to_string());
    write(out, "film-room.bin", room::file());
    println!("{} pages for {url} in {}", 11 + PROJECTS.len(), out.display());
}

/// Reads questions, one per line (a blank line starts a new chat), and prints each answer as JSON.
fn chat() {
    let mut memory = Memory::default();
    for line in std::io::stdin().lock().lines() {
        let line = line.expect("read a line");
        if line.is_empty() {
            memory = Memory::default();
            continue;
        }
        let (reply, next) = converse(&line, &memory);
        memory = next;
        let links: Vec<_> = reply
            .links
            .iter()
            .map(|l| if l.external { json!({ "label": l.label, "href": l.href, "external": true }) } else { json!({ "label": l.label, "href": l.href }) })
            .collect();
        println!("{}", json!({ "q": line, "text": reply.text, "links": links, "next": reply.next }));
    }
}

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match args.first().map(String::as_str) {
        Some("chat") => chat(),
        Some("build") => build(Path::new(args.get(1).map_or("dist", String::as_str))),
        _ => eprintln!("usage: site-gen build <out-dir> | chat"),
    }
}
