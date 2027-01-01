import { useEffect, useRef, useState } from "react";
import { onGame } from "../game/kleos";
import type { World } from "./scene";

/** The 3D Parthenon behind the page. The app still works without it if WebGL is missing. */
export const Backdrop = ({ view }: { view: string }) => {
  const canvas = useRef<HTMLDivElement>(null);
  const world = useRef<World | null>(null);
  const latest = useRef(view);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    latest.current = view;
    world.current?.setView(view);
  }, [view]);

  useEffect(() => {
    let gone = false;
    // A new canvas each time: a disposed WebGL canvas can't be reused
    const el = document.createElement("canvas");
    canvas.current!.replaceChildren(el);
    import("./scene")
      .then(({ createWorld }) => createWorld(el, latest.current, (p) => { if (!gone) setProgress(p); }))
      .then((w) => {
        if (gone) return w.dispose();
        world.current = w;
        w.setView(latest.current);
        setStatus("ready");
      })
      .catch((e) => {
        console.error("3D scene unavailable:", e);
        if (!gone) setStatus("failed");
      });
    const stop = onGame((e) => {
      if (e.type === "reward") world.current?.burst(0.35);
      if (e.type === "triumph" || e.type === "rank") world.current?.burst(1.4);
    });
    return () => {
      gone = true;
      stop();
      world.current?.dispose();
      world.current = null;
    };
  }, []);

  return (
    <>
      <div ref={canvas} className={`backdrop ${status}`} aria-hidden="true" />
      {status === "loading" && (
        <div className="raising" role="status">
          <span>Raising the temple</span>
          <i style={{ transform: `scaleX(${0.04 + progress * 0.96})` }} />
        </div>
      )}
    </>
  );
};
