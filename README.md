# RK Stone Exports

A mobile-first natural stone catalogue for buyers in India and abroad. A buyer can compare limestone finishes, estimate quantities and prepare a WhatsApp enquiry with several items. Staff can update the catalogue, manage access and see which products attract enquiries.

**Status** - The public catalogue is a static Next.js export. The current single-page experience uses six mobile tabs, URL filters and full-screen stone pages. The route table, CMS, admin roles, analytics and publishing workflows below describe the roadmap. There is no checkout or payment flow.

### Static preview notes

- Open RK-Stone-Mobile.html for the phone preview or RK-Stone-Preview.html for the responsive version. The map requires internet access.
- The factory gallery uses four labelled illustrative images. Only the owner or an authorized CMS editor can publish replacements in the future. Public uploads are disabled.
- Stones shows one card per colour. Swipe or use the arrow keys on a photo to browse its available finishes. Selecting a finish shows only matching colours and keeps each photo on that finish. The floating Filters button appears after scrolling past the filters in multi-result lists. The full-screen viewer opens on the displayed finish and offers the full sample and two detail crops.
- The mobile tabs are Home, Stones, Gallery, Finishes, Estimate and Quote. The Quote tab opens the enquiry form directly. The header cart still shows the quote list. Gallery remembers the large or compact layout on the device.

### Project and finish samples

- Add each project image to `public/projects/` and register its path, title, colour, finish and illustration status once in `lib/projects.ts`. The Gallery, stone carousel and estimator use that record. Invalid pairings are omitted. The carousel shows the selected finish first and labels other finishes of the same stone.
- Edit `stones[].available` in `lib/catalogue.ts` to change the supported combinations. The special pairings are provisional. Confirm them with the owner before launch. Store each square sample at the WebP path returned by `photo()`. Update `isIllustration()` when substituting verified photography.
- The nine project illustrations and the Tumbled and special finish illustrations are generated examples. Replace them with approved photographs before public launch. Rebuild the export after changes. The static preview has no admin upload endpoint.

### Run the static catalogue

- Run `npm ci` and `npm run dev` to work on the site.
- Run `npm run build` to generate `out/`. Serve the entire directory at a web root. For a local preview, `npm start` uses Python 3 at http://127.0.0.1:3000.
- Production builds generate 192 px WebP swatches in `public/thumbs/` from the catalogue before Next.js exports the site. Keep the originals in `public/stone/` in Git. Development and failed thumbnail requests use the originals.
- Vercel runs `npm run build` and publishes the entire `out/` folder, including the revisioned asset worker. On other hosts, serve the export at the origin root over HTTPS and serve `/sw.js` as JavaScript with `Cache-Control: no-cache`. The worker caches public images, fonts, CSS and scripts. It skips HTML, enquiries, maps and the catalogue PDF.
- Edit [catalogue data](lib/catalogue.ts) for products, sizes, finishes and enquiry destinations. The images in [public/stone](public/stone) come from the supplied prototype and logos. The hero is a composite using the sample textures.
- The static site requires no Supabase credentials. The session proxy is parked in `lib/supabase/inactive-proxy.ts` for the CMS phase. Remove static export mode before enabling server-dependent routes.
- The current UI uses native controls adapted from the prototype, Tailwind preflight, CSS tokens, Lucide React, GSAP and Lenis. Complete the component-library migration when the prescribed packages are available. The display and interface fonts load locally from [app/fonts](app/fonts) through Next.js. See the [font licenses](public/font-licenses.txt).

## Source material and migration

| Source | How to use it |
| --- | --- |
| [19-page catalogue](<assets/RK_Stone_Exports_Catalogue_19_Pages (1).pdf>) | Pages 1–5 cover the brand, finishes, services and colours. Pages 6–8 define availability and dimensions. Pages 9–18 show samples. Page 19 lists contacts. |
| [Interactive prototype](<assets/RK Stone Exports.html>) | Preserve browsing, finish comparisons, the quote tray, quantity planner, draft preview and fallback actions. Replace inline images, hard-coded arrays, custom animation loops and single-page view switching with CMS data, optimized media and linkable Next.js routes. |
| [DESIGN.md](DESIGN.md) | Locked visual and interaction rules for both public and admin screens. Use its tokens, components, page recipes and acceptance checks. Follow section 18 for exceptions. |
| [Gold logo](assets/rkstones-gold.png) | Use the transparent gold mark for both themes. The header and footer share [the navigation PNG](public/stone/rkstones-gold.png). The [browser icon](app/icon.png) uses the same mark. |

### Initial catalogue

