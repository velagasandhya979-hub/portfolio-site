//! Services, the seven steps, the tools list and the questions. Edit the text here.

use crate::pricing::*;

pub struct ServiceList {
    pub title: &'static str,
    pub items: &'static [&'static str],
}

pub struct Service {
    pub slug: &'static str,
    pub index: &'static str,
    /// Category name: navigation, footer and section titles.
    pub title: &'static str,
    /// Singular name: price cards, the contact form and the assistant.
    pub name: &'static str,
    pub summary: &'static str,
    pub description: &'static str,
    pub lists: &'static [ServiceList],
    pub notes: Vec<String>,
    pub best_for: &'static str,
    /// (project slug, link text)
    pub example: Option<(&'static str, &'static str)>,
}

impl Service {
    pub fn price(&self) -> Price {
        service_price(self.slug)
    }
}

pub fn services() -> Vec<Service> {
    vec![
        Service {
            slug: "website",
            index: "01",
            title: "AI Website Development",
            name: "AI Website Development",
            summary: "Websites and landing pages designed and built for your business, from one focused page to a multi-page site.",
            description: "A website planned around what your business needs to show and what your visitors need to do, then designed and built to work on every screen size. It can be a single landing page or a site with catalogues, listings or booking, and you can add an AI chatbot to it with the combo offer.",
            lists: &[ServiceList { title: "Included", items: &["Website development", "Responsive implementation", "3 revisions", "1 free month of maintenance after completion"] }],
            notes: vec!["The final price depends on the website’s complexity, number of pages, features, custom functionality, design requirements, integrations and your requirements.".into(), format!("Additional revisions: {} per additional round of 3 revisions. That price covers the whole round of 3, not each revision, and the option opens once the website is about 80–90% complete.", format_price(REVISION_ROUND)), "New pages outside the original scope are quoted separately, according to their complexity.".into()],
            best_for: "A new business, or an established one that needs a clear and fast website.",
            example: Some(("sandya-silks", "See Sandya Silks")),
        },
        Service {
            slug: "basic-chatbot",
            index: "02",
            title: "Basic AI Chatbots",
            name: "Basic AI Chatbot",
            summary: "An AI chatbot for your website that answers questions about your business from the information you provide.",
            description: "A chatbot set up with your own business information, such as your services, FAQs and policies, and connected to your website. It answers from what it has been given, points people to you when it can’t help, and never pretends to be a person.",
            lists: &[ServiceList { title: "May include, depending on the agreed setup", items: &["AI chatbot setup", "Website integration where applicable", "Website connection", "Database connection where required", "Selected plugins and integrations", "Custom business information/data setup", "Initial configuration", "Testing"] }],
            notes: vec!["Not every integration or plugin is included automatically: your quote lists exactly what is set up.".into(), "Separate from the development fee: AI subscriptions, API costs, token usage, paid plugins, third-party subscriptions and other external service charges.".into()],
            best_for: "Businesses that answer the same questions every day.",
            example: Some(("chandra-estates", "See the Chandra Estates demo")),
        },
        Service {
            slug: "advanced-chatbot",
            index: "03",
            title: "Advanced AI Chatbots",
            name: "Advanced AI Chatbot",
            summary: "A custom AI chatbot that can work with WhatsApp, Instagram, your website or your business systems.",
            description: "For businesses that need more than answers on one website: a chatbot that can work across platforms, collect leads or follow your business workflows. Each one is scoped around your actual requirements, so the features and the price are agreed before any work starts.",
            lists: &[ServiceList { title: "Potential integrations", items: &["WhatsApp", "Instagram", "Website", "APIs", "External services", "Business systems"] }, ServiceList { title: "Potential functionality", items: &["Advanced automation", "Lead generation", "Lead collection", "Business workflows", "Custom conversations", "Multi-platform integrations", "Custom data handling"] }],
            notes: vec!["Not every feature is included in every project. The final price depends on your actual requirements.".into(), "Separate from the development fee: AI subscriptions, API and token usage, WhatsApp or Instagram platform costs and other external services.".into()],
            best_for: "Businesses that want a chatbot on the channels and systems they already use.",
            example: None,
        },
        Service {
            slug: "lead-setup",
            index: "04",
            title: "Lead Collection + Data Setup",
            name: "Lead Collection + Data Setup",
            summary: "Collect enquiries from your website or chatbot, and set up the business information your chatbot answers from.",
            description: "Two things that make a website or chatbot work harder for you: a way to collect visitors’ contact details and enquiries, and your business information, such as services, prices, FAQs and policies, set up so your chatbot answers from it.",
            lists: &[ServiceList { title: "May include, depending on the agreed setup", items: &["Lead collection on your website or chatbot", "Enquiries passed on to you", "Business information and FAQ setup", "Chatbot data setup", "Testing"] }],
            notes: vec!["The final price depends on your requirements and complexity.".into(), "Not included in any other service automatically.".into()],
            best_for: "Businesses that want every enquiry to reach them, and a chatbot that answers from their own information.",
            example: None,
        },
        Service {
            slug: "automation",
            index: "05",
            title: "Automation",
            name: "Automation",
            summary: "Automating repetitive steps in your business, scoped and quoted for each project.",
            description: "If a task in your business is repetitive, it may be possible to automate it. Tell me what you’d like to automate: once we’ve talked it through, I’ll tell you honestly what is possible and send a scope and a quote. There are no fixed automation packages.",
            lists: &[],
            notes: vec!["Scope and price are agreed for each project, after we discuss your requirements.".into()],
            best_for: "Repetitive tasks that take up your time.",
            example: None,
        },
    ]
}

