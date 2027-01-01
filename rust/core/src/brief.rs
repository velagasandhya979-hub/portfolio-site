//! The contact form's rules: the choices, and the message they turn into.
//! Nothing is sent to the site: the visitor's own email or WhatsApp opens.

use crate::pricing::{combo, format_price, Price};
use crate::services::services;
use crate::site;

pub const NOT_SURE: &str = "not-sure";
pub const NOT_SURE_BUDGET: &str = "Not sure yet";
pub const BUDGETS: &[&str] = &["Under $150", "$150–$300", "$300–$600", "$600+", NOT_SURE_BUDGET];
pub const TIMELINES: &[&str] = &["As soon as possible", "In 1–2 weeks", "Within a month", "In 1–3 months"];
pub const NAME_LIMIT: u32 = 80;
pub const BUSINESS_LIMIT: u32 = 120;
pub const MESSAGE_LIMIT: u32 = 1500;

pub struct Need {
    pub value: &'static str,
    pub label: &'static str,
    pub note: String,
}

pub fn needs() -> Vec<Need> {
    let mut needs: Vec<Need> = services()
        .iter()
        .map(|s| Need {
            value: s.slug,
            label: s.name,
            note: match s.price() {
                Price::Custom { .. } => format!("custom, {}", format_price(s.price())),
                price => format_price(price).to_lowercase(),
            },
        })
        .collect();
    needs.push(Need { value: combo::SLUG, label: combo::TITLE, note: combo::price().to_lowercase() });
    needs.push(Need { value: NOT_SURE, label: "Not sure yet", note: String::new() });
    needs
}

#[derive(Default)]
pub struct Brief {
    pub need: Vec<String>,
    pub budget: Vec<String>,
    pub timeline: String,
    pub name: String,
    pub business: String,
    pub message: String,
}

impl Brief {
    fn chosen(&self) -> Vec<Need> {
        let mut all = needs();
        self.need.iter().filter_map(|v| all.iter().position(|n| n.value == v).map(|i| all.remove(i))).collect()
    }

    pub fn compose(&self) -> String {
        let need = self
            .chosen()
            .iter()
            .map(|n| if n.note.is_empty() { n.label.to_string() } else { format!("{} ({})", n.label, n.note) })
            .collect::<Vec<_>>()
            .join(", ");
        let details: Vec<String> = [
            (!need.is_empty()).then(|| format!("What I need: {need}")),
            (!self.budget.is_empty()).then(|| format!("Budget: {}", self.budget.join(", "))),
            (!self.timeline.is_empty()).then(|| format!("Timeline: {}", self.timeline)),
            (!self.name.trim().is_empty()).then(|| format!("Name: {}", self.name.trim())),
            (!self.business.trim().is_empty()).then(|| format!("Business or website: {}", self.business.trim())),
        ]
        .into_iter()
        .flatten()
        .collect();
        let mut lines = vec![format!("Hi {},", site::NAME), String::new(), "I’d like to talk about a project.".into(), String::new()];
        if !details.is_empty() {
            lines.extend(details);
            lines.push(String::new());
        }
        lines.push("About the project:".into());
        lines.push(self.message.trim().into());
        lines.join("\n")
    }

    pub fn subject(&self) -> String {
        let chosen: Vec<&str> = self.chosen().iter().filter(|n| n.value != NOT_SURE).map(|n| n.label).collect();
        if chosen.is_empty() {
            "Project brief".into()
        } else {
            format!("Project brief: {}", chosen.join(" + "))
        }
    }
}

/// Adds or removes one choice. "Not sure yet" can't be picked together with anything else.
pub fn toggle(list: &mut Vec<String>, value: &str, not_sure: &str) {
    if let Some(i) = list.iter().position(|v| v == value) {
        list.remove(i);
        return;
    }
    if value == not_sure {
        list.clear();
    } else {
        list.retain(|v| v != not_sure);
    }
    list.push(value.into());
}
