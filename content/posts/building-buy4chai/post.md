---
title: Why Indian developers can't get paid online, and how I fixed it
summary: "Developers without Stripe access have no clean way to accept support. Buy4Chai is a self-hosted supporter page with Razorpay and UPI and no platform fees."
subtitle: How a Reddit thread confirmed the problem was real. Everyone was just coping.
date: 2026-05-01
updated: 2026-12-22
datePrecision: month
category: Building
tags: [buy4chai, payments, open source, india]
hero: cover.webp
heroAlt: An r/indiandevs post titled "Stripe is invite-only in India and it's genuinely killing the open source support culture here", with 29 upvotes, 33 comments and 9.4K views
featured: true
project: buy4chai
keywords: [Buy4Chai, Indian developer payments, Razorpay open source, UPI supporter page, Stripe alternative India, Indian indie developer]
---

A few weeks before shipping, I posted on r/indiandevs asking if anyone else couldn't accept support for their open source work without Stripe. 29 upvotes. 33 comments. 9.4K views. Turns out everyone had the same problem and nobody was solving it. Just coping. Workarounds. A quiet acceptance that this is how it is.

::: pull
Buy Me a Coffee? Stripe. Ko-fi? Stripe or PayPal. PayPal works, but the fees and UX are embarrassing.
:::

In a lot of countries you simply don't get Stripe access. No clear criteria, no appeal process, just a wall. Dropping your UPI ID in a README feels janky. Unprofessional. International supporters have no clean way to send anything. That gap is real and nobody was building for it.

---

So I built [Buy4Chai](/projects/buy4chai/). A self-hosted supporter page with Razorpay and UPI out of the box. If you have any payment link, manual or otherwise, you can integrate it. The setup video and AI prompts walk you through adding your own gateway without touching much code. Fork it, edit one config file, deploy to Vercel in ten minutes. Zero platform fees. Money goes directly to you.

I posted it back to the same community. The numbers look small on the internet: GitHub stars, forks, LinkedIn likes, reposts. But there's something else to those numbers.

::: pull
Picture those people physically in a room saying "this actually solves my problem." That's not small. That's real.
:::

It's not perfect. But the wheel is turning. Open source, MIT license. Contributions welcome, issues open, discussions open. Would love to build on this with you.

---

**Update, December 2026.** Some of this has improved. Buy Me a Coffee now [lists India among its payout countries](https://help.buymeacoffee.com/en/articles/6258038-supported-countries-for-payouts-on-buy-me-a-coffee), and GitHub Sponsors is [open to Indian developers](https://github.blog/changelog/2022-05-23-github-sponsors-is-now-available-in-india). New Stripe accounts in India are [still invite-only](https://docs.stripe.com/india-accept-international-payments). If you host your own page, read [what to check before using the Razorpay button](/projects/buy4chai/#check-this-before-you-use-the-razorpay-button) first.
