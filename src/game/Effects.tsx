import { useEffect, useRef, useState } from "react";
import { onGame, type GameEvent } from "./kleos";
import { startLyre } from "./lyre";

type Banner = { id: number; kicker: string; title: string };
type Float = { id: number; x: number; y: number; text: string; streak: number };
interface Coin { x: number; y: number; vx: number; vy: number; spin: number; turn: number; size: number; life: number; leaf: boolean }

let nextId = 0;

/** Coins, laurel leaves, floating points and victory banners. Never blocks clicks. */
export const Effects = () => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [floats, setFloats] = useState<Float[]>([]);
  const [banner, setBanner] = useState<Banner | null>(null);

  useEffect(() => {
    const el = canvas.current!, c = el.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
    let coins: Coin[] = [], raf = 0, last = 0;
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => { timers.delete(t); fn(); }, ms);
      timers.add(t);
      return t;
    };
    const banners = new Set<number>();
    const hush = () => {
      banners.forEach((t) => { clearTimeout(t); timers.delete(t); });
      banners.clear();
      busyUntil = 0;
      setBanner(null);
    };
    const press = (e: MouseEvent) => { track(e); hush(); };
    const track = (e: MouseEvent) => { pointer.x = e.clientX; pointer.y = e.clientY; };
    const size = () => { el.width = innerWidth; el.height = innerHeight; };
    size();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      c.clearRect(0, 0, el.width, el.height);
      coins = coins.filter((p) => (p.life -= dt) > 0 && p.y < innerHeight + 40);
      for (const p of coins) {
        p.vy += (p.leaf ? 420 : 1150) * dt;
        p.vx *= 1 - dt * (p.leaf ? 1.6 : 0.5);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.turn += p.spin * dt;
        c.save();
        c.translate(p.x, p.y);
        c.globalAlpha = Math.min(1, p.life * 2);
        const flip = Math.cos(p.turn);
        if (p.leaf) {
          c.rotate(p.turn * 0.4);
          c.scale(1, 0.35 + Math.abs(flip) * 0.65);
          c.fillStyle = flip > 0 ? "#8ea34a" : "#5f7a2f";
          c.beginPath();
          c.moveTo(-p.size, 0);
          c.quadraticCurveTo(0, -p.size * 0.7, p.size, 0);
          c.quadraticCurveTo(0, p.size * 0.7, -p.size, 0);
          c.fill();
        } else {
          c.scale(Math.max(0.12, Math.abs(flip)), 1);
          const g = c.createLinearGradient(-p.size, -p.size, p.size, p.size);
          g.addColorStop(0, "#fff3b8"); g.addColorStop(0.45, "#f0b53c"); g.addColorStop(1, "#8a5410");
          c.fillStyle = g;
          c.beginPath(); c.arc(0, 0, p.size, 0, 7); c.fill();
          c.strokeStyle = "rgba(110,62,8,.75)";
          c.lineWidth = 1.4;
          c.beginPath(); c.arc(0, 0, p.size * 0.7, 0, 7); c.stroke();
        }
        c.restore();
      }
      raf = coins.length ? requestAnimationFrame(tick) : 0;
    };
    const spray = (x: number, y: number, n: number, power: number, leaves: number) => {
      if (calm) return;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = power * (0.4 + Math.random() * 0.7), leaf = Math.random() < leaves;
        coins.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, spin: 5 + Math.random() * 14, turn: Math.random() * 6, size: leaf ? 11 : 5 + Math.random() * 6, life: 1.3 + Math.random() * 1.2, leaf });
      }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };
    let busyUntil = 0;
    // Banners queue, so a new rank waits for the victory before it. Any tap clears them.
    const announce = (kicker: string, title: string) => {
      const wait = busyUntil - performance.now();
      busyUntil = Math.max(busyUntil, performance.now()) + 2900;
      if (wait > 0) banners.add(later(() => show(kicker, title), wait)); else show(kicker, title);
    };
    const show = (kicker: string, title: string) => {
      const id = ++nextId;
      setBanner({ id, kicker, title });
      later(() => setBanner((b) => (b?.id === id ? null : b)), 2900);
    };
    const handle = (e: GameEvent) => {
      if (e.type === "reward") {
        spray(pointer.x, pointer.y, 12 + Math.min(e.streak, 8) * 2, 560, 0.25);
        const id = ++nextId;
        setFloats((f) => [...f.slice(-4), { id, x: pointer.x, y: pointer.y, text: `+${e.points}`, streak: e.streak }]);
        later(() => setFloats((f) => f.filter((v) => v.id !== id)), 1300);
      } else if (e.type === "triumph") {
        announce("Νίκη · Victory", e.title);
        spray(innerWidth * 0.2, innerHeight, 60, 1350, 0.4);
        spray(innerWidth * 0.8, innerHeight, 60, 1350, 0.4);
      } else if (e.type === "rank") announce("New rank", `${e.rank.greek} · ${e.rank.name}`);
      else if (e.type === "hush") hush();
      else {
        document.documentElement.classList.remove("quake");
        void document.documentElement.offsetWidth;
        document.documentElement.classList.add("quake");
        later(() => document.documentElement.classList.remove("quake"), 420);
      }
    };
    const stopGame = onGame(handle), stopLyre = startLyre();
    addEventListener("pointerdown", press);
    addEventListener("drop", track, true);
    addEventListener("resize", size);
    return () => {
      stopGame();
      stopLyre();
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      removeEventListener("pointerdown", press);
      removeEventListener("drop", track, true);
      removeEventListener("resize", size);
    };
  }, []);

  return (
    <div className="effects" aria-hidden={!banner}>
      <canvas ref={canvas} />
      {floats.map((f) => (
        <div key={f.id} className="float-points" style={{ left: f.x, top: f.y }}>
          {f.text}
          {f.streak > 2 && <small>{f.streak} in a row</small>}
        </div>
      ))}
      {banner && (
        <div key={banner.id} className="victory" role="status">
          <svg viewBox="0 0 200 180" className="wreath">
            {[-1, 1].map((s) => Array.from({ length: 11 }, (_, i) => {
              const a = Math.PI / 2 + s * (0.22 + i * 0.25), x = 100 + Math.cos(a) * 72, y = 88 + Math.sin(a) * 72;
              const r = (a * 180) / Math.PI + s * 90;
              return [-34, 34].map((t) => (
                <path key={`${s}${i}${t}`} d="M0 0Q11 -8 25 0Q11 8 0 0Z" transform={`translate(${x} ${y}) rotate(${r + t})`} style={{ animationDelay: `${i * 45}ms` }} />
              ));
            }))}
          </svg>
          <p>{banner.kicker}</p>
          <strong>{banner.title}</strong>
        </div>
      )}
    </div>
  );
};
