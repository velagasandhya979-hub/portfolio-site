//! "Quick answers": answers from the site's own content (site_core), all in the
//! browser. Nothing typed here leaves it unless the visitor opens WhatsApp or email.

use crate::dom;
use site_core::assistant::{Reply, SUGGESTIONS};
use site_core::conversation::{converse, Memory};
use std::cell::RefCell;
use std::rc::Rc;
use wasm_bindgen::JsCast;
use web_sys::{Element, Event, HtmlButtonElement, HtmlInputElement, KeyboardEvent};

const MAX_LENGTH: usize = 400;
const USER: &str = "max-w-[85%] self-end rounded-lg rounded-br-sm bg-ember px-3.5 py-2.5 text-[0.925rem] leading-snug text-ink [overflow-wrap:anywhere]";
const BOT: &str = "rounded-lg rounded-bl-sm whitespace-pre-line bg-raised px-3.5 py-2.5 text-[0.925rem] leading-relaxed text-fg [overflow-wrap:anywhere]";
const LINK: &str = "inline-flex h-8 items-center rounded-md border border-fg px-3 text-[0.8rem] font-bold text-fg transition-colors hover:border-ember hover:bg-ember hover:text-ink";
const CHIP: &str = "h-8 rounded-full border border-line px-3 text-[0.8rem] font-semibold transition-colors hover:border-fg";

struct Chat {
    panel: Element,
    launcher: Element,
    log: Element,
    suggestions: Element,
    input: HtmlInputElement,
    send: HtmlButtonElement,
    memory: Memory,
    asked: Vec<String>,
    follow_ups: Vec<&'static str>,
    timer: i32,
    dots: Option<Element>,
}

type Shared = Rc<RefCell<Chat>>;

impl Chat {
    fn open(&self) -> bool {
        !self.panel.has_attribute("hidden")
    }

    fn scroll_to_end(&self) {
        self.log.set_scroll_top(self.log.scroll_height());
    }

    fn set_open(&self, open: bool) {
        dom::toggle_attr(&self.panel, "hidden", !open);
        dom::set_attr(&self.launcher, "aria-expanded", if open { "true" } else { "false" });
        dom::set_attr(&self.launcher, "aria-label", if open { "Close quick answers" } else { "Questions? Open quick answers" });
        if let Some(icon) = dom::within(&self.launcher, "[data-icon=open]") {
            dom::toggle_attr(&icon, "hidden", open);
        }
        if let Some(icon) = dom::within(&self.launcher, "[data-icon=close]") {
            dom::toggle_attr(&icon, "hidden", !open);
        }
        if let Some(label) = dom::within(&self.launcher, "[data-launcher-label]") {
            label.set_text_content(Some(if open { "Close" } else { "Questions?" }));
        }
        if !open {
            return;
        }
        // With a mouse or keyboard focus the input. On touch screens focus the
        // panel, so the on-screen keyboard doesn't cover the answers.
        let _ = if dom::matches("(pointer: fine)") { self.input.focus() } else { dom::html(&self.panel).focus() };
        self.scroll_to_end();
    }

    /// Follow-ups to the last answer first, then the general questions, never one already asked.
    fn suggest(&self) {
        self.suggestions.set_inner_html("");
        let mut shown: Vec<&str> = Vec::new();
        for item in self.follow_ups.iter().chain(SUGGESTIONS.iter()).copied() {
            if shown.contains(&item) || self.asked.iter().any(|a| a == item) {
                continue;
            }
            shown.push(item);
            let li = dom::create("li", "shrink-0", "");
            let button = dom::create("button", CHIP, item);
            dom::set_attr(&button, "type", "button");
            dom::set_attr(&button, "data-suggestion", "");
            let _ = li.append_child(&button);
            let _ = self.suggestions.append_child(&li);
        }
    }

    fn say(&self, reply: &Reply) {
        let wrap = dom::create("div", "max-w-[92%] self-start", "");
        let _ = wrap.append_child(&dom::create("p", BOT, &reply.text));
        if !reply.links.is_empty() {
            let list = dom::create("ul", "mt-2 flex flex-wrap gap-2", "");
            for link in &reply.links {
                let li = dom::create("li", "", "");
                let a = dom::create("a", LINK, &link.label);
                dom::set_attr(&a, "href", &link.href);
                if link.external {
                    if link.href.starts_with("http") {
                        dom::set_attr(&a, "target", "_blank");
                    }
                    dom::set_attr(&a, "rel", "noopener noreferrer");
                } else {
                    dom::set_attr(&a, "data-internal", "");
                }
                let _ = li.append_child(&a);
                let _ = list.append_child(&li);
            }
            let _ = wrap.append_child(&list);
        }
        let _ = self.log.append_child(&wrap);
    }
}

