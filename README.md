# Flaex Clipper

**Save any AI tool you discover. Help Flaex surface what the AI community actually wants.**

Flaex AI Tool Clipper is the official Chrome extension for [Flaex.ai](https://www.flaex.ai) — the high-performance AI tools directory and event platform.

It transforms ordinary web browsing into a **community-powered curation engine**, a source of real market signals, and a direct pipeline for founders to discover genuine demand for their products.

---

## Concept

Even if an AI/SaaS tool is **not yet listed** on Flaex, users can save it as a favorite. Every save creates a community demand signal:

- 1 save = weak signal
- 10 saves = interesting
- 25 saves = priority
- 50 saves = strong lead for outreach
- 100+ saves = clear community demand

When multiple users clip the same unlisted site, Flaex gains credible proof to contact the project:

> “56 Flaex users have already saved your site. People in our AI tools community are already interested in your product. Claim your free listing and turn that interest into visibility.”

This is not cold outreach. It is **organic, proof-based demand**.

---

## Value Proposition

### For Users
- Save every interesting AI or SaaS tool you discover while browsing
- Organize them into personal collections (Favorites, Tools to try, Marketing stack, AI agents, Design tools, Dev tools, Research tools, Competitors, Inspiration, or custom collections)
- Get enriched data when the tool is listed (rating, pricing, alternatives, reviews)
- Be notified when a privately saved tool becomes publicly listed
- Build and compare your personal stacks directly from the browser

### For Flaex
- Real-time visibility into which tools the community is actually discovering and demanding
- High-quality, intent-rich data for:
  - New listings (free and paid)
  - SEO opportunities
  - Category trends
  - Founder lead generation
  - Boost/Growth/Premium upsells

### For AI/SaaS Projects
Founders receive a high-trust message based on aggregated community action rather than a sales pitch. The goal is to convert organic interest into a complete, visible listing (with optional paid visibility tiers).

---

## User Flow

### Case 1 — Tool Already Listed on Flaex
The extension shows:
- Project name, logo, category, Flaex rating, number of saves
- Short description and pricing (when available)
- Status badge: **Listed on Flaex**
- Primary action: **Save to my Flaex**
- Secondary actions: Open Flaex profile, Add to collection

Users can immediately add the tool to any of their collections.

### Case 2 — Tool Not Listed Yet
The extension still captures value:
- Detected name + URL + tagline + meta description
- AI-generated short description + probable category + tags (from V0.2)
- Status: **Not listed yet**
- Actions:
  - **Save anyway** → Tool is saved privately in the user’s dashboard with the note:  
    *“Saved privately. This tool is not listed on Flaex yet.”*
  - **Suggest to Flaex**
  - **Notify me when listed**

Every save increments the internal signal counter for that domain.

---

## Community Signal & Admin Dashboard (Flaex side)

Flaex maintains a **Community Saved Tools** section (admin-only) showing all unlisted tools that have been clipped, sorted by demand.

**Key columns include:**
- Tool name / URL / Detected category
- Number of saves + unique users
- First saved / Last saved / Growth trend
- AI scores (Community Demand, Listing Quality, SEO Opportunity, Monetization Potential, Contactability…)
- Contact found? / Outreach status
- Suggested action

**Possible statuses:** New signal, Watching, Ready to review, Ready to contact, Contacted, Claimed by founder, Listed free, Listed paid, Rejected, Duplicate, Low quality.

The system supports triage actions such as “Create draft listing”, “Generate outreach”, and “Mark as contacted”.

---

## Privacy & Anti-Abuse

- **Users are never exposed.** Outreach always uses aggregated numbers (“56 users saved your site”).
- No individual identities, emails, or browsing histories are shared with founders.
- Duplicate protection by domain + rate limiting per user.
- Quality scoring + moderation before any public action.
- Protection against adult/scam/malware domains.
- Clear separation between private user saves and public listings.

---

## Data Collected

**Page data (publicly visible on the site):**
- URL, domain, title, meta description, H1, favicon
- Light screenshot (future)
- Detected pricing hints, public social links, contact emails
- Estimated category & tags

**User data:**
- Authenticated user ID
- Chosen collection(s), personal notes/tags
- Timestamp, favorite status, “notify me” preference

**Aggregated signals (never personal):**
- Total saves, unique users, velocity
- Conversion rates (signal → listing → paid plan)
- Click-throughs back to the original site

---

## MVP Slices (Recommended)

### V0.1 — Ship the core loop fast
- Primary “Save current website” action (popup + ideally context menu)
- Extract URL, title, meta description, favicon
- Check if already listed on Flaex
- Persist save to the authenticated user’s account
- Create an `unlisted_tool_signal` when the tool is unknown
- Basic “My Saved Tools” view on Flaex (listed vs unlisted filters, collections)
- Admin view with save counts + manual outreach generation

### V0.2
- AI-powered category detection + short description
- Duplicate detection logic
- “Create draft listing” flow from admin signal
- User notifications when a saved unlisted tool goes live

### V0.3
- Rich popup UI (distinct states for listed vs unlisted per the spec)
- Automated founder outreach suggestions
- “Claim your listing” public flow for founders
- Community Demand Score + “Trending Clipped Tools” surface
- “Notify me when listed” fully working

Future (V1.5 / V2): public collections, leaderboards, founder dashboards, CSV export, deeper AI enrichment, widget “Most clipped this week”, newsletter integration, etc.

---

## Architecture (High Level)

**Chrome Extension**
- Popup (main interaction surface)
- Optional side panel for power users
- Content script (light extraction of visible page data)
- Background service worker
- Auth via existing Flaex account
- REST / Convex calls to Flaex backend

**Proposed Flaex API surface**
- `POST /api/clipper/save`
- `GET /api/clipper/check-url`
- `POST /api/clipper/suggest`
- `GET /api/user/saved-tools`
- Admin endpoints for signals, draft creation, outreach queue

**Core data models**
- `saved_tools`
- `unlisted_tool_signals` + `tool_signal_events`
- `tool_collections`
- Links to main `tools`, `users`, `outreach_queue`, `listing_claims`

---

## Installation (Developer Mode)

Because we are building toward the full vision, install locally:

1. Clone the repository:
   ```bash
   git clone https://github.com/Steven-U/flaex-chrome-extension.git
   cd flaex-chrome-extension
   ```

2. In Chrome, go to `chrome://extensions/`.

3. Enable **Developer mode** (top right).

4. Click **Load unpacked** and select the `flaex-chrome-extension` folder.

5. Pin the extension for easy access.

**Note:** Full save-to-account and signal features require a connected Flaex production instance with the corresponding clipper API routes and authentication enabled.

---

## Packaging for the Chrome Web Store

1. Make sure the `icons/` folder contains properly sized assets:
   - `icon-16.png`
   - `icon-48.png`
   - `icon-128.png`

2. Run the package script:
   ```bash
   npm run package
   # (or pnpm/yarn equivalent)
   ```

3. The generated `flaex-companion.zip` (rename to `flaex-clipper.zip` for store submission) can be uploaded to the [Chrome Web Store Developer Console](https://chrome.google.com/webstore/devconsole).

---

## Current State of the Codebase

The files in this repository still contain the legacy “Flaex Companion” badge + vibe-check popup implementation.

The README and product direction have been updated to the **Flaex Clipper** spec. Future development should align the popup, badge, and background logic with the flows described above (primary save action, listed/unlisted differentiation, collection support, and clean signal generation).

---

## Positioning Lines

- **Primary tagline:** Save any AI tool you discover. Help Flaex surface what the AI community actually wants.
- **Business angle:** Turn every saved AI tool into a market signal.
- **Founder angle:** Your product might already be saved by Flaex users. Claim your listing and turn interest into visibility.

---

## Contributing

Flaex Clipper is a strategic growth feature. It powers the transition from static directory to living event platform and community intelligence system.

Please open issues or PRs that stay true to the privacy, quality, and signal principles outlined in this document.

Main site: [flaex.ai](https://www.flaex.ai)  
Arena & Tournaments: [flaex.ai/arena](https://www.flaex.ai/arena)  
Detective / AI Build Stack: [flaex.ai/ai-build-stack](https://www.flaex.ai/ai-build-stack)

---

*This document is the canonical reference for the Flaex Clipper product. It is derived from the detailed Mini Spec (June 2026).*
