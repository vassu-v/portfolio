---
title: LiFi Mesh
seoTitle: "LiFi mesh with ESP8266 and infrared: a tabletop prototype"
description: "A tabletop infrared mesh that passes emergency messages between street-lamp nodes without phone networks. ESP8266 boards, up to 5 nodes, 20 cm range."
tagline: Off-grid IR mesh that turns street lamps into emergency nodes.
summary: "A tabletop prototype of an off-grid infrared mesh, built to show how solar street lamps could relay messages when phone towers fail. Tested with up to 5 nodes."
question: What if street lamps carried messages when towers fail?
year: 2025
period: Dec 2025 – Jan 2026
stack: [C, Arduino, ESP8266, IR]
topics: [Hardware, Mesh networks]
keywords: [ESP8266 mesh network, infrared communication Arduino, LiFi project, gradient routing, disaster communication]
updated: 2026-12-22
links:
  source: https://github.com/vassu-v/D-LiFi-Proto
stats:
  - { value: 5 nodes, label: Most tested at once, source: "https://github.com/vassu-v/D-LiFi-Proto#performance" }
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

During disasters (floods, earthquakes, cyclones) power grids and mobile networks fail at the same time. Emergency coordination becomes impossible precisely when it's needed most. Anything that depends on the internet is the first to go.

Solar street lamps have a pole, a battery and a panel, and they don't need the grid. The question was whether you could turn them into a communication mesh without modifying the existing infrastructure permanently.

## What I built

A tabletop prototype. Each node is an ESP8266 board with infrared LEDs and a receiver, standing in for one street lamp. Nodes pass messages to each other with light, hop by hop, until they reach a headquarters node connected to a laptop.

It isn't fitted to any real lamp. On the table the nodes sat about 20 cm apart. Real poles are far further than that and would need amplifiers and focusing lenses, which this prototype doesn't have.

## How it works

Hardware
: A NodeMCU ESP8266, a TSOP38238 receiver and infrared LEDs facing four directions. The 38 kHz signal helps the receiver ignore sunlight. The [full parts list](https://github.com/vassu-v/D-LiFi-Proto#hardware) is in the readme.

Routing
: Headquarters sends a message outward and every node remembers how many hops away it is. Replies then travel "downhill", always to a node with a smaller number. If a node fails or moves, headquarters has to send that first message again to redraw the map.

Power
: USB or a small battery in the prototype. The lamp's own solar battery is the plan for a real one.

Protocol
: Five message types, from "redraw the map" to an SOS button on each node. Every message is sent two or three times, and nodes ignore the ones they've already seen.

## Results

Messages crossed up to 5 nodes reliably indoors, at one to two seconds per hop. There's no encryption yet. I showed it at the CBSE Regional Science Exhibition 2025–26. It grew directly out of [ChemX](/projects/chemx/), my first hardware project.
