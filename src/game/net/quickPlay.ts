import type { PublicLobby } from "../../types/multiplayer";

// =========================
// Quick Play room pick
// =========================

/** How long a Quick Play host waits for humans before bots fill the room. */
const QUICK_PLAY_COUNTDOWN_MS = 15000;

/** Wall-clock time a Quick Play lobby counting down from now starts at. */
export function quickPlayDeadline(): number {
  return Date.now() + QUICK_PLAY_COUNTDOWN_MS;
}

/**
 * The public room Quick Play joins: an open one that will start by itself
 * (a seed or another Quick Play room, never one waiting on a human host's
 * click), with the most humans waiting (a seed's bot doesn't count), then
 * the lowest host latency.
 * Null when nothing is open — the caller hosts a new room instead.
 */
export function pickQuickPlayLobby(lobbies: PublicLobby[]): PublicLobby | null {
  const humans = (l: PublicLobby) => l.playerCount - (l.seeded ? 1 : 0);
  const latency = (l: PublicLobby) => l.latencyMs ?? Number.MAX_SAFE_INTEGER;
  const open = lobbies.filter(
    (l) => (l.seeded || l.quickPlay) && !l.locked && l.playerCount < l.maxPlayers
  );
  open.sort((a, b) => humans(b) - humans(a) || latency(a) - latency(b));
  return open[0] ?? null;
}
