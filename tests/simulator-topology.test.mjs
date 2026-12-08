import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { after, test } from "node:test";

const loadModule = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, "..");
const output = fs.mkdtempSync(path.join(os.tmpdir(), "netcanvas-simulator-tests-"));
const compiler = path.join(root, "node_modules", "typescript", "bin", "tsc");

execFileSync(
  process.execPath,
  [
    compiler,
    "--target",
    "ES2020",
    "--module",
    "commonjs",
    "--moduleResolution",
    "node",
    "--strict",
    "--skipLibCheck",
    "--rootDir",
    root,
    "--outDir",
    output,
    path.join(root, "lib", "simulator", "engine.ts"),
    path.join(root, "lib", "simulator", "topology.ts"),
    path.join(root, "lib", "simulator", "routes.ts"),
  ],
  { cwd: root, stdio: "inherit" },
);

const { planTransmission } = loadModule(path.join(output, "lib", "simulator", "engine.js"));
const { classifyTopology } = loadModule(path.join(output, "lib", "simulator", "topology.js"));
const { INTERACTIVE_PATH, TOPOLOGY_PATH } = loadModule(path.join(output, "lib", "simulator", "routes.js"));

after(() => fs.rmSync(output, { recursive: true, force: true }));

const makeDevices = (types) =>
  types.map((type, index) => ({
    id: `d${index + 1}`,
    type,
    name: `${type === "pc" ? "PC" : type[0].toUpperCase() + type.slice(1)}-${index + 1}`,
    x: 100 + index * 100,
    y: 200,
  }));

const makeLinks = (pairs) =>
  pairs.map(([a, b], index) => ({ id: `l${index + 1}`, a, b }));

const cycle4 = () => ({
  devices: makeDevices(["pc", "pc", "pc", "pc"]),
  links: makeLinks([
    ["d1", "d2"],
    ["d2", "d3"],
    ["d3", "d4"],
    ["d4", "d1"],
  ]),
});

const singlePath = (devices, links, src = "d1", dst = "d2", opts = {}) =>
  planTransmission(devices, links, src, dst, {
    reply: false,
    relayEndDevices: false,
    ...opts,
  });

test("four-PC ring routes to a non-adjacent destination through the shortest relay path", () => {
  const { devices, links } = cycle4();
  const result = singlePath(devices, links, "d1", "d3", { relayEndDevices: true });
  assert.equal(classifyTopology(devices, links).kind, "ring");
  assert.equal(result.ok, true);
  assert.deepEqual(result.plan.path, ["d1", "d2", "d3"]);
  assert.equal(result.plan.stages.length, 2);
});

test("removing a ring edge changes classification and recomputes the surviving route", () => {
  const { devices, links } = cycle4();
  const opened = links.filter((link) => link.id !== "l4");
  assert.notEqual(classifyTopology(devices, opened).kind, "ring");
  const result = singlePath(devices, opened, "d1", "d3", { relayEndDevices: true });
  assert.equal(result.ok, true);
  assert.deepEqual(result.plan.path, ["d1", "d2", "d3"]);
});

test("a four-device full mesh has six unique links and classifies as mesh", () => {
  const devices = makeDevices(["pc", "pc", "pc", "pc"]);
  const pairs = [];
  for (let a = 1; a <= 4; a++)
    for (let b = a + 1; b <= 4; b++) pairs.push([`d${a}`, `d${b}`]);
  const links = makeLinks(pairs);
  assert.equal(links.length, (devices.length * (devices.length - 1)) / 2);
  assert.equal(new Set(links.map(({ a, b }) => [a, b].sort().join("|"))).size, 6);
  assert.equal(classifyTopology(devices, links).kind, "mesh");
});

test("a connected mesh with missing links remains a partial mesh", () => {
  const devices = makeDevices(["router", "router", "router", "router"]);
  const links = makeLinks([
    ["d1", "d2"],
    ["d2", "d3"],
    ["d3", "d4"],
    ["d4", "d1"],
    ["d1", "d3"],
  ]);
  links.push({ id: "duplicate", a: "d1", b: "d2" });
  const result = classifyTopology(devices, links);
  assert.equal(result.kind, "mesh");
  assert.match(result.summary, /Partial mesh/);
  assert.match(result.details[0], /full mesh/);
});