Model each limestone colour as a product and its available finishes as variants. The PDF and prototype agree on **five colours and 19 standard combinations**. Keep availability editable per product. A finish being listed globally does not imply that every stone supports it.

| Finish | Available limestone colours | Combinations | Photos in prototype |
| --- | --- | ---: | ---: |
| Natural | Grey, Green, Yellow, Chocolate, Black | 5 | 5 |
| Leather | Grey, Green, Yellow, Chocolate, Black | 5 | 5 |
| Satin | Grey, Green, Yellow, Chocolate, Black | 5 | 5 |
| Polished | Grey, Green | 2 | 2 |
| Tumbled | Grey, Yellow | 2 | 0 |

The PDF is image-based. Its 17 labelled samples match the coverage of the embedded product images. Obtain original photography, especially **Tumbled Grey and Tumbled Yellow**. Leave missing variants available for enquiry with an explicit photo-unavailable state. Never substitute another finish. Avoid loading the 29.6 MB PDF during page visits.

- **Dimensions** — Thickness range 20–30 mm. The four nominal sizes are 2′ × 2′, 2′ × 1½′, 2′ × 3′ and 2′ × 4′. Preserve the original units for calculations. Display metric first with imperial equivalents in brackets. Support custom dimensions, precision cutting and calibration.
- **Special finishes on request** — Lapothra, Shot Blasted, Tumbled + Leather, Shot Blasted + Leather, Satin + Shot Blasted + Re-Leather, and Tumbled + Leather + Shot Blasted + Re-Leather. Ask staff to confirm colour compatibility.
- **Cobbles and pavers** — Natural or Tumbled, with hand-cut or machine-cut edges. Allow a direct enquiry without requiring a slab size.
- **Contact** - Chandra Mohan Kalva, RK Stone Exports, Chengole, Tandur, Telangana 501141, India. Phone +91 9848128577, email rkstoneexports@gmail.com, GSTIN 36ANTPK9528M3ZY. The embedded Google map searches for the area by address. Confirm the exact entrance pin before using it for directions.

## Buyer experience

Keep the primary navigation to Collections, Projects, Export process, About and Contact. Make every published stone reachable within three clicks. Use one primary **Request a quote** action per viewport. Keep finishes and the planner accessible from product and quote screens.

| Proposed route | Buyer task |
| --- | --- |
| `/` | See a real stone hero, browse collections, discover up to four featured products, then review applications, export steps and verified trust information. |
| `/collections` and `/collections/[slug]` | Browse categories and filter by stone type, colour, finish and application. Store filters in the URL. Restore filters and scroll position on Back. Offer Clear filters on empty results. |
| `/stones/[slug]` | Inspect the gallery, zoom texture, switch compatible finishes, check sizes and applications, estimate pieces and add the selected variant. Link directly to a finish through the URL. |
| `/projects`, `/export-process`, `/about` | Show approved project photos and explain sourcing, processing, quality checks, packing and shipping. Hide unpublished sections and links. |
| `/quote` | Edit the selection, add project details, preview the message and open WhatsApp. Support a general enquiry without a selected product. |
| `/contact` and `/privacy` | Show contact options, location, privacy information and tracking preferences. Include verified business details in the footer. |

### Quantity planner

Accept positive area in m² or ft² and 0–50% extra for cuts and breakage, matching the prototype. Convert to a common unit, then round up once.

```text
pieces = ceil(area × (1 + wastePercent / 100) / pieceArea)
```

For 100 ft² with 10% extra and 2′ × 2′ pieces, the estimate is **28 pieces**. Show the input area, size, allowance and result together. Recalculate after edits. For custom sizes require both dimensions or omit the estimate. Explain that gaps are excluded and staff must confirm quantities.

### WhatsApp quote flow

1. Preselect the current product and finish. Let buyers add multiple items, including the same variant in different sizes. Merge only identical selections. Allow edits, removal and clearing from a mobile quote tray.
2. Remember item IDs and quantities locally across refreshes. Recheck availability before handoff and identify changed items. Keep personal details in memory by default and preserve form input on validation errors.
3. Follow DESIGN.md section 10. Require name, email, country and message. Allow company, phone, delivery city or port, dimensions, thickness, quantity and notes. The prototype has fewer fields. Confirm any reduction through the design review process.
4. Show a readable preview. Include one line per item with finish, size, thickness, area or pieces where known, and a shareable product link. Include the buyer's contact details and destination once.
5. Open `https://wa.me/<international-digits>?text=<encoded-draft>` from a user action. Encode the complete draft once. Keep **Copy message** and **Email** available for long drafts, unavailable apps or blocked navigation.
6. Tell the buyer to review and send in WhatsApp. Keep the draft available on return. A handoff click cannot confirm delivery, a sale or even that the buyer pressed Send. Do not store enquiry text or create a CMS lead by default.

