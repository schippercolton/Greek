export type Tab =
  | "home" | "learn" | "game" | "gamedrag" | "speedrun" | "firstDeclLearn"
  | "firstDeclGame" | "omegaVerbLearn" | "omegaVerbGame" | "vocab";

/** The menu and the home page are both built from this list. */
export const sections: Array<{ title: string; numeral: string; items: Array<{ tab: Tab; label: string }> }> = [
  {
    title: "Article Chart", numeral: "Αʹ",
    items: [
      { tab: "learn", label: "Learn" }, { tab: "gamedrag", label: "Game" },
      { tab: "game", label: "Quiz" }, { tab: "speedrun", label: "Speedrun" },
    ],
  },
  { title: "1st Declension", numeral: "Βʹ", items: [{ tab: "firstDeclLearn", label: "Learn" }, { tab: "firstDeclGame", label: "Game" }] },
  { title: "Omega Verbs", numeral: "Γʹ", items: [{ tab: "omegaVerbLearn", label: "Learn" }, { tab: "omegaVerbGame", label: "Game" }] },
  { title: "Vocab", numeral: "Δʹ", items: [{ tab: "vocab", label: "Levels" }] },
];
