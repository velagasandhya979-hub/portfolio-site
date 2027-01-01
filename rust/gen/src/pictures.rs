//! Smaller versions of the screenshots, so that a phone doesn't download more than it can show.

use image::imageops::{resize, FilterType::Lanczos3};
use site_core::projects::{small, PROJECTS};
use std::{fs, path::Path};

/// How wide the small version is. Screenshots of a phone are shown much smaller.
pub fn small_width(width: u32, height: u32) -> u32 {
    if width > height {
        1200
    } else {
        560
    }
}

/// For the browser to choose from.
pub fn srcset(src: &str, width: u32, height: u32) -> String {
    format!("{} {}w, {src} {width}w", small(src), small_width(width, height))
}

/// Writes the small version next to every project's screenshots.
pub fn shrink(out: &Path) -> Result<(), Box<dyn std::error::Error>> {
    for project in PROJECTS {
        for file in fs::read_dir(out.join("work").join(project.slug))? {
            let path = file?.path();
            let name = path.to_string_lossy().into_owned();
            if !name.ends_with(".webp") || name.ends_with("-small.webp") {
                continue;
            }
            let picture = image::open(&path)?.into_rgb8();
            let (width, height) = picture.dimensions();
            let narrow = small_width(width, height);
            if narrow < width {
                let picture = resize(&picture, narrow, (height * narrow).div_ceil(width), Lanczos3);
                let encoded = webp::Encoder::from_rgb(&picture, picture.width(), picture.height()).encode(75.0);
                fs::write(small(&name), &*encoded)?;
            }
        }
    }
    Ok(())
}
