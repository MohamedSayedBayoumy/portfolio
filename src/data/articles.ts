export interface ArticleItem {
  id: string;
  title: string;
  description: string;
  url: string;
  hashtags: string[];
  /**
   * Optional local cover image path from `public/` (resolved automatically via `withBasePath(...)`).
   * Leave as `""` to show the built-in dark technical cover placeholder.
   * Example: "/articles/database-concurrency.webp"
   */
  image: string;
}

export const ARTICLES: ArticleItem[] = [
  {
    id: "database-concurrency",
    title: "1 + 1 = 3 With Full Database Integrity. How Come?",
    description:
      "Why database constraints can all pass while your offline data is still wrong. A background isolate writing from a stale snapshot can silently overwrite newer data, so this breaks down atomic updates, transactions, version checks, and a single clear write path.",
    url: "https://www.linkedin.com/pulse/database-integrity-doesnt-mean-data-correctness-mohamed-sayed-bayoumy-qucue/", // TODO: double-check full LinkedIn URL slug
    hashtags: ["#OfflineFirst", "#Concurrency"],
    image: "/articles/race_condition.jpeg", // e.g. "/articles/database-concurrency.webp" (resolved via withBasePath)
  },
  {
    id: "refactoring-legacy-architecture",
    title: "Refactoring Legacy Architecture: Why PickUp Orders Had Delivery Fees.",
    description:
      "One overloaded Order model forced delivery fees and addresses onto pickup orders. Here’s how decoupling the domain cleared the mess and opened the door for future types like dine-in.",
    url: "https://lnkd.in/p/efHUMwru",
    hashtags: ["#SoftwareArchitecture", "#Refactoring"],
    image: "/articles/refact.jpg", // e.g. "/articles/refactoring-legacy-architecture.webp" (resolved via withBasePath)
  },
  {
    id: "chained-mocking",
    title: "When Mocking Breaks Your Unit Tests.",
    description:
      "Stubbing a chained call like serviceMock.client.post() silently fails when an unstubbed link hits the real object instead of your fake. Let’s see how to break the trap and control the whole chain.",
    url: "https://www.linkedin.com/feed/update/urn:li:activity:7491902868543799296/",
    hashtags: ["#Testing", "#ChainedMocking"],
    image: "/articles/chained_mocking.jpeg", // e.g. "/articles/chained-mocking.webp" (resolved via withBasePath)
  },
  {
    id: "exponential-backoff",
    title: "Your Retry Logic Is DDoSing Your Own Server.",
    description:
      "Immediate retries from thousands of clients can turn a minor hiccup into a full outage. Let’s fix it with exponential backoff, caps, and jitter.",
    url: "https://www.linkedin.com/pulse/exponential-backoff-mohamed-sayed-bayoumy-5valf/",
    hashtags: ["#Networking", "#SystemDesign"],
    image: "/articles/DDoS.jpeg", // e.g. "/articles/exponential-backoff.webp" (resolved via withBasePath)
  },
  {
    id: "server-controlled-caching",
    title: "Server-Controlled Caching on Mobile",
    description:
      "Hardcoded cache TTLs leave data stale or waste bandwidth. Here’s how Cache-Control and ETag let the server decide what to refetch.",
    url: "https://www.linkedin.com/pulse/server-controlled-caching-mobile-mohamed-sayed-bayoumy-kye4f/",
    hashtags: ["#MobileDevelopment", "#Caching"],
    image: "/articles/cache.jpeg", // e.g. "/articles/server-controlled-caching.webp" (resolved via withBasePath)
  },
  {
    id: "use-cases-clean-architecture",
    title: "Use Cases In Clean Architecture?",
    description:
      "Skipping use cases leaks business rules straight into your UI layer. Here’s how keeping each action in the domain layer keeps logic clean and testable.",
    url: "https://www.linkedin.com/pulse/use-cases-clean-architecture-mohamed-sayed-bayoumy-vhedf/",
    hashtags: ["#CleanArchitecture", "#Flutter"],
    image: "/articles/useCase.jpeg", // e.g. "/articles/use-cases-clean-architecture.webp" (resolved via withBasePath)
  },
  {
    id: "code-review-checklist",
    title: "Code Review Before You Approve or Reject",
    description:
      "Approving a PR is shared ownership, not skimming a diff. A practical checklist covering intent, edge cases, design fit, and real blockers.",
    url: "https://www.linkedin.com/pulse/code-review-before-you-approve-reject-mohamed-sayed-bayoumy-ch5pf/",
    hashtags: ["#CodeReview", "#SoftwareEngineering"],
    image: "/articles/codeReview.jpeg", // e.g. "/articles/code-review-checklist.webp" (resolved via withBasePath)
  },
  {
    id: "flutter-images-memory",
    title: "Flutter - Images Kill Memory And How to Fix It",
    description:
      "Full-resolution images quietly blow up RAM by their decoded bitmap size, causing jank and crashes. Let’s fix it with display-size decoding and cache control.",
    url: "https://www.linkedin.com/pulse/flutter-images-kill-memory-how-fix-mohamed-sayed-bayoumy-gmkyf/",
    hashtags: ["#Flutter", "#Performance"],
    image: "/articles/image_artical.jpeg", // e.g. "/articles/flutter-images-memory.webp" (resolved via withBasePath)
  },
];
