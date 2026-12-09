# misbah.lol: teardown

**Who:** Misbah Khursheed, an 18-year-old founder and engineer from Lucknow. His audience is close to yours: an
Indian builder, student-age, with a studio, open-source projects and a build-in-public habit.
**Checked:** live in a browser at 1280×800 on 2026-12-08.
**Stack seen:** Next.js (Turbopack) with Geist, Geist Mono and Instrument Serif. There's no canvas and no video.

## Overall
A narrow single column (about 640px) on pure white with grey body text. It reads like a well-set README, not a
"designed" site. All the personality is in the **content blocks**, not in motion.

## Elements, top to bottom
| # | Element | What it is | Notes |
|---|---|---|---|
| 1 | Intro splash | The first name, "Misbah", centered on white for about 1.5s, then the page fades in | A cheap, confident intro made of nothing but type |
| 2 | Nav | `home · work ▾ · extras ▾ · contact` in small lowercase, with a **sound toggle** and **theme toggle** icons on the right | The dropdowns group sub-pages (uses, projects, crafts, experience) |
| 3 | Identity row | Memoji avatar, name in Geist 600 at 24px, role in grey | Small, not a big hero; the name doesn't shout |
| 4 | Bio paragraphs | Plain prose with **inline brand chips**: a small logo next to underlined links (Sunbeam, Rey, Pinout, X, LinkedIn) | The links carry the story: every noun is clickable |
| 5 | GitHub contribution graph | Full year heatmap in blue, "3,456 contributions YTD", Less/More legend | **Proof of work as a visual**: instantly credible |
| 6 | CTA row | Black "Book an intro call", plus "Send an email" and "Resume" ghost buttons | Hiring CTA very early, right after the proof |
| 7 | Section titles | Lowercase **Instrument Serif italic** with a period: *projects.* *side projects.* *crafts.* *games.* *experience.* | A serif-italic accent used only for section labels; body stays Geist |
| 8 | Projects | Rows with name, description and small "Website ↗ / GitHub ↗" links on the right. A **List ⇄ Showcase toggle** switches to big screenshot cards | Two densities of the same data |
| 9 | Showcase cards | Large poster-style screenshots of each product. Hovering a card **dims its sibling** | |
| 10 | Crafts | Internal tools (agents, a CLI indexer) with hard numbers ("20K+ files in under 50s") | Engineering flex, with numbers |
| 11 | **Games** | Mini Chess vs Stockfish, Type Race, a "How well do you know me?" quiz, **Commit 2048** (fix → feat → PR → ship) and **Flappy Ship** ("deploy through scope creep") | Playable and on-brand jokes, which makes the site memorable |
| 12 | Experience | Role, company and dates, with bullet outcomes and **tech-stack chips with logos** | Recruiter-friendly |
| 13 | Scroll to top | A floating button | |

## Interactions
- Dropdown nav menus (click to open, small fade).
- Sound toggle (UI sounds) and a light/dark toggle.
- List ⇄ Showcase view switch on two sections.
- Sibling-dim on card hover.
- Every game is a real mini-app on its own route (`/games/chess`, and so on).

## What makes it work
Restraint plus **proof** (a contribution graph, download counts, numbers) plus **play** (games). Its motion budget
is almost zero; memorability comes from the content ideas.

## Steal candidates
- A contribution graph or other live proof widget near the top.
- A list ⇄ showcase toggle for projects.
- **Builder-themed mini-games.** For you: a "Buy4Chai tip jar" toy, "Commit 2048", or a LiFi "relay the
  message lamp to lamp" puzzle.
- Lowercase serif-italic section labels with a trailing period, as the accent only.
- Brand chips next to inline links in the bio.
