// lib/packet-simulator/guide.ts
export interface GuideStep {
  title: string;
  simple: string;
  technical: string;
}

export const GUIDE_STEPS: GuideStep[] = [
  {
    title: "1. The source creates packets",
    simple:
      "Large messages are cut into small pieces called packets. The source device creates them one after another.",
    technical:
      "The sender's network card emits packets back-to-back at its line rate (the Sender rate in Advanced settings). Each packet carries source/destination addresses and a payload.",
  },
  {
    title: "2. Packets enter the outgoing link",
    simple:
      "Each packet is put onto the cable that leads away from the source. The cable can only carry data at its bandwidth.",
    technical:
      "Transmission time = packet size ÷ link bandwidth. A faster link serialises packets sooner; a slower link keeps the next packets waiting.",
  },
  {
    title: "3. Packets travel through connected devices",
    simple:
      "Packets hop from device to device along the links. Switches and hubs pass them along inside the local network.",
    technical:
      "Each hop adds transmission time plus propagation delay. A switch forwards toward the destination port; a hub repeats the signal on every port.",
  },
  {
    title: "4. Routers process the packets",
    simple:
      "A router looks at each packet's destination and decides which link to send it out on next.",
    technical:
      "The router receives the packet in full, picks the outgoing interface (here: the shortest path), and places the packet in that interface's output queue.",
  },
  {
    title: "5. Packets wait in queues when links are busy",
    simple:
      "If packets arrive faster than the next link can send them, they line up and wait their turn, like cars at a toll booth.",
    technical:
      "Each outgoing link has a FIFO output queue. When arrival rate > link rate, queue occupancy grows. Waiting adds queueing delay.",
  },
  {
    title: "6. Packets are dropped when a queue is full",
    simple:
      "A queue can only hold so many packets. When it is full, extra packets are thrown away. This is packet loss.",
    technical:
      "Tail drop: a packet arriving at a full queue is discarded. The loss count comes directly from queue capacity and the arrival/service rates, not from chance. With retransmit on, the sender retries after a timeout.",
  },
  {
    title: "7. Packets reach the destination",
    simple:
      "Packets that survive the whole journey arrive at the destination. A server can send a small reply back.",
    technical:
      "Delivery is counted when the last bit arrives. A server reply is a separate small packet that travels back along the reverse path and competes for the same queues.",
  },
  {
    title: "8. Final statistics",
    simple:
      "At the end the simulator shows how many packets were sent, delivered and dropped, and the loss percentage.",
    technical:
      "Loss % = lost ÷ sent × 100. Throughput = delivered bits ÷ elapsed time. Try raising bandwidth or queue capacity and send again: the loss changes, and identical inputs always give identical results.",
  },
];