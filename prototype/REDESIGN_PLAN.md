# Portfolio redesign plan: "Day shift / Night shift"

Branch: `redesign/awwwards` · Prototype: `prototype/index.html` (static HTML, nothing in `src/` changed yet)

---

## 1. Where the current site stands

What works and should stay:
- Fast, clean, dark, readable. Muted text #A0A0A0 on black is 8.0:1.
- The data model is good: projects, work, resumes and testimonials in MongoDB with an admin panel.
- The personality is already there, just hidden: ⌘K palette, live clock, coordinates, Among Us easter egg, terminal edition, LeetCode widget.

Why it doesn't read as Awwwards-level yet:

| Issue | Severity | Detail |
|---|---|---|
| No point of view | High | A centred 768px column, avatar, name and 👋, two buttons, then cards. This is the most common dev-portfolio template. Nothing about it would stick in a visitor's mind. |
| Typography carries no identity | High | Inter for everything, plus Bebas Neue only in the loader. Section headings are 24px semibold, so hierarchy is flat. |
| Work is shown as equal cards | High | Four same-sized cards with clamped text. There are no case-study pages, so a visitor can't see how you think. |
| Data loads in the browser | Medium | Experience and projects fetch in `useEffect` and show skeletons. That hurts LCP, SEO and the Awwwards "Developer" score (WPO and semantics). These should be Server Components. |
| Emoji used as UI | Low | 👋 in the H1 (ui-ux-pro-max rule: SVG icons, no emoji). |
| Easter eggs nobody finds | Low | Clicking the portrait is great, but nothing hints at it. |

