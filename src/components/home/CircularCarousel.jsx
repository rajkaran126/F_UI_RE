import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { gsap, Draggable } from '../../animations/gsap';
import { DEPARTMENTS } from '../../data/departments';
import ProductImage from '../common/ProductImage';
import { mod } from '../../utils/format';
import { useUiStore } from '../../store/useUiStore';

const N = DEPARTMENTS.length;
const STEP = 360 / N; // degrees between products on the orbit
const DEG_PER_PX = 0.32; // drag sensitivity
const AUTO_INTERVAL = 4200;
const IDLE_RESUME = 5000;

/**
 * Six products on a tilted circular orbit. Rotation lives in a single number
 * (`state.rot`, degrees) that GSAP tweens, Draggable throws and the render
 * loop projects onto the ellipse — so every input path stays in sync.
 */
const CircularCarousel = forwardRef(function CircularCarousel({ reducedMotion }, ref) {
  const stageRef = useRef(null);
  const proxyRef = useRef(null);
  const itemRefs = useRef([]);
  const orbitRef = useRef(null);
  const state = useRef({ rot: 0, rx: 300, ry: 90, size: 320, cy: 0 });
  const pausedUntil = useRef(0);
  const flags = useRef({ dragging: false, hover: false, visible: true });
  const tweenRef = useRef(null);
  const draggableRef = useRef(null);
  const setHeroIndex = useUiStore((s) => s.setHeroIndex);

  const activeFromRot = (rot) => mod(Math.round(-rot / STEP), N);

  const render = useCallback(() => {
    const { rot, rx, ry, size, cy } = state.current;
    for (let i = 0; i < N; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      const theta = ((i * STEP + rot) * Math.PI) / 180;
      const depth = (Math.cos(theta) + 1) / 2; // 1 = front, 0 = back
      const x = Math.sin(theta) * rx;
      const y = cy + Math.cos(theta) * ry;
      const scale = 0.3 + 0.7 * Math.pow(depth, 2.6);
      el.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0) scale(${scale})`;
      el.style.opacity = String(0.22 + 0.78 * Math.pow(depth, 1.5));
      el.style.zIndex = String(Math.round(depth * 100));
      el.style.setProperty('--depth', depth.toFixed(3));
    }
    setHeroIndex(activeFromRot(rot));
  }, [setHeroIndex]);

  /** Rotate along the shortest path so `index` lands at the front. */
  const goTo = useCallback(
    (index, { duration = 1.05 } = {}) => {
      const s = state.current;
      const desired = -index * STEP;
      const diff = mod(desired - s.rot + 180, 360) - 180;
      tweenRef.current?.kill();
      if (reducedMotion) {
        s.rot += diff;
        render();
        return;
      }
      tweenRef.current = gsap.to(s, {
        rot: s.rot + diff,
        duration,
        ease: 'power3.inOut',
        onUpdate: render,
      });
    },
    [render, reducedMotion],
  );

  const pause = (ms = IDLE_RESUME) => {
    pausedUntil.current = Date.now() + ms;
  };

  useImperativeHandle(
    ref,
    () => ({
      goTo: (i) => {
        pause();
        goTo(i);
      },
      next: () => {
        pause();
        goTo(activeFromRot(state.current.rot) + 1);
      },
      prev: () => {
        pause();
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
      s.size = Math.min(w * 0.6, h * 0.66, 560);
      s.rx = Math.min(w * 0.38, 400);
      s.ry = Math.min(h * 0.17, 120);
      s.cy = -s.ry * 0.25;
      if (orbitRef.current) {
        Object.assign(orbitRef.current.style, {
          width: `${s.rx * 2}px`,
          height: `${s.ry * 2}px`,
          transform: `translate(-50%, calc(-50% + ${s.cy + s.size * 0.32}px))`,
        });
      }
      for (const el of itemRefs.current) {
        if (el) {
          el.style.width = `${s.size}px`;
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
      minimumMovement: 6,
      dragResistance: 0,
      edgeResistance: 0,
      snap: (v) => Math.round(v / snapPx) * snapPx,
      onPressInit() {
        tweenRef.current?.kill();
        gsap.set(proxy, { x: state.current.rot / DEG_PER_PX });
      },
      onPress: () => pause(60_000),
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
        pause();
        if (!this.tween) goTo(activeFromRot(state.current.rot), { duration: 0.6 });
      },
      onThrowComplete() {
        pause();
      },
      onRelease() {
        pause();
      },
      onClick(e) {
        const hit = e.target.closest?.('[data-index]');
        if (hit) goTo(Number(hit.dataset.index));
        pause();
      },
    });
    draggableRef.current = drag;
    return () => drag.kill();
  }, [goTo, render, reducedMotion]);

  // automatic rotation, paused while interacting, hovered, hidden or offscreen
  useEffect(() => {
    if (reducedMotion) return undefined;
    const stage = stageRef.current;
    const io = new IntersectionObserver(([entry]) => {
      flags.current.visible = entry.isIntersecting;
    });
    io.observe(stage);
    const id = setInterval(() => {
      const f = flags.current;
      if (f.dragging || f.hover || !f.visible || document.hidden || Date.now() < pausedUntil.current) return;
      goTo(activeFromRot(state.current.rot) + 1);
    }, AUTO_INTERVAL);
    return () => {
      clearInterval(id);
      io.disconnect();
    };
  }, [goTo, reducedMotion]);

  useEffect(() => () => tweenRef.current?.kill(), []);

  const onKeyDown = (e) => {
    const active = activeFromRot(state.current.rot);
    const map = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: N - 1 };
    if (e.key in map) {
      e.preventDefault();
      pause();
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
      onPointerEnter={(e) => e.pointerType === 'mouse' && (flags.current.hover = true)}
      onPointerLeave={() => (flags.current.hover = false)}
      className="relative h-full w-full touch-pan-y select-none outline-none [&[data-dragging]]:cursor-grabbing"
    >
      <div ref={proxyRef} className="pointer-events-none absolute h-px w-px opacity-0" aria-hidden />
      <div className="hero-glow pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-[56%]" aria-hidden />
      <div ref={orbitRef} className="orbit-line pointer-events-none absolute left-1/2 top-1/2" aria-hidden />
      <div className="absolute left-1/2 top-1/2 h-0 w-0">
        {DEPARTMENTS.map((d, i) => (
          <div
            key={d.id}
            ref={(el) => (itemRefs.current[i] = el)}
            data-index={i}
            className="ring-item absolute left-0 top-0 origin-center"
            style={{ width: 320, height: 320 }}
          >
            <div className="ring-float relative h-full w-full" style={{ animationDelay: `${-i * 1.1}s` }}>
              <ProductImage
                src={d.heroImage}
                alt={d.alt}
                priority={i === 0}
                className="block h-full w-full"
                imgClassName="h-full w-full object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)]"
              />
            </div>
            <div className="ring-shadow absolute bottom-[2%] left-1/2 h-[7%] w-[56%] -translate-x-1/2" style={{ opacity: 'var(--depth)' }} aria-hidden />
          </div>
        ))}
      </div>
    </div>
  );
});

export default CircularCarousel;
