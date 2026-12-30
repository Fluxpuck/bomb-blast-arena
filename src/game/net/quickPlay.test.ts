import assert from "node:assert/strict";
import { test } from "node:test";
import type { PublicLobby } from "../../types/multiplayer";
import { pickQuickPlayLobby } from "./quickPlay.ts";

const lobby = (code: string, extra: Partial<PublicLobby>): PublicLobby => ({
  code,
  name: code,
  hostName: code,
  mapId: null,
  playerCount: 1,
  maxPlayers: 4,
  slots: [0],
  locked: false,
  seeded: false,
  quickPlay: true,
  latencyMs: 50,
  ...extra,
});

test("prefers the room with the most humans, skipping full and running ones", () => {
  const pick = pickQuickPlayLobby([
    lobby("SEED", { seeded: true, quickPlay: false, latencyMs: 1 }),
    lobby("FULL", { playerCount: 4 }),
    lobby("LIVE", { playerCount: 3, locked: true }),
    lobby("ONE", { latencyMs: 80 }),
    lobby("TWO", { playerCount: 2, latencyMs: 200 }),
  ]);
  assert.equal(pick?.code, "TWO");
});

test("breaks ties on latency, unknown latency last", () => {
  const pick = pickQuickPlayLobby([
    lobby("SLOW", { latencyMs: 90 }),
    lobby("UNKNOWN", { latencyMs: null }),
    lobby("FAST", { latencyMs: 20 }),
  ]);
  assert.equal(pick?.code, "FAST");
});

test("a seed is still better than nothing; nothing open returns null", () => {
  assert.equal(pickQuickPlayLobby([lobby("SEED", { seeded: true, quickPlay: false })])?.code, "SEED");
  assert.equal(pickQuickPlayLobby([lobby("FULL", { playerCount: 4 })]), null);
});

test("skips rooms waiting on a human host to press Start", () => {
  const pick = pickQuickPlayLobby([
    lobby("MANUAL", { quickPlay: false, playerCount: 3 }),
    lobby("SEED", { seeded: true, quickPlay: false }),
  ]);
  assert.equal(pick?.code, "SEED");
});
