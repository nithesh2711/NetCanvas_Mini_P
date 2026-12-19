# NetCanvas | Interactive Computer Networking Lab

**Learn. Visualize. Simulate. Understand Networks.**

NetCanvas is an interactive computer networking learning platform designed to help students and learners build real intuition for how networks work. Instead of relying only on static textbook diagrams, NetCanvas lets you build virtual networks, watch packets move in real time, step through routing algorithms, explore how data travels across the 7 OSI layers, and test your knowledge with guided quizzes.

![NetCanvas home page](./public/netcanvas-home.png)

---

## Why NetCanvas?

Computer networking concepts—like packet queuing, congestion, routing table convergence, and encapsulation—can feel abstract when read on paper. NetCanvas turns those concepts into hands-on visual experiences:

- **Visual First:** See devices, links, queues, packet drops, and shortest paths animate right in front of you.
- **Experiment Freely:** Change bandwidths, queue sizes, link costs, or network layouts and immediately observe how the network responds.
- **Guided Learning:** Built-in explanations, step-by-step walkthroughs, and quiz rationales help you understand *why* something happens, not just *what* happened.
- **Exam & Lab Ready:** Covers core undergraduate networking topics commonly tested in coursework, lab exams, and technical interviews.

---

## Learning Modules

### 1. Packet Simulator (`/packet-simulator`)
Experience how data actually travels across a network from source to destination.
- **Build Your Network:** Place **PCs, Laptops, Servers, Switches, Routers, and Hubs** on the workspace and connect them with custom links.
- **Control Traffic & Conditions:** Choose a source and destination, switch between **Single path (unicast)** and **Send to all connected devices (multi-link)**, enable **Server replies**, and adjust **Number of packets, Bandwidth, Queue capacity, Sender rate, Packet size, Link delay,** and **Retransmissions**.
- **Watch Congestion & Delivery Happen:** Observe packets queuing at busy routers, dropping when buffers overflow, and reaching their destination—complete with live packet counts, throughput, loss percentage, and an event log.
- **How Packets Travel Guide:** Open the built-in step-by-step guide to connect what you see on the canvas with real networking concepts.

---

### 2. Routing Algorithms (`/routing-algorithms`)
Understand how routers decide where to send packets across interconnected networks.
- **Distance Vector Routing (DVR):** Step through the Bellman-Ford process as routers share distance vectors with neighbors and gradually converge on shortest paths.
- **Link State Routing (LSR):** Watch Dijkstra’s algorithm build a shortest-path tree from a complete view of network link costs.
- **Path Vector Routing (PVR):** See how full AS/node paths are advertised and checked to prevent routing loops.
- **Algorithm Comparison:** Compare DVR, LSR, and PVR side by side to understand their trade-offs in convergence speed, overhead, and scalability.
- **Custom Graphs & Explanations:** Edit nodes and link weights, step forward or backward through iterations, and read plain-language explanations and formulas at each step.

---

### 3. Network Topologies (`/network-topologies` & `/network-topology/interactive`)
Explore how the physical and logical arrangement of devices shapes a network’s reliability, cost, and performance.
- **Core Topologies Covered:**
  - **Star** — Central hub/switch connectivity, easy fault isolation, single point of failure.
  - **Bus** — Shared backbone cable, simple layout, collision and scaling limits.
  - **Ring** — Closed loop forwarding, predictable token/path flow, break sensitivity.
  - **Mesh** — Redundant point-to-point links, high fault tolerance, higher cabling cost.
  - **Tree** — Hierarchical star-of-stars structure for scalable campus/enterprise networks.
  - **Hybrid** — Real-world combinations tailored to specific performance and reliability needs.
- **Interactive Topology Builder:** Create your own layouts, test connectivity, and see NetCanvas automatically classify the resulting topology.

---

### 4. OSI Model (`/osi-model`)
Demystify the **7 layers of the OSI Model** by watching a real message travel down and back up the protocol stack.
- **All 7 Layers Explained:** Physical, Data Link, Network, Transport, Session, Presentation, and Application—with clear roles, protocols, and Protocol Data Units (Bits, Frames, Packets, Segments, Data).
- **Live Encapsulation Walkthrough:** Type a custom message and step through how headers and trailers are added at each layer on the sender side, transmitted across the medium, and stripped back off at the receiver.
- **Packet Inspection:** Inspect what changes at every layer so the distinction between frames, packets, and segments becomes second nature.

---

### 5. Practice Quizzes (`/practice-quizzes`)
Reinforce what you’ve learned and check your readiness across all core topics.
- **100 Curated Questions:** **25 questions per topic** across Packet Simulator, Routing Algorithms, Network Topologies, and the OSI Model, balanced across **Easy, Medium, and Hard** difficulty levels.
- **Flexible Practice Modes:** Focus on a single topic or mix multiple topics, choose your difficulty, and pick a question count that fits your study session.
- **Exam-Style Workspace:** Jump between questions with the numbered navigator, skip questions, clear answers, or flag items to review before submitting.
- **Detailed Results & Answer Review:** View your overall score, performance breakdown by topic and difficulty, and filterable explanations for every question.

---

## Experience & Design

- **Light & Dark Modes:** Switch themes anytime from the header; your preference is remembered across sessions.
- **Responsive Layout:** Works cleanly across desktop and smaller screens with a collapsible navigation sidebar.
- **Self-Contained & Fast:** All simulations, routing steps, OSI walkthroughs, and quizzes run directly in the browser with no external backend required.

---

## Quick Start

```bash
git clone https://github.com/nithesh2711/NetCanvas_Mini_P.git
cd NetCanvas_Mini_P
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Links

- **GitHub Repository:** [nithesh2711/NetCanvas_Mini_P](https://github.com/nithesh2711/NetCanvas_Mini_P)
- **Live Application:** [netcanvas27.vercel.app](https://netcanvas27.vercel.app/)

---

## Technologies & Tools Used

| Technology / Tool | Purpose |
| --- | --- |
| **Next.js 16** | Web application framework & routing |
| **React 19** | Interactive user interface |
| **TypeScript 5** | Type-safe application and simulation logic |
| **Tailwind CSS 4** | Responsive styling and light/dark theming |
| **Node.js Test Runner** | Automated unit tests |
| **ESLint** | Code quality and linting |
| **Caddy** | Local reverse-proxy configuration |
| **Git & GitHub** | Version control and repository hosting |
| **Vercel** | Production deployment |
