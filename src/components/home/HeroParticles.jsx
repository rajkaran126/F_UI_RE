import { useEffect, useRef } from 'react';

/**
 * Small snowflakes hovering and drifting down behind the hero.
 * Canvas, ~120 flakes max, paused offscreen. A third are six-armed flakes, the rest soft dots.
 */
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
    const flakes = [];

    const spawn = (anywhere) => {
      const star = Math.random() < 0.35;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        r: star ? 2.5 + Math.random() * 3.5 : 0.7 + Math.random() * 1.6,
        vy: 0.12 + Math.random() * 0.35,
        sway: 0.25 + Math.random() * 0.6,
        a: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.004,
        rot: Math.random() * Math.PI,
        star,
        purple: Math.random() < 0.22,
      };
    };

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(120, (w * h) / 11000));
      while (flakes.length < target) flakes.push(spawn(true));
      flakes.length = target;
    };

    const drawStar = (f, alpha) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.strokeStyle = f.purple ? `rgba(216,180,254,${alpha})` : `rgba(255,255,255,${alpha})`;
      ctx.lineWidth = 0.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const cx = Math.cos(a);
        const cy = Math.sin(a);
        ctx.moveTo(0, 0);
        ctx.lineTo(cx * f.r, cy * f.r);
        // small side barbs
        const bx = cx * f.r * 0.55;
        const by = cy * f.r * 0.55;
        const b = f.r * 0.3;
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a + 0.7) * b, by + Math.sin(a + 0.7) * b);
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(a - 0.7) * b, by + Math.sin(a - 0.7) * b);
      }
      ctx.stroke();
      ctx.restore();
    };

    const tick = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += Math.sin(t / 1800 + f.phase) * f.sway * 0.35;
        f.rot += f.spin * 16;
        if (f.y > h + 10 || f.x < -12 || f.x > w + 12) flakes[i] = spawn(false);
        const alpha = f.a * (0.65 + 0.35 * Math.sin(t / 700 + f.phase));
        if (f.star) {
          drawStar(f, alpha);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = f.purple ? `rgba(216,180,254,${alpha})` : `rgba(255,255,255,${alpha})`;
          ctx.fill();
        }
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
