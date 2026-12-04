import { useEffect, useRef } from 'react';

/**
 * A few tiny, soft "snowballs" drifting very slowly near the edges of the hero:
 * peripheral presence only, never in the middle of the composition.
 */
const COUNT = 16;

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

    // pick a point in the outer frame (left/right 18% bands, or top/bottom 15%)
    const edgePoint = () => {
      const band = Math.random();
      if (band < 0.35) return [Math.random() * w * 0.18, Math.random() * h];
      if (band < 0.7) return [w - Math.random() * w * 0.18, Math.random() * h];
      if (band < 0.85) return [Math.random() * w, Math.random() * h * 0.15];
      return [Math.random() * w, h - Math.random() * h * 0.15];
    };
    const spawn = () => {
      const [x, y] = edgePoint();
      return {
        x,
        y,
        r: 0.8 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.06,
        vy: 0.03 + Math.random() * 0.08,
        a: 0.12 + Math.random() * 0.22,
        life: 0,
        span: 900 + Math.random() * 900, // frames before quietly fading out
      };
    };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      while (balls.length < COUNT) {
        const b = spawn();
        b.life = Math.random() * b.span;
        balls.push(b);
      }
    };

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life += 1;
        if (b.life > b.span || b.y > h + 6) {
          balls[i] = spawn();
          continue;
        }
        // fade in and out over its life so none pops on or off
        const t = b.life / b.span;
        const alpha = b.a * Math.sin(Math.PI * t);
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
