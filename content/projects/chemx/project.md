---
title: ChemX
seoTitle: "ChemX: a chemical reaction simulator on an Arduino"
tagline: Physical chemistry simulator controlled from a browser.
summary: "A physical chemistry simulator for students, controlled from a browser and running on an Arduino with 2 KB of RAM."
question: What if you could slow a reaction down and touch it?
year: 2025
period: Dec 2024 – Feb 2025
stack: [Arduino, C++, Electronics, Web]
topics: [Hardware, Education]
links:
  source: https://github.com/vassu-v/ChemX_001
stats:
  - { value: 1st, label: Hardware project I built }
  - { value: 2 mo, label: Built alongside school }
  - { value: 2 KB, label: Of RAM to work with }
featured: false
order: 3
status: shipped
---

## The problem

Chemistry education in school is almost entirely symbolic: equations on a board, molecular diagrams in a textbook. The reactions happen in a flask during a lab session, and then they're over. There's no way to interact with the process, slow it down, reverse it, or ask "what happens if I change this variable."

I wanted to build something you could actually touch and control.

## What I built

ChemX is a physical simulator where chemical reactions happen in hardware. LEDs represent atomic bonds forming and breaking. An electromagnet simulates molecular attraction and repulsion. A web interface lets you select a reaction, adjust variables, and watch it play out on the physical rig in real time. Actual hardware responding, not a simulation on a screen.

It was my first hardware project. I didn't have a framework for thinking about constraint-based building at the time, but this is where I learned it: components don't work the way documentation says they do, and the interesting problems are always at the boundary between the physical and the digital.

## How it works

Hardware rig
: Arduino Uno driving a custom PCB with LED arrays and an electromagnet module. Each reaction is encoded as a timed sequence of hardware events.

Web interface
: Browser-based control panel served from the Arduino. Select reaction type, trigger it, watch the rig respond in real time.

Reactions
: Acid-base neutralisation, oxidation-reduction, and precipitation reactions, each with distinct LED patterns and electromagnet states.

Constraint design
: The Arduino's 2KB of RAM meant every byte mattered. Taught me to optimise before I knew what optimisation was.

## Results

Shown at a science exhibition, built in two months alongside school. It led directly to the [LiFi mesh](/projects/lifi-network/).