test("mesh unicast selects one real shortest path", () => {
  const devices = makeDevices(["pc", "pc", "pc", "pc"]);
  const links = makeLinks([
    ["d1", "d2"],
    ["d1", "d3"],
    ["d1", "d4"],
    ["d2", "d3"],
    ["d2", "d4"],
    ["d3", "d4"],
  ]);
  const result = singlePath(devices, links, "d1", "d3", { mode: "unicast" });
  assert.equal(result.ok, true);
  assert.equal(result.plan.mode, "unicast");
  assert.deepEqual(result.plan.path, ["d1", "d3"]);
  assert.equal(result.plan.stages.length, 1);
});

test("fan-out creates three independent branches over the source's three real links", () => {
  const devices = makeDevices(["pc", "pc", "pc", "pc"]);
  const links = makeLinks([
    ["d1", "d2"],
    ["d1", "d3"],
    ["d1", "d4"],
  ]);
  const result = singlePath(devices, links, "d1", "d3", { mode: "fanout" });
  assert.equal(result.ok, true);
  assert.equal(result.plan.mode, "fanout");
  assert.equal(result.plan.stages[0].hops.length, 3);
  assert.equal(result.plan.stages[0].deliveryCount, 3);
  assert.equal(new Set(result.plan.stages[0].hops.map((hop) => hop.branchId)).size, 3);
  assert.ok(result.plan.stages[0].hops.every((hop) => links.some((link) => link.id === hop.linkId)));
});

test("an unreachable fan-out destination does not cancel reachable branches", () => {
  const devices = makeDevices(["pc", "pc", "pc", "pc"]);
  const links = makeLinks([
    ["d1", "d2"],
    ["d1", "d3"],
  ]);
  const result = singlePath(devices, links, "d1", "d4", { mode: "fanout" });
  assert.equal(result.ok, true);
  assert.equal(result.plan.stages.length, 1);
  assert.equal(result.plan.stages[0].deliveryCount, 2);
  assert.equal(result.plan.failures.length, 1);
});

test("star communication traverses its central switch", () => {
  const devices = makeDevices(["pc", "switch", "pc"]);
  const links = makeLinks([
    ["d1", "d2"],
    ["d2", "d3"],
  ]);
  const result = singlePath(devices, links, "d1", "d3");
  assert.equal(classifyTopology(devices, links).kind, "incomplete");
  assert.equal(result.ok, true);
  assert.deepEqual(result.plan.path, ["d1", "d2", "d3"]);
  const threeLeafStarDevices = makeDevices(["pc", "switch", "pc", "pc", "pc"]);
  const threeLeafStarLinks = makeLinks([
    ["d1", "d2"],
    ["d2", "d3"],
    ["d2", "d4"],
    ["d2", "d5"],
  ]);
  assert.equal(classifyTopology(threeLeafStarDevices, threeLeafStarLinks).kind, "star");
});

test("bus transmission follows its hub backbone and observes attached devices", () => {
  const devices = makeDevices(["pc", "hub", "hub", "hub", "pc", "pc"]);
  const links = makeLinks([
    ["d1", "d2"],
    ["d2", "d3"],
    ["d3", "d4"],
    ["d4", "d5"],
    ["d3", "d6"],
  ]);
  assert.equal(classifyTopology(devices, links).kind, "bus");
  const result = singlePath(devices, links, "d1", "d5");
  assert.equal(result.ok, true);
  assert.deepEqual(result.plan.path, ["d1", "d2", "d3", "d4", "d5"]);
  assert.ok(result.plan.stages[2].hops.some((hop) => hop.kind === "flood" && hop.to === "d6"));
});

test("tree communication crosses its root and branch switches", () => {
  const devices = makeDevices(["pc", "switch", "router", "switch", "pc", "pc"]);
  const links = makeLinks([
    ["d1", "d2"],
    ["d2", "d3"],
    ["d3", "d4"],
    ["d4", "d5"],
    ["d3", "d6"],
  ]);
  assert.equal(classifyTopology(devices, links).kind, "tree");
  const result = singlePath(devices, links, "d1", "d5");
  assert.equal(result.ok, true);
  assert.deepEqual(result.plan.path, ["d1", "d2", "d3", "d4", "d5"]);
});

