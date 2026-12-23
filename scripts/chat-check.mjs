/**
 * Checks the site assistant's answers: `npm run chat:check`.
 * Each chat is a list of [message, words the answer must contain, words it must not].
 * Run it after changing prices, services or src/lib/assistant.ts / conversation.ts.
 */
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

const src = new URL("../src/", import.meta.url);
registerHooks({
  resolve: (id, context, next) => next(id.startsWith("@/") ? new URL(`${id.slice(2)}.ts`, src).href : id, context),
});

const { converse, emptyMemory } = await import("../src/lib/conversation.ts");
const { comboOffer, servicePrices } = await import("../src/lib/pricing.ts");
const website = servicePrices.website.min;
const bot = servicePrices["basic-chatbot"].min;
const advanced = servicePrices["advanced-chatbot"].min;
const combo = website + comboOffer.extra;

const chats = [
  [["how can I contact you?", ["@gmail.com"]]],
  [["whats ur no", ["+91"]]],
  [["What's the price of a website, how long does it take and do you work with US clients?", [`$${website}`, "depends on the scope", "remotely"]]],
  [
    ["tell me about chatbots", [`$${bot}`]],
    ["what's included?", ["Basic AI Chatbot"]],
    ["and how long?", ["depends on the scope"]],
    ["ok yes", ["short brief"]],
  ],
  [
    ["I need a website", [`$${website}`]],
    ["also a chatbot", [`$${combo}`]],
    ["and automation too", ["quoted"]],
  ],
  [
    ["I have a restaurant, what should I get?", ["food business", `$${combo}`]],
    ["and how long does it take?", ["depends on the scope"], ["Together"]],
    ["and do i own it?", ["are yours"]],
    ["also can i pay in parts", ["50%"]],
    ["are there extra costs too?", ["AI subscriptions"]],
    ["and what do you need from me", ["Your logo"]],
    ["so how much in total", [`$${combo}`]],
  ],
  [["I already have a website, I need a chatbot for my clinic", [`$${bot}`], [`$${combo}`]]],
  [["I want a website but I don't need a chatbot", [`$${website}`], [`$${bot}`]]],
  [["how much for a website and whatsapp bot", [`$${website + advanced}`]]],
  [["i only have 20 dollars", ["below"]]],
  [[`is $${bot + 20} enough for a chatbot`, ["enough"]]],
  [["here is my password", ["don’t share"]]],
  [["Will my site rank #1 on google?", ["No, and"]]],
  [["how much is a website? can you cook biryani?", [`$${website}`, "couldn’t answer"]]],
  [["asdf qwer", ["not sure I understood", "@gmail.com"]]],
  [["show me your work", ["Ironvale", "Lumora", "demo project"]]],
];

let checked = 0;
for (const chat of chats) {
  let memory = emptyMemory;
  for (const [message, must, mustNot = []] of chat) {
    const result = converse(message, memory);
    memory = result.memory;
    const text = result.reply.text;
    for (const words of must) {
      assert.ok(text.toLowerCase().includes(words.toLowerCase()), `"${message}" should mention "${words}", got: ${text}`);
    }
    for (const words of mustNot) {
      assert.ok(!text.includes(words), `"${message}" should not mention "${words}", got: ${text}`);
    }
    for (const link of result.reply.links ?? []) assert.match(link.href, /^(\/|mailto:|https:\/\/wa\.me\/)/);
    checked += 1;
  }
}
// A gym, a dentist and a property business are each shown the demo made for them.
for (const [message, page] of [["I run a gym", "ironvale-gym"], ["I am a dentist, what do you suggest?", "lumora-dental"], ["I have a real estate business", "chandra-estates"]]) {
  const { reply } = converse(message, emptyMemory);
  assert.ok(reply.links?.some((link) => link.href === `/work/${page}`), `"${message}" should link to ${page}`);
  checked += 1;
}
console.log(`Assistant self-check passed (${checked} messages).`);
