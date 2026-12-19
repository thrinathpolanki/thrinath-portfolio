"use client";
import { useEffect, useId, useRef, useState } from "react";
import { BookOpen, Briefcase, Cpu, Folder, Globe, HeartPulse, Lightbulb, Mail, Monitor, Music, Rocket, Smile, Star, Users, Volume2, VolumeX, X } from "lucide-react";
import { site } from "@/content/site";
import { awards, cardColors, cats, eduNotes, journey, pills, projectCat, services, tools } from "@/content/story";
import { BOLT, FolderIcon, GlossHeart, Pixel, STAR } from "./Icons";
import { cardHover, copyBlip, deleteThump, dropdown, flip, key, menuTick, pasteTick, polaTick, stampDrop, stampPick, whoosh } from "@/lib/sound";

type Project = (typeof site.projects)[number];
type NavItem = [string, typeof Monitor, string, () => void];
const J = { idea: Lightbulb, launch: Rocket, globe: Globe, work: Briefcase, lead: Users, music: Music };
const polaGrad = ["#ff4f9a,#8f5bff", "#ff6a2b,#ffd23f", "#22d3ee,#1a8cf0", "#8f5bff,#22d3ee", "#ffd23f,#ff6a2b", "#1d1d1f,#22d3ee"];

function Cutout({ src, className = "" }: { src: string; className?: string }) {
  const [ok, setOk] = useState(true);
  // eslint-disable-next-line @next/next/no-img-element
  if (ok) return <img src={src} alt={site.name} onError={() => setOk(false)} className={className} />;
  return <div className={`grid aspect-[3/4] place-items-center rounded-[45%] bg-gradient-to-br from-[#ff4f9a] to-[#8f5bff] text-7xl font-bold text-white ${className}`}>TP</div>;
}

function TypeHead({ text, ready }: { text: string; ready: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [n, setN] = useState(0);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.5 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!ready || !seen) return;
    let i = 0;
    const t = setInterval(() => { i++; setN(i); key(text[i - 1]); if (i >= text.length) clearInterval(t); }, 120);
    return () => clearInterval(t);
  }, [ready, seen, text]);
  const done = n >= text.length;
  return (
    <h2 ref={ref} className="relative inline-block min-h-[1.2em] text-6xl font-medium lowercase md:text-8xl">
      <span aria-hidden className={`absolute inset-0 origin-left bg-[#cfe3ff] transition-transform duration-500 ease-out ${done ? "scale-x-100" : "scale-x-0"}`} />
      <span className="relative">{text.slice(0, n)}</span>
      {!done && <span className="relative animate-pulse">|</span>}
      {done && <><i className="absolute -left-1.5 -top-1.5 h-2.5 w-2.5 rounded-full bg-[#1a8cf0]" /><i className="absolute -bottom-1.5 -right-1.5 h-2.5 w-2.5 rounded-full bg-[#1a8cf0]" /></>}
    </h2>
  );
}

function Torn({ color, flipped = false, className = "" }: { color: string; flipped?: boolean; className?: string }) {
  const pts = Array.from({ length: 61 }, (_, i) => `${i * 20},${4 + ((i * 7919) % 14)}`).join(" ");
  return (
    <svg viewBox="0 0 1200 24" preserveAspectRatio="none" className={`block h-6 w-full ${flipped ? "rotate-180" : ""} ${className}`} aria-hidden>
      <polygon points={`0,24 ${pts} 1200,24`} fill={color} />
    </svg>
  );
}

