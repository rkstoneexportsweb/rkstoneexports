# RK Stone Exports: Design System (`design.md`)

**Status: LOCKED · v2.1.** This file is the single source of truth for every designer, developer and AI coding agent.

- **MUST / NEVER** are mandatory. **SHOULD** needs a written reason to skip.
- If something is not defined here, do not invent it. Propose a change (§18).
- If two rules conflict, the priority is: accessibility → performance → clarity → brand → motion.

---

## 1. Direction

**Luxury architectural minimalism: a premium natural stone house, not an online shop.**

1. **Stone is the hero.** Photography carries color and texture. The UI stays quiet.
2. **One focus per screen.** One headline, one primary action, one visual subject.
3. **Restraint is the luxury.** Gold is rare. Space is generous. Motion is calm.
4. **Enquiry is the goal.** Every page leads to "Request a quote" without shouting.

---

## 2. Locked stack

| Concern | Choice |
|---|---|
| Framework | Next.js (App Router) + TypeScript, strict mode |
| Styling | Tailwind CSS v4 + CSS variables |
| Base components | shadcn/ui |
| Expressive components | Aceternity UI |
| Icons | lucide-animated (installed through the shadcn CLI) |
| Scroll motion | GSAP + ScrollTrigger + SplitText, via `@gsap/react` |
| Smooth scroll | Lenis (`lenis` package) |
| Component motion | Motion, only as shipped inside library components |
| Themes | `next-themes`, **system by default**, with a saved manual override |
| Forms | shadcn Form + react-hook-form + zod |
| Images / fonts | `next/image`, `next/font` |

Pin exact versions in the lockfile. No second UI kit, icon set or animation library.

---

## 3. Components: library only

**NEVER build a UI component from scratch.**

**Selection order:** shadcn/ui → Aceternity UI → change this file to approve another source.

**Allowed:** composing library components, passing variants, styling with tokens, and layout wrappers that contain only grid, flex and spacing classes.
**Not allowed:** hand-written buttons, inputs, modals, dropdowns, carousels, tooltips or `div` elements with click handlers.

| Need | Component | Source |
|---|---|---|
| Header | Resizable Navbar | Aceternity |
| Mobile menu | Sheet | shadcn |
| Hero | Hero Parallax **or** one static image hero | Aceternity / composition |
| Collections overview | Bento Grid | Aceternity |
| Product grid | Card + Aspect Ratio | shadcn |
| Featured stones (max 4) | Focus Cards | Aceternity |
| Texture zoom | Lens | Aceternity |
| Finish comparison (polished / honed) | Compare | Aceternity |
| Gallery | Carousel + Dialog | shadcn |
| Filters | Toggle Group, Select; Sheet on mobile | shadcn |
| Specifications | Table | shadcn |
| Product detail sections | Tabs; Accordion on mobile | shadcn |
| Quote form | Form, Input, Textarea, Select, Button | shadcn |
| Feedback | Sonner (toast), Skeleton, Alert | shadcn |
| Wayfinding | Breadcrumb, Pagination | shadcn |

**Budget:** at most **one** showpiece Aceternity effect per viewport and **three** per page. Check each component's license before shipping, especially paid blocks.

---

## 4. Color (locked)

### 4.1 Tokens

