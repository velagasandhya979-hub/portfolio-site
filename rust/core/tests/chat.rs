//! Checks the chat's answers. Run `cargo test` after changing prices, services or the chat.

use site_core::assistant::SUGGESTIONS;
use site_core::conversation::{converse, Memory};
use site_core::pricing::{combo, service_price};

/// A message, the words its answer must contain and the words it must not.
type Turn<'a> = (&'a str, &'a [&'a str], &'a [&'a str]);

#[test]
fn answers_hold_what_they_should() {
    let price = |slug| service_price(slug).min().expect("a price");
    let (website, bot, advanced) = (price("website"), price("basic-chatbot"), price("advanced-chatbot"));
    let [w, b, c, wa] = [website, bot, website + combo::EXTRA, website + advanced].map(|amount| format!("${amount}"));
    let (w, b, c, wa) = (w.as_str(), b.as_str(), c.as_str(), wa.as_str());
    let chats: &[&[Turn]] = &[
        &[("how can I contact you?", &["@gmail.com"], &[])],
        &[("whats ur no", &["+91"], &[])],
        &[("What's the price of a website, how long does it take and do you work with US clients?", &[w, "depends on the scope", "remotely"], &[])],
        &[
            ("tell me about chatbots", &[b], &[]),
            ("what's included?", &["Basic AI Chatbot"], &[]),
            ("and how long?", &["depends on the scope"], &[]),
            ("ok yes", &["short brief"], &[]),
        ],
        &[("I need a website", &[w], &[]), ("also a chatbot", &[c], &[]), ("and automation too", &["quoted"], &[])],
        &[
            ("I have a restaurant, what should I get?", &["food business", c], &[]),
            ("and how long does it take?", &["depends on the scope"], &["Together"]),
            ("and do i own it?", &["are yours"], &[]),
            ("also can i pay in parts", &["50%"], &[]),
            ("so how much in total", &[c], &[]),
        ],
        &[("I already have a website, I need a chatbot for my clinic", &[b], &[c])],
        &[("I want a website but I don't need a chatbot", &[w], &[b])],
        &[("how much for a website and whatsapp bot", &[wa], &[])],
        &[("i only have 20 dollars", &["below"], &[])],
        &[("here is my password", &["don’t share"], &[])],
        &[("Will my site rank #1 on google?", &["No, and"], &[])],
        &[("how much is a website? can you cook biryani?", &[w, "couldn’t answer"], &[])],
        &[("asdf qwer", &["not sure I understood", "@gmail.com"], &[])],
        &[("show me your work", &["Ironvale", "Lumora", "demo project"], &[])],
    ];
    for chat in chats {
        let mut memory = Memory::default();
        for (message, must, must_not) in *chat {
            let (reply, next) = converse(message, &memory);
            memory = next;
            for words in *must {
                assert!(reply.text.to_lowercase().contains(&words.to_lowercase()), "{message:?} should mention {words:?}, got: {}", reply.text);
            }
            for words in *must_not {
                assert!(!reply.text.contains(words), "{message:?} should not mention {words:?}, got: {}", reply.text);
            }
            for link in &reply.links {
                assert!(["/", "mailto:", "https://wa.me/"].iter().any(|start| link.href.starts_with(start)), "odd link {}", link.href);
            }
        }
    }
}

#[test]
fn each_business_sees_its_own_demo() {
    for (message, page) in [
        ("I run a gym", "/work/ironvale-gym"),
        ("I am a dentist, what do you suggest?", "/work/lumora-dental"),
        ("I have a real estate business", "/work/chandra-estates"),
    ] {
        let (reply, _) = converse(message, &Memory::default());
        assert!(reply.links.iter().any(|link| link.href == page), "{message:?} should link to {page}");
    }
}

#[test]
fn every_suggested_question_has_a_real_answer() {
    for question in SUGGESTIONS {
        let (reply, _) = converse(question, &Memory::default());
        assert!(!reply.text.contains("not sure I understood"), "{question:?} has no answer");
    }
}
