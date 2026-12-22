import type { Book, BookId } from "@/types/content";

export const BOOKS: Readonly<Record<BookId, Book>> = {
  firm: {
    id: "firm",
    title: "The Firm That Deserves to Exist",
    subtitle: "Why IT Services Must Reinvent Value in the Age of AI",
    meta: "182 pages · White Falcon Publishing · 2026",
    blurb:
      "A services firm can look healthy long after it has started to weaken. Clients still buy. Revenue still arrives. This book tells the story of that moment. It asks what a firm must stop defending, and what it must rebuild, as AI changes what clients value.",
    links: [
      {
        label: "Buy from White Falcon",
        href: "https://store.whitefalconpublishing.com/products/the-firm-that-deserves-to-exist-why-it-services-must-reinvent-value-in-the-age-of-ai",
      },
    ],
  },
  trust: {
    id: "trust",
    title: "Trust at Scale",
    subtitle: "How Enterprises Build, Govern, and Operationalize AI",
    meta: "380 pages · Notion Press · 2026",
    blurb:
      "Trust without scale is containment. Scale without trust is fragility. This is a guide for boards and executives on what an organization must become to use AI well. It covers strategy, governance, operating model, security, adoption, and measurement.",
    links: [
      { label: "Buy from Notion Press", href: "https://notionpress.com/in/read/trust-at-scale" },
      { label: "Amazon", href: "https://www.amazon.in/dp/B0HCZT9339" },
    ],
  },
  gatf: {
    id: "gatf",
    title: "Generative AI Testing Foundations",
    subtitle: "A Structured Method for Testing, Evaluating, and Governing Generative AI Systems",
    meta: "262 pages · Notion Press · 2026",
    blurb:
      "A generative AI system can give different answers to the same question, and some of them are confidently wrong. Traditional testing was not built for that. This book sets out a structured method: seven trust attributes, a loop from risk to evidence, and decision gates, applied to four worked examples.",
    links: [
      { label: "Buy from Notion Press", href: "https://notionpress.com/in/read/generative-ai-testing-foundations" },
      {
        label: "Kindle",
        href: "https://www.amazon.in/Generative-Testing-Foundations-Structured-Evaluating-ebook/dp/B0HH3W8H8S",
      },
    ],
  },
};

export const BOOK_ORDER: readonly BookId[] = ["firm", "trust", "gatf"];
