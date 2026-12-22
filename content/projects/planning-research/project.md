---
title: Planning Research
seoTitle: "Why high success rates can hide brittle AI agent planning"
tagline: Exposing brittle AI reasoning that high success rates hide.
summary: "An open research preprint for people building AI agents, showing how a high planning success rate can hide brittle reasoning, published on Zenodo in 2026."
question: Does a high success rate mean the agent understood?
year: 2026
period: Late 2025 – Jan 2026
role: Author, written and published at 16
stack: [Python]
topics: [AI research, Planning systems]
license: MIT
links:
  paper: https://zenodo.org/records/18196407
  source: https://github.com/vassu-v/action-vs-object-planning
stats:
  - { value: Jan 9, label: "Published on Zenodo, 2026", source: "https://zenodo.org/records/18196407" }
  - { value: Age 16, label: Written and published }
  - { value: "3", label: GitHub stars }
  - { value: MIT, label: Open licensed }
images:
  - src: preprint.webp
    alt: The published research preprint on Zenodo
    caption: "The preprint: Object Commitment as a Diagnostic Pressure Point in Grounded Planning."
featured: true
order: 4
home:
  order: 6
  side: "zenodo · 2026"
  links: [paper]
---

## The problem

AI planning benchmarks are saturating. Agents report 90%+ success rates on standard tasks. The assumption is that high success rates mean robust planning, but success rates measure outcomes, not the reasoning that produced them.

An agent can get to the right answer through fundamentally brittle logic, and you won't know until it fails on a slightly different problem. The question I wanted to answer: is there a pressure point that makes the brittleness visible before it fails in deployment?

## What I found

Object commitment is that pressure point. When you force an agent to explicitly name which objects it's operating on before selecting actions (rather than letting it discover them opportunistically) you expose something important: agents that were planning correctly stay correct, and agents that were guessing in the right direction fall apart.

The study runs a controlled ablation in a deterministic filesystem environment. Action-only variant vs. object-centric variant. Same tasks, same success criteria. The failure modes in the object-centric variant are structured and repeatable. You can predict where they'll occur, which means you can actually debug the reasoning.

## How it works

Environment
: Deterministic filesystem tasks: file operations, directory traversal, conditional logic. Clean ground truth, no ambiguity in success/failure.

Ablation design
: Action-only: agent selects an action and a target is inferred. Object-centric: agent must commit to the specific object before selecting the action.

Failure analysis
: Object-centric variant surfaces consistent failure patterns tied to specific object relationships. These patterns don't appear in aggregate success metrics.

Implication
: High-level success rates are insufficient diagnostics. Object commitment as a forced step is a practical technique for surfacing latent planning failures before deployment.

## Results

The same model planned multi-step tasks with 100% success when there were 4 objects to choose from, and scored 0% at picking the right object once there were more than 30. The plan was fine. It just couldn't tell which file it was talking about.

More training data of the same kind made it worse: 100% success with 300 examples, 0% with 500 or more. The [full tables](https://github.com/vassu-v/action-vs-object-planning#key-findings) and the code to repeat them are in the repo.

Published on Zenodo on 9 January 2026 as *Object Commitment as a Diagnostic Pressure Point in Grounded Planning*, with the code open under MIT.