// The yellow wavy band: its text slides along the curve as you scroll (down moves it one way, up moves it back).
function Wave({ text, dir = 1 }: { text: string; dir?: 1 | -1 }) {
  const id = "wv" + useId().replace(/:/g, "");
  const tp = useRef<SVGTextPathElement>(null);
  const unit = useRef(0);
  const [reps, setReps] = useState(4);
  const t = `${text}  •  `.repeat(reps);
  // Measure one repeat, then render just enough repeats to cover the curve (a long text on a path is expensive to redraw).
  useEffect(() => {
    const el = tp.current;
    if (!el) return;
    const u = el.getComputedTextLength() / reps;
    if (!u) return;
    unit.current = u;
    const need = Math.ceil(2800 / u) + 2;
    if (need !== reps) setReps(need);
  }, [reps, text]);
  useEffect(() => {
    const el = tp.current;
    const sc = el?.closest("[data-scroller]") as HTMLElement | null;
    if (!el || !sc) return;
    const sign = dir === 1 ? 1 : -1;
    const apply = (p: number) => {
      const u = unit.current || 2500;
      el.setAttribute("startOffset", (-(((p % u) + u) % u)).toFixed(1));
    };
    let cur = sc.scrollTop * 0.6 * sign, target = cur, raf = 0;
    apply(cur);
    const tick = () => {
      cur += (target - cur) * 0.14;
      apply(cur);
      raf = Math.abs(target - cur) > 0.3 ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => { target = sc.scrollTop * 0.6 * sign; if (!raf) raf = requestAnimationFrame(tick); };
    sc.addEventListener("scroll", onScroll, { passive: true });
    return () => { sc.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [dir]);
  return (
    <svg viewBox="0 0 1600 200" preserveAspectRatio="xMidYMid slice" className="block h-20 w-full md:h-auto" aria-hidden>
      <path id={id} d="M-200,100 C0,20 200,180 400,100 S800,20 1000,100 S1400,180 1600,100 S2000,20 2200,100" fill="none" stroke="#ffd23f" strokeWidth="70" />
      <text fontSize="38" fontWeight="800" fill="#1d1d1f" letterSpacing="2">
        <textPath ref={tp} href={`#${id}`} startOffset="0">{t}</textPath>
      </text>
    </svg>
  );
}

function Badge({ big, small, color, ink, sm, className }: { big: string; small: string; color: string; ink?: boolean; sm?: boolean; className: string }) {
  const id = "bd" + useId().replace(/:/g, "");
  const tx = ink ? "#1d1d1f" : "#fff";
  const ref = useRef<HTMLDivElement>(null);
  // Stamps can be picked up and moved: the corner peels, it lifts with a shadow, and it settles where you drop it.
  useEffect(() => {
    let dead = false;
    let drag: { kill(): void } | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { Draggable } = await import("gsap/Draggable");
      const el = ref.current;
      if (dead || !el) return;
      gsap.registerPlugin(Draggable);
      const peel = el.querySelector("[data-peel]");
      drag = Draggable.create(el, {
        zIndexBoost: false,
        type: "x,y",
        onPress: () => {
          document.body.dataset.drag = "1";
          stampPick();
          gsap.to(el, { scale: 1.14, rotation: gsap.utils.random(-8, 8), boxShadow: "0 18px 28px rgba(0,0,0,0.35)", duration: 0.25, ease: "power3.out" });
          if (peel) gsap.to(peel, { opacity: 1, duration: 0.2 });
        },
        onRelease: () => {
          delete document.body.dataset.drag;
          stampDrop();
          gsap.to(el, { scale: 1, boxShadow: "0 6px 12px rgba(0,0,0,0.2)", duration: 0.4, ease: "back.out(2.5)" });
          if (peel) gsap.to(peel, { opacity: 0, duration: 0.25 });
        },
      })[0];
    })();
    return () => { dead = true; drag?.kill(); delete document.body.dataset.drag; };
  }, []);
  return (
    <div ref={ref} data-badge data-hot style={{ background: color, touchAction: "none" }} className={`absolute z-20 grid cursor-grab place-items-center rounded-full shadow-lg sm:h-24 sm:w-24 md:h-28 md:w-28 ${sm ? "h-16 w-16" : "h-[4.5rem] w-[4.5rem]"} ${className}`}>
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 animate-[spin_18s_linear_infinite]" aria-hidden>
        <path id={id} d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" fill="none" />
        <text fontSize="9" fontWeight="700" fill={tx} letterSpacing="1.4"><textPath href={`#${id}`}>{`${small} • `.repeat(3)}</textPath></text>
      </svg>
      <b className={`pointer-events-none md:text-2xl ${sm ? "text-sm sm:text-xl" : "text-base sm:text-xl"}`} style={{ color: tx }}>{big}</b>
      <span data-peel aria-hidden className="pointer-events-none absolute right-[8%] top-[8%] h-5 w-5 rotate-45 rounded-sm bg-gradient-to-br from-white to-neutral-300 opacity-0 shadow" />
    </div>
  );
}

// Education row: click the folder and the details drop down (the folder opens, with a rising chime; closing falls).
function EduRow({ title, place, when, note }: { title: string; place: string; when: string; note: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div data-rise style={{ opacity: 0 }} className="mt-2">
      <button onClick={() => { dropdown(!open); setOpen(!open); }} aria-expanded={open} className="flex w-full items-center gap-3 text-left">
        <span className="shrink-0 [&>svg]:h-8 [&>svg]:w-auto"><FolderIcon open={open} /></span>
        <span className="text-xs"><b className="block text-[13px]">{title}</b><i className="text-ink/60">{place}</i></span>
      </button>
      <div className={`grid transition-all duration-300 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <p className="ml-11 pt-1.5 text-xs leading-relaxed text-ink/80"><b>{when.replace(" - ", " — ")}.</b> {note}</p>
        </div>
      </div>
    </div>
  );
}

// Wired earphones that sway on their own: the whole cable swings a little and each earbud swings a little differently.
function Earphone({ className = "" }: { className?: string }) {
  return (
    <span className={`sway pointer-events-none absolute origin-top-left ${className}`} aria-hidden>
      <svg viewBox="0 0 220 250" className="w-full" fill="none" stroke="#d4d4d8" strokeWidth="3" strokeLinecap="round">
        <path d="M45 74C50 112 92 112 104 100" />
        <path d="M96 62C104 82 106 92 104 100" />
        <path d="M104 100C190 20 214 140 150 160C100 176 60 192 96 214" strokeWidth="3.5" stroke="#cfcfd4" />
        <rect x="168" y="104" width="9" height="28" rx="4.5" fill="#fff" transform="rotate(-8 172 118)" />
        <rect x="87" y="212" width="16" height="13" rx="3" fill="#ececf0" />
        <rect x="91" y="225" width="8" height="18" rx="2" fill="#cbd5e1" stroke="none" />
        <g className="ear-a"><path d="M45 74C44 62 40 54 36 48" stroke="#fafafa" strokeWidth="6" /><ellipse cx="33" cy="36" rx="14" ry="16" fill="#fff" transform="rotate(-20 33 36)" /><circle cx="29" cy="33" r="5" fill="#e5e5e8" stroke="none" /></g>
        <g className="ear-b"><path d="M96 62C96 54 95 46 94 40" stroke="#fafafa" strokeWidth="6" /><ellipse cx="92" cy="26" rx="14" ry="16" fill="#fff" transform="rotate(10 92 26)" /><circle cx="90" cy="23" r="5" fill="#e5e5e8" stroke="none" /></g>
      </svg>
    </span>
  );
}

function Cherries({ size = 54 }: { size?: number }) {
  return (
    <svg viewBox="0 0 60 56" width={size} height={size * 0.93} aria-hidden>
      <path d="M18 38C20 22 26 12 32 6C36 14 40 26 42 40" fill="none" stroke="#3f6b2a" strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="38" cy="7" rx="9" ry="4" fill="#4c9a2a" transform="rotate(-25 38 7)" />
      <circle cx="18" cy="42" r="13" fill="#b30f2a" /><circle cx="43" cy="43" r="12" fill="#c4122f" />
      <ellipse cx="13" cy="37" rx="4" ry="3" fill="#fff" opacity="0.5" /><ellipse cx="38" cy="38" rx="3.5" ry="2.6" fill="#fff" opacity="0.5" />
    </svg>
  );
}

// A folder you can pick up and drop anywhere in the scene. A drag never opens its link; a plain click still does.
function DragFolder({ label, href, x, y, dl, brand }: { label: string; href: string; x: number; y: number; dl: boolean; brand: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    let dead = false;
    let drag: { kill(): void } | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { Draggable } = await import("gsap/Draggable");
      const el = box.current;
      if (dead || !el) return;
      gsap.registerPlugin(Draggable);
      drag = Draggable.create(el, {
        zIndexBoost: false,
        type: "x,y",
        dragClickables: true,
        bounds: (el.closest("[data-fbounds]") as Element | null) ?? undefined,
        onPress: () => { el.style.zIndex = "40"; },
        onDragStart: () => { moved.current = true; stampPick(); gsap.to(el, { scale: 1.15, duration: 0.2 }); },
        onRelease: () => {
          if (moved.current) { stampDrop(); gsap.to(el, { scale: 1, duration: 0.4, ease: "back.out(2.5)" }); }
          el.style.zIndex = "20";
          setTimeout(() => { moved.current = false; }, 80);
        },
      })[0];
    })();
    return () => { dead = true; drag?.kill(); };
  }, []);
  return (
    <div ref={box} data-folder style={{ left: `${x}%`, top: `${y}%`, touchAction: "none", zIndex: 20 }} className="absolute -translate-x-1/2 cursor-grab active:cursor-grabbing">
      <a href={href} {...(dl ? { download: true } : { target: "_blank", rel: "noreferrer" })} draggable={false} onClick={(e) => { if (moved.current) e.preventDefault(); }}
        className="float flex flex-col items-center gap-1 text-xs font-medium transition-transform hover:scale-110">
        {brand ? <FolderIcon back="#0e7490" front="#22d3ee" /> : <FolderIcon />}{label}
      </a>
    </div>
  );
}

type Paste = { id: number; x: number; y: number; r: number };
const SLOTS: [number, number, number][] = [[-30, 58, -8], [88, 56, 6], [92, 8, 10]];

// A pasted copy of the avatar: pops in with a spring and can be dragged anywhere.
function PasteCopy({ x, y, r }: { x: number; y: number; r: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false;
    let drag: { kill(): void } | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { Draggable } = await import("gsap/Draggable");
      if (dead || !ref.current) return;
      gsap.registerPlugin(Draggable);
      gsap.fromTo(ref.current, { scale: 0, rotation: r - 25, opacity: 0 }, { scale: 1, rotation: r, opacity: 1, duration: 0.6, ease: "back.out(2.2)" });
      drag = Draggable.create(ref.current, { type: "x,y", zIndexBoost: false })[0];
    })();
    return () => { dead = true; drag?.kill(); };
  }, [r]);
  return (
    <div ref={ref} style={{ left: `${x}%`, top: `${y}%`, touchAction: "none" }} className="paste-copy absolute z-20 w-[34%] cursor-grab opacity-0 active:cursor-grabbing">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/cutout/links.png" alt="" draggable={false} className="w-full select-none" />
    </div>
  );
}

// The Links scene. Right-click anywhere: Cut, Copy, Paste, Delete. Copy slides a ghost away, Paste drops 3 draggable copies,
// Delete makes everything fall away, then the avatar slides back in with "just kidding".
function LinksScene() {
  const main = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLImageElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const clip = useRef(false);
  const busy = useRef(false);
  const hidden = useRef(false);
  const nextId = useRef(1);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [toast, setToast] = useState("");
  const [copies, setCopies] = useState<Paste[]>([]);
  const folders: [string, string, number, number, boolean, boolean][] = [
    ["CV resume", "/resume/Thrinath_Polanki_Resume.pdf", 12, 22, true, false], ["LinkedIn", site.links.linkedin, 84, 26, false, false],
    ["Instagram", site.links.instagram, 14, 74, false, false], ["GitHub", site.links.github, 80, 76, false, false], ["Trimitha", site.trimitha.site, 50, 8, false, true],
  ];

  const say = (t: string, ms = 2400) => {
    setToast(t);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), ms);
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);
  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => { if (!(e.target as HTMLElement).closest?.("[role=menu]")) setMenu(null); };
    addEventListener("pointerdown", close, true);
    return () => removeEventListener("pointerdown", close, true);
  }, [menu]);

  const act = async (a: "Cut" | "Copy" | "Paste" | "Delete") => {
    setMenu(null);
    if (busy.current) return;
    const { gsap } = await import("gsap");
    if (a === "Copy" || a === "Cut") {
      copyBlip();
      clip.current = true;
      if (ghost.current) gsap.fromTo(ghost.current, { x: 0, opacity: 0.5 }, { x: 70, opacity: 0, duration: 0.8, ease: "power2.out" });
      if (a === "Cut" && main.current) {
        hidden.current = true;
        gsap.to(main.current, { scale: 0.85, opacity: 0, duration: 0.35, ease: "power2.in" });
        say("cut. now try Paste");
      } else say("copied. now try Paste");
      return;
    }
    if (a === "Paste") {
      if (!clip.current) { say("nothing to paste yet. try Copy first"); return; }
      pasteTick();
      if (hidden.current && main.current) {
        hidden.current = false;
        gsap.fromTo(main.current, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)" });
      }
      const batch: Paste[] = copies.length === 0
        ? SLOTS.map(([x, y, r]) => ({ id: nextId.current++, x, y, r }))
        : [0, 1, 2].map(() => ({ id: nextId.current++, x: gsap.utils.random(-45, 95), y: gsap.utils.random(5, 80), r: gsap.utils.random(-12, 12) }));
      setCopies((c) => [...c, ...batch]);
      say("pasted ×3 (drag them around)", 2600);
      return;
    }
    busy.current = true;
    deleteThump();
    say("deleted", 2000);
    const falling = [main.current, ...Array.from(wrap.current?.querySelectorAll(".paste-copy") ?? [])].filter(Boolean) as Element[];
    await new Promise<void>((res) => { gsap.to(falling, { y: innerHeight * 0.9, rotation: () => gsap.utils.random(-25, 25), duration: 0.5, ease: "power2.in", stagger: 0.04, onComplete: () => res() }); });
    setCopies([]);
    await new Promise((r) => setTimeout(r, 900));
    say("just kidding", 1900);
    hidden.current = false;
    if (main.current) {
      await new Promise<void>((res) => { gsap.fromTo(main.current, { x: 140, y: innerHeight * 0.7, rotation: 0, scale: 1, opacity: 1 }, { x: 0, y: 0, duration: 1.3, ease: "back.out(1.3)", onComplete: () => res() }); });
    }
    busy.current = false;
  };

  return (
    <div data-fbounds className="relative w-full max-w-5xl md:h-[80dvh]" onContextMenu={(e) => {
      e.preventDefault();
      if (busy.current) return;
      menuTick();
      setMenu({ x: Math.min(e.clientX, innerWidth - 140), y: Math.min(e.clientY, innerHeight - 110) });
    }}>
      <div className="grid place-items-center px-6 pb-2 pt-24 md:absolute md:inset-0 md:p-0">
        <div ref={wrap} data-par="0.2" className="relative w-56 md:w-72">
          <div ref={main}><Cutout src="/cutout/links.png" className="w-full" /></div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={ghost} src="/cutout/links.png" alt="" draggable={false} className="pointer-events-none absolute inset-0 w-full opacity-0" />
          <Earphone className="-right-16 -top-2 w-28" />
          <p className="float absolute -right-28 top-[30%] hidden rounded-full bg-white px-3 py-1 text-[11px] shadow-md ring-1 ring-black/10 md:block">right-click me</p>
          <span className="float absolute -left-14 top-[22%]"><Cherries /></span>
          <span className="float absolute -right-12 bottom-[28%]"><GlossHeart size={46} /></span>
          {copies.map((c) => <PasteCopy key={c.id} x={c.x} y={c.y} r={c.r} />)}
          {toast && <span className="toast-in pointer-events-none absolute left-1/2 top-[38%] z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#111] px-3 py-1 text-[10px] font-medium text-white shadow-lg">{toast}</span>}
        </div>
      </div>
      <div className="hidden md:block">
        {folders.map(([label, href, x, y, dl, brand]) => <DragFolder key={label} label={label} href={href} x={x} y={y} dl={dl} brand={brand} />)}
      </div>
      <div className="grid grid-cols-2 gap-y-8 px-6 pb-20 pt-10 md:hidden">
        {folders.map(([label, href, , , dl, brand], k) => (
          <a key={label} href={href} {...(dl ? { download: true } : { target: "_blank", rel: "noreferrer" })}
            className={`flex flex-col items-center gap-1 text-xs font-medium active:scale-95 ${k === folders.length - 1 && folders.length % 2 ? "col-span-2" : ""}`}>
            {brand ? <FolderIcon back="#0e7490" front="#22d3ee" /> : <FolderIcon />}{label}
          </a>
        ))}
      </div>
      {menu && (
        <ul role="menu" className="fixed z-[95] w-32 overflow-hidden rounded-lg bg-white/95 p-1 text-[11px] shadow-[0_8px_24px_rgba(0,0,0,0.18)] ring-1 ring-black/10" style={{ left: menu.x, top: menu.y }}>
          {(["Cut", "Copy", "Paste", "Delete"] as const).map((l) => (
            <li key={l}><button role="menuitem" onClick={() => act(l)} className="block w-full rounded px-2 py-1 text-left hover:bg-[#1a73e8] hover:text-white">{l}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Toast slice. The spread (peanut butter, grape jam, strawberry jam) wipes down over the bread as you scroll (".wipe" is scrubbed).
function Toast({ kind }: { kind: "peanut" | "grape" | "berry" }) {
  const uid = "ts" + useId().replace(/:/g, "");
  const OUT = "M24 70C4 62 4 26 34 20C70 13 130 13 166 20C196 26 196 62 176 70C182 100 180 150 176 172C174 184 164 188 152 188H48C36 188 26 184 24 172C20 150 18 100 24 70Z";
  const jam = { peanut: { base: "#c98d3e", a: "#e3b068", b: "#9d6522" }, grape: { base: "#3b1648", a: "#7a3490", b: "#1c0a26" }, berry: { base: "#c4122f", a: "#ff6670", b: "#7d0a1c" } }[kind];
  let seed = kind.length * 977 + 13;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dots = Array.from({ length: kind === "peanut" ? 0 : 80 }, () => ({ x: 28 + rnd() * 144, y: 26 + rnd() * 152, r: 1.2 + rnd() * 2.8, c: rnd() > 0.5 ? jam.a : jam.b, o: 0.45 + rnd() * 0.55 }));
  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-auto w-full max-w-[200px] md:h-52 md:w-52" aria-hidden>
      <defs>
        <linearGradient id={`${uid}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f7d27c" /><stop offset="1" stopColor="#e0a23c" /></linearGradient>
        <clipPath id={`${uid}c`}><path d={OUT} transform="translate(100 104) scale(0.86) translate(-100 -104)" /></clipPath>
        <mask id={`${uid}m`} maskUnits="userSpaceOnUse" x="-20" y="-260" width="240" height="480">
          <g className="wipe"><path d="M-20 -240H220V198Q190 210 160 198T100 198T40 198T-20 198Z" fill="#fff" /></g>
        </mask>
      </defs>
      <ellipse cx="100" cy="193" rx="66" ry="6" fill="rgba(0,0,0,0.16)" />
      <path d={OUT} fill="#b8702a" stroke="#8a4b14" strokeWidth="2" />
      <path d={OUT} fill={`url(#${uid}g)`} transform="translate(100 104) scale(0.92) translate(-100 -104)" />
      <g clipPath={`url(#${uid}c)`}>
        <g mask={`url(#${uid}m)`}>
          <rect x="0" y="0" width="200" height="200" fill={jam.base} />
          {kind === "peanut"
            ? Array.from({ length: 7 }, (_, i) => <path key={i} d={`M20 ${34 + i * 22}C60 ${16 + i * 22} 100 ${52 + i * 22} 140 ${26 + i * 22}S180 ${44 + i * 22} 190 ${34 + i * 22}`} fill="none" stroke={i % 2 ? jam.b : jam.a} strokeWidth="6" strokeLinecap="round" opacity="0.55" />)
            : <>{dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.c} opacity={d.o} />)}
                <path d="M46 62C66 50 90 56 112 46" stroke="#fff" strokeWidth="3" opacity="0.25" fill="none" strokeLinecap="round" />
                <path d="M110 120C130 108 150 114 164 104" stroke="#fff" strokeWidth="3" opacity="0.2" fill="none" strokeLinecap="round" /></>}
        </g>
      </g>
      {kind !== "peanut" && <ellipse cx="52" cy="52" rx="10" ry="8" fill={jam.base} />}
    </svg>
  );
}