Example draft with fictional buyer details

```text
Hello RK Stone Exports, please quote for the following items.
1. Grey Limestone, Polished, 2′ × 2′, 20 mm, 28 pieces (estimated)
2. Yellow Limestone, Tumbled, custom size, 40 m²
Delivery to Hyderabad, India
Please confirm availability, packing, freight and dispatch time.
Anita Rao | anita@example.com
```

## CMS and administrator access

Use Supabase Auth, Postgres and Storage with the existing Next.js App Router project. The following two-role model is proposed so one designated administrator can invite multiple colleagues.

| Capability | Admin | Owner |
| --- | :---: | :---: |
| View analytics and manage catalogue, media and page content | Yes | Yes |
| Preview, publish, reorder, unpublish and archive | Yes | Yes |
| Change WhatsApp destination and business contact settings | No | Yes |
| Invite, resend, revoke, disable or change administrator roles | No | Yes |

Bootstrap the first owner through a controlled setup step. Use invite-only access, expiring invitations, sign-in, password recovery and sign-out. Prevent removing or demoting the last active owner. Enforce active membership on every protected read and mutation, including media operations. Session refresh alone grants no CMS access. Check permissions on the server and use row-level policies for database and storage access. Keep privileged invitation credentials server-only.

### Editing workflow

- **Dashboard** — Surface draft changes, missing photos, popular products and quote activity. Link directly to the affected records.
- **Catalogue** — Create categories, products, finishes and variants from a phone. Edit names, slugs, descriptions, origin, colour, thickness, slab and tile sizes, applications and sort order. Prevent duplicate variants and require reassignment before deleting a populated category.
- **Media** — Upload from a phone, validate type and size, preview crops, choose a cover, reorder, replace and write alt text. Warn before removing referenced files. Keep draft uploads private. Request real slab, texture, finish and installed-project photos at least 2400 px wide.
- **Content** — Manage hero copy, featured stones, services, projects, about text, export steps, contact details and SEO fields. Use structured fields so edits preserve the approved layout. Only publish technical measurements with a test source.
- **Publishing** — Save drafts separately from live content, preview privately, validate required fields, publish and refresh affected pages without redeploying. Preserve the last published version on failure. Record actor, time, action and record ID. Support restoring a previous revision.

### Proposed data model

| Records | Purpose and relationships |
| --- | --- |
| `categories`, `products`, `finishes`, `variants`, `sizes` | Stable IDs, unique public slugs, category membership, valid product–finish pairs and supported dimensions. Separate on-request options from confirmed combinations. |
| `media`, `product_media` | Storage path, dimensions, alt text, cover flag and order. Associate photos with the correct product or variant. |
| `pages`, `projects`, `site_settings`, `revisions` | Editable sections, contact destinations, SEO, draft and published versions. |
| `admin_memberships`, `invitations`, `audit_log` | Auth user ID, role, status, invitation lifecycle and privileged action history. |
| `analytics_events`, `daily_metrics` | Short-lived consented events and aggregate reporting. Restrict reporting to active admins. |

## Analytics

The dashboard should answer **where buyers come from, what they inspect and how often they open WhatsApp**. Offer 7-day, 30-day and custom ranges, comparison with the preceding period, and filters for country, device, OS, source and product.

| Report | Measurements |
| --- | --- |
| Traffic | Page views, sessions, landing pages, referring domains and approved campaign tags |
| Audience | Mobile, tablet and desktop shares, operating system and browser family, with an Unknown bucket |
| Geography | Ranked countries, regions and approximate cities where available, with counts and percentage shares |
| Catalogue | Product views, finish selections, filter usage, empty results and planner use |
| Enquiries | Sessions with an item added, quote previewed, WhatsApp clicked, email clicked or draft copied |
| Performance | Mobile LCP, INP and CLS by page type when sufficient samples exist |

Calculate the WhatsApp handoff rate as sessions with at least one WhatsApp click divided by all measured public sessions in the period. Count repeated taps once per session for this rate. Show raw counts alongside percentages and display “No data” for an empty denominator. Keep direct enquiries separate from the product funnel.

Ask consent before non-essential tracking. Prefer approximate location from trusted hosting metadata. Avoid GPS prompts, raw IP storage, fingerprinting, personal form fields, full URLs and message bodies. Explain that VPNs, consent choices and missing metadata affect coverage. Exclude admin traffic, previews and known bots. Validate and rate-limit events, aggregate daily and define retention before launch. Analytics failure must never delay browsing or WhatsApp.

