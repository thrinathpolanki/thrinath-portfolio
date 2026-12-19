"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, ChevronLeft, Github, Instagram, Linkedin, Mail, Maximize2, Minimize2, Minus, Smile, Star, Volume2, VolumeX, X, type LucideIcon } from "lucide-react";
import { audioState, click, getMuted, key, pop, setMuted, shut, stampDrop, stampPick, unlock, whoosh } from "@/lib/sound";
import { site } from "@/content/site";
import { About, Compose, ContactCard, Cv, Finder, Todo, Trimitha, Typed, Work } from "./Panels";
import { BOLT, FLOWER, FLOWER_COLORS, FileIcon, FolderIcon, HEART, HEART_PINK, PdfIcon, Pixel, STAR } from "./Icons";
import Experience from "./Experience";

type Id = "about-txt" | "todo" | "cv" | "about-folder" | "story" | "portfolio" | "contact" | "trimitha" | "compose";
const cfg: Record<Id, { title: string; w: number; tone: "cream" | "paper" | "dark" }> = {
  "about-txt": { title: "About Me.txt", w: 360, tone: "cream" },
  todo: { title: "to-do.txt", w: 320, tone: "cream" },
  cv: { title: "CV.pdf", w: 380, tone: "paper" },
  "about-folder": { title: "About Me", w: 360, tone: "paper" },
  story: { title: "The full story", w: 520, tone: "paper" },
  portfolio: { title: "Portfolio", w: 560, tone: "paper" },
  contact: { title: "Contact", w: 380, tone: "paper" },
  trimitha: { title: "Trimitha", w: 560, tone: "dark" },
  compose: { title: "New message", w: 420, tone: "paper" },
};
const icons: { id: Id; label: string; kind: "txt" | "pdf" | "folder" | "brand"; x: number; y: number }[] = [
  { id: "about-txt", label: "About Me.txt", kind: "txt", x: 7, y: 12 },
  { id: "todo", label: "to-do.txt", kind: "txt", x: 17, y: 18 },
  { id: "cv", label: "CV.pdf", kind: "pdf", x: 7, y: 32 },
  { id: "about-folder", label: "About Me", kind: "folder", x: 92, y: 10 },
  { id: "portfolio", label: "Portfolio", kind: "folder", x: 80, y: 22 },
  { id: "contact", label: "Contact", kind: "folder", x: 92, y: 33 },
  { id: "trimitha", label: "Trimitha", kind: "brand", x: 80, y: 46 },
];
// Phone home screen: the dock at the bottom (each icon opens the portfolio at that section; the mail icon opens a new message).
const dock: { label: string; icon: LucideIcon; c: string; sec?: string }[] = [
  { label: "About", icon: Smile, c: "#ffb703", sec: "about" },
  { label: "Work", icon: Star, c: "#ff4f9a", sec: "work" },
  { label: "Recognition", icon: BookOpen, c: "#9d0d28", sec: "book" },
  { label: "Contact", icon: Mail, c: "#1a8cf0" },
];
const typedText = `Hi, I'm Thrinath.\n\nAI & ML student and founder of Trimitha, based in Proddatur. I build intelligent products that solve real problems.\n\n${site.availability}`;
const fmt = (d: Date) => `${d.toLocaleDateString("en-GB", { weekday: "short" })} ${d.getDate()} ${d.toLocaleDateString("en-GB", { month: "short" })} ${d.toLocaleTimeString("en-GB")}`;

const GAZE = ["center", "up", "down", "left", "right", "up-right"];
// Directions without their own portrait use a neighbour: top-left and bottom-left show "left", bottom-right shows "right".
const NEAR: Record<string, string> = { "up-left": "left", "down-left": "left", "down-right": "right" };

// What the portrait does on its own once the cursor has been still for 5 seconds: a new look every 3/4 second.
const SCRIPT: [string, number][] = [
  ["left", 750], ["center", 750], ["up", 750], ["center", 750], ["right", 750], ["up-right", 750],
  ["center", 750], ["down", 750], ["center", 750], ["left", 750], ["up-right", 750], ["right", 750],
];

