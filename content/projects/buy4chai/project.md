---
title: Buy4Chai
seoTitle: "Buy4Chai: self-hosted Buy Me a Coffee alternative with UPI"
tagline: Self-hosted supporter page for devs Stripe locked out of.
summary: "A self-hosted supporter page for developers Stripe won't onboard. No server, no platform fee, and you pick the payment gateway."
description: "Buy4Chai is an open-source Buy Me a Coffee alternative you host yourself, with UPI, Razorpay payment links and no platform fee. How it works and its limits."
question: How do Indian devs get paid when Stripe says no?
year: 2026
period: May 2026
stack: [JavaScript, React, Razorpay, UPI, Vercel]
topics: [Open source, Payments]
keywords: [Buy Me a Coffee alternative, self-hosted tip jar, UPI payment page, Razorpay supporter page, accept donations India, Ko-fi alternative]
updated: 2026-12-22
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

You write open source and someone wants to send you two dollars. In a lot of countries there's no clean way to let them. Stripe is [invite-only for new businesses in India](https://docs.stripe.com/india-accept-international-payments), and most tip pages are built on Stripe.

Buy4Chai is a tip page you host yourself. It's a static site, so there's no server to run for most setups, and no platform between you and the person paying. You choose the payment gateway.

## Why the usual tip pages didn't fit

A few weeks before shipping I asked about it on r/indiandevs. The thread got 29 upvotes, 33 comments and 9.4K views, and the replies were mostly workarounds.

It has improved since. Buy Me a Coffee now [lists India among its payout countries](https://help.buymeacoffee.com/en/articles/6258038-supported-countries-for-payouts-on-buy-me-a-coffee), through Stripe. GitHub Sponsors has [taken Indian developers since 2022](https://github.blog/changelog/2022-05-23-github-sponsors-is-now-available-in-india), for support that happens on GitHub. If one of those works for you, it's less work than hosting your own page.

Hosting your own still makes sense when you want UPI, your own domain, or a gateway those sites don't offer.

## Four ways to get paid from a page with no server

A static page can't keep a secret. Anything that needs a private key was out, and [that one rule](https://github.com/vassu-v/Buy4Chai/blob/038238d196790db414d92246fffa9b9c0290e72b/docs/gateway.md#L10-L14) shaped the design. Razorpay is now the one exception. There are four levels, from least setup to most:

| Method | What you need | Any amount? | Can the page confirm it? |
|---|---|---|---|
| UPI | A UPI ID | Yes | No |
| Payment links | A link per amount from your gateway | No | No |
| Hosted product page | A product per amount | No | On return |
| Razorpay checkout | Your keys, on Vercel | Yes | Yes |

UPI needs no gateway account at all. The page [builds a payment link](https://github.com/vassu-v/Buy4Chai/blob/038238d196790db414d92246fffa9b9c0290e72b/src/gateways/upi-direct.js#L8-L15) with the amount already in it. A phone opens the UPI app, and a computer shows a QR code to scan:

```js
return `upi://pay?pa=${encodeURIComponent(pa)}&pn=${encodeURIComponent(pn)}&am=${amount}&tn=${encodeURIComponent(tn)}&cu=${cu}`;
```

Everything else is [one config file](https://github.com/vassu-v/Buy4Chai/blob/038238d196790db414d92246fffa9b9c0290e72b/chai.config.js): your name, your projects, the amounts, the colours and the gateway.

## Adding a gateway without knowing the codebase

I can't test every payment company in every country. So the project describes [what a gateway file must do](https://github.com/vassu-v/Buy4Chai/blob/038238d196790db414d92246fffa9b9c0290e72b/docs/gateway.md) in enough detail that you can hand it to an AI coding tool along with your gateway's own documentation.

Each file exports two things: what the gateway can do, and one function that starts a payment. [Payment links](https://github.com/vassu-v/Buy4Chai/blob/038238d196790db414d92246fffa9b9c0290e72b/src/gateways/manual-links.js) take 31 lines. The Razorpay and Dodo Payments files were both built this way.

## Showing dollars, charging rupees

A supporter in Berlin thinks in dollars and the gateway wants rupees. The page shows both and converts with a rate you set in the config. It's a fixed number, so it drifts. The page says so under the button, and you should update it now and then.

## The Razorpay button that needed a fix

The first version opened Razorpay's checkout without an order ID, because creating one needs a secret key and a server. Razorpay's documentation says that [payments made without an order ID can't be captured and are refunded automatically](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/troubleshooting-faqs/). So a supporter could see a thank-you while the money went back to them.

It's fixed. Two small functions now run beside the page on Vercel. One [creates the order](https://github.com/vassu-v/Buy4Chai/blob/ffb678542e89efb017c86801a9aa4ab81d1e916e/api/razorpay-order.js#L47-L71) before checkout opens. The other [checks the payment's signature](https://github.com/vassu-v/Buy4Chai/blob/ffb678542e89efb017c86801a9aa4ab81d1e916e/api/razorpay-verify.js#L38-L44), and only then does the thank-you appear. If they aren't set up, the button [says so and points to UPI](https://github.com/vassu-v/Buy4Chai/blob/ffb678542e89efb017c86801a9aa4ab81d1e916e/src/gateways/razorpay.js#L58-L61) instead of taking the money.

If you forked Buy4Chai before 22 December 2026 and use Razorpay, pull the update and add your two keys on Vercel. The new flow passes its tests against a stand-in for Razorpay. I haven't run a real payment through it yet, so make one in test mode before you go live.

## What it doesn't do yet

- No receipts and no supporter list. There's no database to keep them in.
- UPI can't tell the page whether you paid. The thank-you message is a matter of trust.
- The setup screen is hidden by a key that sits in the page's own code. Turn it off when you're done. It can't change your live site either way.
- One page layout. More are [planned](https://github.com/vassu-v/Buy4Chai/issues/10).

## Common questions

### Is there a self-hosted alternative to Buy Me a Coffee?

Buy4Chai is one. You fork it, edit one config file and put it on Vercel, Netlify or GitHub Pages. It's MIT licensed and takes no cut. If you already have a payment account or a UPI ID, setup takes about ten minutes.

### How can developers in India accept support without Stripe?

The quickest way is UPI, which only needs a UPI ID and works for supporters in India. For cards, create payment links in Razorpay or a similar gateway and connect them to fixed amounts on the page. For supporters abroad, check that your gateway account allows international payments first.

### What fees do I pay?

Buy4Chai takes nothing. Your gateway still charges: Razorpay [lists 2% on domestic payments](https://razorpay.com/pricing/) and up to 3% on international ones, plus GST, as of December 2026.

### Do I need a backend?

Not for UPI, payment links or Dodo Payments. There's nothing to maintain or leak, but the page can't prove that a UPI payment arrived. For tips that's fine. The Razorpay button is different: it needs two small functions, which Vercel runs for you once you add your keys.

The story behind it is in [Why Indian developers can't get paid online](/blog/building-buy4chai/).