## Design and performance

Follow [DESIGN.md](DESIGN.md) for the full specification. The prototype establishes behaviour. The design system controls the implementation.

- **Themes** - Use a single Warm Ivory or Obsidian background with gold accents. Follow the system until the visitor chooses a theme. Set headings in Bodoni Moda and body text and controls in Plus Jakarta Sans.
- **Liquid glass** — Use live blur for the header and overlays, soft tint for cards and panels, and control tint for chips and secondary buttons. Keep the quote action solid gold. Limit live blur to three visible layers, avoid nesting and provide opaque fallbacks.
- **Entry and feedback** - Play the [lion preloader](assets/lion-preloader.html) on full page loads and refreshes. The page rises behind the curved curtain. Escape skips the intro. Reduced motion uses a short fade. Keep navigation instant on subsequent tab changes. Use the 800 ms reveal token, 100 ms press response and 200 ms hover feedback. Respect reduced motion and transparency.
- **Components** — Use Tailwind v4 and CSS variables, shadcn/ui first, Aceternity UI second, lucide-animated icons, GSAP with ScrollTrigger and SplitText, and Lenis per the design guide. Use React Hook Form and Zod for forms. Limit showpiece effects to one per viewport and three per page. Most design dependencies still need installation.
- **Mobile accessibility** — Target WCAG 2.2 AA. Use 44 × 44 px minimum touch targets, labelled fields, keyboard navigation, visible focus, accessible dialogs, 4.5:1 body text contrast and usable layouts at 320 px and 200% zoom. Cover loading, empty, error, retry, disabled and success states.

| Mid-range phone target | Limit |
| --- | ---: |
| Largest Contentful Paint | ≤ 2.5 s |
| Interaction to Next Paint | ≤ 200 ms |
| Cumulative Layout Shift | ≤ 0.1 |
| Initial compressed JavaScript | ≤ 200 KB target |
| Hero image | ≤ 250 KB |

Server-render product information. Cache published content and invalidate affected product, collection and home pages on publish. Keep private previews and admin data outside public caches. Limit client JavaScript to interactive areas. Load CMS charts only in the CMS. Use next/font and responsive next/image AVIF/WebP images with reserved dimensions, a 4:5 mobile hero, 16:9 desktop hero and 4:5 cards. Defer offscreen galleries and expensive effects. Remove effects that exceed the budget.

Give each public page unique metadata, a canonical URL and social preview. Generate the sitemap from published records. Include Organization and Product structured data using verified facts. Exclude admin, private previews and quote drafts from indexing.

## Local development

Use Node.js 20.9 or newer and npm. From the repository root, install the locked dependencies with `npm ci`. Set the following in `.env.local` for Supabase access.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=<project-url>
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Keep local environment files out of version control. The current ignore rules cover `.env.local` but leave `.env` visible to Git. Review it before staging files.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the current app at [localhost:3000](http://localhost:3000) by default |
| `npm run typecheck` | Check TypeScript |
| `npm run build` | Produce a production build |
| `npm start` | Preview the static build with Python 3 |

Read [AGENTS.md](AGENTS.md) and the relevant installed guides under `node_modules/next/dist/docs/app/` before implementation. The repository does not yet include CMS migrations or a first-owner setup script.

## Delivery and verification

1. **Foundation** — Confirm branding, contacts, original photography and quote fields. Install the locked UI stack, set up both themes and prepare database migrations, permissions and seed data.
2. **Catalogue and enquiries** — Build public routes and the planner. Test all 19 combinations, including unavailable pairings, missing photos, mixed sizes, metric conversion, refresh, Back navigation and WhatsApp encoding on Android, iOS and desktop.
3. **CMS** — Verify a phone-based workflow from creating a category and uploading photos to publishing a product. Check that drafts stay private, changes appear without a rebuild, an owner can invite multiple admins and a disabled account loses access.
4. **Analytics and launch** — Verify consent refusal, unknown location, repeated clicks, empty reports and a failed analytics request. Confirm no personal data enters events. Test both themes at 320, 768, 1024 and 1440 px, reduced motion, keyboard access and the performance budgets on a real phone. Run typecheck and production build.

**Decisions before launch** — Confirm who receives owner access, whether all admins may invite colleagues, the final WhatsApp number and email, original Tumbled photography, the hosting provider's location coverage and analytics retention. Any change to the locked quote fields needs design approval.
