# NetCanvas

## Overview

I built NetCanvas as a browser-based networking learning app. The current implementation focuses on visual topology lessons and a hands-on network simulator.

## Features

- Browse learning areas for packet simulation, IP subnetting, routing algorithms, network topologies, the OSI model, and practice quizzes.
- Explore interactive diagrams and comparisons for star, bus, ring, mesh, tree, and hybrid topologies.
- Build a virtual network by placing devices and connecting links; run unicast or fan-out packet simulations and inspect the route and event log.
- Use guided topology exercises and light/dark themes.

## Tech Stack

- TypeScript, React 19, and Next.js 16
- Tailwind CSS 4
- ESLint 9 and Node.js built-in test runner

## What I Built

- I implemented the topology lessons, diagrams, and topology comparison content.
- I implemented the interactive network workspace, device and link editing, topology classification, packet-routing simulation, and guided exercises. The simulator is an educational model, not a production network emulator.
- I built the shared navigation and light/dark theme controls.

<!-- TODO: Confirm which of these features and modules reflect your personal contributions. -->

## Challenges & Solutions

<!-- TODO: Add a specific challenge you encountered and the solution you implemented. -->

## Results

- `npm test`: 18 simulator and topology tests passed.
- I have not included a performance or user-impact metric because none was provided.

<!-- TODO: Add a measured impact metric or concrete outcome, if available. -->

## Getting Started

Requires Node.js and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Next.js. To create and run a production build:

```bash
npm run build
npm run start
```

Run the available checks with:

```bash
npm test
npm run lint
```
