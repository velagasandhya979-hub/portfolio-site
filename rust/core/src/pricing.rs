//! Every price on the site comes from this file. Prices are in US dollars.
//! Change a number here and the pages, the contact form, the FAQ and the chat
//! assistant all change with it. Only list what you deliver.

pub const CURRENCY: &str = "USD";
pub const PROMISE: &str = "Prices are starting prices, in US dollars. The final price depends on your requirements, and you get a written quote before any work starts.";

/// A range is only ever shown as where it starts: "from $180".
#[derive(Clone, Copy)]
pub enum Price {
    Range { min: u32, max: u32 },
    /// Custom pricing, shown "from $150".
    Custom { min: u32, max: u32 },
    /// "from $15/month" with a max, "$35/month" without.
    Monthly { min: u32, max: Option<u32> },
    Quote,
}

impl Price {
    /// True when the price is shown as "starting from".
    pub fn starts_at(self) -> bool {
        matches!(self, Price::Range { .. } | Price::Custom { .. } | Price::Monthly { max: Some(_), .. })
    }

    /// Where the price starts, or the fixed fee. `None` for "quoted per project".
    pub fn min(self) -> Option<u32> {
        match self {
            Price::Range { min, .. } | Price::Custom { min, .. } | Price::Monthly { min, .. } => Some(min),
            Price::Quote => None,
        }
    }
}

/// "$1,200".
pub fn usd(amount: u64) -> String {
    let digits = amount.to_string();
    let mut out = String::from("$");
    for (i, c) in digits.chars().enumerate() {
        if i > 0 && (digits.len() - i) % 3 == 0 {
            out.push(',');
        }
        out.push(c);
    }
    out
}

/// For use in a sentence: "from $180", "$35/month" or "Quoted per project".
pub fn format_price(price: Price) -> String {
    let Some(min) = price.min() else { return "Quoted per project".into() };
    let month = if matches!(price, Price::Monthly { .. }) { "/month" } else { "" };
    let from = if price.starts_at() { "from " } else { "" };
    format!("{from}{}{month}", usd(min.into()))
}

pub const WEBSITE: Price = Price::Range { min: 180, max: 900 };
pub const BASIC_CHATBOT: Price = Price::Range { min: 89, max: 150 };
pub const ADVANCED_CHATBOT: Price = Price::Custom { min: 150, max: 250 };
pub const LEAD_SETUP: Price = Price::Range { min: 80, max: 120 };
pub const AUTOMATION: Price = Price::Quote;

pub fn service_price(slug: &str) -> Price {
    match slug {
        "website" => WEBSITE,
        "basic-chatbot" => BASIC_CHATBOT,
        "advanced-chatbot" => ADVANCED_CHATBOT,
        "lead-setup" => LEAD_SETUP,
        _ => AUTOMATION,
    }
}

/// One extra round of 3 revisions (the price is for the whole round).
pub const REVISION_ROUND: Price = Price::Range { min: 10, max: 20 };

pub mod combo {
    pub const SLUG: &str = "combo";
    /// Must stay truthful: no end date, old price or discount has been set.
    pub const LABEL: &str = "Limited-Time Special Offer";
    pub const TITLE: &str = "Website + AI Chatbot";
    /// Added to the agreed website price.
    pub const EXTRA: u32 = 50;
    pub const SUMMARY: &str = "Your website and an AI chatbot, planned and built together as one project.";
    pub const INCLUDES: &[&str] = &["Website development", "AI chatbot", "4 website revisions", "4 chatbot revisions"];
    pub const EXCLUDES: &[&str] = &[
        "Subscription plans",
        "AI subscriptions",
        "API usage",
        "Chat/token costs",
        "WhatsApp/Instagram platform costs",
        "Paid plugins",
        "Hosting",
        "Domains",
        "Third-party subscriptions",
    ];

    /// "Website price + $50". The non-breaking space keeps "+ $50" together.
    pub fn price() -> String {
        format!("Website price +\u{a0}{}", super::usd(EXTRA.into()))
    }
}

pub struct Plan {
    pub slug: &'static str,
    pub name: &'static str,
    /// What the plan is for.
    pub for_: &'static str,
    pub price: Price,
    /// What the plan can cover, never "unlimited".
    pub coverage: &'static [&'static str],
    pub notes: Vec<String>,
}

pub fn plans() -> Vec<Plan> {
    vec![
        Plan {
            slug: "website-maintenance",
            name: "Website Maintenance",
            for_: "websites",
            price: Price::Monthly { min: 20, max: Some(30) },
            coverage: &["Minor updates", "Content updates", "Basic fixes", "Maintenance checks", "Small adjustments"],
            notes: vec![
                "Not unlimited development: new pages, major features and redesigns are charged separately.".into(),
                "The first month after your website is completed is free.".into(),
            ],
        },
        Plan {
            slug: "chatbot-maintenance",
            name: "Basic Chatbot Maintenance",
            for_: "AI chatbots",
            price: Price::Monthly { min: 15, max: Some(25) },
            coverage: &[
                "Chatbot maintenance",
                "Data maintenance",
                "Business information updates",
                "Maintaining configured chatbot data",
                "Basic monitoring",
                "Maintaining supported integrations",
            ],
            notes: vec![
                "No unlimited development: new features and major integrations need a separate quote.".into(),
                format!("Additional revision rounds, where applicable: {} per round of 3 revisions.", format_price(REVISION_ROUND)),
            ],
        },
        Plan {
            slug: "care-plus",
            name: "Care+ Maintenance",
            for_: "AI chatbots",
            price: Price::Monthly { min: 30, max: None },
            coverage: &[
                "Chatbot maintenance",
                "Integration maintenance",
                "Data maintenance",
                "Basic monitoring",
                "Configuration updates",
                "Maintaining supported workflows",
                "General ongoing service care",
            ],
            notes: vec!["Major new features and integrations are separate.".into()],
        },
    ]
}

pub fn plan_price(slug: &str) -> String {
    plans().iter().find(|p| p.slug == slug).map_or_else(|| "quoted separately".into(), |p| format_price(p.price))
}

/// Shown with the chatbot plans, so the two are never read as overlapping.
pub const CHATBOT_PLAN_NOTE: &str = "Basic Chatbot Maintenance and Care+ are two separate plans: a chatbot is covered by one of them at a time, never both. Which plan fits depends on your chatbot’s setup, and I confirm it in your quote.";

pub struct AddOn {
    pub name: &'static str,
    pub price: Price,
    pub text: &'static str,
}

pub const ADD_ONS: &[AddOn] = &[
    AddOn {
        name: "Additional revision round",
        price: REVISION_ROUND,
        text: "Covers a whole round of 3 more revisions, not each revision. For websites, it’s available once the site is about 80–90% complete.",
    },
    AddOn {
        name: "Additional pages",
        price: Price::Quote,
        text: "New pages outside the original scope are quoted separately, according to their complexity.",
    },
];

/// Paid separately from development fees, unless a quote expressly includes them.
pub const EXTERNAL_COSTS: &[&str] = &[
    "AI subscriptions",
    "API costs and token usage",
    "Paid plugins",
    "WhatsApp and Instagram platform costs",
    "Hosting",
    "Domains",
    "Third-party subscriptions",
    "Other external service charges",
];
