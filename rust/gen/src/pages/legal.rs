//! Terms, privacy and refunds. Have these reviewed before relying on them.

use crate::ui;
use maud::{html, Markup};
use site_core::pricing::{format_price, REVISION_ROUND};
use site_core::site;

const LINK: &str = "font-semibold text-fg underline underline-offset-4 hover:decoration-ember hover:decoration-2";

fn block(id: &str, title: &str, body: Markup) -> Markup {
    html! {
        section aria-labelledby=(id) class="border-t rule py-9 first:border-t-0 first:pt-0" {
            h2 id=(id) class="title-md" { (title) }
            div class="prose-copy mt-4 flex flex-col gap-4" { (body) }
        }
    }
}

fn a(href: &str, text: &str) -> Markup {
    html! { a href=(href) class=(LINK) { (text) } }
}

fn contact_line() -> Markup {
    let channels = site::contact_channels();
    html! {
        @if channels.is_empty() {
            p { "Contact details are being set up and will appear here." }
        } @else {
            p {
                "Reach me by "
                @for (i, c) in channels.iter().enumerate() {
                    @if i > 0 { @if i + 1 == channels.len() { " or " } @else { ", " } }
                    (ui::channel_link(&c.href, LINK, html! { (c.label) }))
                }
                "."
            }
        }
    }
}

/// The shared frame of the three pages.
fn frame(path: &str, label: &str, title: &str, intro: &str, body: Markup) -> Markup {
    html! {
        main id="main" class="flex-1" {
            (ui::page_header(label, title, intro, None))
            (ui::section("base", None, None, "section-y", html! {
                div class="wrap grid gap-10 lg:grid-cols-12 lg:gap-16" {
                    div class="lg:col-span-4" {
                        div class="lg:sticky lg:top-28" {
                            p class="eyebrow" { "Last updated" }
                            p class="mt-3 font-semibold" { (site::LEGAL_UPDATED) }
                            p class="muted mt-6 max-w-xs text-[0.95rem] leading-relaxed" { (site::NAME) " is a one-person studio, so “I” and “me” on this page mean " (site::NAME) "." }
                            nav aria-label="Legal pages" class="mt-8 border-t pt-6 rule" {
                                ul class="flex flex-col gap-3" {
                                    @for (label, href) in site::LEGAL {
                                        li {
                                            a href=(href) aria-current=[(*href == path).then_some("page")]
                                                class="text-[0.95rem] font-semibold underline-offset-4 hover:underline aria-[current=page]:underline aria-[current=page]:decoration-ember aria-[current=page]:decoration-2" { (label) }
                                        }
                                    }
                                }
                            }
                        }
                    }
                    div class="lg:col-span-8" { (body) }
                }
            }))
        }
    }
}

pub const PRIVACY_DESCRIPTION: &str = "How this site handles your information: no cookies, no analytics, and a project brief that opens in your own email or WhatsApp.";
pub const TERMS_DESCRIPTION: &str = "The terms for using this website and for working with Pixel Studios: quotes, payments, revisions, third-party costs, maintenance and ownership.";
pub const REFUND_DESCRIPTION: &str = "How cancellations and refunds work at Pixel Studios: you pay for work completed and approved expenses, and the rest of your payment is refunded.";

