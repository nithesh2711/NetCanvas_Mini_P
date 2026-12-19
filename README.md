# NetCanvas | Interactive Computer Networking Lab

**Learn. Visualize. Simulate. Understand Networks.**

NetCanvas is an interactive, web-based computer networking learning platform built with Next.js, React, TypeScript, and Tailwind CSS. It brings together visual simulations, algorithm steppers, topology diagrams, OSI layer encapsulation walkthroughs, and topic-based practice quizzes in a unified, theme-aware workspace.

![NetCanvas home page](./public/netcanvas-home.png)

---

## Table of Contents

- [Interactive Modules](#interactive-modules)
- [Project Architecture & Folder Structure](#project-architecture--folder-structure)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Local Reverse Proxy (Caddy)](#local-reverse-proxy-caddy)
- [Project Links](#project-links)

---

## Interactive Modules

### 1. Packet Simulator (`/packet-simulator`)
- Build custom virtual networks with **PCs, Laptops, Servers, Switches, Routers, and Hubs**.
- Configure **Source** and **Destination** devices, **Single path (unicast)** or **Send to all connected devices (multi-link)** transmission modes, end-device relay, and server replies.
- Tune **Number of packets**, **Bandwidth**, **Queue capacity**, **Sender rate**, **Packet size**, **Link delay**, and **Retransmission** settings (with per-link bandwidth overrides).
- Watch a 3-second source-device startup animation followed by real-time packet movement, queuing, drops, and deliveries with **Send Packet**, **Start**, **Pause**, **Step**, **Stop**, **Reset**, and **Live status** metrics.
- Includes an interactive **How Packets Travel** step-by-step guide.

### 2. Routing Algorithms (`/routing-algorithms`)
- Dedicated interactive visualizers and graph editors for:
  - **Distance Vector Routing (DVR / Bellman-Ford)** — `/routing-algorithms/dvr`
  - **Link State Routing (LSR / Dijkstra)** — `/routing-algorithms/lsr`
  - **Path Vector Routing (PVR)** — `/routing-algorithms/pvr`
  - **Side-by-Side Comparison** — `/routing-algorithms/compare`
- Step through routing table updates, inspect formulas, view color-coded shortest paths, and read inline glossary/explanation panels.

### 3. Network Topologies (`/network-topologies` & `/network-topology/interactive`)
- Explore interactive diagrams, characteristics, advantages, and trade-offs for **Star**, **Bus**, **Ring**, **Mesh**, **Tree**, and **Hybrid** topologies.
- Includes an interactive topology workspace (`/network-topology/interactive`) with device placement, link creation, automatic graph-based topology classification, and guided exercises.

### 4. OSI Model (`/osi-model`)
- Interactive walkthrough of all **7 OSI layers** (Physical through Application).
- Enter a custom message and step through **encapsulation**, **PDU/data-unit transformations**, **protocol headers**, and **transmission visualization** layer by layer.

### 5. Practice Quizzes (`/practice-quizzes`)
- 100-question bank (**25 questions per topic** across Packet Simulator, Routing Algorithms, Network Topologies, and OSI Model; **8 Easy / 9 Medium / 8 Hard** per topic) with detailed explanations.
- Configurable quiz dashboard: filter by topic(s), difficulty, and question count presets.
- Full quiz interface with question navigator, **Previous / Next / Skip / Clear / Save for Review**, progress bar, confirmation dialogs, results breakdown by topic & difficulty, and filterable answer review.
- `/practise-quizzes` automatically redirects to `/practice-quizzes`.

---

## Project Architecture & Folder Structure

```text
netcanvas/
├── app/                                  # Next.js App Router pages & global layout
│   ├── globals.css                       # Tailwind CSS v4 + light/dark --nc-* theme tokens
│   ├── layout.tsx                        # Root layout, metadata, pre-hydration theme Script, AppShell
│   ├── page.tsx                          # Home / landing dashboard
│   ├── network-topologies/page.tsx       # Network Topologies lesson & comparison page
│   ├── network-topology/interactive/     # Interactive topology builder & simulator page
│   ├── osi-model/page.tsx                # OSI Model interactive module page
│   ├── packet-simulator/page.tsx         # Packet Simulator workspace page
│   ├── practice-quizzes/page.tsx         # Practice Quizzes module page
│   ├── practise-quizzes/page.tsx         # Redirects to /practice-quizzes
│   └── routing-algorithms/               # Routing Algorithms hub + DVR, LSR, PVR, Compare pages
│
├── components/                           # UI & feature modules
│   ├── AppShell.tsx                      # Responsive sidebar, mobile drawer, header & theme toggle
│   ├── Footer.tsx                        # Site footer with module links
│   ├── Icons.tsx                         # Shared SVG icon set
│   ├── ModulePlaceHolder.tsx             # Reusable placeholder component
│   ├── NetworkIllustration.tsx           # Home page hero network illustration
│   ├── NetworkTopologyModule.tsx         # Network Topologies interactive explorer
│   ├── ThemeToggle.tsx                   # Light / dark theme switcher (persisted in localStorage)
│   ├── TopologyDiagram.tsx               # SVG topology diagrams
│   ├── topology.css                      # Topology-specific styles
│   │
│   ├── osi/                              # OSI Model module
│   │   ├── index.ts                      # Public entry export
│   │   ├── OsiModule.tsx                 # Top-level OSI module container
│   │   ├── components/                   # Dashboard, layer stack, encapsulation, packet inspection, controls
│   │   ├── data/                         # Layer definitions & simulation step data
│   │   ├── hooks/                        # useOsiSimulation state hook
│   │   └── styles/                       # Scoped OSI module styles
│   │
│   ├── packet-simulator/                 # Packet Simulator module
│   │   ├── PacketSimulator.tsx           # Main simulator workspace, playback & drawers
│   │   ├── Workspace.tsx                 # Pan/zoom SVG canvas, packet & startup animations, legend
│   │   ├── LeftControls.tsx              # Device palette, connect/delete tools, link bandwidth override
│   │   ├── RightControls.tsx             # Packet transmission configuration controls
│   │   ├── SidePanels.tsx                # Live status table, event log, packet status summary
│   │   ├── InfoSections.tsx              # Selected device/link details & packet trail
│   │   ├── GuideCard.tsx                 # "How Packets Travel" step-by-step guide
│   │   ├── DeviceGlyph.tsx               # Device SVG shapes & mini palette icons
│   │   ├── Docks.tsx                     # Resizable dock helpers
│   │   └── ui.tsx                        # Shared simulator UI primitives & StatsGrid
│   │
│   ├── quiz/                             # Practice Quizzes module
│   │   ├── index.ts                      # Public entry export (QuizModule)
│   │   ├── QuizModule.tsx                # Dashboard → Quiz → Results flow
│   │   ├── types.ts                      # Shared TypeScript interfaces
│   │   ├── config/quizConfig.ts          # Difficulty labels, 8/9/8 split, count presets, score bands
│   │   ├── data/                         # 100-question bank across 4 topics + registry
│   │   ├── hooks/useQuizSession.ts       # Reducer managing answers, skips, review flags & navigation
│   │   ├── utils/                        # Question builders, bank validation, quiz builder & scoring
│   │   ├── components/                   # Dashboard, QuizInterface, QuestionCard, Navigator, Results, Review
│   │   └── styles/quiz-module.css        # Scoped .nc-quiz theme-aware styles
│   │
│   ├── routing/                          # Routing Algorithms shared UI components
│   │   ├── BackNav.tsx, ExplanationPanel.tsx, FormulaCard.tsx, GraphEditor.tsx,
│   │   └── LearningSummary.tsx, Legend.tsx, Stepper.tsx, Term.tsx, Topology.tsx
│   │
│   └── simulator/                        # Interactive topology simulator components
│       ├── DeviceIcon.tsx, GuidePanel.tsx, InteractiveSimulator.tsx,
│       └── Panels.tsx, simulator.css, useSimulation.ts, Workspace.tsx
│
├── lib/                                  # Core domain logic & data
│   ├── modules.ts                        # Navigation & dashboard module registry
│   ├── topologies.ts                     # Topology metadata, pros/cons & comparisons
│   ├── packet-simulator/                 # Discrete-event packet engine, graph, snapshot, validation, guide
│   ├── routing/                          # DVR, LSR, PVR algorithms, graph helpers, colors & glossary
│   └── simulator/                        # Topology classifier, route planner, reducer & device metadata
│
├── public/                               # Static images, logos & SVG assets
├── tests/                                # Automated Node.js tests
│   └── simulator-topology.test.mjs       # Simulator & topology classification tests
│
├── Caddyfile                             # Local Caddy reverse-proxy config (http://netcanvas.test)
├── Caddyfile_old/Caddyfile               # Previous Caddyfile backup
├── next.config.ts                        # Next.js config (Turbopack CSS rule, cacheComponents, allowedDevOrigins)
├── tsconfig.json                         # TypeScript configuration (@/* path alias)
├── eslint.config.mjs                     # ESLint configuration
└── package.json                          # Dependencies & npm scripts
```

---

## Technology Stack

| Technology | Role |
| --- | --- |
| **Next.js 16.5** | App Router, Turbopack, routing & server/client rendering |
| **React 19.3** | Component-based UI & state management |
| **TypeScript 5** | Type-safe simulation engines, algorithms, and UI |
| **Tailwind CSS 4** | Utility-first styling with CSS custom properties (`--nc-*`) for light/dark themes |
| **Node.js Test Runner** | Automated unit tests (`node --test`) for simulator and topology logic |
| **Caddy** | Optional local reverse proxy (`http://netcanvas.test` → `127.0.0.1:3000`) |

---

## Getting Started

### Prerequisites

- **Node.js** 20+ and **npm**

### Installation & Development

```bash
# 1. Clone the repository
git clone https://github.com/nithesh2711/NetCanvas_Mini_P.git
cd NetCanvas_Mini_P

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server (`next dev`) |
| `npm run build` | Creates a production build (`next build`) |
| `npm start` | Starts the production server (`next start`) |
| `npm run lint` | Runs ESLint across the project |
| `npm test` | Runs `node --test tests/simulator-topology.test.mjs` |

---

## Local Reverse Proxy (Caddy)

The repository includes a `Caddyfile` to serve the local dev server at `http://netcanvas.test`:

```caddyfile
http://netcanvas.test {
	reverse_proxy 127.0.0.1:3000
}
```

Ensure `netcanvas.test` is mapped to `127.0.0.1` in your hosts file if using Caddy locally (`allowedDevOrigins` in `next.config.ts` already permits `netcanvas.test`).

---

## Project Links

- **GitHub Repository:** [nithesh2711/NetCanvas_Mini_P](https://github.com/nithesh2711/NetCanvas_Mini_P)
- **Live Demo:** [netcanvas27.vercel.app](https://netcanvas27.vercel.app/)
