export const PROFILE = {
  username: "Umarofff0303",
  name: "Umarov",
  role: "Backend & Odoo Dev | AI Agents & LLMs | Aspiring ML/AI Engineer",
  company: "PDP UNIVERSITY",
  location: "Uzbekistan",
  website: "https://13.239.85.220.nip.io/",
  github: "https://github.com/Umarofff0303",
  hireable: true,
};

export const PROJECTS = [
  {
    slug: "avto-poisk",
    name: "AvtoPoisk",
    tagline: "Hybrid auto-parts marketplace (Web + Telegram Mini App + Bot)",
    stack: ["Next.js 15", "TypeScript", "Prisma", "PostgreSQL", "Redis", "Meilisearch", "Grammy", "Docker", "S3"],
    highlights: [
      "Unified Next.js 15 App Router backend serving web + Telegram Mini App",
      "Auth.js (Google OAuth + Email OTP) + Telegram initData HMAC-SHA256 verification",
      "Meilisearch full-text vehicle/part indexing + Redis cache + S3 media storage",
      "Vitest + Playwright test coverage and Docker Compose prod deployment",
    ],
    live: "https://13.239.85.220.nip.io/",
    repo: "https://github.com/Umarofff0303/avto-poisk",
    arch: [
      "[Web Client] ──┐",
      "               ├──▶ [Next.js 15 App Router API] ──▶ [PostgreSQL + Prisma]",
      "[Telegram TMA] ┘         │          │         └──▶ [Redis Cache]",
      "                         │          └────────────▶ [Meilisearch]",
      "                    [Grammy Bot] ────────────────▶ [S3 Object Storage]",
    ].join("\n"),
  },
  {
    slug: "turon",
    name: "Turon Food App",
    tagline: "Full-stack Telegram Mini Food Ordering Platform",
    stack: ["Express", "MongoDB", "Mongoose", "Zod", "Telegraf", "React", "Zustand", "Leaflet"],
    highlights: [
      "Express + MongoDB REST API with Zod schema validation",
      "Telegraf Telegram Bot (/start, /myorders, /contact, /admin)",
      "React + Vite + Tailwind Mini App with Leaflet map & Zustand store",
    ],
    repo: "https://github.com/Umarofff0303/turon",
    arch: [
      "[Telegram Mini App (React/Vite)] ──▶ [Express REST API] ──▶ [MongoDB Atlas]",
      "[Telegraf Admin/Order Bot]       ──▶ [Order Webhook & Notifications]",
    ].join("\n"),
  },
  {
    slug: "Memory2",
    name: "Memory2 (Study Space)",
    tagline: "Offline-first Quizlet-style Android study app with Gemini AI",
    stack: ["Flutter", "Dart", "SQLite (sqflite)", "flutter_secure_storage", "Gemini API"],
    highlights: [
      "Flashcards, Learn, Test, Match modes & folders stored offline in SQLite",
      "Optional AI chat & memory-sentence generator via Gemini with secure key storage",
    ],
    repo: "https://github.com/Umarofff0303/Memory2",
    arch: [
      "[Flutter Dark UI] ──▶ [Local SQLite Storage (Offline Flashcards/Tests)]",
      "                  └──▶ [Secure Key Store] ──▶ [Optional Gemini AI Tutor]",
    ].join("\n"),
  },
  {
    slug: "City--Fix-",
    name: "City-Fix",
    tagline: "Civic infrastructure hazard reporting platform",
    stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "Firebase", "Express", "Gemini"],
    highlights: [
      "Camera & geolocation capture for reporting road/lighting/waste issues",
      "Firebase + Express backend with Gemini AI assistance",
    ],
    repo: "https://github.com/Umarofff0303/City--Fix-",
    arch: [
      "[Camera + GPS UI] ──▶ [React 19 + Express] ──▶ [Firebase Firestore]",
      "                                          └──▶ [Gemini AI Triage]",
    ].join("\n"),
  },
  {
    slug: "Medbrain",
    name: "Medbrain",
    tagline: "Medical tests & quiz web platform",
    stack: ["JavaScript", "Node.js", "CSS", "HTML"],
    highlights: ["Separate backend & frontend modules for medical assessment testing"],
    repo: "https://github.com/Umarofff0303/Medbrain",
    arch: "[Frontend Quiz UI] ──▶ [Medbrain Backend API]",
  },
];

export const STACK_GROUPS = {
  backend_and_erp: ["Node.js", "TypeScript", "Python / Odoo ERP", "Express", "Next.js 15", "Prisma ORM", "Zod"],
  ai_and_data: ["LLM Integrations (Gemini)", "AI Agents & Workflows", "PostgreSQL", "MongoDB", "Redis", "Meilisearch", "Docker"],
  bots_and_clients: ["Grammy", "Telegraf", "Telegram Mini Apps", "React 19", "Flutter / Dart (basics)"],
};