Awwwards scores portfolios on **Design 40% · Usability 30% · Creativity 20% · Content 10%**. Recent Sites of the Day share these traits (Arc's Portfolio, Carter Ogunsola, Garcy Studio, PDA, Justin Jefferson, Nov–Dec 2026):
- a two-colour palette with one strong accent
- page transitions (4 of 5 sites)
- scroll-driven or index-style project navigation
- **one themed idea that carries the whole site** (VHS, print shop, floppy disk)
- signature micro-interactions, plus a custom 404

Accessibility was the lowest sub-score on 3 of the 5, so doing it well is an easy way to stand out.

---

## 2. The concept

**You work two shifts.** By day you're a Linux Administrator at TCS. By night you build AI products. That's true, it's specific to you, and no template has it.

- The **theme toggle is the story**. Day mode is a light theme for the day job; night mode is dark for the AI work. Switching plays a circular reveal from the button (View Transitions API), and the "Now" statement highlights whichever shift is active.
- The **accent colour is Nagpur orange** (#FF8A2B). Your coordinates are already on the site, and Nagpur is the Orange City. The accent is used *only* for live status, the primary action, selection and focus.
- The **boot loader** turns the current "SANDESH." loader into a short `systemctl start portfolio` log (~1.4s). It plays on the first visit only, can be skipped, and is off for reduced motion. It ties in your Linux side.

One signature (the shift toggle), and everything around it stays quiet.

---

## 3. Design tokens

### Colour

| Role | Night (default) | Day | Contrast on its background |
|---|---|---|---|
| Background | `#0D0E11` | `#F1F1EE` | — |
| Surface | `#16181C` | `#E6E5E0` | — |
| Ink | `#EDEBE6` | `#121316` | 16.2:1 / 16.4:1 |
| Muted | `#9A9CA3` | `#55575D` | 7.0:1 / 6.4:1 |
| Line | `#26282E` | `#D3D2CC` | decorative |
| Signal | `#FF8A2B` | `#B83C06` | 8.2:1 / 5.0:1 |

Every text pair passes WCAG AA, and most pass AAA. A grain overlay at 5% gives the dark background texture.

### Type (all on Google Fonts, load with `next/font`)

| Use | Face | Settings |
|---|---|---|
| Display | **Bricolage Grotesque** (variable: wdth 75–100, opsz) | 800, wdth 75, −0.045em, line-height 0.8. Hero 72–330px (17.5vw) |
| Body | **Geist** | 17px / 1.6 |
| Utility | **Geist Mono** | 12.5px uppercase, +0.04em, for labels, dates and meta |

This replaces Inter and Bebas Neue. One variable display face covers the hero, the headings and the loader.

### Layout
- Full-bleed 12-column grid with `clamp(20px, 4vw, 56px)` gutters, replacing the `max-w-3xl` column.
- Section headings are huge condensed uppercase with a hairline rule and a mono meta line on the right.
- The left icon sidebar and bottom navbar are replaced by a top bar (`mix-blend-mode: difference`) plus ⌘K. On mobile, ⌘K becomes the "Menu" button.

### Motion (one orchestrated moment, the rest restrained)
- The hero letters rise in on load (staggered 35ms, ease-out-expo).
- Sections fade up as they scroll in. The theme switch plays a circular clip. Case studies open with a clip-path wipe.
- Work rows show a pointer-following preview image on fine pointers only. Touch devices get inline thumbnails instead.
- Smooth scrolling uses Lenis. Route transitions use the View Transitions API (Next 15 + `next-view-transitions`) or `motion`'s `AnimatePresence`.
- `prefers-reduced-motion` turns all of this off and renders the final state.

---

## 4. Section by section

| Section | Now | Redesign |
|---|---|---|
| Loader | "SANDESH." outline | Boot log with 00→100 counter, first visit only, skippable |
| Nav | Left icon rail + bottom bar | Top bar with blend mode + ⌘K "Menu"; current section shown in the bar |
| Hero | Avatar, name 👋, paragraph, 2 buttons, LeetCode | Full-bleed two-line name, tilted B/W portrait (colour on hover, Among Us on 5 clicks), meta row with role, focus, Nagpur and live IST clock |
| **Now (new)** | — | Day/Night statement and the shift toggle (the signature) |
| Work | 2×2 cards | Index list: name, one-liner, type, arrow. Hover shows a floating preview; click opens the case study |
| **Case study (new)** | Sidebar detail | `/projects/[slug]` page: giant title, cover, Type/Role/Stack/Links, then Brief → What I built → Outcome → Next project |
| Experience | Accordion | Log rows: dates, role / company, responsibilities, stack tags. A pulsing dot marks the current job |
| About | Square photo + text | Sticky portrait, lead line, facts grid (Stack, AI, Ops, Off-screen), resume link |
| **Lab (new)** | Scattered | Bento grid: Terminal edition, LeetCode stats, Sketchbook, Among Us hint, Notes |
| Contact | Section + footer | "Got an idea? Let's build it." Orange copy-email pill, then footer with clock, socials and sitemap |

---

## 5. New things beyond what the site has today

Must have (these move the score):
1. **Case-study pages** with new CMS fields: `challenge`, `approach`, `outcome`, `gallery[]`, `role`, `year`. Add them to the `Project` model and `project-form.tsx`.
2. **Per-project OG images** with `next/og`, so shared links look designed.
3. **Custom 404**, e.g. `bash: page: command not found`, with ⌘K suggestions.
4. **Server Components for data.** Fetch on the server and keep only the interactive islands as clients. This removes the skeleton flash.
5. **Testimonials on the home page.** The API and model already exist but aren't used on the home page. Show one quote per case study.

Nice to have (these add personality):
6. **Sketchbook** in the Lab: scans of your drawings.
7. **Notes** (revives `/blogs`): short posts on building with LLMs, which also helps SEO.
8. **GitHub contribution strip** or "currently building" from the GitHub API.
9. **Sound toggle** (off by default) with tiny UI clicks. Garcy Studio won Site of the Day with sound.
10. **Konami / ⌘K easter eggs**: `sudo hire sandesh`, `theme orange`, and a link to the terminal edition.
11. **"Available for" status** in the hero, driven from the admin panel.

Remove: `tsparticles` (unused, adds weight), `SparkleBackground`, and the commented-out code paths.

---

## 6. How much changes

| Area | Files | Change |
|---|---|---|
| Design tokens (`globals.css`, `layout.tsx` fonts) | 2 | Rewrite: new palette, both themes, fonts |
| Navigation (`navbar`, `bottom-navbar`, `command-palette`, `(main)/layout`) | 4 | Replace with top bar; extend ⌘K |
| Loader + transitions (`PageLoader`, `curtain`, `page-transition` ×2, `usePageTransition`) | 5 | Replace with boot loader + View Transitions |
| Home sections (`hero*`, 9 files) | 9 | Rewrite 6, delete 3 unused |
| Cards (`project-card`, `stack-card`, `blog-card`, `sidebar-card`) | 4 | Replace with work row + lab card |
| Projects pages (`projects/*`, sidebar, layout client) | 5 | New index + `[slug]` case study page |
| About / Contact / Skills / Testimonials pages | 6 | Restyle onto the new tokens |
| Footer, footer overlay | 2 | Rewrite |
| New: `theme-toggle`, `work-row`, `peek`, `case-*`, `lab-card`, `not-found`, `opengraph-image`, Lenis provider | ~10 | New |
| Model + admin form (`Project.ts`, `project-form.tsx`, `types`) | 3 | Add case-study fields |
| Admin panel (`(auth)/admin/*`) | 0 | Untouched. Keep it as is |

**About 40 front-end files touched or added, out of 137 in `src/`.** The API, DB and admin are unchanged apart from the project fields. The package changes are: add `lenis` and `next-view-transitions`; remove `@tsparticles/*`.

### Suggested phases (each phase ships on its own)
1. **Foundation**: tokens, fonts, top bar + ⌘K, theme toggle, Server Component data loading. *(about 1–2 days)*
2. **Home**: hero, Now, work index with preview, experience, about, contact. *(about 2–3 days)*
3. **Case studies**: model fields, admin form, `/projects/[slug]`, OG images, transitions. *(about 2 days, plus your time writing the case studies)*
4. **Lab + polish**: lab grid, 404, boot loader, Lenis, reduced-motion pass, Lighthouse ≥ 95, keyboard pass. *(about 1–2 days)*

Content you'll need to write: case-study text for at least 3 projects, the final Day/Night lines, and sketch scans if you want the Sketchbook.