```css
:root { /* Light: Warm Ivory */
  --background: #F8F6F0;
  --surface-2: #F0EDE5;
  --card: #FFFFFF;
  --popover: #FFFFFF;
  --foreground: #24231F;
  --card-foreground: #24231F;
  --popover-foreground: #24231F;
  --muted: #F0EDE5;
  --muted-foreground: #6B675E;
  --secondary: #F0EDE5;
  --secondary-foreground: #24231F;
  --accent: #F0EDE5;              /* shadcn hover surface, NOT gold */
  --accent-foreground: #24231F;
  --primary: #C69A50;             /* gold FILL only */
  --primary-hover: #B88A42;
  --primary-foreground: #24231F;
  --gold-text: #7A5626;           /* gold text, links, icons */
  --border: #E5E0D5;              /* decorative */
  --input: #8A8478;               /* form control outlines */
  --ring: #7A5626;
  --destructive: #A3362A;
  --success: #3F6B47;
}

.dark { /* Obsidian & Gold (dark appearance) */
  --background: #0B0B0A;
  --surface-2: #141412;
  --card: #1D1C19;
  --popover: #282722;
  --foreground: #F4F0E8;
  --card-foreground: #F4F0E8;
  --popover-foreground: #F4F0E8;
  --muted: #141412;
  --muted-foreground: #A5A096;
  --secondary: #1D1C19;
  --secondary-foreground: #F4F0E8;
  --accent: #1D1C19;
  --accent-foreground: #F4F0E8;
  --primary: #D6AD60;
  --primary-hover: #E5C47E;
  --primary-foreground: #0B0B0A;
  --gold-text: #D6AD60;
  --border: #302D27;
  --input: #746F65;
  --ring: #D6AD60;
  --destructive: #E5786A;
  --success: #8DBB93;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-surface-2: var(--surface-2);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-gold-text: var(--gold-text);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-destructive: var(--destructive);
  --color-success: var(--success);
}
```

### 4.2 The 60-30-10 rule

| Share | Role | Tokens |
|---|---|---|
| **60%** | Canvas | `background` |
| **30%** | Structure: sections, cards, panels, footer | `surface-2`, `card` |
| **10%** | Accent: CTA, active state, focus, key highlight | `primary`, `gold-text` |

Estimate the balance per viewport, excluding photos and text. Reserve gold fills for the primary action and active controls.

