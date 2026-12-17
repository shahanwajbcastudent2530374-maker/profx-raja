export type DeliveryKind =
  | "course"
  | "strategy_bundle"
  | "indicator_tv"
  | "indicator_mt"
  | "mentorship"
  | "bundle";

export interface ProductType {
  id: string;
  slug: string;
  name: string;
  deliveryKind: DeliveryKind;
}

export interface CurriculumLesson {
  id: string;
  title: string;
  duration: string;
  isFreePreview?: boolean;
  type: "video" | "pdf" | "checklist";
}

export interface CurriculumModule {
  id: string;
  title: string;
  lessons: CurriculumLesson[];
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  slug: string;
  typeSlug: string;
  typeName: string;
  deliveryKind: DeliveryKind;
  title: string;
  subtitle: string;
  description: string;
  priceInr: number;
  compareAtPriceInr?: number;
  badge?: string;
  isFeatured?: boolean;
  language: "Hindi + English" | "English" | "Hindi";
  level: "Beginner to Pro" | "Intermediate" | "All Levels";
  durationLabel: string;
  outcomes: string[];
  includes: string[];
  curriculum?: CurriculumModule[];
  reviews: ProductReview[];
  faqs: { q: string; a: string }[];
  requiresTvUsername?: boolean;
}

export const PRODUCT_TYPES: ProductType[] = [
  { id: "pt-course", slug: "video-courses", name: "Video Courses", deliveryKind: "course" },
  { id: "pt-strategy", slug: "trading-strategies", name: "Trading Strategies", deliveryKind: "strategy_bundle" },
  { id: "pt-indicator", slug: "indicators", name: "Indicators", deliveryKind: "indicator_tv" },
  { id: "pt-mentorship", slug: "mentorship", name: "Mentorship", deliveryKind: "mentorship" },
  { id: "pt-bundle", slug: "bundles", name: "Combo Bundles", deliveryKind: "bundle" },
];

