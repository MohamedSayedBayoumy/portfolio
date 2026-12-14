import { Icons } from "@/components/icons";
import { HomeIcon, NotebookIcon } from "lucide-react";

export const DATA = {
  name: "Mohamed Sayed Bayoumi",
  initials: "",
  url: "https://mohamed-bayoumi.github.io/portfolio",
  location: "Cairo, Egypt",
  locationLink: "https://www.google.com/maps/place/Heliopolis,+Cairo,+Egypt",
  description:
    "Senior Flutter Developer | Fintech | Offline-First Apps | B2B & B2C System Design",
  summary:
    "Flutter Engineer with 4 years of experience shipping production apps (200K+ downloads) across Booking & Payments, B2B Operations, and EdTech. Specializes in mobile security architecture, offline-first data sync, and performance engineering, aligning system design and technical trade-offs with business scope, budget, and timelines.",
  avatarUrl: "/me.jpg",
  skills: [
    {
      category: "Core",
      items: ["Dart", "Flutter", "Clean Architecture", "MVVM", "Offline-First Architecture", "BLoC/Cubit", "Riverpod", "GetX"],
    },
    {
      category: "Product Security",
      items: ["OWASP MASVS-L2", "STRIDE Threat Modeling", "TEE / Secure Enclave", "mTLS", "SSL/TLS Pinning", "Play Integrity & App Attest", "Crypto-Bound Biometrics", "Envelope Encryption", "JWT (Refresh-Token)"],
    },
    {
      category: "System Design",
      items: ["System Architecture", "ADRs", "ERD", "Domain Analysis & Technical Scoping (SRS/PRD)"],
    },
    {
      category: "Performance & Storage",
      items: ["Sentry", "Dart Isolates", "Flutter DevTools (Memory & UI Profiling)", "R8/ProGuard", "Offline Sync & Conflict Resolution", "Caching", "SQLite", "Hive"],
    },
    {
      category: "APIs & Real-Time",
      items: ["REST APIs (Dio, OkHttp/URLSession)", "Pigeon", "WebSockets", "Mapbox SDK (GeoJSON & Live Tracking)", "Firebase (FCM, Crashlytics, Analytics)", "OneSignal"],
    },
    {
      category: "Testing, CI/CD & Release",
      items: ["Unit, Widget & Integration Testing (Mocktail, bloc_test)", "Git", "GitHub Actions", "Fastlane", "Codemagic", "Flavors", "Play Console", "App Store Connect", "AppGallery"],
    },
  ] as readonly { category: string; items: readonly string[] }[],
  navbar: [
    { href: "/", icon: HomeIcon, label: "Home" },
    { href: "/blog", icon: NotebookIcon, label: "Blog" },
  ],
  contact: {
    email: "mohamedsayedbayoumy639@gmail.com",
    tel: "+201114205280",
    telDisplay: "+20 111 420 5280",
    whatsapp: "https://wa.me/201114205280",
    cvUrl: "https://drive.google.com/uc?export=download&id=1K8i69zwu6PUs6w_r2dNVfkMccHIy5KxL",
    availability: "Available · Remote · Hybrid · On-site · Relocation",
    social: {
      GitHub: {
        name: "GitHub",
        url: "https://github.com/MohamedSayedBayoumy",
        icon: Icons.github,
        navbar: true,
      },

      LinkedIn: {
        name: "LinkedIn",
        url: "https://www.linkedin.com/in/mohamed-sayed-bayoumy-036205232/",
        icon: Icons.linkedin,

        navbar: true,
      },
      X: {
        name: "X",
        url: "#",
        icon: Icons.x,

        navbar: false,
      },
      Youtube: {
        name: "Youtube",
        url: "#",
        icon: Icons.youtube,
        navbar: false,
      },
      email: {
        name: "Send Email",
        url: "mailto:mohamedsayedbayoumy639@gmail.com",
        icon: Icons.email,

        navbar: true,
      },
    },
  },

  work: [
    {
      company: "iNote",
      href: "",
      badges: [],
      location: "Maadi, Egypt (Hybrid)",
      title: "Senior Flutter Engineer",
      logoUrl: "/logos/inote.jpg",
      start: "Aug 2025",
      end: "Present",
      description: [
        "Led the threat modeling design of the app's client security layer (mTLS pinning, Play Integrity / App Attest, crypto-bound biometrics), protecting booking and payment flows for 180K+ users.",
        "Authored ADRs, STRIDE threat models, ERDs, and API contracts with backend teams, setting delivery timelines from effort estimates.",
        "Reduced reported performance and UI lag bugs by 57% by profiling with Flutter DevTools, moving heavy work to Dart Isolates, removing redundant widget rebuilds, adding memory caching, and sizing images by DPR.",
        "Reduced map UI jank under heavy data loads with Mapbox GeoJSON layers, marker clustering, frame throttling, and batched rendering.",
        "Owned production releases across Google Play, App Store, and Huawei AppGallery, alongside PR reviews and mentoring developers.",
      ],
    },
    {
      company: "Softlock",
      href: "",
      badges: [],
      location: "Remote",
      title: "Flutter Engineer (Contract)",
      logoUrl: "/logos/softlock.jpg",
      start: "Jan 2025",
      end: "Aug 2025",
      description: [
        "Built and shipped Monglish (3K+ downloads) from scratch and secured exam payloads with Envelope Encryption, routing traffic through native OkHttp/URLSession, and bridging native APIs via Pigeon.",
        "Built unit, widget, and integration tests (Mocktail) for the offline sync queue and exam flows, mocking SQLite and network layers to verify retry ordering, idempotency, and conflict resolution.",
        "Reduced Android release build size from 300 MB to 30 MB via R8 code shrinking, debug symbol stripping, icon tree-shaking, and dependency cleanup.",
        "Built an offline-first sync engine using a persistent local queue (SQLite), idempotency keys, and conflict resolution to prevent data loss on unstable networks.",
        "Built real-time chat with text and voice messages over WebSockets, including audio waveform rendering.",
      ],
    },
    {
      company: "StartTech",
      href: "",
      badges: [],
      location: "UAE (Remote)",
      title: "Flutter Engineer",
      logoUrl: "/logos/starttech.jpg",
      start: "Dec 2023",
      end: "Jan 2025",
      description: [
        "Built and owned core sports booking flows for Spor Qatar (5K+ downloads, 800+ daily active users).",
        "Cut core screen load times from 3s to 10ms with a cache validation pipeline (stale-while-revalidate, cache seeding, cursor-based pagination) that removed UI blocking.",
        "Cut recurring production crashes by 40% through Firebase Crashlytics tracing, root-cause fixes, and core code refactoring.",
      ],
    },
    {
      company: "Trinavo",
      href: "",
      badges: [],
      location: "UAE (Remote)",
      title: "Flutter Developer",
      logoUrl: "/logos/trinavo.jpg",
      start: "Feb 2023",
      end: "Dec 2023",
      description: [
        "Built UI screens, core features, and REST API integrations for client mobile apps, including the SpareGO app (10K+ downloads).",
        "Developed cross-platform Flutter applications targeting Web and Windows desktop alongside mobile deliverables.",
      ],
    },
  ],
  education: [
    {
      school: "Ain Shams University",
      degree: "Bachelor's Degree",
      logoUrl: "/logos/university.jpg",
      start: "2019",
      end: "2023",
    },
  ],
  projects: [
    {
      title: "R7 — Recruitment & Workforce Operations (Saudi Arabia)",
      href: "",
      dates: "2K+ downloads",
      active: true,
      description:
        "End-to-end recruitment and workforce management platform in Saudi Arabia connecting employers with job seekers, paired with geofenced attendance, live field tracking, and real-time team voice communication.",
      bullets: [
        "Built the entire v2 Architecture Product end-to-end from scratch, eliminating map UI jank under heavy loads via Mapbox marker clustering, frame throttling, and batched rendering.",
        "Engineered foreground/background location tracking and geofenced check-in/check-out attendance backed by an offline-first sync architecture that queues updates locally and reliably syncs them to the server upon reconnection.",
        "Integrated Agora to deliver low-latency, real-time voice communication across distributed field teams.",
        "Hardened API traffic and attendance integrity using mTLS pinning, Play Integrity, App Attest, and crypto-bound biometric authentication.",
      ],
      technologies: [],
      mediaFit: "contain",
      links: [
        { type: "Google Play", href: "https://play.google.com/store/apps/details?id=com.recruitment.r7" },
        { type: "App Store", href: "https://apps.apple.com/eg/app/recrutementseven/id1672943116" },
      ],
      image: "/applications/r7.webp",
      video: "/applications/r7.mp4",
    },
    {
      title: "TDH (TeamStream)",
      href: "",
      dates: "",
      active: true,
      description:
        "B2B hotel operations platform (2K+ downloads across Android & iOS) managing room bookings, housekeeping verification, kitchen inventory, and real-time staff coordination.",
      bullets: [
        "Owned four core operational modules: room booking, housekeeping scheduling with photo/video verification, supply requests, and kitchen inventory tracking.",
        "Implemented an offline-first workflow persisting staff actions locally and syncing queued actions via WorkManager when connectivity returns, while offloading heavy operations to Dart Isolates.",
        "Built real-time internal staff chat using Pusher (WebSockets) and integrated OneSignal for operational push notifications.",
      ],
      technologies: [],
      mediaFit: "contain",
      links: [
        { type: "Google Play", href: "https://play.google.com/store/apps/details?id=tech.tdh.teamstream" },
        { type: "App Store", href: "https://apps.apple.com/us/app/teamstream/id6748911105" },
      ],
      image: "/applications/tdh.webp",
      video: "",
    },
    {
      title: "Monglish",
      href: "",
      dates: "",
      active: true,
      description:
        "EdTech student app for Monglish (3K+ downloads) enabling learners to track English progress, access study materials and recorded live sessions, solve quizzes, view schedules, and chat with their classes.",
      bullets: [
        "Built the mobile app from scratch end-to-end, covering video/material consumption, instructor feedback, quizzes, schedules, live session notifications, and class chat.",
        "Eliminated SQLITE_BUSY write failures and UI read blocks during background sync by architecting an offline-first SQLite sync engine with WAL mode and busy_timeout.",
        "Shrank Android release size by 90% (from 300 MB to 30 MB) via R8 shrinking and build optimization, removing install friction on low-storage devices.",
      ],
      technologies: [],
      mediaFit: "cover",
      links: [
        { type: "Google Play", href: "https://play.google.com/store/apps/details?id=com.monglish.app" },
        { type: "App Store", href: "https://apps.apple.com/us/app/monglish-academy/id6743313312" },
      ],
      image: "/applications/big_monglish.png",
      video: "",
    },
    {
      title: "SPOR Qatar",
      href: "",
      dates: "5K+ downloads | 800+ DAU",
      active: true,
      description:
        "Sports facility booking platform serving 800+ daily active users for venue discovery, calendar slot reservations, and online payments.",
      bullets: [
        "Cut recurring production crashes by 40% through Sentry tracing, root cause fixes, and core code refactoring.",
        "Secured payment gateway checkout flows using native WKWebView security controls.",
        "Configured CI/CD pipelines using GitHub Actions (static analysis and APK builds) and Fastlane for Google Play and App Store releases.",
      ],
      technologies: [],
      mediaFit: "cover",
      links: [
        { type: "Google Play", href: "https://play.google.com/store/apps/details?id=com.developerinqatar.spor&hl=en_US" },
        { type: "App Store", href: "https://apps.apple.com/us/app/spor-qatar/id1637054336" },
      ],
      image: "/applications/big_sporQatar.png",
      video: "",
    },
  ],
  ambientBackground: {
    images_about: [
      "/ambient/about/dart.svg",
      "/ambient/about/android.png",
      "/ambient/about/ios.png",
      "/ambient/about/security.svg",
      "/ambient/about/cloud.png",
    ] as readonly string[],
    images_work: [
      "/logos/inote.jpg",
      "/logos/softlock.jpg",
      "/logos/starttech.jpg",
      "/logos/trinavo.jpg",
    ] as readonly string[],
    images_projects: [
      "/applications/r7.webp",
      "/applications/tdh.webp",
      "/applications/monglish.webp",
      "/applications/sporQatar.webp",
    ] as readonly string[],
  },
  hackathons: [] as {
    title: string;
    dates: string;
    location: string;
    description: string;
    image: string;
    win?: string;
    mlh?: string;
    icon?: React.ReactNode;
    links: { title: string; icon: React.ReactNode; href: string }[];
  }[],
} as const;
