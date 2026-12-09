# About copy: voice, facts, drafts

Sources read: old site at 4aacd3c (`About.jsx`, `projects.js`, `sideProjects.js`, `tourData.js`, `corkData.js`, `Experience.jsx`, `Currently.jsx`, `Highlights.jsx`, `meta.js`, `index.html` meta), `public/llms.txt`, `api/cli_data.json`, `data/blog.js` (still at that path, no `content/posts`), current `index.html`.
Short names used below: OLD = old site files, LLMS = public/llms.txt, CLI = api/cli_data.json, BLOG = data/blog.js, IDX = current index.html.

## 1. Voice notes

How he writes:
- Short declarative sentences, often fragments, stacked for rhythm. "Not with permission. Not with a plan." Then one longer sentence that carries the specifics.
- Dry, understated humour. It comes from a flat list or a deadpan aside, never a joke setup. "Buy Me a Coffee? Stripe. Ko-fi? Stripe. GitHub Sponsors? Stripe." / "Built this as the sole technical member on a 5-person remote team. During board exams." / "Zero sales. Redesigned it a year later. Then sold copies."
- Talks about work by the problem first, the thing second. Starts with who is stuck and why, then what he built. He states numbers plainly and lets them stand (29 upvotes, 33 comments, 9.4K views; 95 ms to 6.7 ms).
- Admits failure and small numbers without spin: "The numbers look small on the internet", "Some of it already has [failed]", "It's not perfect. But the wheel is turning."
- Words he reuses: ship / shipped, real (real problems, real users, real gaps), cope / coping, gap, wall, janky, constraint(s), "figure it out", "see what breaks", "from Kolkata", "the thing is".
- Pattern: colon or "Not X. Y." reversal. "Not summaries, but decisions." / "It wasn't the book. It was finishing."
- Avoids: "passionate", hype adjectives, exclamation marks, "I'm excited to", emoji in prose, and claiming credit for things he did not do (he says "directed, not built" about vibe-coding in the Both Groups post and criticises it).
- He treats his age as a fact, not a selling point, but it appears often ("at 15", "I'm 17").

Evidence (verbatim, from BLOG unless noted):
1. "What happened is I was 14, bored in a way school couldn't fix, and I started solving problems I was actually irritated by." (why-i-build)
2. "Turns out everyone had the same problem and nobody was solving it. Just coping. Workarounds. A quiet acceptance that this is how it is." (building-buy4chai)
3. "Shipping is good. Mindless shipping isn't." (both-groups-are-losing)
4. "Kolkata is not Bangalore. There's no startup ecosystem I accidentally wandered into." (why-i-build)
5. "I don't wait to be qualified. I ship things, see what breaks, and figure it out from there." (OLD About.jsx)

Note: the current hero bio ("things people were told to cope without ... Then I write about why they were missing.") already matches this voice well. The last sentence is the weakest part (see drafts).

## 2. Fact sheet

Identity
- Name: Shoryavardhaan Gupta, goes by Shorya. (OLD About.jsx alt text, LLMS)
- Born 2 Sep 2009; 17 as of Dec 2026. (OLD meta.js `BIRTH_ISO`, LLMS, CLI)
- Kolkata, India. (everywhere)
- Student. "11th grade navigating PCM" (Physics, Chemistry, Maths). (OLD About.jsx; written when he was 17, so 2026-27 session)
- Did board exams in early 2026 while building SarkarSathi. (OLD projects.js, BLOG why-i-build)
- LiFi project was presented under South Point High School (title slide alt text). (OLD projects.js images alt)
- Quantum Qubit '25 trophy was received at Don Bosco School Kolkata (image alt text; venue of the event, not necessarily his school). (OLD Highlights.jsx)
- Own hardware: Ryzen 5 7430U laptop, Radeon integrated graphics, 16 GB RAM, "the only computer I have". Linux (Pop!_OS) listed as a skill. (BLOG pixel-budget, OLD corkData.js)
- Has been building since 14 ("three years of shipping"). (BLOG why-i-build)

