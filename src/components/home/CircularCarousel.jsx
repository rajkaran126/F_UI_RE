import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { gsap, Draggable } from '../../animations/gsap';
import { DEPARTMENTS } from '../../data/departments';
import ProductImage from '../common/ProductImage';
import { mod } from '../../utils/format';
import { useUiStore } from '../../store/useUiStore';

const N = DEPARTMENTS.length;
const STEP = 360 / N; // degrees between products on the orbit
const DEG_PER_PX = 0.42; // drag sensitivity (higher = less mouse travel per product)
export const AUTO_DURATION = 4000; // ms each department stays at the front
const PARALLAX = 7; // max degrees the ring leans toward the pointer
const TILE_RATIO = 0.76; // tile width / height — portrait tiles

/** One product tile: gradient border in the department colour, plus a mirror reflection below. */
function Tile({ dept, priority }) {
  const face = (
    <div className="hero-tile" style={{ '--c': dept.accent }}>
      <ProductImage
        src={dept.heroImage}
        photo={dept.heroPhoto}
        alt={dept.alt}
        priority={priority}
        className="block h-full w-full"
        imgClassName="h-full w-full object-contain drop-shadow-[0_18px_26px_rgba(0,0,0,0.55)]"
      />
    </div>
  );
  return (
    <>
      {face}
      <div className="hero-reflection" aria-hidden>
        <div className="hero-reflection-inner">
          <div className="hero-tile" style={{ '--c': dept.accent }}>
            <ProductImage src={dept.heroImage} photo={dept.heroPhoto} alt="" className="block h-full w-full" imgClassName="h-full w-full object-contain" />
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Six product tiles on a tilted circular orbit. Rotation lives in a single number
 * (`state.rot`, degrees) that GSAP tweens, Draggable throws and the render loop
 * projects onto the ellipse — so every input path stays in sync.
 * Auto-advance: every AUTO_DURATION ms the next department comes forward; the
 * progress element passed as `progressRef` fills in step with that timer.
 */
const CircularCarousel = forwardRef(function CircularCarousel({ reducedMotion, progressRef }, ref) {
  const stageRef = useRef(null);
  const tiltRef = useRef(null);
  const proxyRef = useRef(null);
  const itemRefs = useRef([]);
  const orbitRef = useRef(null);
  const state = useRef({ rot: 0, rx: 300, ry: 90, size: 320, cy: 0 });
  const timer = useRef({ elapsed: 0, last: 0 });
  const flags = useRef({ dragging: false, visible: true });
  const parallax = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const tweenRef = useRef(null);
  const setHeroIndex = useUiStore((s) => s.setHeroIndex);

  const activeFromRot = (rot) => mod(Math.round(-rot / STEP), N);

  const render = useCallback(() => {
    const { rot, rx, ry, size, cy } = state.current;
    const tw = size * TILE_RATIO;
    for (let i = 0; i < N; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const theta = ((i * STEP + rot) * Math.PI) / 180;
      const depth = (Math.cos(theta) + 1) / 2; // 1 = front, 0 = back
      const x = Math.sin(theta) * rx;
      const y = cy + Math.cos(theta) * ry;
      const scale = 0.32 + 0.68 * Math.pow(depth, 2.4);
      el.style.transform = `translate3d(${x - tw / 2}px, ${y - size / 2}px, 0) scale(${scale})`;
      el.style.opacity = String(0.25 + 0.75 * Math.pow(depth, 1.4));
      el.style.zIndex = String(Math.round(depth * 100));
      el.style.setProperty('--depth', depth.toFixed(3));
      el.dataset.front = depth > 0.97 ? 'true' : 'false';
    }
    setHeroIndex(activeFromRot(rot));
  }, [setHeroIndex]);

  const restartTimer = () => {
    timer.current.elapsed = 0;
  };

  /** Rotate along the shortest path so `index` lands at the front. */
  const goTo = useCallback(
    (index, { duration = 1.1 } = {}) => {
      const s = state.current;
      const desired = -index * STEP;
      const diff = mod(desired - s.rot + 180, 360) - 180;
      tweenRef.current?.kill();
      if (reducedMotion) {
        s.rot += diff;
        render();
        return;
      }
      tweenRef.current = gsap.to(s, { rot: s.rot + diff, duration, ease: 'power3.inOut', onUpdate: render });
    },
    [render, reducedMotion],
  );

  useImperativeHandle(
    ref,
    () => ({
      goTo: (i) => {
        restartTimer();
        goTo(i);
      },
      next: () => {
        restartTimer();
        goTo(activeFromRot(state.current.rot) + 1);
      },
      prev: () => {
        restartTimer();
        goTo(activeFromRot(state.current.rot) - 1);
      },
    }),
    [goTo],
  );

  // geometry follows the stage size
  useEffect(() => {
    const stage = stageRef.current;
    const measure = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const s = state.current;
      s.size = Math.min(w * 0.5, h * 0.58, 460); // tile height
      s.rx = Math.min(w * 0.4, 400);
      s.ry = Math.min(h * 0.16, 110);
      s.cy = -s.ry * 0.55;
      if (orbitRef.current) {
        Object.assign(orbitRef.current.style, {
          width: `${s.rx * 2}px`,
          height: `${s.ry * 2}px`,
          transform: `translate(-50%, calc(-50% + ${s.cy + s.size * 0.5}px))`,
        });
      }
      for (const el of itemRefs.current) {
        if (el) {
          el.style.width = `${s.size * TILE_RATIO}px`;
          el.style.height = `${s.size}px`;
        }
      }
      render();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [render]);

  // drag, momentum and snapping
  useEffect(() => {
    const proxy = proxyRef.current;
    const stage = stageRef.current;
    const snapPx = STEP / DEG_PER_PX;
    const [drag] = Draggable.create(proxy, {
      type: 'x',
      trigger: stage,
      inertia: !reducedMotion,
      allowNativeTouchScrolling: true,
      minimumMovement: 4,
      throwResistance: 2200, // lower = longer, floatier throws
      maxDuration: 1.4,
      snap: (v) => Math.round(v / snapPx) * snapPx,
      onPressInit() {
        tweenRef.current?.kill();
        gsap.set(proxy, { x: state.current.rot / DEG_PER_PX });
      },
      onDragStart() {
        flags.current.dragging = true;
        stage.dataset.dragging = 'true';
      },
      onDrag() {
        state.current.rot = this.x * DEG_PER_PX;
        render();
      },
      onThrowUpdate() {
        state.current.rot = this.x * DEG_PER_PX;
        render();
      },
      onDragEnd() {
        flags.current.dragging = false;
        delete stage.dataset.dragging;
        restartTimer();
        if (!this.tween) goTo(activeFromRot(state.current.rot), { duration: 0.6 });
      },
      onThrowComplete: restartTimer,
      onClick(e) {
        const hit = e.target.closest?.('[data-index]');
        if (hit) goTo(Number(hit.dataset.index));
        restartTimer();
      },
    });
    return () => drag.kill();
  }, [goTo, render, reducedMotion]);

  // one rAF loop: 4s auto-advance timer + progress line + pointer parallax
  useEffect(() => {
    const stage = stageRef.current;
    const io = new IntersectionObserver(([entry]) => {
      flags.current.visible = entry.isIntersecting;
    });
    io.observe(stage);
    let raf = 0;
    timer.current.last = performance.now();
    const tick = (now) => {
      const dt = Math.min(64, now - timer.current.last);
      timer.current.last = now;
      const f = flags.current;
      if (!reducedMotion && f.visible && !f.dragging && !document.hidden) {
        timer.current.elapsed += dt;
        if (timer.current.elapsed >= AUTO_DURATION) {
          timer.current.elapsed = 0;
          goTo(activeFromRot(state.current.rot) + 1);
        }
      }
      if (progressRef?.current) {
        // consumed by the six segment lines above the department names
        progressRef.current.style.setProperty('--hero-progress', Math.min(1, timer.current.elapsed / AUTO_DURATION).toFixed(4));
      }
      const p = parallax.current;
      p.x += (p.tx - p.x) * 0.08;
      p.y += (p.ty - p.y) * 0.08;
      if (tiltRef.current) {
        tiltRef.current.style.transform = `rotateX(${(-p.y * PARALLAX).toFixed(2)}deg) rotateY(${(p.x * PARALLAX).toFixed(2)}deg) translate3d(${(p.x * 14).toFixed(1)}px, ${(p.y * 10).toFixed(1)}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [goTo, progressRef, reducedMotion]);

  useEffect(() => () => tweenRef.current?.kill(), []);

  const onPointerMove = (e) => {
    if (e.pointerType !== 'mouse' || reducedMotion) return;
    const r = stageRef.current.getBoundingClientRect();
    parallax.current.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    parallax.current.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  };
  const onPointerLeave = () => {
    parallax.current.tx = 0;
    parallax.current.ty = 0;
  };

  const onKeyDown = (e) => {
    const active = activeFromRot(state.current.rot);
    const map = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: N - 1 };
    if (e.key in map) {
      e.preventDefault();
      restartTimer();
      goTo(mod(map[e.key], N));
    }
  };

  return (
    <div
      ref={stageRef}
      data-cursor="drag"
      tabIndex={0}
      role="group"
      aria-roledescription="carousel"
      aria-label="Product departments. Use the arrow keys to rotate."
      onKeyDown={onKeyDown}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="relative h-full w-full touch-pan-y select-none outline-none [perspective:1400px] [&[data-dragging]]:cursor-grabbing"
    >
      <div ref={proxyRef} className="pointer-events-none absolute h-px w-px opacity-0" aria-hidden />
      <div ref={tiltRef} className="absolute inset-0 [transform-style:preserve-3d] will-change-transform">
        <div className="hero-glow pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-[56%]" aria-hidden />
        <div ref={orbitRef} className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden>
          <div className="orbit-flow orbit-flow--glow" />
          <div className="orbit-flow" />
        </div>
        <div className="absolute left-1/2 top-1/2 h-0 w-0">
          {DEPARTMENTS.map((d, i) => (
            <div
              key={d.id}
              ref={(el) => (itemRefs.current[i] = el)}
              data-index={i}
              className="ring-item absolute left-0 top-0 origin-center"
              style={{ width: 320, height: 320 }}
            >
              <div className="ring-float relative h-full w-full" style={{ animationDelay: `${-i * 0.9}s` }}>
                <Tile dept={d} priority={i === 0} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default CircularCarousel;
