import { useEffect, useRef } from 'react';

/** Small drifting flakes behind the hero. Canvas, ~60 particles, paused offscreen. */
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

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(70, (w * h) / 18000));
      while (flakes.length < target) flakes.push(spawn(true));
      flakes.length = target;
    };
    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: 0.6 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(0.08 + Math.random() * 0.28),
      a: 0.15 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      purple: Math.random() < 0.3,
    });

    const tick = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.x += f.vx + Math.sin(t / 2400 + f.phase) * 0.12;
        f.y += f.vy;
        if (f.y < -10 || f.x < -10 || f.x > w + 10) flakes[i] = spawn(false);
        const twinkle = 0.6 + 0.4 * Math.sin(t / 900 + f.phase);
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = f.purple ? `rgba(192,132,252,${f.a * twinkle})` : `rgba(255,255,255,${f.a * twinkle})`;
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