test("interconnected stars classify as hybrid and route between branches", () => {
  const devices = makeDevices(["pc", "pc", "switch", "switch", "pc", "pc"]);
  const links = makeLinks([
    ["d1", "d3"],
    ["d2", "d3"],
    ["d3", "d4"],
    ["d4", "d5"],
    ["d4", "d6"],
  ]);
  assert.equal(classifyTopology(devices, links).kind, "hybrid");
  const result = singlePath(devices, links, "d1", "d5");
  assert.equal(result.ok, true);
  assert.deepEqual(result.plan.path, ["d1", "d3", "d4", "d5"]);
});

test("a ring core with star branches identifies and routes a hybrid topology", () => {
  const devices = makeDevices(["switch", "switch", "switch", "pc", "pc", "pc", "pc"]);
  const links = makeLinks([
    ["d1", "d2"],
    ["d2", "d3"],
    ["d3", "d1"],
    ["d1", "d4"],
    ["d1", "d5"],
    ["d2", "d6"],
    ["d2", "d7"],
  ]);
  assert.equal(classifyTopology(devices, links).kind, "hybrid");
  const result = singlePath(devices, links, "d4", "d6");
  assert.equal(result.ok, true);
  assert.deepEqual(result.plan.path, ["d4", "d1", "d2", "d6"]);
});

test("unreachable destinations fail explicitly", () => {
  const devices = makeDevices(["pc", "switch", "pc"]);
  const result = singlePath(devices, makeLinks([["d1", "d2"]]), "d1", "d3");
  assert.equal(result.ok, false);
  assert.match(result.reason, /no connections|no valid path/i);
});

test("fan-out terminates on a cyclic graph without duplicate forwarding", () => {
  const { devices, links } = cycle4();
  const result = singlePath(devices, links, "d1", "d3", { mode: "fanout", relayEndDevices: true });
  assert.equal(result.ok, true);
  const hops = result.plan.stages.flatMap((stage) => stage.hops);
  assert.equal(hops.length, devices.length - 1);
  assert.equal(new Set(hops.map((hop) => hop.to)).size, devices.length - 1);
  assert.ok(hops.every((hop) => links.some((link) => link.id === hop.linkId)));
});

test("link deletion during an active plan yields a fresh valid route or explicit failure", () => {
  const { devices, links } = cycle4();
  const active = singlePath(devices, links, "d1", "d3", { relayEndDevices: true });
  assert.equal(active.ok, true);
  const removed = links.filter((link) => link.id !== "l2" && link.id !== "l4");
  const next = singlePath(devices, removed, "d1", "d3", { relayEndDevices: true });
  assert.equal(next.ok, false);
  assert.match(next.reason, /no valid path/i);
});

test("classification updates immediately when a ring is closed and reopened", () => {
  const { devices, links } = cycle4();
  const open = links.slice(0, 3);
  assert.notEqual(classifyTopology(devices, open).kind, "ring");
  assert.equal(classifyTopology(devices, links).kind, "ring");
  assert.notEqual(classifyTopology(devices, links.slice(0, 3)).kind, "ring");
});

test("a PC line is not classified as a ring and requires explicit relay mode", () => {
  const devices = makeDevices(["pc", "pc", "pc", "pc"]);
  const links = makeLinks([
    ["d1", "d2"],
    ["d2", "d3"],
    ["d3", "d4"],
  ]);
  assert.notEqual(classifyTopology(devices, links).kind, "ring");
  const withoutRelay = singlePath(devices, links, "d1", "d4");
  assert.equal(withoutRelay.ok, false);
  assert.match(withoutRelay.reason, /educational end-device relay/i);
  const withRelay = singlePath(devices, links, "d1", "d4", { relayEndDevices: true });
  assert.equal(withRelay.ok, true);
  assert.deepEqual(withRelay.plan.path, ["d1", "d2", "d3", "d4"]);
});

test("the Back link returns to the actual topology route while the simulator route remains stable", () => {
  assert.equal(TOPOLOGY_PATH, "/network-topologies");
  assert.equal(INTERACTIVE_PATH, "/network-topology/interactive");
  assert.ok(fs.existsSync(path.join(root, "app", "network-topologies", "page.tsx")));
  assert.ok(fs.existsSync(path.join(root, "app", "network-topology", "interactive", "page.tsx")));
});
