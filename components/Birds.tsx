"use client";

import { useEffect, useRef } from "react";

/*
 * A small flock that wheels about the sky: classic "boids" (stay together,
 * fly the same way, don't crowd), drawn as tiny dark birds whose wings beat
 * in time with their speed. Same idea as the reference site's flock, done in
 * plain 2D canvas so it stays light on phones. Pauses when off screen.
 */
type V = { x: number; y: number; z: number };
type Bird = { p: V; v: V; phase: number };

const COUNT = 20;
const MAX_SPEED = 3;
const COHESION = 1.2;
const BOUND = 220; // world units the flock keeps within
const CAM_Z = 350;
const COLOR = "rgba(52, 22, 10, 0.82)";

const len = (a: V) => Math.hypot(a.x, a.y, a.z);
const norm = (a: V, s = 1): V => {
  const l = len(a) || 1;
  return { x: (a.x / l) * s, y: (a.y / l) * s, z: (a.z / l) * s };
};

export function Birds({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // deterministic start so it always looks composed
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647 - 0.5;
    };
    const birds: Bird[] = Array.from({ length: COUNT }, () => ({
      p: { x: rnd() * 260, y: rnd() * 160 + 40, z: rnd() * 260 },
      v: { x: rnd() * 2 + 1, y: rnd() * 1, z: rnd() * 2 },
      phase: (rnd() + 0.5) * Math.PI * 2,
    }));
    // the flock drifts around a slow-moving point in the upper sky
    const target: V = { x: 0, y: 70, z: 0 };

    let w = 0;
    let h = 0;
    let dpr = 1;
    let focal = 1;
    const resize = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      focal = h / 2 / Math.tan((30 * Math.PI) / 180);
    };
    resize();

    let raf = 0;
    let running = false;
    let last = performance.now();
    let t = 0;

    const step = (dt: number) => {
      t += dt;
      target.x = Math.sin(t * 0.13) * 120;
      target.y = 60 + Math.sin(t * 0.21) * 40;
      for (let i = 0; i < COUNT; i++) {
        const b = birds[i];
        const acc: V = { x: 0, y: 0, z: 0 };
        const coh: V = { x: 0, y: 0, z: 0 };
        const ali: V = { x: 0, y: 0, z: 0 };
        const sep: V = { x: 0, y: 0, z: 0 };
        let n = 0;
        for (let j = 0; j < COUNT; j++) {
          if (i === j) continue;
          const o = birds[j];
          const dx = b.p.x - o.p.x;
          const dy = b.p.y - o.p.y;
          const dz = b.p.z - o.p.z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < 6400) {
            coh.x += o.p.x;
            coh.y += o.p.y;
            coh.z += o.p.z;
            ali.x += o.v.x;
            ali.y += o.v.y;
            ali.z += o.v.z;
            n++;
            if (d2 < 625 && d2 > 0) {
              const d = Math.sqrt(d2);
              sep.x += dx / d / d;
              sep.y += dy / d / d;
              sep.z += dz / d / d;
            }
          }
        }
        if (n > 0) {
          const c = norm({ x: coh.x / n - b.p.x, y: coh.y / n - b.p.y, z: coh.z / n - b.p.z }, COHESION);
          const a = norm(ali, 0.5);
          const s = norm(sep, 1.5);
          acc.x += c.x + a.x + s.x;
          acc.y += c.y + a.y + s.y;
          acc.z += c.z + a.z + s.z;
        }
        const pull = norm({ x: target.x - b.p.x, y: target.y - b.p.y, z: target.z - b.p.z }, COHESION * 0.8);
        acc.x += pull.x;
        acc.y += pull.y;
        acc.z += pull.z;
        if (Math.abs(b.p.x) > BOUND) acc.x -= Math.sign(b.p.x) * 2;
        if (Math.abs(b.p.y - 40) > BOUND * 0.7) acc.y -= Math.sign(b.p.y - 40) * 2;
        if (Math.abs(b.p.z) > BOUND) acc.z -= Math.sign(b.p.z) * 2;
        b.v.x += acc.x * dt * 5;
        b.v.y += acc.y * dt * 5;
        b.v.z += acc.z * dt * 5;
        if (len(b.v) > MAX_SPEED) b.v = norm(b.v, MAX_SPEED);
        b.p.x += b.v.x * dt * 40;
        b.p.y += b.v.y * dt * 40;
        b.p.z += b.v.z * dt * 40;
      }
    };

    // the bird: two wing triangles and a little keel, like the reference geometry
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = COLOR;
      const cx = w / 2;
      const cy = h / 2;
      const order = birds.map((_, i) => i).sort((a, b) => birds[a].p.z - birds[b].p.z);
      for (const i of order) {
        const b = birds[i];
        const f = norm(b.v);
        let r: V = { x: f.z, y: 0, z: -f.x };
        if (len(r) < 1e-3) r = { x: 1, y: 0, z: 0 };
        r = norm(r);
        const u: V = { x: f.y * r.z - f.z * r.y, y: f.z * r.x - f.x * r.z, z: f.x * r.y - f.y * r.x };
        const flap = Math.sin(t * len(b.v) * 4 + b.phase) * 1.5;
        const P = (lx: number, ly: number, lz: number) => {
          const X = b.p.x + r.x * lx + u.x * ly + f.x * lz;
          const Y = b.p.y + r.y * lx + u.y * ly + f.y * lz;
          const Z = b.p.z + r.z * lx + u.z * ly + f.z * lz;
          const s = focal / (CAM_Z - Z);
          return [cx + X * s, cy - Y * s] as const;
        };
        const nose = P(0, 0, 1.5);
        const tail = P(0, 0, -1.5);
        const lw = P(-3, flap, 0);
        const rw = P(3, flap, 0);
        const keel = P(0, 0.6, 0);
        ctx.beginPath();
        ctx.moveTo(tail[0], tail[1]);
        ctx.lineTo(lw[0], lw[1]);
        ctx.lineTo(nose[0], nose[1]);
        ctx.lineTo(rw[0], rw[1]);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(tail[0], tail[1]);
        ctx.lineTo(keel[0], keel[1]);
        ctx.lineTo(nose[0], nose[1]);
        ctx.closePath();
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };

    if (reduce) {
      for (let k = 0; k < 120; k++) step(0.016);
      draw();
      return;
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !running) {
          running = true;
          last = performance.now();
          raf = requestAnimationFrame(loop);
        } else if (!e.isIntersecting && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.05 },
    );
    io.observe(cv);
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return <canvas ref={canvas} aria-hidden className={`pointer-events-none absolute ${className}`} />;
}
