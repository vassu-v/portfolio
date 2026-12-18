---
title: SarkarSathi
tagline: AI co-pilot for municipal accountability in India.
summary: "An AI co-pilot that follows citizen complaints through Indian municipal offices, built by a 5-person team and placed in the top 1,000 of 26,000+ India Innovates entries."
question: Can a citizen complaint survive a municipal office?
year: 2026
period: Jan – Mar 2026
role: Sole technical member, 5-person remote team
stack: [Python, FastAPI, Gemini, Vector DB]
topics: [AI, Civic tech]
links:
  source: https://github.com/vassu-v/india-innovates-CivicNTech
stats:
  - { value: Top 1k, label: "Of 26,000+ India Innovates entries" }
  - { value: "5", label: Person team, sole technical lead }
  - { value: "6", label: GitHub stars }
  - { value: "3", label: Forks }
images:
  - src: sarkarsathi_cm.webp
    alt: Team demoing SarkarSathi on laptops to the Chief Minister of Delhi
    caption: Demoing SarkarSathi to the Chief Minister of Delhi.
featured: true
order: 2
home:
  order: 2
  side: "top 1,000 / 26k"
---

## The problem

Civic complaints in India vanish into systems that were never designed to respond. Citizens know what's broken in their ward (potholes, water supply failures, illegal construction) but translating lived experience into something a government portal will actually process is a skill most people don't have, and shouldn't need.

The problem isn't awareness. It's structured escalation.

## What I built

SarkarSathi started as a complaint co-pilot: the AI helps citizens frame their issue clearly, identifies the right authority, and routes the complaint with the language and documentation that actually gets responses.

For India Innovates 2026, it evolved into full governance intelligence for elected representatives: commitment tracking across campaign promises, complaint clustering by district and severity, and an agentic advisor that surfaces what needs attention before it becomes a crisis.

I built this as the sole technical member on a 5-person remote team. During board exams.

## How it works

Complaint intake
: Conversational intake via chat. OCR for photo evidence. Structured output that matches government portal formats.

Semantic clustering
: FastAPI + vector database groups similar complaints across districts. A hundred separate "no water" complaints surface as one data point.

Governance intelligence
: Representatives see a real-time dashboard: commitments made vs. kept, complaint surge detection, agentic recommendations on where to direct resources.

Agentic advisor
: Gemini AI reads the complaint corpus and generates specific, actionable briefings. Not summaries, but decisions that can be acted on immediately.

## Results

National Semi-Finalist at India Innovates 2026: top 1,000 from 26,000+ entries, with national media coverage.