const projectYear: Record<string, string> = { defect: "2026", resume: "2026", chatbot: "2026", fraud: "2026" };

// Project photo slot: uses public/projects/<id>-1.jpg or -2.jpg when it exists, otherwise a designed placeholder.
function ProjImg({ id, n, color, title, fallback }: { id: string; n: 1 | 2; color: string; title: string; fallback?: React.ReactNode }) {
  const [ok, setOk] = useState(true);
  if (ok) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`/projects/${id}-${n}.jpg`} alt={title} onError={() => setOk(false)} className="h-full w-full object-cover" />;
  }
  if (fallback) return <>{fallback}</>;
  const initials = title.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <div className="relative grid h-full w-full place-items-center overflow-hidden" style={{ background: `linear-gradient(${n === 1 ? 145 : 215}deg, ${color}, #1d1d1f)` }}>
      <span className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/20" /><span className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white/15" />
      <b className="relative text-5xl text-white/90">{initials}</b>
    </div>
  );
}

function splitStat(s: string): [string, string] {
  const m = s.match(/^([~+-]?\d[\d.,]*\s?(?:%|min|x)?)\s+(.*)$/);
  return m ? [m[1], m[2]] : ["", s];
}

// Project popup. The clicked card lifts out of the fan and grows into a wide colour panel (photo first, text after), and
// shrinks back into the fan on close. Every project keeps its own card colour. "next project" swaps the content.
function ProjectModal({ index, from, onClose }: { index: number; from: DOMRect; onClose: () => void }) {
  const shell = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(index);
  const p = site.projects[i];
  const color = cardColors[i];
  const dark = color === "#ffd23f";
  const fg = dark ? "#3b1d0f" : "#ffffff";
  const [m] = useState(() => innerWidth < 768);
  const mw = m ? innerWidth * 0.92 : Math.min(innerWidth * 0.92, 1000);
  const mh = m ? Math.min(innerHeight * 0.86, 720) : Math.min(innerHeight * 0.62, 500);
  const [s1, s2, s3] = p.stats.map(splitStat);

  useEffect(() => {
    let dead = false;
    (async () => {
      const { gsap } = await import("gsap");
      const sh = shell.current, bd = body.current, bk = back.current;
      if (dead || !sh || !bd || !bk) return;
      dropdown(true);
      gsap.set(sh, { left: from.left, top: from.top, width: from.width, height: from.height, borderRadius: 16, backgroundColor: color });
      gsap.set(bd, { opacity: 0, y: 12 });
      gsap.timeline()
        .to(bk, { opacity: 1, duration: 0.35 }, 0)
        .to(sh, { left: (innerWidth - mw) / 2, top: (innerHeight - mh) / 2, width: mw, height: mh, borderRadius: 28, duration: 0.7, ease: "power3.inOut" }, 0)
        .to(bd, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out" }, 0.95);
    })();
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = async () => {
    const { gsap } = await import("gsap");
    const sh = shell.current, bd = body.current, bk = back.current;
    if (!sh || !bd || !bk) { onClose(); return; }
    dropdown(false);
    gsap.timeline({ onComplete: onClose })
      .to(bd, { opacity: 0, duration: 0.2 }, 0)
      .to(sh, { left: from.left, top: from.top, width: from.width, height: from.height, borderRadius: 16, duration: 0.5, ease: "power3.inOut" }, 0.1)
      .to(bk, { opacity: 0, duration: 0.3 }, 0.3);
  };
  const next = async () => {
    const { gsap } = await import("gsap");
    const sh = shell.current, bd = body.current;
    if (!sh || !bd) return;
    dropdown(true);
    const ni = (i + 1) % site.projects.length;
    await new Promise<void>((res) => { gsap.to(bd, { opacity: 0, y: -10, duration: 0.18, onComplete: () => res() }); });
    setI(ni);
    gsap.to(sh, { backgroundColor: cardColors[ni], duration: 0.35 });
    gsap.fromTo(bd, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, delay: 0.2, ease: "power2.out" });
  };

  return (
    <div data-cursor="star" className="fixed inset-0 z-[90]">
      <div ref={back} className="absolute inset-0 bg-[#fff3e1]/70 opacity-0 backdrop-blur-md" onPointerDown={close} />
      <div ref={shell} className="absolute overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.35)]" style={{ background: color, left: from.left, top: from.top, width: from.width, height: from.height, borderRadius: 16 }}>
        {!m && (
          <div className="absolute overflow-hidden rounded-[18px] border-4 border-white bg-white/30" style={{ left: "3%", top: "6%", bottom: "6%", width: "36%" }}>
            <ProjImg key={`a${i}`} id={p.id} n={1} color={color} title={p.title} />
          </div>
        )}
        <div ref={body} className={m ? "absolute inset-0 overflow-y-auto px-4 pb-4 pt-3" : "absolute inset-y-0 right-0 overflow-y-auto p-5 md:py-7 md:pl-2 md:pr-6"} style={m ? { color: fg } : { left: "42%", color: fg }}>
          {m && (
            <>
              <button onClick={close} aria-label="Close project" className="sticky top-2 z-10 -mb-9 ml-auto mr-2 mt-2 grid h-9 w-9 place-items-center rounded-full bg-white text-ink shadow"><X size={16} strokeWidth={3} /></button>
              <div className="mb-4 h-48 overflow-hidden rounded-[18px] border-4 border-white bg-white/30">
                <ProjImg key={`a${i}`} id={p.id} n={1} color={color} title={p.title} />
              </div>
            </>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-ink">
            <i className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />{cats.find((c) => c.id === projectCat[p.id])?.label}{projectYear[p.id] ? ` · ${projectYear[p.id]}` : ""}
          </span>
          <h3 className="mt-2 text-3xl font-extrabold uppercase leading-[0.95] md:max-w-[70%] md:text-5xl">{p.title}</h3>
          <p className="mt-3 text-[13px] leading-relaxed opacity-90 md:max-w-[70%] md:text-xs"><b>{p.builtAt}.</b> {p.summary}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-ink md:max-w-[75%]">
            <div className="rounded-xl bg-white p-2.5">{s1[0] && <b className="block text-xl leading-none">{s1[0]}</b>}<span className="text-[10px] font-medium leading-tight">{s1[1]}</span></div>
            <div className="rounded-xl p-2.5" style={{ background: dark ? "#fff" : "#ffd23f" }}>{s2[0] && <b className="block text-xl leading-none">{s2[0]}</b>}<span className="text-[10px] font-medium leading-tight">{s2[1]}</span></div>
            <div className="col-span-2 rounded-xl bg-white p-2.5"><span className="text-[10px] font-medium leading-tight">{s3[0] ? `${s3[0]} ${s3[1]}` : s3[1]}</span></div>
          </div>
          <p className="mt-3 text-[12px] font-medium md:text-[11px]">
            {p.repo && <a className="mr-3 underline" href={p.repo} target="_blank" rel="noreferrer">GitHub ↗</a>}
            {p.live && <a className="underline" href={p.live} target="_blank" rel="noreferrer">Live site ↗</a>}
          </p>
          {!m && (
            <>
              <div className="absolute right-6 top-14 h-36 w-28 rotate-6 overflow-hidden rounded-xl border-4 border-white shadow-lg">
                <ProjImg key={`b${i}`} id={p.id} n={2} color={color} title={p.title} />
              </div>
              <button onClick={close} aria-label="Close project" className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-white text-ink"><X size={12} strokeWidth={3} /></button>
              <button onClick={next} className="absolute bottom-4 right-4 rounded-full bg-[#1d0f08] px-4 py-1.5 text-[11px] text-white">next project →</button>
            </>
          )}
          {m && (
            <div className="pointer-events-none sticky bottom-2 mt-5 flex justify-end">
              <button onClick={next} className="pointer-events-auto rounded-full bg-[#1d0f08] px-5 py-2.5 text-xs text-white shadow-lg">next project →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Butterfly({ x, y, c1, c2, cls = "" }: { x: string; y: string; c1: string; c2: string; cls?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false;
    let tw: { kill(): void } | undefined;
    let off: (() => void) | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const el = ref.current;
      if (dead || !el) return;
      const wander = () => {
        if (dead) return;
        tw = gsap.to(el, { x: gsap.utils.random(-60, 60), y: gsap.utils.random(-50, 50), rotation: gsap.utils.random(-25, 25), duration: gsap.utils.random(2, 4), ease: "sine.inOut", onComplete: wander });
      };
      wander();
      let lastT = 0;
      const flee = (e: PointerEvent) => {
        const n = performance.now();
        if (n - lastT < 60) return;
        lastT = n;
        const r = el.getBoundingClientRect();
        const dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY, d = Math.hypot(dx, dy) || 1;
        if (d < 140) { tw?.kill(); gsap.to(el, { x: `+=${(dx / d) * 120}`, y: `+=${(dy / d) * 120}`, duration: 0.6, ease: "power2.out", onComplete: wander }); }
      };
      addEventListener("pointermove", flee);
      off = () => removeEventListener("pointermove", flee);
    })();
    return () => { dead = true; tw?.kill(); off?.(); };
  }, []);
  return (
    <div ref={ref} style={{ left: x, top: y }} className={`pointer-events-none absolute z-10 ${cls}`} aria-hidden>
      <svg viewBox="0 0 40 30" width="44" height="33">
        <g className="flap" style={{ transformOrigin: "20px 15px" }}>
          <path d="M20 15C12 2 2 4 3 13c1 7 9 8 17 2z" fill={c1} /><path d="M20 15C12 28 5 27 7 21c1-4 7-6 13-6z" fill={c2} />
          <path d="M20 15C28 2 38 4 37 13c-1 7-9 8-17 2z" fill={c1} /><path d="M20 15C28 28 35 27 33 21c-1-4-7-6-13-6z" fill={c2} />
        </g>
        <rect x="19" y="9" width="2" height="14" rx="1" fill="#3b1d0f" />
      </svg>
    </div>
  );
}

export default function Experience({ origin, start, muted, onSound, onExit }: { origin: { x: number; y: number; w: number } | null; start?: string; muted: boolean; onSound: () => void; onExit: (compose?: boolean) => void }) {
  const root = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const drag = useRef({ on: false, x: 0, sl: 0 });
  const [ready, setReady] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const blur = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLSpanElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const star = useRef<HTMLDivElement>(null);
  const pencil = useRef<HTMLDivElement>(null);
  const vel = useRef(0);
  const [leaving, setLeaving] = useState(false);
  const [filter, setFilter] = useState("all");
  const [openCard, setOpenCard] = useState<{ index: number; from: DOMRect } | null>(null);
  const [pg, setPg] = useState(0);
  const [leftPg, setLeftPg] = useState(0);
  const [flap, setFlap] = useState<number | null>(null);
  const [act, setAct] = useState(0);
  const [polaIn, setPolaIn] = useState(false);
  const polaRow = useRef<HTMLDivElement>(null);
  const total = awards.length + 1;

  useEffect(() => {
    const el = polaRow.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setPolaIn(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Closing is the opening in reverse: the page shrinks back into a blue folder that flies to the desktop icon.
  const leave = (compose?: boolean) => {
    if (leaving) return;
    setLeaving(true);
    (async () => {
      const { gsap } = await import("gsap");
      const f = frame.current, b = blur.current, tb = tab.current;
      if (!f || !b || !tb) { onExit(compose); return; }
      const W = innerWidth, H = innerHeight;
      const o = origin ?? { x: W * 0.8, y: H * 0.25, w: 60 };
      whoosh(false);
      gsap.set(b, { display: "block" });
      gsap.timeline({ onComplete: () => onExit(compose) })
        .to(f, { backgroundColor: "#5bb5ee", duration: 0.2 }, 0)
        .to(tb, { opacity: 1, duration: 0.2 }, 0)
        .to(f, { x: o.x - W / 2, y: o.y - H / 2, scale: Math.max(0.04, o.w / W), duration: 0.55, ease: "power3.in" }, 0.05)
        .to(f, { "--pad": "6vw", "--fr": "4vw", "--pr": "3vw", duration: 0.5, ease: "power2.in" }, 0.05)
        .to(b, { opacity: 0, duration: 0.25, ease: "power1.in" }, 0.4);
    })();
  };
  const go = (id: string) => root.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: "smooth" });
  // Turning a page: the old right page folds over the spine (darkening as it goes) while the new one is revealed underneath.
  const turn = (d: number) => {
    const n = Math.min(total - 1, Math.max(0, pg + d));
    if (n === pg) return;
    flip();
    setFlap(pg);
    setPg(n);
    (async () => {
      const { gsap } = await import("gsap");
      await new Promise((r) => requestAnimationFrame(() => r(null)));
      const el = root.current?.querySelector(".book-flap");
      if (el) gsap.fromTo(el, { rotateY: 0, filter: "brightness(1)" }, { rotateY: -92, filter: "brightness(0.78)", transformOrigin: "left center", duration: 0.45, ease: "power2.in", onComplete: () => setFlap(null) });
      else setFlap(null);
      setTimeout(() => setLeftPg(n), 260);
    })();
  };
  const leftPage = (i: number) => {
    const w = awards[i];
    return (
      <>
        {w ? (<><span className="font-serif text-4xl text-[#c4122f]">“</span><h3 className="text-xl font-extrabold uppercase md:text-2xl">{w.name}</h3><p className="text-xs text-ink/60">{w.role}</p></>)
          : (<><h3 className="mt-8 text-xl font-extrabold uppercase md:text-2xl">this page is blank</h3><p className="text-xs italic text-ink/60">on purpose. the next achievement could come from working together.</p></>)}
        <p className="absolute right-4 top-3 text-[11px] text-ink/40 md:bottom-3 md:left-5 md:right-auto md:top-auto md:text-[10px]">{i + 1} / {total}</p>
      </>
    );
  };
  const rightPage = (i: number) => {
    const w = awards[i];
    return w ? (<><p className="text-sm italic leading-relaxed">{w.text}</p>{w.links?.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noreferrer" className="mr-3 mt-3 inline-block text-xs underline hover:text-[#c4122f]">{l}</a>)}</>)
      : (<><h3 className="text-xl font-extrabold uppercase md:text-2xl">now it is your turn</h3><p className="mt-2 text-sm">Tell me what you are building and where it is stuck. I answer within two days.</p>
        <button onClick={() => leave(true)} className="mt-4 rounded-full bg-[#c4122f] px-4 py-2 text-xs text-white">write to Thrinath →</button></>);
  };
  // Flicking: the faster the pointer moves when it touches a polaroid, the harder it swings (in the pointer's direction).
  const swing = (el: HTMLElement) => {
    (async () => {
      const { gsap } = await import("gsap");
      const v = vel.current;
      const amp = Math.min(40, 8 + Math.abs(v) * 0.9);
      const dir = v === 0 ? (Math.random() > 0.5 ? 1 : -1) : Math.sign(v);
      const target = (el.querySelector("[data-swing]") as HTMLElement | null) ?? el;
      gsap.fromTo(target, { rotation: dir * amp, transformOrigin: "50% 0%" }, { rotation: 0, duration: 1.8, ease: "elastic.out(1,0.25)", overwrite: "auto" });
    })();
  };

  // Opening: the desktop blurs while the folder icon zooms into the full-screen page (fast start, slow finish).
  useEffect(() => {
    let dead = false;
    let tl: { kill(): void } | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const f = frame.current, b = blur.current, tb = tab.current;
      if (dead || !f || !b || !tb) return;
      const W = innerWidth, H = innerHeight;
      const o = origin ?? { x: W * 0.8, y: H * 0.25, w: 60 };
      gsap.set(f, { x: o.x - W / 2, y: o.y - H / 2, scale: Math.max(0.04, o.w / W), "--pad": "6vw", "--fr": "4vw", "--pr": "3vw", backgroundColor: "#5bb5ee", opacity: 1, transformOrigin: "50% 50%" });
      gsap.set(tb, { opacity: 1 });
      whoosh(true);
      tl = gsap.timeline({ onComplete: () => { gsap.set(f, { clearProps: "transform" }); gsap.set(b, { display: "none" }); const target = start ? (root.current?.querySelector(`#${start}`) as HTMLElement | null) : null; if (root.current && target) root.current.scrollTop = target.offsetTop; setReady(true); } })
        .to(b, { opacity: 1, duration: 0.35, ease: "power1.out" }, 0)
        .to(f, { x: 0, y: 0, scale: 1, duration: 0.7, ease: "power3.out" }, 0.05)
        .to(f, { "--pad": "0vw", "--fr": "0vw", "--pr": "0vw", duration: 0.7, ease: "power3.out" }, 0.05)
        .to(f, { backgroundColor: "#ffffff", duration: 0.3 }, 0.45)
        .to(tb, { opacity: 0, duration: 0.3 }, 0.4);
    })();
    return () => { dead = true; tl?.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pointer: a blue ring in the white scenes. In the pink and cream work scenes it becomes a small dark star that turns into a big
  // pink star over buttons, cards, pills and stamps. It disappears whenever the pointer is outside the page.
  useEffect(() => {
    let dead = false;
    let off: (() => void) | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const el = ring.current, st = star.current, pc = pencil.current;
      if (dead || !el || !st || !pc) return;
      gsap.set(st, { scale: 0.6 });
      const rx = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3" }), ry = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3" });
      const sx = gsap.quickTo(st, "x", { duration: 0.18, ease: "power3" }), sy = gsap.quickTo(st, "y", { duration: 0.18, ease: "power3" });
      const px = gsap.quickTo(pc, "x", { duration: 0.12, ease: "power3" }), py = gsap.quickTo(pc, "y", { duration: 0.12, ease: "power3" });
      const hotOf = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.("a,button,[data-hot]");
      let lastMode = -1, lastHot = false, lastTone = "";
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const t = e.target as HTMLElement | null;
        vel.current = e.movementX;
        const zone = t?.closest?.("[data-cursor]")?.getAttribute("data-cursor");
        const isStar = zone === "star" && !document.body.dataset.drag;
        const isPencil = zone === "pencil" && !document.body.dataset.drag;
        const hot = hotOf(t);
        rx(e.clientX); ry(e.clientY); sx(e.clientX); sy(e.clientY); px(e.clientX); py(e.clientY);
        const mode = isStar ? 1 : isPencil ? 2 : 0;
        if (mode !== lastMode) {
          lastMode = mode;
          el.style.opacity = mode === 0 ? "1" : "0";
          st.style.opacity = mode === 1 ? "1" : "0";
          pc.style.opacity = mode === 2 ? "1" : "0";
        }
        if (mode === 2) {
          const tone = t?.closest?.("[data-tone]")?.getAttribute("data-tone") === "light" ? "#ffd6e0" : "#c4122f";
          if (tone !== lastTone) { lastTone = tone; pc.style.setProperty("--pc", tone); }
        }
        if (hot !== lastHot) {
          lastHot = hot;
          st.style.setProperty("--sf", hot ? "#ff4f9a" : "#3b1d0f");
          gsap.to(pc, { scale: hot ? 1.3 : 1, duration: 0.2 });
          gsap.to(el, { scale: hot ? 2 : 1, duration: 0.2 });
          gsap.to(st, { scale: hot ? 1.3 : 0.6, rotation: hot ? 14 : 0, duration: 0.2 });
        }
      };
      const down = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const hot = hotOf(e.target);
        gsap.fromTo(el, { scale: 0.6 }, { scale: hot ? 2 : 1, duration: 0.35, ease: "back.out(3)" });
        gsap.fromTo(st, { scale: 0.5 }, { scale: hot ? 1.3 : 0.6, duration: 0.35, ease: "back.out(3)" });
        gsap.fromTo(pc, { scale: 0.7 }, { scale: hot ? 1.3 : 1, duration: 0.35, ease: "back.out(3)" });
      };
      const hide = () => { lastMode = -1; el.style.opacity = "0"; st.style.opacity = "0"; pc.style.opacity = "0"; };
      const out = (e: PointerEvent) => { if (!e.relatedTarget) hide(); };
      addEventListener("pointermove", move);
      addEventListener("pointerdown", down);
      addEventListener("pointerout", out);
      document.addEventListener("mouseleave", hide);
      addEventListener("blur", hide);
      off = () => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerdown", down);
        removeEventListener("pointerout", out);
        document.removeEventListener("mouseleave", hide);
        removeEventListener("blur", hide);
      };
    })();
    return () => { dead = true; off?.(); };
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { if (openCard) setOpenCard(null); else leave(); } };
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  });
  useEffect(() => {
    const el = end.current;
    if (!el) return;
    let t: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(([e]) => { clearTimeout(t); if (e.isIntersecting) t = setTimeout(() => leave(true), 900); }, { threshold: 1 });
    io.observe(el);
    return () => { clearTimeout(t); io.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    let dead = false;
    let ctx: { revert(): void } | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      const scope = root.current;
      if (dead || !scope) return;
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.defaults({ scroller: scope });
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>("[data-rise]").filter((el) => !el.closest("#about")).forEach((el) => gsap.from(el, { y: 36, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%" } }));
        gsap.utils.toArray<HTMLElement>("[data-par]").forEach((el) => gsap.to(el, { y: -Number(el.dataset.par) * 120, ease: "none", scrollTrigger: { trigger: el, scrub: true, start: "top bottom", end: "bottom top" } }));
        gsap.from("[data-folder]", { scale: 0, opacity: 0, rotation: -20, duration: 0.7, ease: "back.out(1.8)", stagger: 0.12, scrollTrigger: { trigger: "#links", start: "top 60%" } });
        gsap.utils.toArray<SVGGElement>(".wipe").forEach((el, k) => gsap.fromTo(el, { y: -240 }, { y: 0, ease: "none", scrollTrigger: { trigger: el.closest("[data-toast]") ?? el, start: `top ${82 - k * 6}%`, end: `top ${32 - k * 5}%`, scrub: 0.6 } }));
        gsap.from("[data-hero] span", { y: 60, opacity: 0, rotate: 6, duration: 0.7, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "#work", start: "top 55%" } });
        gsap.from("[data-badge]", { scale: 0, rotation: -90, duration: 0.8, ease: "back.out(1.7)", stagger: 0.15, scrollTrigger: { trigger: "#work", start: "top 45%" } });
        const fan = gsap.utils.toArray<HTMLElement>("[data-card]");
        const step = innerWidth < 640 ? 54 : 128;
        fan.forEach((el) => gsap.set(el, { xPercent: -50, x: -innerWidth * 0.3, y: 180, rotation: -35, scale: 0.85, opacity: 0 }));
        ScrollTrigger.create({ trigger: "#cards", start: "top 65%", once: true, onEnter: () => fan.forEach((el, k) => { const m = k - (fan.length - 1) / 2; gsap.to(el, { x: m * step, rotation: m * 5, y: Math.abs(m) * 12, scale: 1, opacity: 1, duration: 1, delay: k * 0.1, ease: "power3.out" }); }) });
        gsap.from("[data-svc]", { x: 90, opacity: 0, duration: 0.7, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "#what", start: "top 75%" } });
        // The polaroids sway with how fast you scroll, then settle.
        const polas = gsap.utils.toArray<HTMLElement>("[data-swing]");
        const settle = gsap.delayedCall(0.12, () => gsap.to(polas, { rotation: 0, duration: 1.6, ease: "elastic.out(1,0.3)", overwrite: "auto" }));
        ScrollTrigger.create({ trigger: "#journey", start: "top bottom", end: "bottom top", onUpdate: (self) => {
          const v = gsap.utils.clamp(-22, 22, self.getVelocity() / 140);
          gsap.to(polas, { rotation: v, transformOrigin: "50% 0%", duration: 0.12, overwrite: "auto" });
          settle.restart(true);
        } });
        gsap.from("[data-book]", { y: 80, opacity: 0, scale: 0.94, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: "#book", start: "top 65%" } });
      }, scope);
      setTimeout(() => ScrollTrigger.refresh(), 400);
    })();
    return () => { dead = true; ctx?.revert(); };
  }, [ready]);

  // About scene, after the zoom: heading types, then the paragraph, education, skills and tools appear one after another.
  useEffect(() => {
    if (!ready) return;
    let dead = false;
    let ctx: { revert(): void } | undefined;
    (async () => {
      const { gsap } = await import("gsap");
      const sc = root.current;
      if (dead || !sc) return;
      ctx = gsap.context(() => {
        gsap.fromTo("#about [data-rise]", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.35, delay: 1.5 });
        gsap.fromTo("#about [data-pill]", { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2)", stagger: 0.06, delay: 2.6 });
        gsap.fromTo("#about [data-sticker]", { opacity: 0, scale: 0, rotation: -30 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.7, ease: "back.out(2.2)", stagger: 0.25, delay: 1.2 });
      }, sc);
    })();
    return () => { dead = true; ctx?.revert(); };
  }, [ready]);

  const nav: NavItem[] = [
    ["Desktop", Monitor, "#8b8d94", () => leave()], ["About", Smile, "#ffb703", () => go("about")], ["Links", Folder, "#fb8500", () => go("links")],
    ["Work", Star, "#ff4f9a", () => go("work")], ["Recognition", BookOpen, "#9d0d28", () => go("book")], ["Contact", Mail, "#1a8cf0", () => leave(true)],
    [muted ? "Turn sounds on" : "Mute sounds", muted ? VolumeX : Volume2, "#3a3a3c", onSound],
  ];
  const a = awards[pg];

  return (
    <div className="fixed inset-0 z-[100] cursor-none [&_*]:!cursor-none">
      <div ref={blur} className="absolute inset-0 bg-[#d9dad6]/40 opacity-0 backdrop-blur-xl" />
      <div ref={frame} className="absolute inset-0 opacity-0" style={{ background: "#5bb5ee", padding: "var(--pad, 0px)", borderRadius: "var(--fr, 0px)" }}>
        <span ref={tab} className="absolute -top-[2.6vw] left-[3vw] h-[3vw] w-[16vw] rounded-t-[1.6vw] bg-[#5bb5ee]" aria-hidden />
        <div className="relative h-full w-full overflow-hidden bg-white" style={{ borderRadius: "var(--pr, 0px)" }}>
      <button onClick={() => leave()} className="absolute left-3 top-3 z-[70] hidden rounded-full bg-neutral-800 px-3 py-1.5 text-xs text-white md:block">‹ back to desktop</button>
      <nav aria-label="Sections" className="absolute left-1/2 top-3 z-[70] flex -translate-x-1/2 gap-1.5 rounded-2xl bg-white/90 p-1.5 shadow-lg">
        {nav.map(([label, I, c, fn]) => (
          <button key={label} onClick={fn} aria-label={label} title={label} className="grid h-10 w-10 place-items-center rounded-xl text-white transition-transform hover:scale-110 md:h-8 md:w-8 md:rounded-lg" style={{ background: c }}><I size={18} /></button>
        ))}
      </nav>
      <div ref={root} data-scroller className="absolute inset-0 overflow-y-auto overflow-x-hidden bg-white text-ink" data-lenis-prevent>
        <section id="about" className="relative flex min-h-dvh items-center justify-center px-6 pb-16 pt-24">
          <div className="grid w-full max-w-5xl items-center gap-10 md:grid-cols-[280px_1fr]">
            <div data-par="0.3" className="relative mx-auto w-56 md:w-full">
              <Cutout src="/cutout/about.png" className="w-full" />
              <Earphone className="-right-12 top-2 w-24 md:-right-16 md:w-28" />
              <span data-sticker onPointerEnter={(e) => swing(e.currentTarget)} style={{ opacity: 0 }} className="absolute -left-6 top-6"><span className="float inline-block"><GlossHeart size={44} /></span></span>
              <span data-sticker onPointerEnter={(e) => swing(e.currentTarget)} style={{ opacity: 0 }} className="absolute -right-4 bottom-10"><span className="float inline-block"><Pixel rows={BOLT} colors={{ x: "#8f5bff" }} px={7} /></span></span>
              <span data-sticker onPointerEnter={(e) => swing(e.currentTarget)} style={{ opacity: 0 }} className="absolute -right-2 top-0"><span className="float inline-block"><Pixel rows={STAR} colors={{ x: "#ffc72c" }} px={6} /></span></span>
            </div>
            <div>
              <TypeHead text="about me" ready={ready} />
              <p data-rise style={{ opacity: 0 }} className="mt-5 max-w-xl text-sm leading-relaxed text-ink/80">{site.intro} {site.bio[1]}</p>
              <h3 data-rise style={{ opacity: 0 }} className="mt-5 text-sm font-semibold">Education</h3>
              {site.education.map((e, k) => <EduRow key={e.title} title={e.title} place={e.place} when={e.when} note={eduNotes[k]} />)}
              <h3 data-rise style={{ opacity: 0 }} className="mt-5 text-sm font-semibold">Skills</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {pills.map((p) => <span data-pill key={p.t} style={{ opacity: 0 }}><span className="float inline-block rounded-full px-3 py-1 text-xs font-medium text-white" style={{ background: p.c }}>{p.t} · {p.l}</span></span>)}
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {tools.map((t) => (
                  <span data-pill key={t.s} className="group relative grid h-8 w-8 place-items-center rounded-lg text-[11px] font-bold text-white" style={{ background: t.c, opacity: 0 }}>
                    {t.s}
                    <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-0.5 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">{t.n}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="links" className="relative flex min-h-dvh items-center justify-center overflow-hidden">
          <LinksScene />
        </section>

        <section id="toc" className="relative px-3 py-20 text-center md:px-6 md:py-24">
          <h2 data-rise className="whitespace-nowrap text-[length:clamp(1.9rem,9.4vw,3rem)] font-medium md:text-8xl">table of content</h2>
          <div className="mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-2 md:mt-14 md:flex md:flex-wrap md:justify-center md:gap-10">
            {cats.map((c, k) => (
              <div key={c.id} data-toast>
                <p className="text-[11px] text-ink/50 md:text-xs">(0{k + 1})</p>
                <Toast kind={(["peanut", "grape", "berry"] as const)[k]} />
                <p className="mt-2 inline-block rounded px-1.5 py-0.5 text-[11px] font-semibold md:mt-3 md:px-2 md:text-sm" style={{ background: ["#fff59d", "#c8f7c5", "#ecd6f5"][k] }}>{c.label}</p>
                <p className="mx-auto mt-1 hidden max-w-[13rem] text-xs text-ink/60 md:block">{c.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="work" data-cursor="star" className="relative z-10 bg-[#ff4f9a] pt-40 text-center text-white md:pt-28">
          <div className="absolute -top-20 left-1/2 h-44 w-[140%] -translate-x-1/2 rounded-[50%] bg-[#ff4f9a]" />
          <div className="absolute -left-5 top-4 grid h-24 w-24 place-items-center rounded-full border-[5px] border-white bg-[#ffd23f] text-ink md:-left-10 md:top-6 md:h-56 md:w-56 md:border-8" aria-hidden><Cpu className="h-9 w-9 md:h-16 md:w-16" /></div>
          <div className="absolute -right-5 top-12 grid h-24 w-24 place-items-center rounded-full border-[5px] border-white bg-[#d6ebff] text-[#1a8cf0] md:-right-10 md:top-24 md:h-56 md:w-56 md:border-8" aria-hidden><HeartPulse className="h-9 w-9 md:h-16 md:w-16" /></div>
          <div className="relative mx-auto max-w-3xl px-6">
            <h2 data-hero className="text-4xl font-extrabold uppercase leading-[1.02] md:text-7xl">{"AI that solves real-world problems".split(" ").map((w) => <span key={w} className="mr-3 inline-block">{w}</span>)}</h2>
            <p className="mx-auto mt-5 max-w-md text-sm">Six projects across machine learning, NLP and health tech. Pick a card, open the details.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button onClick={() => go("cards")} className="rounded-full bg-[#ffd23f] px-5 py-2 text-sm font-semibold text-ink">see the projects</button>
              <button onClick={() => go("what")} className="rounded-full border border-white px-5 py-2 text-sm">what I do</button>
            </div>
          </div>
          <div className="relative mt-8 h-48 md:mt-16 md:h-40">
            <Badge big="6" small="PROJECTS" color="#8f5bff" className="left-[7%] top-0 md:left-[8%]" />
            <Badge big="3" small="INTERNSHIPS" color="#ff6a2b" className="left-[27%] top-[5.5rem] md:left-[30%] md:top-10" />
            <Badge big="4" small="TRIMITHA PRODUCTS" color="#1a8cf0" className="right-[7%] top-0 md:right-[28%]" />
            <Badge big="10" small="TOP 10 PROMPTWARS" color="#ffd23f" ink className="right-[27%] top-[5.5rem] md:right-[7%] md:top-10" />
          </div>
          <Wave text="AI • MACHINE LEARNING • GENERATIVE AI • FULL-STACK • COMPUTER VISION • NLP • TRIMITHA" />
        </section>

        <section id="cards" data-cursor="star" className="relative bg-[#fff3e1] pb-24 pt-10 text-center">
          <Badge big="8.23" small="CGPA" color="#ff4f9a" sm className="left-[4%] top-6 md:top-[28%]" />
          <Badge big="1" small="TOP 1 HACKERRANK QUIZ" color="#ffffff" ink sm className="right-[4%] top-6 ring-4 ring-[#8f5bff]/40 md:top-[24%]" />
          <p className="text-xl">★</p>
          <p className="mx-auto w-fit rounded-full bg-[#ffd0e4] px-3 py-0.5 text-[10px] uppercase tracking-widest text-[#c4122f]">selected work</p>
          <h2 data-rise className="mt-3 text-4xl font-extrabold uppercase leading-tight text-[#3b1d0f] md:text-6xl">pick a card,<br />any card</h2>
          <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs">
            {[{ id: "all", label: "All" }, ...cats].map((c) => (
              <button key={c.id} onClick={() => setFilter(c.id)} className={`rounded-full border-2 px-4 py-1 ${filter === c.id ? "border-[#ff4f9a] bg-[#ff4f9a] text-white" : "border-[#3b1d0f] text-[#3b1d0f]"}`}>{c.label}</button>
            ))}
          </div>
          <div className="mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[13vw] py-8 [scrollbar-width:none] md:hidden" aria-label="Projects">
            {site.projects.map((p, k) => {
              const match = filter === "all" || projectCat[p.id] === filter;
              const dark = cardColors[k] === "#ffd23f";
              return (
                <button key={p.id} onClick={(e) => setOpenCard({ index: k, from: e.currentTarget.getBoundingClientRect() })}
                  className={`block w-[74vw] max-w-[300px] shrink-0 snap-center rounded-3xl p-4 text-left shadow-xl transition-opacity ${dark ? "text-ink" : "text-white"} ${match ? "" : "opacity-30 grayscale"} ${openCard?.index === k ? "invisible" : ""}`}
                  style={{ background: cardColors[k], rotate: `${[-3, 2, -2, 3, -2, 2][k % 6]}deg` }}>
                  <span className="rounded bg-white px-1.5 py-0.5 text-xs font-bold text-ink">0{k + 1}</span>
                  <h3 className="mt-3 text-2xl font-extrabold uppercase leading-[0.95]">{p.title}</h3>
                  <p className="mt-2 text-sm opacity-90">{cats.find((c) => c.id === projectCat[p.id])?.label}</p>
                  <div className="mt-3 h-44 overflow-hidden rounded-2xl border-4 border-white bg-white/25"><ProjImg id={p.id} n={1} color={cardColors[k]} title={p.title} fallback={<div className="grid h-full w-full place-items-center px-3 text-center text-base font-bold">{p.stats[0]}</div>} /></div>
                </button>
              );
            })}
          </div>
          <div className="relative mx-auto mt-10 hidden h-[340px] max-w-5xl md:block">
            {site.projects.map((p, k) => {
              const match = filter === "all" || projectCat[p.id] === filter;
              const dark = cardColors[k] === "#ffd23f";
              return (
                <div key={p.id} data-card className="absolute left-1/2 top-4 hover:!z-30" style={{ zIndex: k }}>
                  <button onClick={(e) => setOpenCard({ index: k, from: e.currentTarget.getBoundingClientRect() })} onPointerEnter={() => cardHover()} className={`block h-72 w-44 rounded-2xl p-3 text-left shadow-xl transition duration-200 hover:-translate-y-8 hover:scale-105 hover:shadow-2xl ${dark ? "text-ink" : "text-white"} ${match ? "" : "opacity-30 grayscale"} ${openCard?.index === k ? "invisible" : ""}`} style={{ background: cardColors[k] }}>
                    <span className="rounded bg-white px-1.5 text-[10px] font-bold text-ink">0{k + 1}</span>
                    <h3 className="mt-2 text-lg font-extrabold uppercase leading-tight">{p.title}</h3>
                    <p className="text-xs opacity-80">{cats.find((c) => c.id === projectCat[p.id])?.label}</p>
                    <div className="mt-3 h-28 overflow-hidden rounded-xl bg-white/25"><ProjImg id={p.id} n={1} color={cardColors[k]} title={p.title} fallback={<div className="grid h-full w-full place-items-center px-2 text-center text-sm font-bold">{p.stats[0]}</div>} /></div>
                  </button>
                </div>
              );
            })}
          </div>
          <div className="mt-2 md:mt-6"><Wave text="EVERY PROJECT STARTS WITH A REAL PROBLEM" dir={-1} /></div>
        </section>

        <section id="what" data-cursor="star" className="bg-[#fff3e1] pb-28 pt-4">
          <h2 className="px-6 text-2xl font-extrabold uppercase text-[#3b1d0f] md:px-16">what I do</h2>
          <div className="mt-6 flex cursor-grab gap-4 overflow-x-auto px-6 pb-4 md:px-16 [scrollbar-width:none]"
            onPointerDown={(e) => { drag.current = { on: true, x: e.clientX, sl: e.currentTarget.scrollLeft }; }}
            onPointerMove={(e) => { if (drag.current.on) e.currentTarget.scrollLeft = drag.current.sl - (e.clientX - drag.current.x); }}
            onPointerUp={() => (drag.current.on = false)} onPointerLeave={() => (drag.current.on = false)}>
            {services.map((s, k) => (
              <div key={s.t} data-svc className={`min-h-52 min-w-[230px] select-none rounded-2xl p-5 shadow-md ${s.ink ? "text-ink" : "text-white"}`} style={{ background: s.c }}>
                <span className="rounded bg-white/70 px-1.5 text-[10px] font-bold text-ink">[0{k + 1}]</span>
                <h3 className="mt-3 text-lg font-extrabold leading-tight">{s.t}</h3>
                <p className="mt-2 text-xs opacity-90">{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="journey" data-cursor="pencil" data-tone="light" className="relative bg-[#c4122f] text-white">
          <Torn color="#c4122f" className="absolute -top-5 left-0" />
          <div className="relative mx-auto max-w-5xl px-6 pb-4 pt-16">
            <h2 data-rise className="text-4xl font-extrabold uppercase md:text-6xl">how it got made</h2>
            <p className="mt-1 text-sm italic opacity-80">(or, the journey so far)</p>
            <div className="relative ml-auto mt-5 w-fit rotate-3 bg-[#fbf5e2] px-3 py-2 text-[11px] text-ink shadow md:absolute md:right-6 md:top-14 md:mt-0 md:text-[10px]"><span className="absolute -top-2 left-1/2 h-3 w-10 -translate-x-1/2 bg-[#e8d9b5]/90" />six steps, six photos.<br />flick one and see.</div>
          </div>
          <div data-tone="dark" className="bg-[#efeae0]"><Torn color="#c4122f" flipped /></div>
          <div data-tone="dark" className="relative bg-[#efeae0] px-4 pb-20 pt-6 text-ink">
            <div className="relative mx-auto max-w-6xl">
              <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-14 w-full" aria-hidden><path d="M0,8 Q300,56 600,26 T1200,8" stroke="#8a6a4a" fill="none" strokeWidth="2" /></svg>
              <div ref={polaRow} className="flex flex-wrap justify-center gap-x-3 gap-y-7 pt-6 md:gap-4 lg:flex-nowrap">
                {journey.map((j, k) => {
                  const I = J[j.icon];
                  const [g1, g2] = polaGrad[k].split(",");
                  return (
                    <div key={j.n} data-pola onPointerEnter={(e) => { if (e.pointerType !== "mouse") return; polaTick(); swing(e.currentTarget); }} onClick={(e) => { polaTick(); setAct(k); swing(e.currentTarget); }} className={`pola ${polaIn ? "in" : ""} w-[29%] shrink-0 cursor-pointer transition-transform duration-300 md:w-32 lg:w-36 xl:w-44 ${act === k ? "z-10 scale-110" : ""}`} style={{ marginTop: [0, 14, 24, 18, 10, 0][k], animationDelay: `${k * 0.12}s` }}>
                      <div data-swing className="origin-top"><div className="sway origin-top" style={{ animationDelay: `${k * 0.3}s` }}>
                        <div className={`relative rounded-sm bg-white p-2 pb-3 shadow-lg ${act === k ? "shadow-2xl ring-2 ring-[#b0124a]" : ""}`}>
                          <span className="absolute -top-2 left-1/2 h-3 w-12 -translate-x-1/2 bg-[#e8d9b5]/90" />
                          <div className="grid h-20 place-items-center md:h-28" style={{ background: `linear-gradient(135deg, ${g1}, ${g2})` }}><I size={38} className="text-white" /></div>
                          <p className={`mt-2 text-center text-[11px] italic md:text-xs ${act === k ? "text-[#c4122f]" : ""}`}>{j.n}</p>
                        </div>
                      </div></div>
                    </div>
                  );
                })}
              </div>
              <div className="relative mt-6 hidden h-14 md:block">
                <p className="absolute left-[14%] top-1 text-xs italic text-[#c4122f]">flick me ↑</p>
                <p className="absolute left-[52%] top-0 flex max-w-[15rem] items-center gap-2 text-xs italic text-[#c4122f]">they sway with how fast you scroll
                  <svg viewBox="0 0 60 30" width="46" height="23" fill="none" stroke="#c4122f" strokeWidth="1.5" strokeLinecap="round" aria-hidden><path d="M2 22C14 4 26 4 30 14S18 26 28 16 50 4 56 9" /><path d="m50 4 6 5-7 2" /></svg></p>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                {journey.map((j, k) => (
                  <div data-rise key={j.n} className={`relative bg-[#fbf5e2] p-3 text-xs shadow ${act === k ? "border-b-2 border-[#c4122f]" : ""}`}>
                    <span className="absolute -top-2 left-1/2 h-3 w-12 -translate-x-1/2 bg-[#e8d9b5]/80" />
                    <b>{j.title}.</b> {j.date && <span className="text-ink/60">{j.date}. </span>}{j.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="book" data-cursor="pencil" className="relative overflow-hidden bg-[#efeae0] px-4 pb-28 pt-12 text-ink">
          <h2 data-rise className="text-center text-4xl font-extrabold uppercase text-[#3b1d0f] md:text-6xl">proud moments</h2>
          <p className="mt-1 text-center text-sm italic text-[#c4122f]">certificates, ranks and recognition</p>
          <Butterfly x="5%" y="30%" c1="#ff8a1f" c2="#8a4b12" cls="hidden md:block" /><Butterfly x="86%" y="20%" c1="#8fb4d9" c2="#3d6a95" />
          <Butterfly x="10%" y="70%" c1="#8fb4d9" c2="#3d6a95" cls="hidden md:block" /><Butterfly x="84%" y="66%" c1="#ff8a1f" c2="#8a4b12" />
          <div data-book className="relative mx-auto mt-8 w-full max-w-[860px]" style={{ perspective: 1400 }}>
            <div className="relative grid min-h-[260px] grid-cols-1 rounded-2xl border-[8px] border-[#7a0c22] bg-[#faf3e4] text-left shadow-2xl md:min-h-[280px] md:grid-cols-2 md:rounded-lg md:border-[6px]" style={{ perspective: 1400 }}>
              <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/10 to-transparent md:block" />
              <div className="relative px-5 pb-1 pt-5 md:hidden">{leftPage(pg)}</div>
              <div className="relative hidden p-8 md:block">{leftPage(leftPg)}</div>
              <div className="book-r px-5 pb-6 pt-1 md:p-8">{rightPage(pg)}</div>
              {flap !== null && <div className="book-flap absolute inset-y-0 right-0 z-10 hidden w-1/2 bg-[#faf3e4] p-8 md:block" style={{ backfaceVisibility: "hidden" }}>{rightPage(flap)}</div>}
            </div>
            <div className="mt-5 flex items-center justify-center gap-4 text-sm md:mt-4 md:gap-3 md:text-xs">
              <button onClick={() => turn(-1)} disabled={pg === 0} aria-label="Previous page" className="grid h-10 w-10 place-items-center rounded-full border border-ink/30 disabled:opacity-30 md:h-7 md:w-7">‹</button>
              {pg + 1} / {total}
              <button onClick={() => turn(1)} disabled={pg === total - 1} aria-label="Next page" className="grid h-10 w-10 place-items-center rounded-full border border-ink/30 disabled:opacity-30 md:h-7 md:w-7">›</button>
            </div>
            <div className="absolute -left-40 bottom-0 hidden w-28 -rotate-6 bg-white p-2 pb-4 shadow-lg lg:block">
              <span className="absolute -top-2 left-1/2 h-3 w-12 -translate-x-1/2 bg-[#e8d9b5]/90" />
              <div className="grid h-20 place-items-center bg-gradient-to-br from-[#22d3ee] to-[#1a8cf0]"><Rocket size={30} className="text-white" /></div>
              <p className="mt-1 text-center text-[11px] italic">launch day!</p>
            </div>
          </div>
        </section>

        <section id="contact" data-cursor="pencil" className="relative bg-[#efeae0]">
          <div data-tone="light" className="relative bg-[#c4122f] px-6 pb-10 pt-8 text-white">
            <Torn color="#c4122f" className="absolute -top-5 left-0" />
            <div className="mx-auto flex max-w-5xl flex-wrap items-baseline justify-between gap-3">
              <h2 className="text-3xl font-extrabold uppercase md:text-5xl">now, let&apos;s talk about your idea</h2>
              <p className="text-sm italic">keep scrolling, the desktop comes back</p>
            </div>
          </div>
          <div ref={end} data-tone="light" className="float grid h-44 place-items-center bg-[#c4122f] text-3xl text-white">↓</div>
        </section>
      </div>
        </div>
      </div>
      <div ref={pencil} className="pointer-events-none fixed left-0 top-0 z-[100] opacity-0" aria-hidden>
        <span className="absolute -left-[2px] -top-[25px]"><svg viewBox="0 0 24 24" width="27" height="27" fill="rgba(255,255,255,0.12)" stroke="var(--pc, #c4122f)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.25))" }}><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg></span>
      </div>
      <div ref={star} className="pointer-events-none fixed left-0 top-0 z-[100] opacity-0" aria-hidden>
        <span className="absolute -left-[13px] -top-[13px]"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 1.5l3 7 7.5.6-5.7 4.9 1.8 7.4L12 17.5l-6.6 3.9 1.8-7.4L1.5 9.1 9 8.5z" fill="var(--sf, #3b1d0f)" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg></span>
      </div>
      <div ref={ring} className="pointer-events-none fixed left-0 top-0 z-[100] opacity-0" aria-hidden>
        <span className="absolute -left-2.5 -top-2.5 grid h-5 w-5 place-items-center rounded-full border-[1.5px] border-[#1a8cf0]"><i className="h-1 w-1 rounded-full bg-[#1a8cf0]" /></span>
      </div>

      {openCard && <ProjectModal index={openCard.index} from={openCard.from} onClose={() => setOpenCard(null)} />}
    </div>
  );
}