pub fn privacy() -> Markup {
    frame("/privacy", "Privacy Policy", "Your privacy, in plain words.", "The short version: this site doesn’t track you. There are no cookies, no analytics, no ads and no third-party scripts.", html! {
        (block("collects", "What this site collects", html! {
            p { "Nothing about you. It runs no analytics, advertising or tracking code, and fonts and images load from this site’s own server, not from other companies. The only thing it saves in your browser is your light or dark theme, if you choose one with the switch at the top of the page. That setting stays on your device and is never sent anywhere." }
        }))
        (block("cookies", "Cookies", html! {
            p { "This site sets no cookies, so it has no cookie banner and no cookie policy. If that ever changes, this page will be updated first." }
        }))
        (block("brief", "The project brief", html! {
            p { "The brief on the " (a("/contact", "contact page")) " doesn’t send anything to this site. When you press send, it opens your own email app or WhatsApp with the message already written, and you decide whether to send it. The copy button puts the same text on your clipboard. Until then, your answers stay in your browser tab." }
        }))
        (block("assistant", "The quick-answers assistant", html! {
            p { "It runs entirely in your browser and answers from this site’s own pages. What you type isn’t sent anywhere or saved, and it’s gone when you close the page. If you tap its WhatsApp button, a short summary of what you asked about opens in your own WhatsApp, and nothing goes out until you press send." }
        }))
        (block("messages", "When you contact me", html! {
            p { "If you email or message me, I receive what you send: usually your name, your contact details and what you’d like built. I use it only to reply and to work on your project. I don’t sell it, share it for marketing or add you to a mailing list." }
            p { "Email and WhatsApp are run by their own providers, whose privacy policies cover how they deliver your message." }
        }))
        (block("documents", "Project documents", html! {
            p { "If we work together, your project documents, such as quotes, agreements, invoices and handover notes, are prepared privately and sent to you directly. They are never published on this website." }
            p { "Please never send passwords in a brief, a questionnaire or an ordinary message. If a project needs access to an account, we will arrange it separately and securely." }
        }))
        (block("logs", "Server logs", html! {
            p { "Like almost every website, the server that hosts this site automatically records basic technical details of each request, such as the IP address, browser type and page requested, to keep the site working and secure. I don’t use these logs to identify or follow visitors." }
        }))
        (block("links", "Links to other sites", html! {
            p { "Case studies link to live websites. Those sites are run separately and have their own privacy practices." }
        }))
        (block("choices", "Your choices", html! {
            p { "You can ask me what I hold about you, ask me to correct it, or ask me to delete our messages and your details, unless I have to keep something by law, such as invoices for paid work." }
            (contact_line())
        }))
        (block("changes", "Changes", html! {
            p { "If anything here changes, for example if analytics are ever added, this page will be updated first, with a new date at the top." }
        }))
    })
}

pub fn terms() -> Markup {
    let round = format_price(REVISION_ROUND);
    let law = if site::JURISDICTION.is_empty() {
        "The governing law and jurisdiction for a project are set out in its project agreement.".to_string()
    } else {
        format!("These terms are governed by the laws of {}.", site::JURISDICTION)
    };
    frame("/terms", "Terms & Conditions", "The terms, in plain words.", "How this website may be used, and the general terms for working with Pixel Studios. Your written quote or project agreement sets out the details of each project.", html! {
        (block("about", "About these terms", html! {
            p { "These terms cover your use of this website and the general basis on which " (site::NAME) " offers its services. For any project, your written quote or project agreement comes first: where it says something different, it applies." }
        }))
        (block("information", "Information on this website", html! {
            p { "The information here is general and kept as accurate as possible, but it isn’t an offer for a specific project. Prices are in US dollars and shown as starting prices; the price for your project is the one in your written quote. Prices on this site may change, but a change never alters a quote you have already agreed." }
        }))
        (block("quotes", "Quotes and starting a project", html! {
            p { "A project starts only once we have both agreed a written quote or project agreement that sets out the scope, the price and the payment schedule. Sending a brief, a message or an onboarding questionnaire doesn’t commit either of us." }
        }))
        (block("payments", "Payments", html! {
            p { "The payment schedule is set out in your quote or agreement, for example 50% in advance and 50% before final handover. Work outside the agreed scope, such as new pages or new features, is quoted separately and only starts once you have approved it." }
            p { "An advance payment counts towards the project price. If a project is cancelled, the part of it that hasn’t been used is refunded: see the " (a("/refund-policy", "Refund & Cancellation Policy")) "." }
        }))
        (block("revisions", "Revisions", html! {
            p { "Websites include 3 revisions. Once a website is about 80–90% complete, an additional round of 3 revisions starts " (round) ": that price is for the whole round, not for each revision. The website + AI chatbot combo includes 4 website revisions and 4 chatbot revisions. Basic chatbots follow the agreed scope, with additional rounds of 3 revisions " (round) " where applicable, and advanced chatbots have a custom scope." }
        }))
        (block("your-part", "Your part", html! {
            p { "A project depends on you supplying accurate information and materials you have the right to use (such as logos, photos and text), giving authorised access where it’s needed, reviewing work and giving feedback, and paying on time. Missing information, late approvals, new requirements or problems with third-party services can move the delivery date." }
            p { "Please never send passwords in a brief, a questionnaire or an ordinary message. If a project needs access to an account, we will arrange it separately and securely." }
        }))
        (block("third-party", "Third-party services and costs", html! {
            p { "Hosting, domains, AI subscriptions, API and token usage, paid plugins, WhatsApp or Instagram platform costs and other third-party subscriptions are separate from my fees, unless your quote expressly includes them. They are provided under their providers’ own terms and prices, which can change." }
        }))
        (block("maintenance", "Maintenance", html! {
            p { "Every website includes 1 free month of maintenance after completion. After that, maintenance plans are optional and are described on the " (a("/pricing#maintenance", "pricing page")) ". Plans cover the listed kinds of small, ongoing work, not unlimited development: new pages, major features, new integrations and redesigns are quoted separately." }
        }))
        (block("ownership", "Ownership", html! {
            p { "Once a project is paid in full, ownership of the agreed deliverables passes to you, subject to the licences of third-party materials and services (such as fonts, plugins, images and platforms), the general tools and components I reuse across projects, and applicable intellectual property law." }
        }))
        (block("results", "No guaranteed results", html! {
            p { "I design, build and test carefully, but I can’t promise that a website or chatbot will never have an error or an outage, or that it will bring particular results such as sales, leads or search rankings. AI chatbots answer from the information they are given and can sometimes be wrong." }
        }))
        (block("cancellation", "Cancellation and refunds", html! {
            p { "These are covered by the " (a("/refund-policy", "Refund & Cancellation Policy")) "." }
        }))
        (block("disputes", "Disagreements and governing law", html! {
            p { "If a disagreement comes up, we will first try to resolve it in good faith by talking it through. " (law) }
        }))
        (block("changes", "Changes to these terms", html! {
            p { "If these terms change, this page is updated with a new date. The terms in place when you agreed your quote continue to apply to that project." }
        }))
        (block("contact", "Questions", contact_line()))
    })
}

