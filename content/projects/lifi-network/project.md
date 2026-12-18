---
title: LiFi Mesh
tagline: Off-grid IR mesh that turns street lamps into emergency nodes.
summary: "An off-grid infrared mesh that turns solar street lamps into message relays when phone towers fail, held stable across multiple hops in live testing."
question: What if street lamps carried messages when towers fail?
year: 2025
period: Dec 2025 – Jan 2026
stack: [C, Arduino, ESP8266, IR]
topics: [Hardware, Mesh networks]
links:
  source: https://github.com/vassu-v/D-LiFi-Proto
stats:
  - { value: Multi-hop, label: Stable in live testing }
  - { value: "2025", label: CBSE Regional Science Exhibition }
  - { value: "6", label: GitHub stars }
  - { value: "5", label: Forks }
images:
  - src: lifi_exhibit.webp
    alt: D-LiFi-Proto exhibition table with the mesh-node prototype, laptop demo, and printed project poster
    caption: The exhibition table, with the mesh-node prototype, the laptop demo and the poster.
  - src: lifi_slide.webp
    alt: Title slide for the Disaster-Resilient Communication System presentation
    caption: Title slide of the presentation.
  - src: lifi_report.webp
    alt: Excerpt from the project report listing the rationale, scientific principles, and hardware materials used
    caption: From the project report, the rationale, principles and materials.
featured: true
order: 3
home:
  order: 3
  side: "multi-hop · 2025"
---

## The problem

During disasters (floods, earthquakes, cyclones) power grids and mobile networks fail at the same time. Emergency coordination becomes impossible precisely when it's needed most. Battery-powered radios require infrastructure, and internet-dependent systems are the first to go.

The street lamps are already there. Most of them run on solar. The question was whether you could turn them into a communication mesh without modifying the existing infrastructure permanently.

## What I built

D-LiFi-Proto, a disaster-resilient LiFi network, retrofits solar street lamps with ESP8266 microcontrollers and IR transceivers. Each lamp becomes a mesh node. Messages hop between nodes using gradient-based routing, finding the optimal path through the network in real time, without any central server.

The system operates entirely off-grid. No power grid dependency. No mobile network. Just the solar panels that are already charging the lamps, and line-of-sight IR between nodes.

## How it works

Hardware
: ESP8266 microcontrollers with IR transceivers clipped to existing lamp fixtures. No permanent modification required.

Routing
: Gradient-based routing calculates the best path through the mesh dynamically. Nodes that fail simply get routed around.

Power
: Each node draws from the lamp's existing solar battery. Works even if the grid is down and the lamp's LED circuit isn't.

Protocol
: Custom hop-based messaging in C. Messages include priority levels so emergency alerts preempt normal traffic.

## Results

Stable multi-hop delivery in live testing, shown at the CBSE Regional Science Exhibition 2025–26. It grew directly out of [ChemX](/projects/chemx/), my first hardware project.