fn typing_dots() -> Element {
    let dots = dom::create("span", "typing flex gap-1 self-start rounded-lg rounded-bl-sm bg-raised px-3.5 py-3.5", "");
    dom::set_attr(&dots, "aria-hidden", "true");
    for _ in 0..3 {
        let _ = dots.append_child(&dom::create("span", "size-1.5 rounded-full bg-muted", ""));
    }
    dots
}

fn ask(chat: &Shared, question: &str) {
    let text: String = question.trim().chars().take(MAX_LENGTH).collect();
    if text.is_empty() {
        return;
    }
    let mut c = chat.borrow_mut();
    if let Some(dots) = c.dots.take() {
        dots.remove();
    }
    dom::clear_timeout(c.timer);
    let bubble = dom::create("p", USER, "");
    let _ = bubble.append_child(&dom::create("span", "sr-only", "You: "));
    let _ = bubble.append_with_str_1(&text);
    let _ = c.log.append_child(&bubble);
    if !c.asked.contains(&text) {
        c.asked.push(text.clone());
    }
    c.input.set_value("");
    c.send.set_disabled(true);
    let dots = typing_dots();
    let _ = c.log.append_child(&dots);
    c.dots = Some(dots);
    c.suggest();
    c.scroll_to_end();

    let chat = chat.clone();
    c.timer = dom::timeout(450.0, move || {
        let mut c = chat.borrow_mut();
        if let Some(dots) = c.dots.take() {
            dots.remove();
        }
        let (reply, memory) = converse(&text, &c.memory);
        c.memory = memory;
        c.follow_ups = reply.next.clone();
        c.say(&reply);
        c.suggest();
        c.scroll_to_end();
    });
}

pub fn start() {
    let parts = (
        dom::find("#site-assistant"),
        dom::find("[data-assistant-launcher]"),
        dom::find("[data-log]"),
        dom::find("[data-suggestions]"),
        dom::find("#assistant-input"),
        dom::find("[data-assistant-form] button[type=submit]"),
        dom::find("[data-assistant-form]"),
    );
    let (Some(panel), Some(launcher), Some(log), Some(suggestions), Some(input), Some(send), Some(form)) = parts else { return };
    let chat: Shared = Rc::new(RefCell::new(Chat {
        panel: panel.clone(),
        launcher: launcher.clone(),
        log,
        suggestions: suggestions.clone(),
        input: input.unchecked_into(),
        send: send.unchecked_into(),
        memory: Memory::default(),
        asked: Vec::new(),
        follow_ups: Vec::new(),
        timer: 0,
        dots: None,
    }));

    // Closes and hands the focus back to the launcher.
    let close = {
        let (chat, launcher) = (chat.clone(), launcher.clone());
        Rc::new(move || {
            chat.borrow().set_open(false);
            let _ = dom::html(&launcher).focus();
        })
    };
    {
        let (chat, close) = (chat.clone(), close.clone());
        dom::on(&launcher, "click", move |_: Event| {
            if chat.borrow().open() {
                close();
            } else {
                chat.borrow().set_open(true);
            }
        });
    }
    {
        // The pages' own "ask a question" buttons.
        let chat = chat.clone();
        dom::on(&dom::document(), "click", move |event: Event| {
            let button = event.target().and_then(|t| t.dyn_into::<Element>().ok()).and_then(|t| t.closest("[data-open-assistant]").ok().flatten());
            if button.is_some() {
                chat.borrow().set_open(true);
            }
        });
    }
    if let Some(button) = dom::find("[data-assistant-close]") {
        let close = close.clone();
        dom::on(&button, "click", move |_: Event| close());
    }
    {
        let close = close.clone();
        dom::on(&panel, "keydown", move |event: KeyboardEvent| {
            if event.key() == "Escape" {
                event.stop_propagation();
                close();
            }
        });
    }
    {
        let chat = chat.clone();
        dom::on(&suggestions, "click", move |event: Event| {
            let button = event.target().and_then(|t| t.dyn_into::<Element>().ok()).and_then(|t| t.closest("[data-suggestion]").ok().flatten());
            if let Some(question) = button.and_then(|b| b.text_content()) {
                ask(&chat, &question);
            }
        });
    }
    {
        // A link to another part of the site closes the panel (it matters for links within the same page).
        let chat = chat.clone();
        let log = chat.borrow().log.clone();
        dom::on(&log, "click", move |event: Event| {
            let link = event.target().and_then(|t| t.dyn_into::<Element>().ok()).and_then(|t| t.closest("a[data-internal]").ok().flatten());
            if link.is_some() {
                chat.borrow().set_open(false);
            }
        });
    }
    {
        let chat = chat.clone();
        let input = chat.borrow().input.clone();
        dom::on(&input, "input", move |_: Event| {
            let c = chat.borrow();
            c.send.set_disabled(c.input.value().trim().is_empty());
        });
    }
    dom::on(&form, "submit", move |event: Event| {
        event.prevent_default();
        let draft = chat.borrow().input.value();
        ask(&chat, &draft);
    });
}