Roles (OLD Experience.jsx / CLI `work` / LLMS; IDX `EXPB` is consistent except as flagged)
- Bits&Bytes: Kolkata Fork Lead, Apr 2026 to present. Teen-led builder community, hackathons, real projects, bringing it to Eastern India. Old Currently card: "hackathons, builder events, core team formation. Launched Apr 2026."
- 4MQ.org: Youth Partner (first one), Apr 2026 to present, full-time with equity. Consultant since May 2026. Guest Fellow Jan to Apr 2026. Owns the "Antigravity Workflow", a knowledge system for how 4MQ synthesises content. Co-authored episodes with Richard (Richard Kim in the Currently card) on money and behaviour. "Advised production stack" (Currently card). Also co-authored the "Hardware Failure" piece with Dr. Richard Y. Kim (BLOG hardware-failure).
- Freelance: UI and landing page design, Mar 2026 to present. Landing pages and UI systems for lead conversion, brand positioning, maintenance-based pricing. Books via cal.com/shoryavardhaan/30min.
- Beyond Rote: Research and Outreach Lead (internship), Jan to Apr 2026. Inquiry Series, faculty engagement, 50+ research questions from 120+ students, with researcher Chris Barry.
- Utsavy: Experience Designer UI/UX (internship), Jun to Jul 2025. UX workflows and templates for an event management platform; custom designs raised inquiry submissions 20%; designed AI prompts and onboarding flows; trained incoming interns.

