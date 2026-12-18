---
title: Buy4Chai
tagline: Self-hosted supporter page for devs Stripe locked out of.
summary: "A self-hosted supporter page for Indian developers whom Stripe won't onboard, with a 0% platform fee and about 10 minutes from fork to live."
question: How do Indian devs get paid when Stripe says no?
year: 2026
period: Early 2026
stack: [JavaScript, Razorpay, UPI, Vercel]
topics: [Open source, Payments]
license: MIT
links:
  live: https://land-chai.vercel.app/
  source: https://github.com/vassu-v/Buy4Chai
stats:
  - { value: "15", label: GitHub stars }
  - { value: "9", label: Forks }
  - { value: "0%", label: Platform fee }
  - { value: 10 min, label: From fork to deployed }
images:
  - src: buy4chai_live.webp
    alt: Buy4Chai live supporter page showing the "Buy me a chai" checkout button and profile header
    caption: The live supporter page. Supporters pick an amount and check out without leaving it.
  - src: buy4chai_readme.webp
    alt: Buy4Chai GitHub README with the project tagline, tech stack badges, and quick-start links
    caption: The README. Fork, add your keys, push to Vercel.
  - src: buy4chai_community.webp
    alt: Reddit and X posts from developers reacting positively to Buy4Chai after its launch
    caption: Developers reacting after the launch, on Reddit and X.
featured: true
order: 1
home:
  order: 1
  side: "15★ · 2026"
---

## The problem

Stripe doesn't operate for most Indian developers. Buy Me a Coffee and Ko-fi don't support UPI or Razorpay natively. The workarounds people used (QR code screenshots, manual bank transfers, awkward PayPal setups) broke the supporter experience entirely.

A Reddit thread surfaced it clearly: 29 upvotes from developers who'd simply stopped trying to earn from their work. Not because the audience wasn't there, but because the infrastructure didn't exist.

## What I built

Buy4Chai is a self-hosted supporter page you deploy to Vercel in under 10 minutes. Razorpay and UPI work natively, so supporters in India can pay without friction. No platform cut. You own the data, the experience, and the URL.

The name is deliberately local. A cup of chai is what you actually get in Kolkata when someone wants to say thank you.

## How it works

Setup
: Fork the repo, drop in your Razorpay key and UPI ID, push to Vercel. Ten minutes including reading the README.

Payments
: Razorpay handles card + UPI + netbanking. Supporters pick what they want to send and check out without leaving your page.

Zero fees
: No platform cut. Razorpay charges their standard processing fee (1.9%), and that's it. No one else takes a slice.

MIT licensed
: Fork it, modify it, white-label it.

## Results

[15 GitHub stars and 9 forks](https://github.com/vassu-v/Buy4Chai), with one open issue being actively tracked. I posted it back to the same community where the problem first surfaced, and the response is in the screenshots below. The story behind it is in [Why Indian developers can't get paid online](/blog/building-buy4chai/).
