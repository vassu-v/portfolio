---
title: "A bit faster and we would be done"
seoTitle: "Redesigning my portfolio site: motion, sound, domain"
summary: "Notes from rebuilding shoryavardhaan.com: a page transition I kept sending back, button sounds that measured wrong, an effect I deleted and a domain move."
subtitle: "What I kept sending back, and what I gave up on."
date: 2026-12-22
category: Building
tags: [design, motion, sound, portfolio]
hero: cover.webp
heroAlt: "The hire page with a large green ball, an arrow curved over it, rolling away from the Send a short brief button"
draft: false
featured: false
keywords: [portfolio website redesign, designing a personal website, page transition animation, UI sound design, button click sounds web, animation timing UX, moving a portfolio to a custom domain]
---

Some links on this site carry a small arrow. Press one and the arrow grows, lands on a green ball, the ball rolls across the screen, and the next page is behind it.

It takes 1.7 seconds. My first note on it was "lol, so fast". A few rounds later I wrote "a bit faster and we would be done". The note after that was "a bit more faster".

Claude wrote the code. I kept sending it back.

## What the ball got wrong

I'd asked for an orb, and had to add "when I said orb I meant 3D". Then the ball rotated, moved, and rotated again, in that order. A real ball does both at once, so I asked for both at once. Then the weight was wrong: "feels like the right is more weighted, it should turn upright by the time it's near the top".

You'd reach the next page either way. But I think people feel something like that before they can say what it is. I couldn't say it at first either. I knew it was off, and each round I got a little closer to naming why.

The whole move is laid out as 3.7 seconds and played in 1.7, plus 0.7 for the next page to open. That's long enough to see the ball turn. Much longer and it's just a ball standing between you and the page you asked for.

## 315 Hz

My note on the buttons was "all button clicks sound flat and same". That reads like taste, and taste is easy to argue with.

Then the sounds got measured. Every button had the same pitch, about 315 Hz, and the first press on each page came out at a quarter of the volume. So the first sound you heard on any page was also the weakest one.

Now each kind of button has its own sound, and buttons in a row climb a scale. The site stays silent until you do something, and scrolling or hovering never makes a noise.

## The cylinder

On 9 December I wanted the page to scroll as if you were inside a cylinder. I couldn't really feel it, so it was made stronger. Then I wrote "leave it, man" and had it removed. Built, strengthened and deleted in one day.

I knew the effect was there and still had to look for it. A visitor wouldn't even know to look.

That was the same week I threw out the [3D room](/blog/pixel-budget/) that had been my whole home page in October.

---

On 16 December, the day of the ball, the site also moved to its own domain. I'd asked back in September if buying one later would mean redoing everything, so it was already prepared for that. Every old vercel.app link now lands on the same page at shoryavardhaan.com in one redirect. The first attempt took more than one.

The 404 page got redesigned three times that day too. The zero is a ball that watches your cursor, and its arrow had to be redrawn because it wasn't really curving with the sphere.

If the redirects work, you'll never see it.
