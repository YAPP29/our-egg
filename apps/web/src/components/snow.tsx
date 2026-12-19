"use client";

import { useEffect, useRef } from "react";

type Flake = { x: number; y: number; r: number; vx: number; vy: number; fall: number; phase: number; spin: number; life: number };

// 화면을 옮겨도 눈이 처음부터 다시 내리지 않게 모듈에 둔다.
let flakes: Flake[] = [];
const MAX = 140;
const rand = (a: number, b: number) => a + Math.random() * (b - a);

const fallingFlake = (w: number, h: number): Flake => {
  const r = Math.random() < 0.35 ? rand(5, 9) : rand(1.2, 2.8);
  return { x: rand(0, w), y: rand(0, h), r, vx: 0, vy: 0, fall: 14 + r * 4, phase: rand(0, 6.28), spin: rand(-0.6, 0.6), life: Infinity };
};

/** 배경에 내리는 눈꽃. 손가락이 지나가면 흩어지고, 누르면 그 자리에서 눈꽃이 퍼진다. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const styles = getComputedStyle(document.documentElement);
    const blue = styles.getPropertyValue("--color-trail-soft");
    let w = 0, h = 0, raf = 0, last = performance.now();

    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!flakes.length) flakes = Array.from({ length: 45 }, () => fallingFlake(w, h));
    };

    const point = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      return [e.clientX - box.left, e.clientY - box.top];
    };
    const push = (e: PointerEvent) => {
      const [px, py] = point(e);
      for (const f of flakes) {
        const dx = f.x - px, dy = f.y - py, d = Math.hypot(dx, dy) || 1;
        if (d < 90) {
          f.vx += (dx / d) * (90 - d) * 1.2;
          f.vy += (dy / d) * (90 - d) * 1.2;
        }
      }
    };
    const burst = (e: PointerEvent) => {
      const [x, y] = point(e);
      for (let i = 0; i < 12 && flakes.length < MAX; i++) {
        const a = (i / 12) * 6.28, v = rand(80, 220);
        flakes.push({ x, y, r: rand(3, 8), vx: Math.cos(a) * v, vy: Math.sin(a) * v, fall: 30, phase: a, spin: rand(-3, 3), life: rand(0.8, 1.5) });
      }
    };

    const draw = (f: Flake, now: number) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.globalAlpha = Math.min(1, f.life) * 0.9;
      // 아래쪽 배경은 흰색이라 흰 눈이 안 보인다. 내려올수록 하늘색으로 바꾼다.
      ctx.fillStyle = ctx.strokeStyle = f.y > h * 0.5 ? blue : "white";
      if (f.r < 3) {
        ctx.beginPath();
        ctx.arc(0, 0, f.r, 0, 6.2832);
        ctx.fill();
      } else {
        ctx.rotate(f.phase + (now / 1000) * f.spin);
        ctx.lineWidth = Math.max(1, f.r / 5);
        ctx.lineCap = "round";
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          ctx.rotate(Math.PI / 3);
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -f.r);
          ctx.moveTo(-f.r * 0.3, -f.r * 0.9);
          ctx.lineTo(0, -f.r * 0.6);
          ctx.lineTo(f.r * 0.3, -f.r * 0.9);
        }
        ctx.stroke();
      }
      ctx.restore();
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000), drag = Math.exp(-2.2 * dt);
      last = now;
      ctx.clearRect(0, 0, w, h);
      flakes = flakes.filter((f) => (f.life -= dt) > 0);
      for (const f of flakes) {
        f.vx *= drag;
        f.vy *= drag;
        f.x += (f.vx + Math.sin(now / 1400 + f.phase) * 10) * dt;
        f.y += (f.vy + f.fall) * dt;
        if (f.y > h + 10) Object.assign(f, { y: -10, x: rand(0, w) });
        if (f.x < -10) f.x = w + 10;
        else if (f.x > w + 10) f.x = -10;
        draw(f, now);
      }
      raf = requestAnimationFrame(frame);
    };

    resize();
    raf = requestAnimationFrame(frame);
    addEventListener("resize", resize);
    addEventListener("pointermove", push, { passive: true });
    addEventListener("pointerdown", burst, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", push);
      removeEventListener("pointerdown", burst);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-y-0 left-1/2 -z-10 h-full w-full max-w-[420px] -translate-x-1/2" />;
}
