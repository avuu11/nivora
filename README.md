# NIVORA — The World of Possibilities

> *"Every opportunity has a beginning. Let yours start here."*

**NIVORA** is an independent, intelligent Indian government scheme discovery and preliminary eligibility platform. It brings Central and State Government initiatives together with transparent rule-based matching, multilingual AI guidance (**NOVA**), printable **Document Compass** checklists, personal dashboards, and a role-protected editorial governance studio (**NIVORA Studio**).

> **Important Disclaimer:** NIVORA is an independent informational platform and is **not** an official government website. Final eligibility, benefit amounts, and application approvals are determined solely by the respective government ministries, departments, and official portals.

---

## Brand Identity

| Token | Hex | Usage |
| --- | --- | --- |
| Deep Plum | `#30213D` | Headlines, navigation, primary buttons |
| Dreamy Lilac | `#E9DDF3` | Hero & feature washes |
| Baby Pink | `#F8E6EF` | Soft panels & accents |
| Muted Orchid | `#B99ACB` | Interactive accents & focus borders |
| Misty Lavender | `#C9B8D8` | Hairline borders & subtle gradients |
| Pearl White | `#FFF9FC` | Primary background canvas |
| Dusty Rose | `#A66F91` | Editorial highlights & secondary accents |
| Blush Mauve | `#E5C9D9` | Structural hairline dividers |

Typography pairs **Space Grotesk** (display & UI headings), **Inter** (body prose), and **Cormorant Garamond** (editorial italic statements).

---

## Architecture & Tech Stack

This workspace runs a unified full-stack **Node.js / TypeScript** server ready for deployment and future **Flutter Android** API integration:

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, Axios, Framer Motion (respects `prefers-reduced-motion`), Lucide React.
- **Backend:** Express (`server.ts`) serving REST APIs under `/api/*` and mounting Vite middleware in development.
- **Database:** Cloud SQL for **PostgreSQL** managed via **Drizzle ORM** (`src/db/schema.ts`).
- **Authentication & RBAC:** Firebase Authentication (Google Sign-In popup on web) verified cryptographically on every protected server route via `firebase-admin`.
- **AI Companion (NOVA):** Server-side **Gemini** integration (`@google/genai` Interactions API in `src/server/gemini.ts`) using Retrieval-Augmented Generation (RAG) over indexed PostgreSQL scheme records before composing multilingual responses.

> Note: If integrating with a separate Python/FastAPI/SQLAlchemy/pgvector backend later, the clean REST contract below maps 1-to-1 to FastAPI routers and Pydantic schemas.

---

## Project Structure

```text
├── server.ts                    # Express server + REST APIs + Vite dev middleware
├── src/
│   ├── db/
│   │   ├── schema.ts            # Drizzle PostgreSQL tables & JSONB types
│   │   ├── drizzle.config.ts    # Drizzle Kit configuration (SQL_* env vars)
│   │   ├── index.ts             # Lazy pg.Pool Object Method connection
│   │   ├── users.ts             # Atomic user upsert & admin role enforcement
│   │   └── seed.ts              # Idempotent seed runner for schemes/categories
│   ├── lib/
│   │   ├── firebase.ts          # Client Firebase Auth helper
│   │   ├── firebase-admin.ts    # Server Firebase ID token verifier
│   │   └── api.ts               # Axios client attaching short-lived ID tokens
│   ├── middleware/
│   │   └── auth.ts              # requireAuth, optionalAuth, requireAdmin
│   ├── server/
│   │   └── gemini.ts            # NOVA RAG retrieval & Gemini Interactions client
│   ├── shared/
│   │   ├── constants.ts         # States, brackets, languages, asset URLs
│   │   ├── eligibility.ts       # Deterministic rule-based Match engine
│   │   ├── i18n.ts              # UI dictionary for 8 Indian languages
│   │   └── seedData.ts          # Curated Central & State schemes + official URLs
│   ├── context/
│   │   └── NivoraContext.tsx    # Auth, language, catalog & saved state provider
│   ├── components/              # Logo, Navbar, Footer, CategoryArt, SchemeCard
│   └── pages/                   # Home, Discover, SchemeDetail, Match, Nova,
│                                # Documents, Space, AdminStudio, About
└── firebase-applet-config.json  # Client Firebase web configuration
```