In dark mode, step up from canvas (#0B0B0A) through sections (#141412) and cards (#1D1C19) to floating panels (#282722). Keep shadows restrained so the surface tint carries the hierarchy.

### 4.3 When to use which

| Situation | Use |
|---|---|
| Page background | `background` |
| Alternate section | `surface-2` |
| Product card, form panel | `card` |
| Dialog, dropdown, sheet | `popover` + glass |
| Headings, body | `foreground` |
| Metadata, captions, helper text | `muted-foreground` |
| Primary CTA (one per viewport) | `primary` + `primary-foreground` |
| Secondary action | Button `outline` |
| Tertiary action | Button `ghost` or `link` |
| Gold text or icon | `gold-text` |
| Divider, card edge | `border` |
| Input, select, checkbox outline | `input` |

- **NEVER** use `#C69A50` as text on light backgrounds (contrast is only about 2.4:1).
- **NEVER** write raw hex, `rgb()` or Tailwind palette classes (`bg-zinc-900`) in components.
- **NEVER** tint, filter or recolor product photos. They look identical in both themes.
- Status is never shown by color alone: add an icon and text.

---

## 5. Typography (locked)

- Use **Bodoni Moda** at weight 500 for the wordmark, display headings, product names and key estimates. Reserve the matching italic for emphasis in the hero.
- Use **Plus Jakarta Sans** for the interface, body and navigation. Set paragraphs at 400, labels at 500 and actions at 600. The compact wordmark uses 650 for its small uppercase line.
- Load both families locally from `app/fonts` through `next/font/local` in the root layout. Apply `--font-display` and `--font-sans` to the whole site. Keep the font notices in `public/font-licenses.txt`.

### 5.1 Type scale: big headline, calm body, clear labels

| Token | Font | Desktop size / line | Mobile | Use |
|---|---|---|---|---|
| `display` | Serif | 42-80 / 1.08 | 34-64 / 1.09 | Home hero only |
| `h1` | Serif | 64 / 72 | 40 / 48 | Page title |
| `h2` | Serif | 48 / 56 | 32 / 40 | Section title |
| `h3` | Serif | 28 / 32 | 28 / 32 | Stone name, feature title |
| `title` | Sans 600 | 20 / 32 | 20 / 32 | Card and form titles |
| `body-lg` | Sans 400 | 18 / 32 | 16 / 24 | Intro paragraph |
| `body` | Sans 400 | 16 / 26 | 16 / 26 | Paragraphs |
| `label` | Sans 500 | 14 / 24 | 14 / 24 | Nav, buttons, field labels |
| `caption` | Sans 500 | 12 / 16 | 12 / 16 | Metadata only |

- One `h1` per page. Never skip heading levels.
- Keep the display face at 500. Use scale to distinguish section and card headings, 600 for actions or key values, 500 for labels and 400 for prose.
- Use tight heading leading (1.05–1.16) and tracking from -0.035em on display type to -0.015em on card titles. Keep paragraph tracking natural with 1.625 line height. Space short uppercase labels by 0.12em.
- Use foreground for headings, a softer foreground mix for introductions and muted foreground for supporting details. Maintain at least 4.5:1 for normal text.
- Keep labels and supporting copy 4–8px from the associated title. Allow 16–24px between groups and 32–48px before a separate grid.
- Line length: 45 to 75 characters (`max-w-[65ch]`).
- Sentence case everywhere. No long all-caps text.
- Left-align body text. Center only short hero or CTA copy.

---

## 6. Spacing and layout on a four-point grid

Use multiples of 4px for margins, padding and gaps. Start with 4, 8, 12, 16, 20, 24, 28 and 32px. Keep hairlines, optical alignment, safe areas and fluid sizing independent of the grid.

| Relationship | Desktop | Mobile |
|---|---|---|
| Label → input | 8 | 8 |
| Items inside a group | 16 | 16 |
| Card padding | 32 | 24 |
| Grid gap | 32 | 16 |
| Heading → grid | 48 | 32 |
| Section padding (top and bottom) | 128 | 64 |

**Rule of proximity:** space inside a group is always smaller than space between groups.

| Breakpoint | Columns | Side margin | Gutter |
|---|---|---|---|
| 0–767 | 4 | 16 | 16 |
| 768–1023 | 8 | 32 | 24 |
| 1024–1439 | 12 | 48 | 32 |
| 1440+ | 12 | 64 | 32 |

- Container max width: **1280px**. Full-bleed is for photography only.
- Product grid: 1 column → 2 at 768 → 3 at 1024.
- Image ratios: cards `4:5`, hero `16:9` (mobile `4:5`), texture detail `1:1`.
- **Radius:** controls `8`, cards `16`, dialogs and sheets `24`. Nested radius = outer radius − padding (minimum 8).
- Control height: `48`; compact `40`. Minimum touch target `44 × 44`.
- Z-index: base `0`, sticky `10`, header `20`, overlay `30`, dialog `40`, toast `50`.

---

## 7. Liquid glass

Use three layers for raised surfaces. A wide ambient shadow separates the surface from the page, a short contact shadow anchors it and a fine inset highlight defines its upper edge. Reuse the theme’s `--rim` token. Keep ordinary text groups flat.

Glass is the material of the **whole interface**, applied in three strengths. Photos and body text are never distorted.

| Level | Where | Recipe |
|---|---|---|
| `glass-live` | Header, dock, detail sheets, dropdowns | Translucent tint + backdrop blur + rim |
| `glass-soft` | Cards, form panels, filters, footer | Translucent tint + rim, **no live blur** |
| `glass-control` | Secondary buttons, chips, icon buttons | Light tint + rim + press sheen |

Apply these classes to library components through `className`.

```css
@layer components {
  .glass-live, .glass-soft, .glass-control {
    border: 1px solid color-mix(in srgb, var(--foreground) 12%, transparent);
    box-shadow:
      inset 0 1px 0 color-mix(in srgb, #fff 24%, transparent),
      0 2px 4px #00000012,
      0 8px 32px color-mix(in srgb, #000 16%, transparent);
  }
  .glass-live {
    background: color-mix(in srgb, var(--card) 72%, transparent);
    -webkit-backdrop-filter: blur(24px) saturate(160%);
    backdrop-filter: blur(24px) saturate(160%);
  }
  .glass-soft    { background: color-mix(in srgb, var(--card) 80%, transparent); }
  .glass-control { background: color-mix(in srgb, var(--card) 56%, transparent); }
}

@media (prefers-reduced-transparency: reduce) {
  .glass-live, .glass-soft, .glass-control {
    background: var(--card);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-live { background: var(--card); }
}
```

- Maximum **3** live-blur layers visible at once. Never animate the blur value.
- Avoid nested backdrop filters. Inside a frosted panel, give controls depth with a tint and an inset highlight.
- Use an opaque gold fill with a soft highlight for the primary action.
- Text over a photo needs a solid or gradient scrim that keeps 4.5:1 contrast.
- SVG refraction is optional, header only, and must fall back cleanly: browser support is uneven.

---

## 8. Motion system

### 8.1 Tokens

| Token | Duration | GSAP ease | Use |
|---|---|---|---|
| `instant` | 100ms | `power2.out` | Press |
| `fast` | 200ms | `power2.out` | Hover, toggle |
| `base` | 320ms | `power3.out` | Menu, tabs |
| `reveal` | 800ms | `power3.out` | Scroll entrance |
| `stagger` | 80ms | — | Groups (cap total at 400ms) |

- Prefer transforms, opacity and clip-path. The draggable sheet may move its top edge within a fixed viewport. Keep blur strength constant.
- Reserve the lion preloader for full page loads. Keep all subsequent transitions interactive and scrolling native.
- One engine per element: never GSAP and Motion on the same node.

### Four interaction curves

| Interaction | Timing | Behaviour |
|---|---|---|
| Open a dialog | 320ms, cubic-bezier(.16,1,.3,1) | Rise quickly and settle gently. |
| Dismiss a dialog | 180ms, cubic-bezier(.4,0,1,1) | Accelerate out from the current position. Keep the dialog mounted until the fade completes, including on Escape. |
| Shrink or restore the header | 280ms, cubic-bezier(.42,0,.58,1) | Ease both ends. Shrink by 12px past 80px of scroll and restore below 32px to avoid jitter. |
| Back to top | min(960, 240 + 0.16 × distance in px) ms | Use quartic ease-out, 1 − (1 − t)⁴. Allow user input to interrupt the trip. |

Respect reduced motion by applying final states immediately. Changing mobile tabs resets scroll instantly. Reselecting the current tab uses the back-to-top curve.

### 8.2 Every click gets a response (within 100ms)

| Element | Response |
|---|---|
| Button | Scale to 0.97 + icon animation |
| Primary CTA | Press + gold sheen; spinner → check on success |
| Nav link | Underline grows; active state stays |
| Product card | Press, then image transition into detail |
| Filter chip | Fill change and animate results from their previous positions |
| Tab / accordion | Indicator slides; chevron rotates |
| Input focus | Ring appears |
| Invalid submit | Inline explanation and focus the first invalid field |
| Copy / save | Icon morphs to check + toast |
| Theme toggle | Monochrome sliding switch and circular reveal from the activation point |
| Disabled control | Not clickable; show the reason nearby |

```css
[data-slot="button"] { transition: transform 100ms ease-out, background-color 200ms; }
[data-slot="button"]:active:not(:disabled) { transform: scale(0.97); }
```

Keyboard activation MUST produce the same response as a click.

### 8.3 Lenis + ScrollTrigger (one setup, in the root layout)

```tsx
"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);
  return <>{children}</>;
}
```

Scrollable dialogs, sheets and tables MUST carry `data-lenis-prevent`.

### 8.4 Scroll reveals

**Every section animates in on scroll**, using only this vocabulary:

| Attribute | Effect | Use |
|---|---|---|
| `data-reveal="lines"` | SplitText line rise | `display`, `h1`, `h2` |
| `data-reveal="up"` | Fade + 24px rise | Text, forms |
| `data-reveal="group"` | Staggered children | Grids, lists |
| `data-reveal="mask"` | `clip-path` image unveil | Stone photography |
| `data-reveal="parallax"` | Max 8% drift | Hero, one editorial image |

```tsx
// inside useGSAP(), scoped to the page container
const mm = gsap.matchMedia();
mm.add("(prefers-reduced-motion: no-preference)", () => {
  gsap.utils.toArray<HTMLElement>('[data-reveal="up"]').forEach((el) => {
    gsap.from(el, {
      y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 85%", once: true },
    });
  });
});
```

- Reveals play **once**. Content is visible by default if JavaScript fails.
- Render the hero with the initial HTML and load the photograph while the lion animates. Reveal the page with the curtain.
- Body text moves as a block, never letter by letter.
- At most one pinned scene per page, none on mobile.
- With reduced motion: no Lenis, parallax, pinning or travel. State changes stay visible.

---

## 9. Animated icons only

```bash
npx shadcn@latest add "https://lucide-animated.com/r/<icon-name>.json"
```

- Every UI icon is a lucide-animated icon, including those inside shadcn defaults (replace static chevrons, close and check marks).
- Animate on hover, focus, press or state change. **No endless loops** except loading.
- Hover does not exist on touch: trigger the animation through the icon's ref on press.
- Sizes: `16`, `24`, `32`. Color: `currentColor`.
- Icon-only buttons need an `aria-label`.
- Use the supplied transparent `assets/rkstones-gold.png` on both backgrounds. Preserve its gold details, proportions and transparency in the header, footer and browser icon. Use no coloured tile, border, mask or tint behind the lion.
- Use official files for other brand marks, including WhatsApp and Instagram.
- If an icon does not exist, choose another or use text. Never draw one.

---

## 10. Focused UX

- One primary CTA per viewport: **"Request a quote"**.
- Navigation has at most 5 items: Collections, Projects, Export process, About, Contact.
- A visitor reaches any stone in **3 clicks or fewer**.
- No auto-playing sound or entry popups. Only catalogue sample carousels may auto-advance, under section 19.
- Filters: stone type, color, finish, application. Keep them in the URL.
- Ask only what is needed to quote. Required: name, email, country, message. Optional: company, phone, size, thickness, quantity, destination port.
- Opening a quote from a stone page pre-fills that stone.
- Preserve form input on error. Confirm success on screen with the next step.

### Page recipes

| Page | Order |
|---|---|
| Home | Hero → Collections → Featured stones → Applications → Export process → Trust proof → Quote CTA |
| Collection | Title → Filters → Grid → Quote CTA |
| Stone detail | Gallery + name + CTA → Finishes → Specifications → Applications → Related |
| Export process | Sourcing → Processing → Quality check → Packing → Shipping |
| Contact | Form → Direct contacts → Location |

---

## 11. States

Every data component ships **all** of: default, hover, focus, pressed, disabled, loading, empty, error, success.

- Loading: Skeleton matching the final size. No layout shift.
- Empty: say what happened and offer "Clear filters".
- Error: say what failed and how to fix it, with a retry.
- Include custom 404 and error pages.

---

## 12. Photography and content

- Real photos of the actual stone. No AI-generated or stock stand-ins for products.
- Consistent neutral daylight and white balance; include a gray card when shooting.
- Per stone: full slab, close texture, each finish, one applied-project shot.
- Source at least 2400px wide; serve AVIF/WebP with `sizes` and a placeholder.
- Descriptive alt text: stone, color, finish.
- Note that natural stone varies by lot.
- Units: metric first, imperial in brackets.
- Voice: factual and quiet. "Honed black granite, 18 mm", not "stunning luxury perfection".
- **Never invent** certifications, client names, capacity or export numbers.

**Required product fields:** name, type, origin, colors, finishes, thicknesses, slab and tile sizes, applications, images. Technical values (absorption, density, strength) appear only with a test source.

---

## 13. Accessibility (WCAG 2.2 AA)

- Contrast: 4.5:1 text; 3:1 large text, control outlines and focus.
- Visible focus: 2px `ring`, 2px offset.
- Full keyboard use, skip link, semantic landmarks, logical focus order.
- Visible labels on all fields; never placeholder-only.
- Respect reduced motion and reduced transparency.
- Works at 200% zoom and 320px width.

---

## 14. Performance budget (mid-range phone)

| Metric | Limit |
|---|---|
| LCP | ≤ 2.5s |
| INP | ≤ 200ms |
| CLS | ≤ 0.1 |
| Initial JS (gzipped) | ≤ 200KB target |
| Hero image | ≤ 250KB |

Lazy-load Aceternity sections and below-fold media. Call `ScrollTrigger.refresh()` after layout-changing content loads. If an effect breaks the budget, **the effect goes**.

---

## 15. SEO, trust and privacy

- Unique title and description, Open Graph image, sitemap, canonical URLs.
- `Organization` and `Product` structured data.
- Server-render all product content.
- Footer: legal name, address, email, phone, privacy policy.
- Protect the form with a honeypot and rate limiting. Ask consent before non-essential tracking.

---

## 16. Rules for AI coding agents

1. Read this file before writing any UI.
2. Install the library component; never recreate it.
3. Use tokens only. No arbitrary values except those shown here.
4. Add states, keyboard support, both themes and reduced motion in the same change.
5. If a request breaks a rule, say which one and propose a compliant option.

---

## 17. Definition of done

- [ ] Library components only
- [ ] No raw colors or off-grid spacing
- [ ] 60-30-10 holds; one primary CTA per viewport
- [ ] Checked at 320, 768, 1024, 1440 in light and dark
- [ ] Every click and key press gives feedback
- [ ] Icons are animated library icons
- [ ] Glass limits respected; text readable over every photo
- [ ] Scroll reveals work after navigation and resize
- [ ] Reduced motion and reduced transparency tested
- [ ] All states built
- [ ] Performance budget met on a real phone

---

## 18. Changing this system

Raise a pull request that edits this file, with the reason and before/after screenshots. The design owner approves it, the version is bumped, and only then is the code changed.

## 19. Interaction requirements for v2.1

Apply these rules to new work and changes to existing screens. Keep the established type, gold actions, layout and photography. These interaction rules take precedence over older examples in this guide.

### Appearance and glass

- Use the OS appearance before first paint. Follow OS changes until the visitor chooses a theme. Store their explicit choice. Reveal the incoming theme with a 480 ms circular clip from the actual pointer coordinates to the farthest corner. Keyboard activation starts at the toggle centre. Without view transitions, change the page colours directly. Reduced motion skips the reveal and thumb travel.
- Keep both sun and moon visible on a monochrome 68 x 36 px track within a 44 px tall touch target. Slide the silver thumb 30 px in 420 ms with a gentle spring. Keep the icons centred and expose the selected mode through the switch state.
- Set a uniform canvas from the header through the hero and footer. Use Warm Ivory (`#F8F6F0`) in light mode and Obsidian (`#0B0B0A`) in dark mode. Remove coloured background gradients. Keep the glass highlights neutral and use gold for emphasis. Leave stone photos unaltered.
- Start the phone hero with the two-line headline. Omit the location label. Scale the heading at 11vw between 34 and 64 px, with a line height of 1.09. Leave 16 px before the introduction, set at 16/24 px.
- Keep mobile stone names on two consistent lines below 500 px so finish counts line up. Use the same typography for the caption throughout the return animation.
- Give the dock a muted charcoal gradient, a polished upper rim and a champagne highlight. Slide the highlight in 400 ms without changing the position or dimensions of the dock. Keep the inactive icons and labels white.
- Use a translucent fill and an edge highlight on scrolling cards. Reserve backdrop blur for overlapping surfaces. Popovers and stone sheets use 20 px of blur. In reduced transparency mode or without blur support, give floating controls an opaque backing.
- Anchor option menus to the field. Open from the nearest edge in 280 ms and close toward it in 170 ms. Disable input during dismissal and reverse a pending exit immediately on reopen.
- Use a solid fallback under translucent panels. Keep a single inset highlight, subtle dark lower edge and soft shadow. Clip all layers to the same contour. Keep blur constant at 18 px on the header and 14 px on the dock. Continue the page background through the footer. On mobile, gradually increase the visible blur toward the bottom edge with a mask. With reduced transparency, use solid navigation surfaces and disable the lower edge blur.
- Give the stone sheet an 8 px side inset, safe-area bottom clearance and continuous 28 px corners. Use fully rounded capsules with centred contents, 44 px minimum touch height and horizontal scrolling for overflow. Keep control labels readable at 320 px.
- Reserve roughly 70% of the viewport above the resting sheet. Centre the complete photo in that space with proportional padding. Swipe up anywhere on the sheet or scroll over its text to expand it below the back control. Keep a visible strip of the dimmed photo above the expanded sheet. Tapping that strip collapses the sheet without changing zoom. Let the expanded content scroll. Drag down to step back, then down again for the full image. Offer equivalent visible buttons. Horizontal finish selection must never start a vertical drag.

### Responsive navigation

- Show one view at a time. On laptops and desktops, link to Home, Stones, Finishes, Estimate and Contact in the header. Request a quote opens the dedicated enquiry view. Each view has its own URL fragment and supports browser Back and Forward.
- Keep the phone dock and single-column forms below 768 px. Keep the map on Home for phones and on Contact for larger screens. Use the same product cards, finish panels and cart interactions across breakpoints. Preserve selected items and in-progress form fields when changing views or resizing.

### Motion and input

- Play the supplied `assets/lion-preloader.html` sequence once on initial load or refresh. Morph the gold lion over 1600 ms and hold the shimmer for at least 650 ms. Lift the curved curtain over 1250 ms with a 110 ms frost delay and a 220 ms trailing glow. Bring the page up with the curtain, starting 150 ms into the lift. Release all transforms and scroll locks when it finishes.
- Escape skips the sequence. Reduced motion shows the static crest with a 400 ms fade. Keep the page available if scripts or the crest fail to load. Tab and theme changes never restart the intro.
- On press, scale controls to 0.97 within 100 ms. Spring back with minimal overshoot. For a fine pointer only, let primary actions move at most 3 px toward the pointer and follow its position with a restrained spotlight. Never move the hit target out from under the pointer.
- Bring the header in from above and the dock in from below once on entry. Keep the dock fixed and interactive while the cart is open and across tab changes. Clip moving content inside the page viewport. Animate each selected icon independently inside a stationary hit target. Check the dock bounds throughout the transition. Slide the tab highlight directly to the new tab. Enter from the right when advancing and from the left when going back. Expand a product from its selected card bounds. Return to those bounds on Back, including browser Back. Animate changed counters from their displayed value. When an action changes, morph its icon in place. Expand secondary labels on focus, hover or first activation. Keep essential labels and accessible names available.
- Interrupt motion from the current visual state. Never queue transitions. Use one animation per property, cancel stale timers and measure layout before writing. Refresh only visible elements. Avoid layout reads on every pointer move. Keep scrolling native. At either page boundary, resist extra drag or wheel movement up to 64px. Spring only the page content back on release. Strengthen the bottom blur slightly during a pull. Keep the header and dock still.
- On adding or updating a quote item, show a compact preview from the fixed cart. Include the item name, its photo when available and the finish with the estimate or piece size. If a stone is open, finish its return first. Expand over 440 ms, begin closing after 2.4 seconds and return to the same capsule over 320 ms. A new addition replaces the preview and resets the timer. A tap opens the full list. Never open the enquiry form automatically.
- The quote capsule uses a quotation clipboard icon. Reveal the tray from the clipboard capsule and close it into the same 64 × 44px outline. Let the tray and icon settle with a small spring on both transitions. Centre the close icon in a circular 44 × 44 px button that cannot shrink. Outside taps, Escape, its close button and focus leaving the tray dismiss it. Keep the exit visible until finished, and disable interaction during exit.
- Connect completed steps to the next step with a continuous progress line. Keep skeletons at the final dimensions and fade to decoded media. Validate as the user types, retaining the entered value. Offer a small copy toolbar beside selected public text, never on secrets or password fields.
- Use a brief, subtle particle burst on a completed local action only. Opening WhatsApp never indicates a sent or received enquiry. Replace a disappearing last row with a gently fading empty state.

- Open piece size and estimate options above the field where space permits. Use a checkmark for the selection, support keyboard navigation and fall back to opening below if necessary.

### Lists, gestures and media

- Reveal a row action proportionally during horizontal swipe. A hold action fills over 650 ms. Release, cancellation or leaving the target before completion cancels it. Provide an accessible alternative. Animate deletion and offer undo at the original position.
- Animate sorting from old to new row positions. While dragging, make surrounding rows move aside before drop. Offer keyboard reordering. In the owner media manager, gather multiple selected files into one stack with a count and restore their order on cancellation.
- Use square swatches for the square collection photos so the complete sample reaches each edge. Keep finish panels mounted and animate the content height in both directions. Keep each finish title fixed within its row. On press, animate only the chevron. Exclude collapsed content from keyboard focus.
- Show up to three previews on each carousel. Fill the active dot on the same timeline that advances the image. Stop and resume the fill together with playback. Available finishes remain selectable in the viewer and filters.
- Auto-advance visible stone samples only. Provide pause and resume. Stop on manual swipe, zoom, hidden tabs or a covered gallery. Reduced motion starts paused. Lead with an uncropped full sample. Follow it with labelled Surface detail and Texture detail crops of that same finish. Keep pinch zoom independent of the slide choice. On exit, move the photo to its live thumbnail while the controls fade separately. Return the stone name, finish count, current finish and paused progress dots with the photo. Keep the text visible until it aligns with the original card. When filtering, fade departing stones out and move matching cards to their new slots without replaying entrance animations. Show an honest unavailable state for missing images.
- Keep the OpenStreetMap area view mounted as the card expands to fill the screen and returns. Use the same rounded transition as the stone viewer. Fill the entire inline map frame at every mobile width. Open maps in a full-viewport view with a visible close control, a working external Maps link and room for device safe areas. Distinguish an area search from a confirmed business pin.
- Keep the five hero slabs in their original stack. Lift only the slab under the pointer or a touch press and return it to its resting position on release or exit. Keep the hit areas stationary and use the original-resolution photo. Disable the lift for reduced motion.
- Keep Download catalogue visible in the Home hero on phones and larger screens. Show the format and size. Download the supplied PDF directly without leaving the page.
- Play the factory gallery inline. Advance every five seconds while in view, with progress, pause, previous and next controls. Support swipes and arrow keys. Start paused for reduced motion. Keep photos and muted videos inside the frame without expanding them.
- The factory gallery is read-only for visitors. Mark temporary illustrative images clearly and replace them with approved owner photography before public launch. Upload, reorder and delete controls belong in the authorized CMS only.

### CMS and verification

- In account creation and password reset, show the actual authentication provider requirements and update each check while typing. Use text as well as colour. Never expose password fields on the public catalogue.
- Test keyboard, touch, pointer, short screens, both themes, rapid reversals, reduced motion, reduced transparency, empty lists, cancelled holds, restored rows and failed media. Verify smoothness on a representative phone before release.
