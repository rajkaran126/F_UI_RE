import { useEffect, useRef } from 'react';

/**
 * Small, soft, low-opacity white balls drifting down like snow across the hero.
 * Random sizes, speeds and sway; each fades in and out so none pops on or off.
 */
const COUNT = 46;

export default function HeroParticles({ reducedMotion }) {
  const ref = useRef(null);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true;
    const balls = [];

    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : -8,
      r: 0.8 + Math.random() * 2.2, // 0.8–3 px
      vx: (Math.random() - 0.5) * 0.08,
      vy: 0.12 + Math.random() * 0.3, // slow fall
      sway: 0.15 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      a: 0.08 + Math.random() * 0.22, // low opacity
      life: 0,
      span: 1200 + Math.random() * 1400,
    });

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      while (balls.length < COUNT) {
        const b = spawn(true);
        b.life = Math.random() * b.span;
        balls.push(b);
      }
    };

    const tick = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        b.x += b.vx + Math.sin(t / 1600 + b.phase) * b.sway * 0.25;
        b.y += b.vy;
        b.life += 1;
        if (b.life > b.span || b.y > h + 6 || b.x < -8 || b.x > w + 8) {
          balls[i] = spawn(false);
          continue;
        }
        // fade in and out over its life so none pops on or off
        const alpha = b.a * Math.min(1, Math.sin(Math.PI * (b.life / b.span)) * 1.6);
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * 2.2);
        g.addColorStop(0, `rgba(255,255,255,${alpha})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (running) raf = requestAnimationFrame(tick);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [reducedMotion]);

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 -z-10 h-full w-full" aria-hidden />;
}
