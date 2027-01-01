import React from "react";
import { RANKS, rankOf, useKleos } from "../game/kleos";
import { sections, type Tab } from "../sections";

export const Home: React.FC<{ onOpen: (tab: Tab) => void }> = ({ onOpen }) => {
  const { points, best } = useKleos();
  const rank = rankOf(points), next = RANKS[rank + 1];

  return (
    <div className="home">
      <header>
        <h1 className="select-none">Welcome to my Greek Website!</h1>
      </header>
      <div className="home-foot">
        <div className="trials">
          {sections.map((s) => (
            <section key={s.title} className="stele trial">
              <span className="numeral">{s.numeral}</span>
              <h2>{s.title}</h2>
              <div>
                {s.items.map((item) => (
                  <button key={item.tab} className="btn btn-gold" onClick={() => onOpen(item.tab)}>{item.label}</button>
                ))}
              </div>
            </section>
          ))}
        </div>
        <p className="home-note">
          {next
            ? <>{next.at - points} glory to reach <b>{next.greek}</b> ({next.name}).</>
            : <>You have reached the summit of Olympus.</>}
          {best > 1 && <> Best streak: {best}.</>}
          <br />
          For any questions of how it works, just shoot me a text at (920) - 858 - 8852
        </p>
      </div>
    </div>
  );
};
