---
title: "1.7 seconds, one deleted cylinder: designing my site in 2026"
seoTitle: "Portfolio redesign: motion, sound and a domain move"
summary: "The decisions behind shoryavardhaan.com: how long a page transition should take, how a button should sound, what got cut, and how the domain moved."
subtitle: "What earned its place, what didn't, and a move nobody should notice."
date: 2026-12-20
updated: 2026-12-22
category: Building
tags: [design, motion, sound, portfolio]
hero: cover.webp
heroAlt: "The hire page with a large green ball, an arrow curved over it, rolling away from the Send a short brief button"
draft: false
featured: false
keywords: [portfolio website redesign, page transition timing, web animation UX, UI sound design, button click sounds web, scroll animation design, moving a website to a new domain, permanent redirect to a custom domain]
---

An early version of the page transition on this site had a ball that rotated, moved, then rotated again. A real ball does both at once. You feel that something is off before you can say what.

It plays on links with a small arrow. Press one and the arrow grows, lands on a green ball, the ball rolls, and the next page is behind it. It had to feel like a real object and still get out of your way.

## 3.7 seconds, played in 1.7

I wanted the ball in 3D, rolling and travelling together. Weight mattered too. One version felt heavier on the right, so I asked for the ball to be upright by the time it's near the top.

Then there was time. The full move is laid out as 3.7 seconds. At that length, the ball is standing between you and the page you asked for. It now plays in 1.7, plus 0.7 for the next page to open. That's enough to see it roll without feeling held up. If your device is set to reduce motion, the site moves less.

## 315 Hz

The buttons sounded flat, and all the same. That was only an opinion until the sounds were measured. Every button had the same pitch, about 315 Hz, and the first press on each page came out at a quarter of the volume. The first press is where you find out how a page responds, and it was the weakest one.

Now each kind of button has its own sound, and buttons in a row climb a scale. The site stays silent until you do something. Scrolling and hovering never make a noise.

## Nothing moves under your cursor

Someone told me the Experience box jumped in height as they moved over it. When you point at something, you've already decided where it is. If it shifts, you have to aim again. So the box keeps its size, and the same rule holds across the site.

Scrolling had a similar problem. The GitHub and Instagram buttons shrink and fly to a corner as you go past them, and a fast scroll bent their path into a curve. Their position is now worked out every frame from where the scroll really is, so a quick flick can't bend it.

## What I cut

On 9 December I wanted the page to scroll as if you were inside a cylinder. I couldn't really feel it, so I asked for it stronger. Then I cut it, the same day. I knew the effect was there and still had to look for it. A visitor wouldn't know to look.

The [3D room](/blog/pixel-budget/) that was my home page in October went that week too.

## Moving the domain

In September I asked whether buying a domain later would mean redoing everything. The site was prepared for it then, months before it moved from shoryavardhaan.vercel.app to shoryavardhaan.com on 16 December.

Whoever opens an old link should get the page they expected, so every old address has one permanent redirect to the same page on the new domain. "Permanent" tells browsers and search engines that the address has changed for good. The first attempt took more than one hop, which is extra waiting for nothing, so I wanted it down to one. The www version goes to the bare domain, and my email moved over as well.

Of everything here, it's the one part I'd like nobody to notice.