// Six portraits, one per direction. The new one fades in on top while the old one stays underneath, so there is no flicker.
// The eyes follow the real mouse, or the pink demo cursor while it is on screen; otherwise they look around slowly.
function Gaze({ target, paused, still }: { target: React.RefObject<HTMLDivElement | null> | null; paused: boolean; still?: boolean }) {
  const [dir, setDir] = useState("center");
  const [bad, setBad] = useState<string[]>([]);
  const [fade, setFade] = useState(1100);
  const last = useRef(-1e9);
  const following = useRef(false);
  const stopped = useRef(false);
  // On phones (still) the portrait does not follow touches; instead it moves to the next picture every 3 seconds.
  useEffect(() => {
    stopped.current = paused || !!still;
    if (!still || paused) return;
    let i = 0;
    setFade(600);
    setDir(GAZE[0]);
    const t = setInterval(() => { i = (i + 1) % GAZE.length; setFade(600); setDir(GAZE[i]); }, 3000);
    return () => clearInterval(t);
  }, [paused, still]);
  useEffect(() => { following.current = !!target; }, [target]);
  const aim = (px: number, py: number, up: number) => {
    const x = (px - innerWidth * 0.5) / innerWidth, y = (py - innerHeight * 0.36) / innerHeight;
    const h = x > 0.1 ? "right" : x < -0.1 ? "left" : "";
    const v = y > 0.14 ? "down" : y < up ? "up" : "";
    const d = v && h ? `${v}-${h}` : v || h || "center";
    return NEAR[d] ?? d;
  };
  useEffect(() => {
    let raf = 0;
    const move = (e: PointerEvent) => {
      if (stopped.current) return;
      last.current = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { setFade(300); setDir(aim(e.clientX, e.clientY, -0.14)); });
    };
    addEventListener("pointermove", move);
    // Looks around by itself, slowly, until the mouse moves (and again once it has rested for a few seconds).
    let i = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      if (stopped.current || following.current || performance.now() - last.current < 5000) { timer = setTimeout(step, 400); return; }
      const [d, ms] = SCRIPT[i++ % SCRIPT.length];
      setFade(350);
      setDir(d);
      timer = setTimeout(step, ms);
    };
    timer = setTimeout(step, 300);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); removeEventListener("pointermove", move); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // While the pink demo cursor is visible, the eyes follow it.
  useEffect(() => {
    if (!target) return;
    let raf = 0;
    let cand = "";
    let since = 0;
    const tick = () => {
      const el = target.current;
      if (el && !stopped.current) {
        const r = el.getBoundingClientRect();
        const d = aim(r.left, r.top, -0.08);
        const now = performance.now();
        if (d !== cand) { cand = d; since = now; }
        else if (now - since > 500) { setFade(800); setDir(d); }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  const show = bad.includes(dir) ? "center" : dir;
  return (
    <div className="absolute inset-0 z-0 isolate bg-[#dcdbdc]">
      {GAZE.map((g) => {
        const on = g === show;
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={g} src={`/gaze/${g}.jpg`} alt="" decoding="async" onError={() => setBad((b) => (b.includes(g) ? b : [...b, g]))}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity ease-in-out ${on ? "z-10 opacity-100" : "z-0 opacity-0"}`}
            style={{ transitionDuration: on ? `${fade}ms` : "0ms", transitionDelay: on ? "0ms" : `${fade}ms`, objectPosition: still ? "48.8% 50%" : undefined }} />
        );
      })}
    </div>
  );
}

// Pink cursor path measured from the reference: [seconds, progress x, progress y] from start point to the folder.
const PATH: [number, number, number][] = [
  [0, 0, 0], [0.07, 0.034, 0.003], [0.14, 0.065, 0.006], [0.2, 0.108, 0.017], [0.27, 0.205, 0.048], [0.34, 0.31, 0.087], [0.4, 0.441, 0.153],
  [0.47, 0.587, 0.275], [0.54, 0.715, 0.449], [0.6, 0.785, 0.567], [0.67, 0.871, 0.728], [0.74, 0.92, 0.824], [0.8, 0.954, 0.894],
  [0.87, 0.977, 0.945], [0.94, 0.992, 0.975], [1, 0.998, 0.993], [1.07, 1, 1],
];

function Sticker({ left, top, children }: { left: string; top: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false;
    let drag: { kill(): void } | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { Draggable } = await import("gsap/Draggable");
      if (dead || !ref.current) return;
      gsap.registerPlugin(Draggable);
      drag = Draggable.create(ref.current, { bounds: "main", zIndexBoost: false })[0];
    })();
    return () => { dead = true; drag?.kill(); };
  }, []);
  return <div ref={ref} style={{ left, top, touchAction: "none" }} className="absolute z-[6] cursor-grab active:cursor-grabbing">{children}</div>;
}

function Eyes({ paused, island, target }: { paused: boolean; island?: boolean; target?: React.RefObject<HTMLDivElement | null> | null }) {
  const [p, setP] = useState({ x: 0, y: 0 });
  const stop = useRef(false);
  const host = useRef<HTMLDivElement>(null);
  const mx = island ? 1.8 : 2.5, my = island ? 5 : 4;
  useEffect(() => { stop.current = paused; }, [paused]);
  useEffect(() => {
    const m = (e: PointerEvent) => {
      if (stop.current) return;
      const dx = e.clientX - innerWidth / 2, dy = e.clientY - 14, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200);
      setP({ x: (dx / d) * mx * k, y: (dy / d) * my * k });
    };
    addEventListener("pointermove", m);
    return () => removeEventListener("pointermove", m);
  }, [mx, my]);
  // While the pink demo cursor is on screen, the eyes look at it.
  useEffect(() => {
    if (!target) return;
    let raf = 0;
    const tick = () => {
      const el = target.current, h = host.current;
      if (el && h && !stop.current) {
        const r = el.getBoundingClientRect(), b = h.getBoundingClientRect();
        const dx = r.left - (b.left + b.width / 2), dy = r.top - (b.top + b.height / 2), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 200);
        setP({ x: (dx / d) * mx * k, y: (dy / d) * my * k });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, mx, my]);
  return (
    <div ref={host} className={island ? "flex gap-1.5" : "absolute left-1/2 flex -translate-x-1/2 gap-0.5"} aria-hidden>
      {[0, 1].map((i) => (
        <span key={i} className={`relative block rounded-full bg-white ${island ? "h-[22px] w-[14px]" : "h-4 w-3"}`}>
          <span className={`absolute left-1/2 top-1/2 rounded-full bg-black ${island ? "h-[10px] w-[10px]" : "h-2 w-2"}`} style={{ transform: `translate(calc(-50% + ${p.x}px), calc(-50% + ${p.y}px))` }} />
        </span>
      ))}
    </div>
  );
}

type DragLike = { kill(): void; enable(): unknown; disable(): unknown };

function Dot({ color, label, onClick, children }: { color: string; label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="flex h-3.5 w-3.5 items-center justify-center rounded-full text-black/60" style={{ background: color }}>
      {children}
    </button>
  );
}

function Win({ id, i, hidden, max, onFocus, onClose, onMin, onMax, children }: {
  id: Id; i: number; hidden: boolean; max: boolean; onFocus: () => void; onClose: () => void; onMin: () => void; onMax: () => void; children: ReactNode;
}) {
  const { title, w, tone } = cfg[id];
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<DragLike | undefined>(undefined);
  const saved = useRef({ x: 0, y: 0 });
  const [slot] = useState(i);

  useEffect(() => {
    let dead = false;
    (async () => {
      const { gsap } = await import("gsap");
      const { Draggable } = await import("gsap/Draggable");
      if (dead || !ref.current) return;
      gsap.registerPlugin(Draggable);
      gsap.from(ref.current, { scale: 0.94, opacity: 0, duration: 0.25, ease: "power3.out" });
      drag.current = Draggable.create(ref.current, { trigger: ref.current.querySelector("[data-handle]") as Element, bounds: "main", zIndexBoost: false })[0];
    })();
    return () => { dead = true; drag.current?.kill(); };
  }, []);

  // Minimize: macOS-style genie. The window squeezes into a funnel that is sucked down into its button in the tray;
  // opening it again pours it back out. The funnel is a clip-path polygon (narrower at the bottom first) combined
  // with a vertical squash and a move towards the tray button.
  const genie = useRef({ dx: 0, dy: 0, f: 0.15, w: 400, x: 0, y: 0 });
  const run = useRef<{ kill(): void } | undefined>(undefined);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let dead = false;
    (async () => {
      const { gsap } = await import("gsap");
      if (dead) return;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const N = 40;
      const sm = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
      // p = 0: window as normal, p = 1: gone into the tray. The bottom of the window is pulled into the tray button first
      // (its width shrinks to the button's), the top follows later, and the sides bend towards the button like a genie.
      const draw = (p: number) => {
        const g = genie.current;
        const L: string[] = [];
        const R: string[] = [];
        const lead = sm(p * 1.25);
        for (let i = 0; i <= N; i++) {
          const v = i / N;
          const k = sm(p * 2.0 - (1 - v) * 1.0);
          const wf = 1 - (1 - g.f) * k;
          const margin = (1 - wf) / 2;
          const lag = -(g.dx / g.w) * lead * (1 - k) * 0.55;
          const c = 0.5 + Math.max(-margin, Math.min(margin, lag));
          L.push(`${((c - wf / 2) * 100).toFixed(2)}% ${(v * 100).toFixed(2)}%`);
          R.unshift(`${((c + wf / 2) * 100).toFixed(2)}% ${(v * 100).toFixed(2)}%`);
        }
        el.style.clipPath = p <= 0 ? "none" : `polygon(${[...L, ...R].join(",")})`;
        gsap.set(el, { x: g.x + g.dx * lead, y: g.y + g.dy * p, scaleY: 1 - 0.95 * p, opacity: p > 0.96 ? (1 - p) / 0.04 : 1 });
      };
      const park = () => { el.style.visibility = "hidden"; el.style.pointerEvents = "none"; };
      run.current?.kill();
      if (hidden && el.dataset.min !== "1") {
        el.dataset.min = "1";
        whoosh(false);
        if (reduce) {
          run.current = gsap.to(el, { opacity: 0, duration: 0.15, onComplete: park });
          return;
        }
        const r = el.getBoundingClientRect();
        const tr = document.querySelector(`[data-tray="${id}"]`)?.getBoundingClientRect();
        const tx = tr ? tr.left + tr.width / 2 : innerWidth / 2;
        const ty = tr ? tr.top + tr.height / 2 : innerHeight - 24;
        genie.current = {
          dx: tx - (r.left + r.width / 2),
          dy: ty - r.bottom,
          w: r.width,
          f: Math.min(1, Math.max(0.05, ((tr?.width ?? 96) * 0.55) / r.width)),
          x: Number(gsap.getProperty(el, "x")),
          y: Number(gsap.getProperty(el, "y")),
        };
        gsap.set(el, { transformOrigin: "50% 100%" });
        const o = { p: 0 };
        run.current = gsap.to(o, { p: 1, duration: 0.45, ease: "power2.in", onUpdate: () => draw(o.p), onComplete: () => { draw(1); park(); } });
      } else if (!hidden && el.dataset.min === "1") {
        delete el.dataset.min;
        whoosh(true);
        el.style.visibility = "visible";
        el.style.pointerEvents = "auto";
        if (reduce) {
          run.current = gsap.to(el, { opacity: 1, duration: 0.15 });
          return;
        }
        const o = { p: 1 };
        draw(1);
        run.current = gsap.to(o, {
          p: 0, duration: 0.4, ease: "power2.out", onUpdate: () => draw(o.p),
          onComplete: () => {
            el.style.clipPath = "none";
            gsap.set(el, { x: genie.current.x, y: genie.current.y, scaleY: 1, scaleX: 1, opacity: 1, transformOrigin: "50% 50%" });
          },
        });
      }
    })();
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden]);

  // Full screen: fill the screen under the menu bar, remember where the window was.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    (async () => {
      const { gsap } = await import("gsap");
      if (max && el.dataset.max !== "1") {
        el.dataset.max = "1";
        saved.current = { x: Number(gsap.getProperty(el, "x")), y: Number(gsap.getProperty(el, "y")) };
        gsap.set(el, { x: 0, y: 0 });
        drag.current?.disable();
      } else if (!max && el.dataset.max === "1") {
        delete el.dataset.max;
        gsap.set(el, saved.current);
        drag.current?.enable();
      }
    })();
  }, [max]);

  const width = `min(92vw, ${w}px)`;
  const dark = tone === "dark";
  const style = max
    ? { zIndex: 10 + i, left: 0, top: 28, width: "100%", height: "calc(100dvh - 28px)" }
    : { zIndex: 10 + i, left: "50%", top: 64 + slot * 22, width, marginLeft: `calc(${width} / -2 + ${slot * 26}px)` };
  return (
    <div ref={ref} onPointerDown={onFocus} role="dialog" aria-label={title} style={style}
      className={`absolute flex flex-col overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,.35)] ring-1 ${max ? "rounded-none" : "rounded-xl"} ${dark ? "bg-black text-white ring-brand" : "text-ink ring-black/15"}`}>
      <div data-handle onDoubleClick={onMax} className={`flex shrink-0 cursor-grab items-center gap-2 px-3 py-2 active:cursor-grabbing ${dark ? "bg-neutral-900" : "bg-[#ececec]"}`} style={{ touchAction: "none" }}>
        <Dot color="#ff5f57" label={`Close ${title}`} onClick={onClose}><X size={9} strokeWidth={3} /></Dot>
        <Dot color="#febc2e" label={`Minimize ${title}`} onClick={onMin}><Minus size={9} strokeWidth={3} /></Dot>
        <Dot color="#28c840" label={max ? "Exit full screen" : `Full screen ${title}`} onClick={onMax}>{max ? <Minimize2 size={8} strokeWidth={3} /> : <Maximize2 size={8} strokeWidth={3} />}</Dot>
        <span className={`mx-auto pr-12 text-xs ${dark ? "text-brand" : "text-ink/70"}`}>{title}</span>
      </div>
      <div className={`${max ? "min-h-0 flex-1" : "max-h-[70dvh]"} overflow-y-auto p-4 ${dark ? "" : tone === "cream" ? "bg-[#fffdf5]" : "bg-paper"}`} data-lenis-prevent>{children}</div>
    </div>
  );
}

// iPhone-style app: full screen, zooms out of its home-screen icon, closes with the back button or a swipe up on the home bar.
function AppWin({ id, i, hidden, onBack, onHome, children }: { id: Id; i: number; hidden: boolean; onBack: () => void; onHome: () => void; children: ReactNode }) {
  const { title, tone } = cfg[id];
  const dark = tone === "dark";
  const ref = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const gest = useRef<{ y0: number; dy: number } | null>(null);
  const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const iconRect = () => (document.querySelector(`[data-icon="${id}"] [data-tile]`) as HTMLElement | null)?.getBoundingClientRect() ?? null;

  const zoomIn = async () => {
    const el = ref.current;
    if (!el) return;
    const { gsap } = await import("gsap");
    gsap.killTweensOf(el);
    busy.current = false;
    const r = iconRect();
    const W = el.offsetWidth, H = el.offsetHeight;
    if (reduce()) { gsap.set(el, { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 0, opacity: 0 }); gsap.to(el, { opacity: 1, duration: 0.15 }); return; }
    if (r) {
      const sx = r.width / W, sy = r.height / H;
      gsap.set(el, { transformOrigin: "0 0", x: r.left, y: r.top, scaleX: sx, scaleY: sy, borderRadius: (r.width * 0.225) / sx, opacity: 0 });
      gsap.to(el, { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 0, duration: 0.5, ease: "expo.out" });
      gsap.to(el, { opacity: 1, duration: 0.16, ease: "none" });
    } else {
      // Sub-pages (like New message) slide up as a sheet.
      gsap.set(el, { transformOrigin: "0 0", x: 0, y: H, scaleX: 1, scaleY: 1, borderRadius: 24, opacity: 1 });
      gsap.to(el, { y: 0, borderRadius: 0, duration: 0.45, ease: "power3.out" });
    }
  };
  const leave = async (done: () => void) => {
    const el = ref.current;
    if (!el || busy.current) return;
    busy.current = true;
    const { gsap } = await import("gsap");
    const r = iconRect();
    const W = el.offsetWidth, H = el.offsetHeight;
    const finish = () => { busy.current = false; done(); };
    gsap.killTweensOf(el);
    if (reduce()) { gsap.to(el, { opacity: 0, duration: 0.15, onComplete: finish }); return; }
    if (r) {
      const sx = r.width / W, sy = r.height / H;
      gsap.to(el, { x: r.left, y: r.top, scaleX: sx, scaleY: sy, borderRadius: (r.width * 0.225) / sx, duration: 0.4, ease: "power3.inOut", onComplete: finish });
      gsap.to(el, { opacity: 0, duration: 0.14, delay: 0.26, ease: "none" });
    } else gsap.to(el, { y: H, duration: 0.35, ease: "power3.in", onComplete: finish });
  };

  useEffect(() => { void zoomIn(); return () => { void import("gsap").then(({ gsap }) => ref.current && gsap.killTweensOf(ref.current)); }; }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (hidden) { el.dataset.min = "1"; el.style.visibility = "hidden"; el.style.pointerEvents = "none"; }
    else if (el.dataset.min === "1") { delete el.dataset.min; el.style.visibility = "visible"; el.style.pointerEvents = "auto"; void zoomIn(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden]);

  // Swipe up on the home bar: the app follows the finger, shrinks, and goes home when released high enough (a tap works too).
  const down = (e: React.PointerEvent<HTMLDivElement>) => { gest.current = { y0: e.clientY, dy: 0 }; e.currentTarget.setPointerCapture(e.pointerId); };
  const move = async (e: React.PointerEvent<HTMLDivElement>) => {
    const g = gest.current, el = ref.current;
    if (!g || !el || busy.current) return;
    g.dy = Math.min(0, e.clientY - g.y0);
    const { gsap } = await import("gsap");
    const W = el.offsetWidth, H = el.offsetHeight;
    const k = Math.max(0.7, 1 + g.dy / (H * 1.6));
    gsap.set(el, { transformOrigin: "0 0", scaleX: k, scaleY: k, x: (W * (1 - k)) / 2, y: H * (1 - k) + g.dy, borderRadius: (1 - k) * 160 });
  };
  const up = async () => {
    const g = gest.current, el = ref.current;
    gest.current = null;
    if (!g || !el) return;
    if (g.dy < -90 || Math.abs(g.dy) < 6) { void leave(onHome); return; }
    const { gsap } = await import("gsap");
    gsap.to(el, { x: 0, y: 0, scaleX: 1, scaleY: 1, borderRadius: 0, duration: 0.3, ease: "power3.out" });
  };

  return (
    <div ref={ref} role="dialog" aria-label={title} style={{ zIndex: 50 + i, opacity: 0, transformOrigin: "0 0", width: "100%", height: "100%" }}
      className={`absolute left-0 top-0 flex flex-col overflow-hidden ${dark ? "bg-black text-white" : tone === "cream" ? "bg-[#fffdf5] text-ink" : "bg-paper text-ink"}`}>
      <div className="flex shrink-0 items-center px-2 pb-2" style={{ paddingTop: "max(env(safe-area-inset-top), 12px)" }}>
        <button onClick={() => void leave(onBack)} aria-label="Back" className={`flex w-16 items-center text-sm ${dark ? "text-brand" : "text-[#1a73e8]"}`}><ChevronLeft size={22} />Back</button>
        <span className={`mx-auto text-sm font-semibold ${dark ? "text-brand" : ""}`}>{title}</span>
        <span className="w-16" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4" data-lenis-prevent>{children}</div>
      <div onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="shrink-0 cursor-pointer pt-3" style={{ touchAction: "none", paddingBottom: "max(env(safe-area-inset-bottom), 8px)" }}>
        <div className={`mx-auto h-1.5 w-32 rounded-full ${dark ? "bg-white/60" : "bg-black/35"}`} />
      </div>
    </div>
  );
}

export default function Desktop() {
  const [boot, setBoot] = useState(true);
  const [pct, setPct] = useState(0);
  const [exp, setExp] = useState(false);
  const [demo, setDemo] = useState(true);
  const [idle, setIdle] = useState(false);
  const [videoOk, setVideoOk] = useState(true);
  const [hint, setHint] = useState<Id | null>(null);
  const [press, setPress] = useState(false);
  const [cursorOn, setCursorOn] = useState(false);
  const [origin, setOrigin] = useState<{ x: number; y: number; w: number } | null>(null);
  const [mobile, setMobile] = useState(false);
  const [logoOk, setLogoOk] = useState(true);
  // Phones get the iPhone layout, everything else keeps the MacBook desktop.
  useEffect(() => {
    const m = matchMedia("(max-width: 767px)");
    const f = () => setMobile(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  const demoRun = useRef(false);
  const [startSec, setStartSec] = useState<string | undefined>(undefined);
  const ring = useRef<HTMLSpanElement>(null);
  const dragged = useRef(false);
  // Desktop icons and folders can be picked up and dropped anywhere; a drag never opens them.
  useEffect(() => {
    if (mobile) return;
    let dead = false;
    const kills: { kill(): void }[] = [];
    (async () => {
      const { gsap } = await import("gsap");
      const { Draggable } = await import("gsap/Draggable");
      if (dead) return;
      gsap.registerPlugin(Draggable);
      document.querySelectorAll<HTMLElement>("[data-icon]").forEach((el) => {
        kills.push(Draggable.create(el, {
          zIndexBoost: false,
          type: "x,y",
          bounds: "main",
          dragClickables: true,
          onDragStart: () => { dragged.current = true; el.style.zIndex = "30"; stampPick(); gsap.to(el, { scale: 1.08, duration: 0.15 }); },
          onRelease: () => {
            if (dragged.current) { stampDrop(); gsap.to(el, { scale: 1, duration: 0.3, ease: "back.out(2.5)" }); }
            el.style.zIndex = "";
            setTimeout(() => { dragged.current = false; }, 80);
          },
        })[0]);
      });
    })();
    return () => { dead = true; kills.forEach((k) => k.kill()); };
  }, [mobile]);
  const cur = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [order, setOrder] = useState<Id[]>([]);
  const [sel, setSel] = useState<Id | null>(null);
  const [mins, setMins] = useState<Id[]>([]);
  const [maxed, setMaxed] = useState<Id[]>([]);
  const [now, setNow] = useState("");
  const [muted, setM] = useState(false);
  useEffect(() => {
    const m = getMuted();
    setM(m);
    setMuted(m);
    // Sound switches on by itself with the visitor's first click, tap or key press (browsers do not allow it earlier).
    // No message is shown; the first click plays its sound as soon as the browser has unlocked audio.
    const play = () => { if (audioState() === "running") click(); else void unlock().then(click); };
    // Mouse: sound on press. Touch: sound only for a real tap (finger lifts without having moved), so scrolling and dragging stay silent.
    let tap: { x: number; y: number; t: number; moved: boolean } | null = null;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "touch") { play(); return; }
      tap = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false };
    };
    const move = (e: PointerEvent) => { if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 8) tap.moved = true; };
    const up = (e: PointerEvent) => { if (e.pointerType === "touch" && tap && !tap.moved && performance.now() - tap.t < 700) play(); tap = null; };
    const cancel = () => { tap = null; };
    const gesture = () => { if (audioState() !== "running") void unlock(); };
    const keys = (e: KeyboardEvent) => {
      gesture();
      const t = e.target as HTMLElement;
      if ((t.tagName === "INPUT" || t.tagName === "TEXTAREA") && (e.key.length === 1 || e.key === "Enter" || e.key === "Backspace")) key(e.key);
    };
    // Capture phase, so handlers that call stopPropagation (desktop icons, buttons) cannot swallow the click sound.
    addEventListener("pointerdown", down, true);
    addEventListener("pointermove", move, true);
    addEventListener("pointerup", up, true);
    addEventListener("pointercancel", cancel, true);
    addEventListener("keydown", keys, true);
    // Some browsers only count the release / touch end / click as the unlocking gesture, so listen for those too.
    const extra = ["pointerup", "touchend", "click"] as const;
    extra.forEach((n) => addEventListener(n, gesture, true));
    return () => {
      removeEventListener("pointerdown", down, true);
      removeEventListener("pointermove", move, true);
      removeEventListener("pointerup", up, true);
      removeEventListener("pointercancel", cancel, true);
      removeEventListener("keydown", keys, true);
      extra.forEach((n) => removeEventListener(n, gesture, true));
    };
  }, []);
  const toggle = () => { const m = !muted; setM(m); setMuted(m); if (!m) click(); };
  useEffect(() => {
    if (exp) return;
    const t = setInterval(() => setNow(fmt(new Date())), 1000);
    setNow(fmt(new Date()));
    return () => clearInterval(t);
  }, [exp]);
  useEffect(() => {
    const t = setInterval(() => setPct((p) => (p >= 100 ? 100 : p + 5)), 90);
    return () => clearInterval(t);
  }, []);
  // The intro always continues by itself.
  useEffect(() => {
    if (pct < 100) return;
    const t = setTimeout(() => setBoot(false), 300);
    return () => clearTimeout(t);
  }, [pct]);
  // Idle: after 11 seconds without any activity on the desktop, loop public/video/idle.mp4 until the mouse moves.
  useEffect(() => {
    if (boot || exp) { setIdle(false); return; }
    let t: ReturnType<typeof setTimeout>;
    const arm = () => { clearTimeout(t); t = setTimeout(() => setIdle(true), 11000); };
    const wake = () => { setIdle(false); arm(); };
    arm();
    const evs = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"] as const;
    evs.forEach((e) => addEventListener(e, wake, { passive: true }));
    return () => { clearTimeout(t); evs.forEach((e) => removeEventListener(e, wake)); };
  }, [boot, exp]);
  // The loop video only plays when the desktop has been left alone for a while (not during the cursor intro).
  const showVideo = videoOk && !boot && !exp && idle && !demo && !mobile;
  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (showVideo) {
      v.currentTime = 0;
      v.play().catch(() => { v.muted = true; v.play().catch(() => undefined); });
    } else v.pause();
  }, [showVideo]);

  // After the intro, once the mouse has been still for 4 seconds, the pink cursor glides to the Portfolio folder (about a second),
  // hovers ~6s (tooltip, pulse ring, selection frame) and double-clicks it. Moving the mouse yourself cancels it.
  useEffect(() => {
    if (boot || !demo) return;
    let dead = false;
    let started = false;
    let tl: { kill(): void } | undefined;
    let wait: ReturnType<typeof setTimeout>;
    let lastMove = performance.now();
    const idleMs = mobile ? 2000 : 4000;
    const dwell = mobile ? 1.5 : 5.9;
    const onMove = () => { lastMove = performance.now(); if (started) setDemo(false); };
    const evs = mobile ? (["pointermove", "pointerdown", "touchstart"] as const) : (["pointermove"] as const);
    evs.forEach((n) => addEventListener(n, onMove, { passive: true }));
    const begin = async () => {
      started = true;
      demoRun.current = true;
      const { gsap } = await import("gsap");
      const el = cur.current;
      const ringEl = ring.current;
      const tgt = document.querySelector('[data-icon="portfolio"] svg') as SVGElement | null;
      if (dead || !el || !ringEl || !tgt) return;
      const r = tgt.getBoundingClientRect();
      const sx = innerWidth * (mobile ? 0.72 : 0.36), sy = innerHeight * 0.99;
      const ex = r.left + r.width * 0.65, ey = r.top + r.height * 0.55;
      gsap.set(el, { x: sx, y: sy, opacity: 0 });
      gsap.set(ringEl, { opacity: 0, scale: 0.3 });
      const t = gsap.timeline();
      t.to(el, { opacity: 1, duration: 0.12 }).call(() => setCursorOn(true)).to({}, { duration: 0.2 });
      for (let k = 1; k < PATH.length; k++) {
        t.to(el, { x: sx + (ex - sx) * PATH[k][1], y: sy + (ey - sy) * PATH[k][2], duration: PATH[k][0] - PATH[k - 1][0], ease: "none" });
      }
      t.call(() => { setSel("portfolio"); setHint("portfolio"); })
        .fromTo(ringEl, { opacity: 0.9, scale: 0.3 }, { opacity: 0, scale: 1.8, duration: 0.7, ease: "power2.out" }, "<")
        .to({}, { duration: dwell })
        .call(() => { setPress(true); click(); })
        .to({}, { duration: 0.16 })
        .call(click)
        .to({}, { duration: 0.14 })
        .to(el, { opacity: 0, duration: 0.15 })
        .call(() => { setHint(null); setPress(false); setCursorOn(false); })
        .to({}, { duration: 0.3 })
        .call(() => { setSel(null); setDemo(false); open("portfolio"); });
      tl = t;
    };
    const poll = () => {
      if (dead) return;
      if (performance.now() - lastMove >= idleMs) void begin();
      else wait = setTimeout(poll, 250);
    };
    wait = setTimeout(poll, 250);
    return () => { dead = true; demoRun.current = false; clearTimeout(wait); tl?.kill(); evs.forEach((n) => removeEventListener(n, onMove)); setHint(null); setPress(false); setCursorOn(false); };
  }, [boot, demo, mobile]);
  useEffect(() => {
    if (boot || !demo) return;
    // On phones a touch before the cursor has appeared only restarts the 2-second wait; once it is moving, any touch stops it.
    const stop = () => { if (mobile && !demoRun.current) return; setDemo(false); };
    addEventListener("pointerdown", stop);
    addEventListener("keydown", stop);
    return () => { removeEventListener("pointerdown", stop); removeEventListener("keydown", stop); };
  }, [boot, demo, mobile]);

  const open = (id: Id, sec?: string, from?: Element | null) => {
    if (id === "portfolio") {
      const r = (from ?? document.querySelector('[data-icon="portfolio"] svg'))?.getBoundingClientRect();
      setOrigin(r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } : null);
      setStartSec(sec);
      setExp(true);
      return;
    }
    if (!order.includes(id) || mins.includes(id)) pop();
    setMins((m) => m.filter((x) => x !== id));
    setOrder((o) => [...o.filter((x) => x !== id), id]);
  };
  const close = (id: Id) => {
    shut();
    setOrder((o) => o.filter((x) => x !== id));
    setMins((m) => m.filter((x) => x !== id));
    setMaxed((m) => m.filter((x) => x !== id));
  };
  const minimize = (id: Id) => setMins((m) => [...m.filter((x) => x !== id), id]);
  const toggleMax = (id: Id) => setMaxed((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const body = (id: Id): ReactNode =>
    ({
      "about-txt": <Typed text={typedText} />, todo: <Todo />, cv: <Cv />, "about-folder": <Finder onOpen={open} />, story: <About />,
      portfolio: <Work />, contact: <ContactCard onNew={() => open("compose")} />, trimitha: <Trimitha />, compose: <Compose />,
    })[id];
  const social = [[Github, site.links.github, "GitHub"], [Linkedin, site.links.linkedin, "LinkedIn"], [Instagram, site.links.instagram, "Instagram"]] as const;
  const gridIds: Id[] = ["portfolio", "about-folder", "contact", "cv", "about-txt", "todo", "trimitha"];
  // Light rounded tile with the same file / folder look as the desktop; the pink cursor's frame, blue label and "tap to open" bubble use the same states as the desktop icons.
  const tile = (id: Id) => {
    const ic = icons.find((x) => x.id === id)!;
    const logo = id === "trimitha" && logoOk;
    return (
      <button key={id} data-icon={id} onClick={() => open(id)} aria-label={cfg[id].title}
        className={`relative flex w-full flex-col items-center gap-1.5 transition-transform active:scale-90 ${exp && id === "portfolio" ? "invisible" : ""}`}>
        <span className="relative">
          <span className={`pointer-events-none absolute -inset-1.5 rounded-[26px] border-2 transition-all duration-300 ${hint === id ? (press ? "scale-90 border-white opacity-100" : "scale-100 border-white/70 opacity-100") : "scale-90 border-white/60 opacity-0"}`} />
          <span data-tile className="grid aspect-square w-[16vw] max-w-[72px] place-items-center rounded-[22.5%] bg-white/90 shadow-[0_4px_14px_rgba(0,0,0,.25)] [&>svg]:h-[50%] [&>svg]:w-auto"
            style={logo ? { background: "#000", boxShadow: "0 0 0 1.5px #22d3ee inset, 0 4px 14px rgba(0,0,0,.3)" } : undefined}>
            {logo
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src="/trimitha/logo.png" alt="Trimitha" onError={() => setLogoOk(false)} className="h-full w-full rounded-[22.5%] object-contain p-2" />
              : ic.kind === "txt" ? <FileIcon /> : ic.kind === "pdf" ? <PdfIcon /> : ic.kind === "brand" ? <FolderIcon back="#0e7490" front="#22d3ee" /> : <FolderIcon />}
          </span>
        </span>
        <span className={`max-w-full truncate rounded px-1.5 py-0.5 text-[12px] font-medium leading-tight ${sel === id ? "bg-[#1a73e8] text-white" : "text-white [text-shadow:0_1px_3px_rgba(0,0,0,.65)]"}`}>{ic.label}</span>
        <span className={`pointer-events-none absolute left-[calc(50%-2rem)] top-[calc(100%-2px)] z-30 whitespace-nowrap rounded-xl bg-white px-4 py-2 text-[13px] font-normal text-ink shadow-md transition-opacity duration-300 ${hint === id ? "opacity-100" : "opacity-0"}`}>tap to open</span>
      </button>
    );
  };
  const home = (
    <>
      <div className="absolute inset-x-0 top-0 z-[5] mx-auto grid w-full max-w-md grid-cols-4 gap-x-1 gap-y-5 px-3" style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 4.6rem)" }}>
        {gridIds.map((id) => tile(id))}
      </div>
      <nav aria-label="Shortcuts" className="absolute inset-x-0 bottom-0 z-[5] mx-auto w-full max-w-md px-5" style={{ paddingBottom: "max(env(safe-area-inset-bottom), 24px)" }}>
        <div className="flex items-center justify-between rounded-[2rem] bg-white/30 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,.5)] backdrop-blur-xl">
          {dock.map(({ label, icon: I, c, sec }) => (
            <button key={label} aria-label={label} onClick={(e) => (sec ? open("portfolio", sec, e.currentTarget) : open("compose"))}
              className="grid h-[15vw] max-h-[62px] w-[15vw] max-w-[62px] place-items-center rounded-[18px] text-white transition-transform active:scale-90"
              style={{ background: c, boxShadow: "inset 0 -4px 0 rgba(0,0,0,.18), 0 3px 8px rgba(0,0,0,.2)" }}>
              <I size={28} strokeWidth={2.2} fill={label === "Work" ? "#fff" : "none"} />
            </button>
          ))}
        </div>
      </nav>
    </>
  );
  const topbar = (
    <header className="absolute inset-x-0 top-0 z-40 flex items-center justify-between px-6 text-[17px] font-semibold text-white [text-shadow:0_1px_3px_rgba(0,0,0,.55)]" style={{ paddingTop: "max(env(safe-area-inset-top), 14px)" }}>
      <span className="tabular-nums">{now.slice(-8, -3)}</span>
      <div className="absolute left-1/2 grid h-[34px] w-[118px] -translate-x-1/2 place-items-center rounded-full bg-black" style={{ top: "max(env(safe-area-inset-top), 8px)" }} aria-hidden>
        <Eyes island paused={exp} target={cursorOn ? cur : null} />
      </div>
      <button onPointerDown={(e) => e.stopPropagation()} onClick={toggle} aria-label={muted ? "Turn sounds on" : "Mute sounds"} aria-pressed={!muted} className="p-1">
        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>
    </header>
  );
  return (
    <>
      <Gaze target={cursorOn ? cur : null} paused={exp} still={mobile} />
      {videoOk && (
        // Mounted from the start so it is already loaded when the intro card ends; it starts from 0:00 each time it is shown.
        // eslint-disable-next-line jsx-a11y/media-has-caption
        <video ref={vid} src="/video/idle.mp4" playsInline loop preload="auto" muted={muted} onError={() => setVideoOk(false)}
          className={`pointer-events-none absolute inset-0 z-[1] h-full w-full object-cover transition-opacity duration-300 ${showVideo ? "opacity-100" : "opacity-0"}`} />
      )}
      <div className="absolute inset-0" onPointerDown={() => setSel(null)} />
      {mobile ? topbar : <header className="absolute inset-x-0 top-0 z-40 flex h-7 items-center gap-4 bg-neutral-800/90 px-3 text-xs text-white">
        <b className="flex items-center gap-1.5"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><path d="M5 0l5 5-5 5-5-5z" fill="#fff" /></svg>{site.name}</b>
        <button onClick={() => open("portfolio")}>Portfolio</button>
        <button onClick={() => open("about-folder")}>About</button>
        <button onClick={() => open("contact")}>Contact</button>
        <Eyes paused={exp} />
        <div className="ml-auto flex items-center gap-3">
          {social.map(([I, h, l]) => <a key={l} href={h} target="_blank" rel="noreferrer" aria-label={l} className="hidden sm:block"><I size={14} /></a>)}
          <a href={`mailto:${site.email}`} aria-label="Email" className="hidden sm:block"><Mail size={14} /></a>
          <button onPointerDown={(e) => e.stopPropagation()} onClick={toggle} aria-label={muted ? "Turn sounds on" : "Mute sounds"} aria-pressed={!muted} className="px-0.5">
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
          <span className="hidden tabular-nums md:block">{now}</span>
        </div>
      </header>}
      {mobile ? home : icons.map(({ id, label, kind, x, y }) => (
        <button key={id} data-icon={id} style={{ left: `${x}%`, top: `${y}%` }} onPointerDown={(e) => { e.stopPropagation(); setSel(id); }}
          onDoubleClick={() => open(id)} onClick={() => !dragged.current && matchMedia("(pointer: coarse)").matches && open(id)} onKeyDown={(e) => e.key === "Enter" && open(id)}
          className={`group absolute z-[5] flex w-24 -translate-x-1/2 flex-col items-center gap-1 text-xs ${exp && id === "portfolio" ? "invisible" : ""}`}>
          <span className={`pointer-events-none absolute -top-7 right-1/2 -mr-1.5 whitespace-nowrap rounded-lg bg-white px-3 py-1 text-[11px] shadow-md transition-opacity duration-300 group-hover:opacity-100 ${hint === id ? "opacity-100" : "opacity-0"}`}>double-click to open</span>
          <span className="relative grid place-items-center p-2.5">
            <span className={`pointer-events-none absolute inset-0 rounded-2xl border-2 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 ${hint === id ? (press ? "scale-90 border-white opacity-100" : "scale-100 border-white/60 opacity-100") : "scale-90 border-white/60 opacity-0"}`} />
            {kind === "txt" ? <FileIcon /> : kind === "pdf" ? <PdfIcon /> : kind === "brand" ? <FolderIcon back="#0e7490" front="#22d3ee" /> : <FolderIcon />}
          </span>
          <span className={`rounded px-1.5 py-0.5 ${sel === id ? "bg-[#1a73e8] text-white" : "text-[#2b2b2b]"}`}>{label}</span>
        </button>
      ))}
      {!mobile && <>
        <Sticker left="11%" top="56%"><Pixel rows={HEART} colors={{ x: "#1a8cf0" }} /></Sticker>
        <Sticker left="19%" top="58%"><Pixel rows={BOLT} colors={{ x: "#8f5bff" }} /></Sticker>
        <Sticker left="8%" top="68%"><Pixel rows={STAR} colors={{ x: "#ffc72c" }} /></Sticker>
      </>}
      {mobile && <>
        <Sticker left="7%" top="71%"><span className="block [filter:drop-shadow(3px_3px_0_rgba(70,0,25,.6))]"><Pixel rows={HEART_PINK} colors={{ x: "#ff4f9a", w: "#fff" }} px={9} /></span></Sticker>
        <Sticker left="80%" top="62%"><span className="block [filter:drop-shadow(3px_3px_0_rgba(30,15,50,.55))]"><Pixel rows={FLOWER} colors={FLOWER_COLORS} px={7} /></span></Sticker>
        <Sticker left="13%" top="80%"><span className="block [filter:drop-shadow(3px_3px_0_rgba(60,40,0,.6))]"><Pixel rows={STAR} colors={{ x: "#e9b21a" }} px={8} /></span></Sticker>
      </>}
      {order.map((id, i) => mobile ? (
        <AppWin key={id} id={id} i={i} hidden={mins.includes(id)} onBack={() => close(id)} onHome={() => setMins([...order])}>{body(id)}</AppWin>
      ) : (
        <Win key={id} id={id} i={i} hidden={mins.includes(id)} max={maxed.includes(id)} onFocus={() => open(id)} onClose={() => close(id)} onMin={() => minimize(id)} onMax={() => toggleMax(id)}>{body(id)}</Win>
      ))}
      {!mobile && mins.length > 0 && (
        <div className="absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 gap-2 rounded-2xl bg-white/80 p-2">
          {mins.map((id) => <button key={id} data-tray={id} onClick={() => open(id)} className="tray-in rounded-lg bg-white/90 px-3 py-1.5 text-xs shadow">{cfg[id].title}</button>)}
        </div>
      )}
      {demo && (
        <div ref={cur} className="pointer-events-none fixed left-0 top-0 z-[55] opacity-0" aria-hidden>
          <span ref={ring} className="absolute left-0 top-0 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#c04fd0] opacity-0" />
          <svg width="18" height="22" viewBox="0 0 18 22"><path d="M1 1v17l5-4 3 7 3-1-3-7h6z" fill="#ff4f9a" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
          <span className="-mt-1 ml-3 inline-block rounded-md bg-[#ff4f9a] px-1.5 py-0.5 text-[10px] font-semibold text-white">Thrinath</span>
        </div>
      )}
      
      {!boot && demo && !mobile && <button onClick={() => setDemo(false)} className="absolute bottom-6 right-6 z-[56] rounded-full bg-ink/85 px-4 py-2 text-xs text-white">skip intro ›</button>}
      {exp && <Experience origin={origin} start={startSec} muted={muted} onSound={toggle} onExit={(c) => { setExp(false); if (c) open("compose"); }} />}
      {boot && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-[#d9dad6]">
          <div className="w-56 rounded-xl bg-white/90 p-4 text-xs shadow-xl">
            <p className="flex items-center gap-1.5 font-semibold"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden><path d="M5 0l5 5-5 5-5-5z" fill="#1d1d1f" /></svg>{site.name}</p>
            <p className="mt-2">starting up...</p>
            <div className="mt-1 h-1 rounded bg-black/10"><div className="h-1 rounded bg-ink transition-[width]" style={{ width: `${pct}%` }} /></div>
            <p className="mt-2 text-[10px] text-ink/50">loading portrait and projects</p>
          </div>
          <button onClick={() => setBoot(false)} className="absolute bottom-6 right-6 rounded-full bg-ink/85 px-4 py-2 text-xs text-white">skip intro ›</button>
        </div>
      )}
    </>
  );
}