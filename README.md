# NetCanvas | Interactive Computer Networking Learning Platform

**Learn. Visualize. Simulate. Understand Networks.**

NetCanvas is a web-based learning platform for exploring computer networking through topology diagrams, a hands-on network simulator, and learning modules.

## Overview

We built NetCanvas to make networking concepts easier to explore through visual demonstrations and interactive practice. The app combines topology lessons with a workspace where learners can create a virtual network and simulate packet delivery.

![NetCanvas home page](./public/netcanvas-home.png)

## Key Features

### Interactive Network Topologies

Explore diagrams and comparisons for:

- Star
- Bus
- Ring
- Mesh
- Tree
- Hybrid

### Network Simulation Workspace

- Add, arrange, rename, and connect virtual network devices.
- Simulate unicast and fan-out packet transmission over the configured links.
- Inspect packet progress, route details, topology classification, and an event log.
- Follow guided topology exercises.

### Networking Learning Modules

The app provides navigation for IP Subnetting, Routing Algorithms, Packet Simulation, Network Topologies, the OSI Model, and Practice Quizzes. Network topology lessons and the interactive simulator are implemented. The other learning-module routes currently display placeholder pages.

### User Interface

- Light and dark themes.
- Responsive layouts and shared navigation.

## Technology Stack

| Technology | Application |
| --- | --- |
| Next.js 16 | Web application framework |
| React 19 | Component-based user interface |
| TypeScript | Application and simulator logic |
| Tailwind CSS 4 | Styling |
| Node.js test runner | Simulator and topology tests |
| Caddy | Local reverse-proxy configuration (`Caddyfile`) |
| Git and GitHub | Version control and source hosting |
| Vercel | Live application deployment |

## Development Contributions

- **Frontend development:** Built the application interface, reusable components, navigation, and page layouts.
- **Theme management:** Implemented light and dark themes with theme-aware styling.
- **Topology exploration:** Developed topology diagrams, descriptions, and comparison content.
- **Interactive simulation:** Implemented the simulator workspace, device and connection interactions, and packet transmission behavior.
- **Networking logic:** Implemented graph-based topology classification and packet path planning.
- **Learning module navigation:** Organized the available networking topics and their routes.
- **Development workflow:** Configured the local Caddy reverse proxy and GitHub-based source workflow.

## Challenges & Technical Solutions

| Challenge | Approach |
| --- | --- |
| Visualizing abstract networking concepts | Added interactive topology diagrams and a visual simulation workspace. |
| Representing different network structures | Implemented topology-specific diagrams and graph-based classification. |
| Simulating packet transmission | Planned packet routes from device links and modeled transmission in stages. |
| Maintaining consistent themes | Applied shared theme-aware styles across the application. |
| Maintaining navigation across modules | Used shared navigation and Next.js routes for learning areas and the simulator. |

## Project Outcomes

- Built a web platform that brings networking topology lessons and a virtual network simulator together.
- Added guided exercises and visual feedback for experimenting with network layouts and packet paths.
- Added a set of networking module routes, with some module content still to be implemented.
- Added automated tests for simulator and topology behavior.

## Project Links

| Resource | Link |
| --- | --- |
| Source code | [GitHub repository](https://github.com/nithesh2711/NetCanvas_Mini_P) |
| Live application | [NetCanvas demo](https://netcanvas27.vercel.app/) |

## Project Information

- **Project name:** NetCanvas
- **Domain:** Computer Networks and Web Development
- **Project type:** Interactive educational web application
- **Development status:** Ongoing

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