---

## REST API Surface (Web & Future Flutter Android Ready)

### Public Discovery & Matching
- `GET /api/health` — Service health probe.
- `GET /api/meta` — Categories, departments, and live indexed directory counts.
- `GET /api/schemes` — Queryable directory (`q`, `category`, `level`, `state`, `department`, `occupation`, `education`, `maxIncome`, `status`).
- `GET /api/schemes/:slug` — Full 9-section scheme record plus related schemes.
- `POST /api/match` — Deterministic preliminary eligibility evaluation returning `potential`, `needs_info`, and `unlikely` groups with per-rule explanations.
- `POST /api/nova/chat` — RAG-grounded conversational AI endpoint supporting 8 languages (`en`, `hi`, `kn`, `ta`, `te`, `ml`, `mr`, `bn`).
- `POST /api/feedback` — Citizen correction/suggestion submission.

### Authenticated Citizen Space (`Authorization: Bearer <Firebase ID Token>`)
- `GET /api/me` & `PATCH /api/me` — Profile, recommendations, saved items, searches, assessments, NOVA history, and notifications.
- `DELETE /api/account` — Permanently removes the user's profile and all personal records (cascading delete).
- `GET /api/saved`, `POST /api/saved/:slug`, `DELETE /api/saved/:slug` — Saved opportunities.
- `GET /api/checklists/:slug` & `PUT /api/checklists/:slug` — Synced Document Compass checklists (no identity documents uploaded).
- `GET /api/conversations`, `GET /api/conversations/:id`, `DELETE /api/conversations/:id` — NOVA conversation history.
- `PATCH /api/notifications/:id/read` — Mark notification read.

### NIVORA Studio Admin (`requireAdmin` RBAC)
- `GET /api/admin/overview` — Analytics, all schemes (published & drafts), departments, feedback queue, and audit logs.
- `POST /api/admin/schemes` — Create scheme (validated via Zod + safe URL checks + audit log).
- `PUT /api/admin/schemes/:id` — Edit scheme & verification metadata (logged to audit history).
- `PATCH /api/admin/schemes/:id/publish` — Publish or unpublish workflow.
- `DELETE /api/admin/schemes/:id` — Remove scheme record (logged).
- `PATCH /api/admin/feedback/:id` — Update feedback triage status (`open`, `reviewed`, `resolved`).

---

## Setup & Environment Variables

1. Install dependencies:
   ```bash
   npm install
   ```
2. Ensure the runtime environment defines:
   - `GEMINI_API_KEY` (server-side only, never exposed to client bundles)
   - `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` (PostgreSQL connection via Cloud SQL)
   - `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` (schema push via `drizzle-kit`)
   - Optional: `INITIAL_ADMIN_EMAIL` (defaults to the verified owner email; public clients cannot self-assign admin privileges)
3. Push the Drizzle schema:
   ```bash
   npx drizzle-kit push --config=src/db/drizzle.config.ts --force
   ```
4. Start the development or production server:
   ```bash
   npm run dev     # runs tsx server.ts on port 3000
   npm run build   # compiles frontend bundle to dist/
   npm run start   # serves production build + APIs on port 3000
   ```

---

## Government Data Verification Policy

- Every indexed scheme carries an **official source name**, **last verified date**, **government department**, **cycle status**, and a validated `https://` official portal link.
- Schemes are cross-referenced against [myScheme](https://www.myscheme.gov.in/), the [National Portal of India](https://www.india.gov.in/), the [National Scholarship Portal](https://scholarships.gov.in/), and relevant Central/State ministry portals.
- Records marked `isDemoRecord: true` are sample indexed entries provided for preview and must always be re-checked against the latest active government circular before applying.
- **Document Compass** intentionally stores only checkbox states — never actual Aadhaar scans, PAN cards, income certificates, or sensitive identity numbers.

---

## Security Highlights

- All Gemini API calls run exclusively server-side through Express.
- All PostgreSQL queries use parameterized Drizzle ORM builders.
- Public clients cannot pass or modify `role`; administrator access is assigned strictly server-side.
- Official portal URLs are validated to allow only `http:` and `https:` schemes.
- Short-lived Firebase ID tokens are retrieved on demand and never persisted in `localStorage`.