export const PRODUCTS: Product[] = [
  {
    id: "prod-smc-mastery",
    slug: "smc-ict-mastery-xauusd",
    typeSlug: "video-courses",
    typeName: "Video Course",
    deliveryKind: "course",
    title: "SMC & ICT Institutional Mastery (XAUUSD & Forex)",
    subtitle:
      "HTF bias se LTF execution tak — complete Smart Money Concepts framework Indian traders ke liye.",
    description:
      "Learn how institutional liquidity, Order Blocks, Fair Value Gaps (FVG), CHoCH, and Inducement (IDM) work together on Gold (XAUUSD), EURUSD, and GBPUSD. Structured step-by-step in simple Hindi + English so you can stop guessing and follow a repeatable trading plan.",
    priceInr: 4999,
    compareAtPriceInr: 8999,
    badge: "Bestseller",
    isFeatured: true,
    language: "Hindi + English",
    level: "Beginner to Pro",
    durationLabel: "18+ Hours • 42 Lessons",
    outcomes: [
      "Build a top-down HTF (Weekly/Daily/4H) to LTF (15m/5m/1m) bias every morning",
      "Spot real Liquidity Sweeps & Inducement (IDM) vs trap zones",
      "Execute high R:R CHoCH + Order Block entries during London & NY Killzones",
      "Apply strict 0.5%–1% risk per trade rules to survive drawdowns",
    ],
    includes: [
      "42 HD DRM-protected video lessons (Hindi + English)",
      "Downloadable SMC Entry Checklist & Trading Journal PDF",
      "Private Telegram Student Community access",
      "Lifetime updates to new XAUUSD case studies",
    ],
    curriculum: [
      {
        id: "mod-1",
        title: "Module 1: Market Structure & Institutional Liquidity",
        lessons: [
          { id: "l-1", title: "Why Retail Support/Resistance Gets Hunted", duration: "14:20", isFreePreview: true, type: "video" },
          { id: "l-2", title: "True BOS vs CHoCH Mapping Rules", duration: "22:10", type: "video" },
          { id: "l-3", title: "Inducement (IDM) — The Missing Piece in SMC", duration: "19:45", isFreePreview: true, type: "video" },
        ],
      },
      {
        id: "mod-2",
        title: "Module 2: POI Selection, Order Blocks & FVG",
        lessons: [
          { id: "l-4", title: "Valid vs Invalid Order Blocks & Mitigation", duration: "25:15", type: "video" },
          { id: "l-5", title: "Fair Value Gaps (FVG) & Institutional Imbalance", duration: "18:30", type: "video" },
          { id: "l-6", title: "POI Refinement Checklist (PDF)", duration: "5 min read", type: "pdf" },
        ],
      },
      {
        id: "mod-3",
        title: "Module 3: XAUUSD Killzones & Risk Management",
        lessons: [
          { id: "l-7", title: "London & New York Session Timing (IST)", duration: "16:40", type: "video" },
          { id: "l-8", title: "Position Sizing, Break-Even & Partial Profit Rules", duration: "24:00", type: "video" },
          { id: "l-9", title: "Live Trade Breakdowns: 10 Real XAUUSD Setups", duration: "41:10", type: "video" },
        ],
      },
    ],
    reviews: [
      {
        id: "r-1",
        author: "Arjun Mehta",
        city: "Ahmedabad",
        rating: 5,
        comment: "Inducement aur HTF bias wala module game-changer tha. Overtrading kaafi kam ho gayi hai.",
        date: "Nov 2026",
      },
      {
        id: "r-2",
        author: "Rohan Kulkarni",
        city: "Pune",
        rating: 5,
        comment: "Very clear explanations in Hinglish. No fake hype, pure structure and risk management.",
        date: "Oct 2026",
      },
    ],
    faqs: [
      { q: "Is this suitable for complete beginners?", a: "Yes, Module 1 starts from market structure basics before moving into advanced ICT & SMC execution." },
      { q: "Does it work on Nifty/BankNifty as well as Forex?", a: "The core concepts (liquidity, structure, FVG, risk) apply to all liquid markets, with primary examples on XAUUSD and major FX pairs." },
    ],
  },
  {
    id: "prod-xauusd-strategy",
    slug: "gold-asian-sweep-strategy-bundle",
    typeSlug: "trading-strategies",
    typeName: "Trading Strategy",
    deliveryKind: "strategy_bundle",
    title: "XAUUSD Asian Sweep & NY Reversal Playbook",
    subtitle: "Rule-based Gold intraday strategy with backtest sheet + 6 walkthrough videos.",
    description:
      "A focused, rule-based intraday strategy built specifically for Gold (XAUUSD) during London and New York opens. Comes with a step-by-step PDF playbook, exact entry/SL/TP criteria, and 6 recorded chart walkthroughs.",
    priceInr: 1999,
    compareAtPriceInr: 3499,
    badge: "Quick Start",
    isFeatured: true,
    language: "Hindi + English",
    level: "Intermediate",
    durationLabel: "3.5 Hours • PDF + 6 Videos",
    outcomes: [
      "Identify Asian range high/low liquidity pools in 2 minutes",
      "Wait for confirmed London/NY sweep + 5m shift before entering",
      "Fixed invalidation rules so you never hold losing trades hoping for reversal",
    ],
    includes: [
      "Watermarked Strategy Playbook PDF (28 pages)",
      "6 HD Strategy Walkthrough Videos",
      "Notion / Excel Backtesting Template",
    ],
    reviews: [
      {
        id: "r-3",
        author: "Vikram Singh",
        city: "Jaipur",
        rating: 5,
        comment: "Crisp rules. Took 30 trades on demo first as advised, finally seeing consistency in discipline.",
        date: "Nov 2026",
      },
    ],
    faqs: [
      { q: "Which broker or timeframe do I need?", a: "Works on TradingView with any standard XAUUSD feed; analysis on 15m/5m." },
    ],
  },
  {
    id: "prod-tv-indicator",
    slug: "profx-raja-liquidity-killzone-tv",
    typeSlug: "indicators",
    typeName: "Indicator",
    deliveryKind: "indicator_tv",
    title: "ProFx Raja Liquidity & Killzone Suite (TradingView)",
    subtitle: "Auto-marks Asian/London/NY sessions in IST, PDH/PDL, FVG & IDM alerts.",
    description:
      "Invite-only TradingView script designed to save hours of manual chart marking. Automatically plots IST Killzones, Previous Day High/Low, unmitigated FVGs, and sends real-time TradingView alerts.",
    priceInr: 2499,
    compareAtPriceInr: 4999,
    badge: "Invite-Only",
    isFeatured: true,
    language: "English",
    level: "All Levels",
    durationLabel: "1 Year Access • TradingView",
    requiresTvUsername: true,
    outcomes: [
      "Zero manual session box drawing — pre-configured for IST (UTC+5:30)",
      "Instant alerts when price sweeps PDH/PDL or taps an HTF FVG",
      "Clean, clutter-free overlay that works on TradingView Free plan",
    ],
    includes: [
      "Invite-only TradingView script access (activated within 2–6 hours)",
      "Setup & Alert Configuration Video Guide",
      "Free indicator updates during your plan validity",
    ],
    reviews: [
      {
        id: "r-4",
        author: "Saurabh Verma",
        city: "Lucknow",
        rating: 5,
        comment: "IST killzone boxes and FVG alerts save so much screen time during office hours.",
        date: "Dec 2026",
      },
    ],
    faqs: [
      { q: "Do I need TradingView Paid plan?", a: "No, our invite-only script works smoothly on the TradingView Free plan." },
      { q: "How do I receive access?", a: "Enter your exact TradingView username at checkout. Our team activates access and notifies you via email." },
    ],
  },
  {
    id: "prod-mt5-ea",
    slug: "profx-risk-position-sizer-mt5",
    typeSlug: "indicators",
    typeName: "Indicator",
    deliveryKind: "indicator_mt",
    title: "ProFx Risk & Lot Size Calculator (MT4 / MT5)",
    subtitle: "One-click risk % lot calculation, auto-breakeven & daily drawdown guard.",
    description:
      "Protect your capital from emotional over-leveraging. Calculate exact lot sizes based on your stop-loss and account risk % (0.5% / 1%) in one click inside MetaTrader 4 & 5.",
    priceInr: 1499,
    compareAtPriceInr: 2499,
    language: "English",
    level: "All Levels",
    durationLabel: "Lifetime License • MT4/MT5",
    outcomes: [
      "Calculate exact Gold/FX lot size in 1 second before every trade",
      "Built-in daily max-loss warning to protect funded & personal accounts",
      "Per-user license key with secure download link",
    ],
    includes: [
      "MT4 (.ex4) & MT5 (.ex5) compiled files",
      "Unique per-user license key",
      "Installation video guide",
    ],
    reviews: [],
    faqs: [
      { q: "Can I use it on prop firm accounts?", a: "Yes, it runs locally on your MT4/MT5 terminal as a risk utility." },
    ],
  },
  {
    id: "prod-mentorship-1on1",
    slug: "profx-raja-1on1-mentorship",
    typeSlug: "mentorship",
    typeName: "Mentorship",
    deliveryKind: "mentorship",
    title: "1:1 Execution & Journal Audit Mentorship (4 Sessions)",
    subtitle: "Personal chart review, trade journal audit & live Q&A on Google Meet (IST).",
    description:
      "Work directly with ProFx Raja over 4 private 1:1 sessions (45 mins each). We audit your past 30 trades, fix your execution mistakes, and build a personalized routine around your job or college schedule.",
    priceInr: 9999,
    compareAtPriceInr: 14999,
    badge: "Limited Slots",
    isFeatured: true,
    language: "Hindi + English",
    level: "Intermediate",
    durationLabel: "4 Sessions / Month • IST Slots",
    outcomes: [
      "Complete audit of your trading journal and recurring psychological leaks",
      "Live chart marking together on XAUUSD / major pairs",
      "Automated 24h and 1h email reminders + Google Meet link",
    ],
    includes: [
      "4 × 45-minute 1:1 live video calls (bookable in IST)",
      "Custom Trading Plan PDF tailored to your schedule",
      "30 days priority Telegram DM check-ins",
    ],
    reviews: [
      {
        id: "r-5",
        author: "Karanveer Gill",
        city: "Chandigarh",
        rating: 5,
        comment: "Auditing my journal in session 1 immediately showed why I was losing during NY news spikes.",
        date: "Nov 2026",
      },
    ],
    faqs: [
      { q: "Can I reschedule a booked slot?", a: "Yes, you can reschedule up to 12 hours before the session directly from your dashboard." },
    ],
  },
  {
    id: "prod-pro-bundle",
    slug: "profx-complete-trader-bundle",
    typeSlug: "bundles",
    typeName: "Combo Bundle",
    deliveryKind: "bundle",
    title: "Complete ProFx Trader Bundle (Course + Strategy + TV Indicator)",
    subtitle: "Save ₹4,498 — Everything you need to learn, mark charts, and execute with discipline.",
    description:
      "Our highest-value combo for serious learners. Combines the full SMC & ICT Mastery Course, the XAUUSD Asian Sweep Playbook, and 1-year access to the ProFx Liquidity & Killzone TradingView Indicator.",
    priceInr: 5999,
    compareAtPriceInr: 10497,
    badge: "Best Value • Save 43%",
    isFeatured: true,
    language: "Hindi + English",
    level: "Beginner to Pro",
    durationLabel: "Course + Playbook + 1Yr Indicator",
    requiresTvUsername: true,
    outcomes: [
      "Full SMC & ICT Mastery curriculum (42 lessons)",
      "XAUUSD Asian Sweep Strategy Playbook + Backtest sheet",
      "1-Year TradingView Invite-Only Indicator access",
      "Private Telegram Student Community invite",
    ],
    includes: [
      "SMC & ICT Institutional Mastery Course",
      "XAUUSD Asian Sweep & NY Reversal Playbook",
      "ProFx Liquidity & Killzone Suite (TradingView)",
      "Private Telegram Community Access",
    ],
    reviews: [],
    faqs: [
      { q: "Is this a one-time payment?", a: "Yes, one-time payment. Course & Playbook are lifetime access; TradingView indicator includes 1-year access." },
    ],
  },
  {
    id: "prod-test-1rs",
    slug: "test-study-material-1rs",
    typeSlug: "trading-strategies",
    typeName: "Trading Strategy",
    deliveryKind: "strategy_bundle",
    title: "ProFx Study Material Pack (₹1 Test)",
    subtitle:
      "Complete PDF Study Material Bundle — ₹1 live UPI & UTR verification test.",
    description:
      "Protected study material PDF unlocked immediately after Admin verifies your ₹1 UPI UTR.",
    priceInr: 1,
    compareAtPriceInr: 499,
    badge: "₹1 Test",
    isFeatured: true,
    language: "Hindi + English",
    level: "All Levels",
    durationLabel: "PDF Study Material",
    outcomes: [
      "Test ₹1 UPI QR payment & UTR submission",
      "Test Admin Approve & Unlock flow",
      "Download protected PDF via secure link",
    ],
    includes: [
      "Protected Study Material PDF (23.8 MB)",
      "Instant access after UTR verification",
    ],
    reviews: [],
    faqs: [],
  },
];