Projects (numbers as of the old site / CLI snapshot of 2026-10-17; stars and forks will have drifted)
- Buy4Chai (early 2026): self-hosted supporter page, Razorpay + UPI, no platform fee (Razorpay's 1.9% only), Vercel in ~10 min, MIT. 15 stars, 10 forks, 7 white-label forks ("Seven people already have"; note this differs from 10 forks, see conflicts). r/indiandevs thread: 29 upvotes, 33 comments, 9.4K views. Live land-chai.vercel.app. Name is deliberately local ("a cup of chai is what you get in Kolkata when someone says thank you").
- SarkarSathi (Jan to Mar 2026): AI co-pilot for municipal complaints; later governance tools for elected representatives (commitment tracking, complaint clustering, agentic advisor). India Innovates 2026: Top 1,000 of 26,000+ entries ("National Semi-Finalist"), media coverage, demoed to West Bengal officials. Sole technical member of a 5-person remote team during boards. Stack: Python, FastAPI, Gemini, vector DB. 6 stars, 3 forks.
- Disaster-Resilient LiFi Network / D-LiFi-Proto (Dec 2025 to Jan 2026): IR mesh on solar street lamps, ESP8266, gradient-based routing, priority messages, stable multi-hop in live tests. CBSE Regional Science Exhibition 2025-26. 6 stars, 4 forks.
- ChemX (Dec 2024 to Feb 2025): Arduino chemistry reaction simulator, LEDs + electromagnet, browser control, first hardware project, school science exhibition, built in two months, "led directly to the LiFi project", Arduino 2 KB RAM constraint.
- Grounded Planning Research (late 2025 to Jan 2026): object-commitment ablation in a deterministic filesystem environment; "Object Commitment as a Diagnostic Pressure Point in Grounded Planning"; Zenodo, MIT. 3 stars.
- Side projects (OLD sideProjects.js, LLMS): Tackety (support-ticket triage ranked by impact, WIP), S.H.O.A.V. (MCP server, guarded browser for agents, Genesis Hackathon 2026 Track 03, alpha), Switchyard (one CLI for many coding agents, WIP), Delhi CM Dashboard (SarkarSathi spin-off, 14 districts, 11 categories, shipped), FitHub (rep counter on phone or ESP8266 + MPU-6050 band, built in 3 hours, shipped).

Wins and numbers (OLD Highlights.jsx / corkData.js / CLI `wins`)
- India Innovates 2026: Top 1,000 of 26,000+.
- ThinkStartup Youth Ideathon 2025: Top 2,000 to Top 500 nationally, with PickedIn.
- Quantum Qubit '25: 3rd place (CS and electronics).
- Google Cloud: Ready Facilitator, at 14.
- Amazon KDP: published "7 Days of Motivation" at 14 (title from image alt text), no AI, zero sales at first, redesigned a year later, then sold copies.
- Zenodo preprint, Jan 2026.
- Social: 1,300+ LinkedIn followers, 110+ Instagram, "8 months", one post 15,000+ impressions.
- $300 in international payments processed.

Writing (BLOG): 7 posts, Feb 2026 to Oct 2026; newest is "A 3D room on a laptop with no graphics card" (17 Oct 2026). Topics: building, reflection, markets and AI, Apple silicon, student learning with AI, teen financial literacy. Medium: @shoryavardhaans2. ORCID and Zenodo links in LLMS.

Interests visible from the sources: civic tech, off-grid and constraint hardware, AI agents and where they break, payments and money behaviour, performance on weak hardware, running a community. No hobbies outside building are mentioned anywhere.

Skills (OLD corkData.js / CLI): Python, C++, JavaScript, Arduino, IoT, Flask, Linux (Pop!_OS), Vercel, Razorpay/UPI, AI/planning systems, hardware, product design, systems thinking, "constraint thinking". The old "thread": "constraint thinking. Building the right thing with what's actually available."

Conflicts and stale items
- "Researched AI planning / published at 15" (OLD projects.js, About.jsx, BLOG) vs Jan 2026 publication: born Sep 2009, so he was 16 in Jan 2026. "At 15" is true only if the work started in 2025; the published-at claim is wrong. Do not repeat "published at 15" without his OK. Also the Zenodo record is 19513284 in projects/LLMS Writing links but LLMS Links lists 18196407; the Apr-2026-ish higher number may be a newer version. Needs a check.
- Buy4Chai: 10 forks vs "seven people already have [white-labelled]". Not a real conflict but easy to misquote.
- "Wins": "Google Cloud · Age 14" and KDP "age 14" imply 2023-24; fine, but "three years" and "since 14" are consistent only loosely.
- 4MQ start: Guest Fellow from Jan 2026, so IDX graph starts the lane in Jan; Experience list shows "Apr 2026" for the Youth Partner title. Both correct, different things.
- IDX tagline "student developer, Kolkata" vs OLD "builder": he uses both; "builder" is the word in his own writing.
- Stale: all counts (stars, forks, followers) are from Oct 2026 or earlier; LiFi "2025" tag in IDX `side` column is the exhibition year, the build was Dec 2025 to Jan 2026. The CLI "generated" date is 2026-10-17.
- Stack card in IDX lists React and Three.js with "this site" and "the 3D room this portfolio used to be". The old skills list has no React or Figma, and CLAUDE.md says the site is plain HTML. The React line "including this site" is wrong now.
- IDX Now card says "youth partner since April"; sources agree. It also says "Consulting at 4MQ.org", but he is Youth Partner (full-time, equity) first and Consultant is the second title; lead with Youth Partner.
- Old Currently card claims "Growing on Instagram" and "Personal Brand" as a project; old, drop.

## 3. Copy drafts

### Hero bio (2-3 sentences under "Hi, I'm Shorya.")
Keep the current first sentence (it is the strongest line on the site) and fix the end.

Option A
> I build the things people were told to cope without: a way for Indian devs to get paid without Stripe (Buy4Chai), a co-pilot that keeps municipal complaints from vanishing, and a street-lamp mesh that carries messages when towers fail. I'm 17, in Kolkata, and I'd rather ship it and see what breaks.

Option B
> I'm a student in Kolkata who builds for problems I'm actually irritated by: getting paid without Stripe, complaints that vanish into government portals, networks that die with the power. I write about each one after.

Age note: if you hardcode 17 it goes stale on 2 Sep 2027. Compute it in script like the old `AGE` or leave it out (Option B has none).

### Now card (4-5 lines, sub-line each)
Supported: Bits&Bytes, 4MQ, freelance, this site, writing, side projects in progress (Tackety, S.H.O.A.V., Switchyard are WIP per OLD; confirm still current).

Option A (closest to current, tightened)
1. Leading the Bits&Bytes Kolkata fork / hackathons and builder nights for Eastern India
2. Youth Partner at 4MQ.org / running the Antigravity Workflow, co-writing on money and behaviour
3. Taking UI and landing page work / book a call, I reply fast  (see Gaps on "reply fast"; or use: "maintenance-based pricing, no surprises")
4. Rebuilding this site / minimal, plain HTML, you're on it
5. Writing it up / last post: the pixel budget (95 ms to 6.7 ms on a laptop with no GPU)

Option B (adds a build line)
1. Youth Partner at 4MQ.org / first one they've had
2. Leading Bits&Bytes Kolkata / teen-led, Eastern India
3. Building agent tooling / S.H.O.A.V. and Switchyard, both still early  (only if still active)
4. Freelance UI work / landing pages built to convert
5. Last post / the pixel budget

### Short about paragraph
Home spot: a small "About" block between Work and Writing, or the first card of the bento grid (replace the "Stack" card header copy). About 70 words, no heading beyond the existing section label.

Option A
> I'm Shorya, 17, in Kolkata. I started building at 14 because the alternative was waiting until I had a degree and a title. Most of what I make starts with a gap I keep tripping over: no Stripe, complaints that go nowhere, connectivity that dies with the grid. I lead Bits&Bytes Kolkata, work with 4MQ.org on money and behaviour, and take freelance UI work. I ship things, see what breaks, and figure it out from there.

Option B (plainer, no age)
> I'm Shorya, a student in Kolkata. Nobody told me to start building, so I did, at 14, on whatever I had. Since then: a payments page used by Indian devs, a civic complaint tool that placed in the top 1,000 of 26,000+ at India Innovates, a LiFi mesh on solar street lamps, and a research preprint on where AI planning breaks. The thread through all of it is building the right thing with what's actually available.

### Work row one-liners
Current rows use a question (`q`). These fit the same slot.

| Project | Question (current / option) | Alt one-liner |
|---|---|---|
| Buy4Chai | "How do Indian devs get paid when Stripe says no?" (keep) | Self-hosted supporter page with Razorpay and UPI, no platform cut, live in ten minutes. |
| SarkarSathi | "Can a citizen complaint survive a municipal office?" (keep) | AI that turns a citizen's complaint into one a government portal will act on. Top 1,000 of 26,000+ at India Innovates. |
| LiFi Mesh | "What if street lamps carried messages when towers fail?" (keep) | IR mesh on solar street lamps that passes emergency messages hop to hop with no grid or network. |
| Planning Research | "Does a high success rate mean the agent understood?" (keep) | Forcing agents to name the object before acting shows brittle reasoning that success rates hide. On Zenodo. |

Side column text: Buy4Chai "15★ · 2026" is fine but will go stale; consider "open source · MIT". ChemX is not in the current Work rows; if a fifth row is wanted: "Can you watch a chemical reaction happen on a desk? Arduino, LEDs and an electromagnet, driven from a browser."

### Experience role lines (one short line each, matching `EXPB`)
- Utsavy, Experience Designer UI/UX: Designed UX flows and templates for an event platform; custom designs lifted inquiries 20%.
- Beyond Rote, Research & Outreach Lead: Fielded 50+ research questions from 120+ students for the Inquiry Series.
- 4MQ.org, Guest Fellow / Youth Partner / Consultant: First Youth Partner. I own the Antigravity Workflow and co-write on money and behaviour. I suggest what we build, then build it.
- Freelance, UI & Landing Page Design: Landing pages and UI systems built for conversion, with maintenance-based pricing.
- Bits&Bytes, Kolkata Fork Lead: Running the Kolkata chapter of a teen-led builder community: hackathons, real projects.

The 4MQ line "I suggest what we build, then build it" is verbatim from OLD and is the best sentence in the list; the current IDX desc dropped it.

### Footer line
Current: "Shoryavardhaan · Kolkata, [clock]" + "curl shoryavardhaan.vercel.app". Keep both (they are good, specific). Optional third:
- Option A: "Built in Kolkata, on a laptop with no graphics card."  (supported by BLOG pixel-budget)
- Option B: "Shoryavardhaan · Kolkata · open to freelance UI work"  (see Gaps on availability)

### Meta description (~150 chars)
Current title: "Shoryavardhaan · student developer, Kolkata". Old: "17-year-old builder from Kolkata shipping civic tech, hardware, and AI. Projects live in the real world, not just on GitHub."
- Option A (152): "Shorya is a student developer in Kolkata. Buy4Chai, SarkarSathi (India Innovates Top 1,000), a LiFi street-lamp mesh, AI research, and a blog."
- Option B (147): "Student developer in Kolkata building civic tech, hardware and AI: Buy4Chai, SarkarSathi, a LiFi lamp mesh and published planning research."

Do not hardcode "17-year-old" in meta without a plan to update it.

## 4. Gaps (owner to confirm or supply)

1. Age of the planning paper: "published at 15" cannot be right for a Jan 2026 publication (he was 16). Which date is correct, and which Zenodo record is canonical (18196407 vs 19513284)?
2. Whether to state his age, and where. It goes stale every 2 Sep unless computed.
3. School and grade: "11th grade, PCM" is from the old About copy. Is that still accurate, and is naming the school wanted (South Point High School is only in an image alt text)?
4. Current status of Tackety, S.H.O.A.V., Switchyard, Delhi CM Dashboard, FitHub. Sources only say WIP/alpha as of the old site. Needed before any Now line about them.
5. Is Genesis Hackathon 2026 Track 03 an award or just entry? No result is stated anywhere.
6. Are the current numbers still true: stars and forks, 1,300+ LinkedIn, 110+ Instagram, $300 payments, 20% Utsavy lift? All are snapshots from the old site.
7. Availability: are freelance bookings open now? "Open to freelance UI work" and "reply fast" are not supported by a source, only the Book a call link and maintenance-based pricing are.
8. Is Bits&Bytes Kolkata running build nights and welcoming first-timers (current IDX Now sub-line)? No source mentions build nights or first-timers.
9. 4MQ: full role names and permission to name Richard Kim / Chris Barry on the page (the old site used "Richard" and "Chris Barry").
10. Anything about non-work life (hobbies, what he does when not building). The sources have none, so the about paragraph has none.
11. Whether "student developer" or "builder" is the label he wants; his own writing says "builder", the current page says "student developer".
12. Stack card: confirm the real tool list (React is claimed for "this site", but the site is now plain HTML) and whether Figma is genuinely used. Old skills list: Python, C++, JavaScript, Arduino, IoT, Flask, Linux (Pop!_OS), Vercel, Razorpay/UPI.
