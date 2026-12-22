---
title: ShieldVPN
seoTitle: "ShieldVPN: no-root Android ad blocker in Kotlin and Rust"
tagline: System-wide ad and tracker blocking for Android.
summary: "System-wide ad and tracker blocking for Android, using Brave's adblock-rust engine behind a local DNS-only VPN, with no root and one toggle."
status: personal
year: 2026
period: Nov 2026
stack: [Kotlin, Rust, Android]
topics: [Privacy, Mobile]
license: MIT
links:
  source: https://github.com/vassu-v/adb-cortisols
featured: false
order: 6
---

Brave blocks ads well, but only inside Brave. ShieldVPN brings the same matching engine, Brave's adblock-rust, and the same default filter lists to the whole phone: other browsers, apps, games, system services. No root, no browser, one toggle.

It runs a tiny local VPN that sees only DNS lookups. A blocked domain simply never resolves, and everything else on the connection is untouched. Kotlin on top, Rust underneath through JNI.

In beta, tested on one real device so far.