pub fn refund() -> Markup {
    frame("/refund-policy", "Refund & Cancellation", "Cancellations and refunds, explained.", "What happens if a project or a maintenance plan is cancelled. Your written quote or project agreement can set out specific terms, and where it does, it applies.", html! {
        (block("cancel-project", "Cancelling a project", html! {
            p { "You can cancel a project at any time by telling me in writing, for example by email or message. Work stops when I receive it." }
        }))
        (block("what-you-pay", "What you pay for", html! {
            p { "If a project is cancelled, you pay for the work completed up to that point, plus any external expenses you approved for the project, such as a paid plugin or a subscription bought on your behalf. Work completed is valued against the scope and price in your quote, and I will show you how it was worked out." }
        }))
        (block("calculation", "How a refund is worked out", html! {
            p class="border-l-2 border-ember pl-4 font-semibold text-fg" { "Refund = what you have paid − work completed − approved external expenses" }
            p { "If you have paid more than the work completed and approved expenses, the difference is refunded. If you have paid less, the balance for the work completed is due." }
            p { "This includes any advance. The part of it that hasn’t been used for work completed or approved expenses is refunded to you: an advance is never automatically non-refundable." }
        }))
        (block("third-party", "Payments to other companies", html! {
            p { "Money paid to other providers, such as hosting, domains, AI subscriptions or plugins, follows those providers’ own refund terms. I can’t refund those payments myself, but I will help you with the provider where I can." }
        }))
        (block("cancel-plan", "Cancelling a maintenance plan", html! {
            p { "Maintenance plans are billed for the period agreed in writing, for example monthly, and renew for the next period unless cancelled. To cancel, tell me in writing before the next billing date: the plan then ends at the end of the period already paid for." }
        }))
        (block("if-i-stop", "If I have to stop a project", html! {
            p { "If I can’t complete a project, I will refund the part of your payments that covers work not delivered, and hand over the work completed so far." }
        }))
        (block("rights", "Your legal rights", html! {
            p { "Nothing in this policy takes away rights you have under the consumer protection laws that apply to you." }
        }))
        (block("contact", "Asking for a refund", contact_line()))
    })
}