export const TESTIMONIALS = [
  {
    id: "t-1",
    name: "Arjun Mehta",
    location: "Ahmedabad, GJ",
    role: "Part-time Trader (IT Engineer)",
    quote:
      "Before ProFx Raja, I used to take 8–10 random trades a day. After learning Inducement and Killzone timing, I take 1–2 planned setups max and my risk is always capped at 0.5%.",
    course: "SMC & ICT Mastery",
  },
  {
    id: "t-2",
    name: "Priya Sharma",
    location: "New Delhi",
    role: "Full-time Price Action Student",
    quote:
      "The Hinglish teaching style makes complex ICT concepts super easy to grasp. No false promises—just pure chart logic and discipline.",
    course: "Complete Trader Bundle",
  },
  {
    id: "t-3",
    name: "Rohan Kulkarni",
    location: "Pune, MH",
    role: "XAUUSD Intraday Trader",
    quote:
      "The TradingView Killzone & FVG indicator saved me so much time before London open. Worth every rupee.",
    course: "Liquidity & Killzone Suite",
  },
  {
    id: "t-4",
    name: "Karanveer Gill",
    location: "Chandigarh",
    role: "Mentorship Student",
    quote:
      "In our 1:1 journal audit, Raja bhai pointed out my revenge trading pattern after 1st SL. Fixing that single habit changed my monthly equity curve stability.",
    course: "1:1 Mentorship",
  },
];