pub fn service(slug: &str) -> Option<Service> {
    services().into_iter().find(|s| s.slug == slug)
}

/// (number, title, text): how a project runs.
pub const PROCESS_STEPS: &[(&str, &str, &str)] = &[
    ("01", "Discover", "Understand your business, goals, requirements, problems and the outcome you want."),
    ("02", "Plan", "Define the scope, features, pages, integrations and technology, with an estimated cost and delivery time."),
    ("03", "Build", "Develop the agreed website, AI chatbot, automation, integrations and functionality."),
    ("04", "Review", "You review the work, and the revisions included in your service are applied."),
    ("05", "Test", "Test the agreed functionality and check that the project works as expected."),
    ("06", "Launch", "Deploy or deliver the finished project, following the agreed setup."),
    ("07", "Support", "The included maintenance period, then optional maintenance plans if you want them."),
];

/// Only technologies used in real projects.
pub const CAPABILITIES: &[(&str, &[&str])] = &[
    ("Design & front end", &["Next.js", "React", "TypeScript", "JavaScript", "Tailwind CSS", "Motion", "Three.js"]),
    ("Back end & data", &["FastAPI", "Python", "Node.js", "Express", "PostgreSQL", "Supabase"]),
    ("Chatbots & launch", &["Botpress", "FAQ & knowledge setup", "Vercel", "Render"]),
];

pub struct Faq {
    pub id: &'static str,
    pub q: &'static str,
    pub a: String,
}

pub fn faq() -> Vec<Faq> {
    vec![
        Faq { id: "cost", q: "How much does a website cost?", a: format!("Websites start {}, depending on complexity, pages, features and design. Basic AI chatbots start {}, and advanced chatbots are custom-priced, starting {}. Automation is quoted per project. These are starting prices in USD, and you get a written quote before any work starts.", format_price(WEBSITE), format_price(BASIC_CHATBOT), format_price(ADVANCED_CHATBOT)) },
        Faq { id: "time", q: "How long does a project take?", a: "It depends on the scope and on how quickly content and feedback come in. A single landing page is the quickest. The plan includes an estimated delivery time, so you know the dates before you agree.".into() },
        Faq { id: "international", q: "Do you work with clients in other countries?", a: "Yes. Everything is done remotely: we can talk over email, WhatsApp or a video call, and prices are quoted in US dollars.".into() },
        Faq { id: "provide", q: "What do I need to provide?", a: "Your logo if you have one, a few lines about your business, and photos if you have them. Links to sites you like help too. If you don’t have everything, I’ll help you plan the content. Never send passwords in a message: access is arranged separately and securely.".into() },
        Faq { id: "chatbot", q: "What can an AI chatbot actually do?", a: "A basic chatbot answers questions using the information you provide (your FAQs, services, prices and policies) and points people to you when it can’t help. Collecting visitors’ contact details is an add-on. Advanced chatbots can also work on WhatsApp or Instagram, follow business workflows and connect to other systems, depending on what we agree. AI subscriptions, API and token costs are paid separately.".into() },
        Faq { id: "revisions", q: "What if I want changes?", a: format!("Websites include 3 revisions. Once a site is about 80–90% complete, you can add another round of 3 revisions, {}: that price is for the whole round, not each revision. The website + AI chatbot combo includes 4 website revisions and 4 chatbot revisions.", format_price(REVISION_ROUND)) },
        Faq { id: "maintenance", q: "What happens after launch?", a: format!("Every website comes with 1 free month of maintenance after completion. After that, maintenance plans are optional: website maintenance is {}, and chatbots have their own plans. Plans cover small, ongoing work, not unlimited development; new pages, major features and redesigns are quoted separately.", plan_price("website-maintenance")) },
        Faq { id: "external", q: "Are there costs besides your fee?", a: "Sometimes. AI subscriptions, API and token usage, paid plugins, WhatsApp or Instagram platform costs, hosting, domains and other third-party subscriptions are paid separately, unless your quote expressly includes them. I tell you which ones apply before we start.".into() },
        Faq { id: "combo", q: "Can I get a website and a chatbot together?", a: format!("Yes. With the combo offer you pay your website’s price plus {}, and you get the website and an AI chatbot, with 4 website revisions and 4 chatbot revisions. Subscriptions, API and token usage, platform costs, paid plugins, hosting and domains aren’t included.", usd(combo::EXTRA.into())) },
        Faq { id: "ownership", q: "Do I own the website?", a: "Yes. Once the project is paid in full, the agreed deliverables are yours. Third-party services, such as hosting, domains, plugins and AI subscriptions, stay under their providers’ own terms, and I can help you set them up in your name.".into() },
        Faq { id: "promises", q: "Can you promise sales or a top Google ranking?", a: "No, and you should be careful of anyone who does. What you get is careful design, clean code and a site that makes it easy for customers to contact you.".into() },
    ]
}

/// The listed questions, in the given order.
pub fn faq_items(ids: &[&str]) -> Vec<Faq> {
    let mut all = faq();
    ids.iter().filter_map(|id| all.iter().position(|f| f.id == *id).map(|i| all.remove(i))).collect()
}
