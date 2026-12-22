---
title: Frameonate
seoTitle: "Frameonate: a video review tool with no client login"
tagline: Feedback on the frame, not in the inbox.
question: Where exactly is "around 0:12"?
summary: "Frame-accurate video review for editors and their clients: a reviewer types a 9-character code and pins notes to exact milliseconds, no account needed."
description: "How Frameonate handles video review: notes pinned to the millisecond, clients who never sign up, and new cuts on the same link. The decisions and limits."
status: validating
year: 2026
period: Nov 2026
role: Product, design and build
license: Proprietary
stack: [TypeScript, React, Hono, Cloudflare Workers, Postgres]
topics: [Video, Developer tools]
keywords: [video review tool, client video feedback, timestamped video comments, no login video review, Frame.io alternative, video approval]
updated: 2026-12-22
links:
  live: https://frameonate.truckcoding.workers.dev
stats:
  - { value: "1 ms", label: Precision of every note, source: "https://frameonate.truckcoding.workers.dev/features/" }
  - { value: "3 GB", label: Largest video file, source: "https://frameonate.truckcoding.workers.dev/features/" }
  - { value: "14 days", label: Longest a link can live, source: "https://frameonate.truckcoding.workers.dev/security/" }
images:
  - { src: review.webp, alt: "The Frameonate player with client notes in a side panel and markers on the timeline", caption: "The demo: notes on the right, the same notes as markers on the timeline." }
  - { src: drawing.webp, alt: "An arrow and a circle drawn on a paused video frame in Frameonate", caption: "A drawing pinned to one frame, at 00:07.480." }
featured: false
order: 5
---

A client writes "something's off around 0:12". The editor scrubs back and forth, guesses, exports again and sends a new link. The next reply is about the old cut.

Frameonate puts the note on the frame. The editor uploads a cut and sends a link with a short code. The client opens it, types the code, and writes on the exact frame they mean. No account and nothing to install.

You can [try the demo](https://frameonate.truckcoding.workers.dev/demo) without signing up. The product is closed source, so this page covers the decisions and not the code.

## Three ways to point at a problem

Pause, press one key, write:

A frame note
: Press `C`. It belongs to a single frame.

A range note
: Press `I` where the problem starts and `O` where it ends. "This stretch feels long" now has a start and an end.

A drawing
: Press `D` and use a pen, arrow, box or ellipse on the paused picture. It comes back when the playhead reaches that frame.

Click any note and the player jumps there and stops. The editor works down the list, replies, and marks each one resolved.

## Why notes are stored in milliseconds

A frame number looks like the natural choice for a frame-accurate tool. But a frame number only means something at one frame rate, and "frame 288" is a different moment at 24 and at 30.

So every time is stored as a whole number of milliseconds and shown as a timecode, with the option to read it in frames. One unit everywhere, and no decimals that drift by a frame after a few conversions.

Drawings follow the same idea. They're saved as shapes, positioned relative to the picture and not the window. An arrow drawn on a laptop still points at the same microphone on a phone or in full screen.

## Letting clients in without an account

Asking a client to sign up is where most feedback goes back to email. So a reviewer never does. They need a link and a nine-character code.

That code then has to do the job of a password:

- Guesses are counted per network and per video, and a burst is blocked and logged.
- A wrong code and a video that doesn't exist get the same answer, so the page never confirms that a video is there.
- Once the code is accepted, it's removed from the address bar, so it doesn't end up in a screenshot.
- Each client gets their own link. You can cut one off without touching the others.

A small one I liked: the codes were meant to include `#`. In a web address, everything after `#` stays in the browser and never reaches the server, so the rest of the code would have quietly gone missing. It became `~`.

## A new cut on the same link

Version two shouldn't mean link two. The editor uploads the fixed cut to the same video. The current one keeps playing until the new one is ready, and then every link and code shows the new version.

Notes stay with the cut they were written on. The old ones can still be read, but not edited, because "this was version one and this is what you said" is useful in week three of a project.

The simpler design was a new video for every cut, linked together. It would have broken the one thing the client already has, which is the link.

The old file is deleted once the new cut goes live. Every editor has a storage limit, and old cuts would fill it. Keeping old files is planned as a paid option.

## What happens when you revoke a link

An editor who cuts someone off expects it to work right away. If the video had an ordinary temporary address, it would keep playing until that address expired.

So the video never gets a public address. Every request goes through the app, which checks that the link is still valid before it sends the next piece. Revoke the link and playback stops the next time the player asks for more.

It costs more work per view. For unreleased footage that's a fair trade.

## Being honest about leaks

No website can stop someone filming their screen. Frameonate says so on its [security page](https://frameonate.truckcoding.workers.dev/security/), and aims to make a leak rare and traceable:

- A moving watermark with the client's name, the link's label and the date.
- A log of when each link was opened and when wrong codes were tried.
- Links that always expire, after 14 days at most.

The watermark is drawn by the player, so someone technical can remove it. Burning it into the picture means re-encoding the video for every viewer. That's the next step, and it isn't built.

## What runs it

One Cloudflare Worker serves the site, the app and the API, so there's a single address and very little to keep running. The interface is React, the API is Hono, the data is in Postgres and the video sits in a private bucket.

Large uploads go in pieces. If the connection drops, the piece is sent again and not the whole file. The [API reference](https://frameonate.truckcoding.workers.dev/v1/docs) is public and is generated from the same definitions the code uses to check requests, so the two stay in step.

## What it doesn't do yet

- No side-by-side comparison of two cuts.
- No teams and no email notifications.
- No conversion between formats. The video plays exactly as you uploaded it.
- The site is an early preview on a placeholder domain, and free for now.

If you review video with clients, [I'd like to hear what gets in your way](mailto:hello@shoryavardhaan.com).

## Common questions

### How can a client comment on a video without making an account?

Send them a link and a short code. In Frameonate the client types the code, pauses where something looks wrong and writes the note there. The time is saved with it, so "around 0:12" becomes one exact frame. They don't sign up and they don't install anything.

### Is Frameonate a Frame.io alternative?

For one job, yes: an editor sending a cut to a client and getting clear notes back. It has no teams, no side-by-side comparison and no email notifications yet. If your work depends on those, a bigger tool is the better choice today.

### How do I share an unreleased video and take the access back later?

Give each person their own link, so you can switch one off without breaking the rest. Then make sure the video itself has no public address, or a copied one will keep playing. Frameonate checks the link every time the player asks for the next piece.

### What size and format can the video be?

Up to 3 GB. There's no conversion, so the file has to be one your client's browser can already play.