export const GENERAL_FAQS = [
  {
    q: "Do you provide guaranteed profits or trading signals?",
    a: "No. ProFx Raja is strictly an educational platform. We teach market structure, Smart Money Concepts, and risk management. Trading involves substantial risk of loss and no returns are ever guaranteed.",
  },
  {
    q: "What language are the courses taught in?",
    a: "Most courses and mentorship sessions are taught in a clear Hindi + English (Hinglish) mix, with clean English terms on charts so every Indian trader can follow comfortably.",
  },
  {
    q: "How do I get access after paying via UPI / Card?",
    a: "Access to video courses and PDFs is unlocked automatically within seconds of payment verification. TradingView invite-only indicators are activated within 2–6 hours after verifying your TradingView username.",
  },
  {
    q: "Can I watch lessons on my mobile phone?",
    a: "Yes! Our platform is mobile-first and works smoothly on Android and iOS browsers. Note that each account is limited to 2 active devices to prevent piracy.",
  },
  {
    q: "What is your refund policy?",
    a: "Because digital courses, downloadable PDFs, and invite-only indicator scripts grant immediate intellectual property access, purchases are generally non-refundable unless there is a verified technical issue we cannot resolve. Please review our full Refund Policy before buying.",
  },
];

export const BLOG_POSTS = [
  {
    slug: "htf-to-ltf-smc-analysis-guide",
    title: "HTF to LTF Analysis: How to Align 4H Bias with 15M Entries",
    excerpt:
      "Stop getting stopped out by counter-trend 1-minute noise. Here is the exact top-down mapping checklist used in our XAUUSD series.",
    category: "SMC & Structure",
    readTime: "6 min read",
    date: "Dec 10, 2026",
    content: [
      "Most retail traders lose money not because their entry model is broken, but because they trade a 5-minute Order Block directly against a 4-hour institutional expansion.",
      "Step 1: Start on the Daily and 4H chart. Mark the most recent confirmed Break of Structure (BOS) and identify where the next major liquidity pool (PDH/PDL or equal highs/lows) sits.",
      "Step 2: Wait for price to reach a 4H Point of Interest (POI) — either an unmitigated Order Block or a clean Fair Value Gap after sweeping Inducement (IDM).",
      "Step 3: Drop to the 15M or 5M timeframe only when price is inside your HTF POI. Look for a Change of Character (CHoCH) with displacement before planning your risk.",
      "Educational Disclaimer: This article is for educational purposes only and does not constitute financial or investment advice.",
    ],
  },
  {
    slug: "why-inducement-idm-is-critical-in-smart-money-concepts",
    title: "Why Inducement (IDM) Saves You From Early SMC Entries",
    excerpt:
      "Ever marked a textbook Order Block only to watch price smash right through it and reverse from the zone below? You forgot Inducement.",
    category: "Liquidity",
    readTime: "5 min read",
    date: "Nov 28, 2026",
    content: [
      "An Order Block without liquidity resting above/below it is often just liquidity itself. Smart money needs resting stop-losses to fill large institutional orders.",
      "Before entering at any POI, ask one question: 'Where is the Inducement?' If the market hasn't swept a recent minor swing high/low (IDM) into your zone, stay patient and wait.",
      "Patience is a measurable edge. Skipping low-probability setups protects your capital for the A+ London and New York Killzone moves.",
    ],
  },
  {
    slug: "risk-management-rules-for-indian-traders",
    title: "The 1% Risk Rule: How to Survive 10 Losses in a Row",
    excerpt:
      "Strategy gives you setups; risk management keeps you in the game. Learn how position sizing mathematically protects your trading account.",
    category: "Risk Management",
    readTime: "4 min read",
    date: "Nov 14, 2026",
    content: [
      "If you risk 10% per trade, 5 consecutive losses wipe out nearly half your account — requiring an almost 100% gain just to break even.",
      "By capping risk at 0.5% to 1% per trade, even a 10-trade losing streak leaves you with 90%+ of your capital intact, keeping your psychology calm.",
      "Always define your Stop Loss first, then calculate your lot size — never the other way around.",
    ],
  },
];

export const FREE_RESOURCES = [
  {
    id: "res-1",
    title: "SMC & ICT Entry Model Checklist (PDF)",
    description: "1-page printable & mobile-friendly checklist covering HTF Bias, IDM, CHoCH, POI, and Risk rules.",
    format: "PDF • 1.2 MB",
  },
  {
    id: "res-2",
    title: "IST Killzones & Gold Volatility Cheat Sheet",
    description: "Exact Indian Standard Time (IST) windows for Asian, London, and New York sessions.",
    format: "PDF • 850 KB",
  },
  {
    id: "res-3",
    title: "ProFx Trade Journal & R:R Tracker",
    description: "Clean Google Sheets / Excel template to log setups, emotions, and win-rate metrics.",
    format: "Spreadsheet Template",
  },
];
