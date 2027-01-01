import { useEffect, useSyncExternalStore } from "react";

/**
 * Kleos ("glory"): the points, ranks and streaks layered over every lesson.
 * Lessons only call reward(), miss() and triumph(). Anything with a clock also
 * calls useTimedRound(), so a new rank never covers the board mid-game.
 */
export const RANKS = [
  { at: 0, greek: "Μαθητής", name: "Student" },
  { at: 150, greek: "Ὁπλίτης", name: "Hoplite" },
  { at: 400, greek: "Ῥαψῳδός", name: "Rhapsode" },
  { at: 900, greek: "Φιλόσοφος", name: "Philosopher" },
  { at: 1800, greek: "Στρατηγός", name: "General" },
  { at: 3500, greek: "Ἥρως", name: "Hero" },
  { at: 6000, greek: "Ὀλύμπιος", name: "Olympian" },
];

interface State { points: number; streak: number; best: number; sound: boolean }
export type GameEvent =
  | { type: "reward"; points: number; streak: number }
  | { type: "miss" }
  | { type: "triumph"; title: string }
  | { type: "rank"; rank: (typeof RANKS)[number] }
  | { type: "hush" };

const KEY = "kleos";
const load = (): State => {
  const fresh = { points: 0, streak: 0, best: 0, sound: true };
  try {
    return { ...fresh, ...JSON.parse(localStorage.getItem(KEY) ?? "{}"), streak: 0 };
  } catch {
    return fresh;
  }
};

let state = load();
const watchers = new Set<() => void>();
const listeners = new Set<(e: GameEvent) => void>();

const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private browsing */ }
  watchers.forEach((w) => w());
};
const emit = (e: GameEvent) => listeners.forEach((l) => l(e));

export const rankOf = (points: number) => RANKS.findLastIndex((r) => points >= r.at);

let timed = 0;
let waiting: (typeof RANKS)[number] | null = null;
const announceRank = () => {
  if (waiting) emit({ type: "rank", rank: waiting });
  waiting = null;
};

const gain = (points: number) => {
  const before = rankOf(state.points);
  set({ points: state.points + points });
  const after = rankOf(state.points);
  if (after > before) waiting = RANKS[after];
  if (!timed) announceRank();
};

/** A right answer. Streaks multiply the points, up to 3x. */
export const reward = (base = 10) => {
  const streak = state.streak + 1;
  const points = Math.round(base * Math.min(3, 1 + (streak - 1) * 0.2));
  set({ streak, best: Math.max(state.best, streak) });
  emit({ type: "reward", points, streak });
  gain(points);
};

export const miss = () => {
  set({ streak: 0 });
  emit({ type: "miss" });
};

/** A finished game or level. */
export const triumph = (title: string, bonus = 50) => {
  emit({ type: "triumph", title });
  gain(bonus);
  announceRank(); // the clock has stopped
};

/** Holds new-rank banners until the round is won or the player leaves the screen. */
export const useTimedRound = () =>
  useEffect(() => {
    timed++;
    emit({ type: "hush" });
    return () => {
      timed--;
      // Wait a moment: the next screen may be timed too
      setTimeout(() => { if (!timed) announceRank(); });
    };
  }, []);

export const toggleSound = () => set({ sound: !state.sound });
export const soundOn = () => state.sound;

export const onGame = (l: (e: GameEvent) => void) => {
  listeners.add(l);
  return () => { listeners.delete(l); };
};

export const useKleos = () =>
  useSyncExternalStore((w) => { watchers.add(w); return () => { watchers.delete(w); }; }, () => state);
