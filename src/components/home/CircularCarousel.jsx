import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { gsap, Draggable } from '../../animations/gsap';
import { DEPARTMENTS } from '../../data/departments';
import ProductImage from '../common/ProductImage';
import { mod } from '../../utils/format';
import { useUiStore } from '../../store/useUiStore';

const N = DEPARTMENTS.length;
const STEP = 360 / N; // degrees between cards on the ring
const DEG_PER_PX = 0.28; // drag sensitivity (higher = less mouse travel per card)
export const AUTO_DURATION = 4000; // ms each department stays at the front
const CAMERA_TILT = -4; // degrees: near eye level (more negative = looking down)
const SLANT = 0; // ring stands straight
const RADIUS_FACTOR = 1.55; // ring radius as a multiple of card width (more = wider ring)
const PARALLAX = 5; // max degrees the ring leans toward the pointer

/**
 * Coloured orbit lying flat at the base of the cards. Colours flow slowly round
 * the circle; opacity fades from the front-left (strong) to the back-right (faint).
 */
function OrbitLine({ r, h, accent }) {
  if (!r) return null;
  const size = r * 2 + 80;
  const c = size / 2;
  return (
    <svg
      className="pointer-events-none absolute left-1/2 top-1/2 overflow-visible"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ marginLeft: -c, marginTop: -c, transform: `translate3d(0, ${h / 2 + 2}px, ${-r}px) rotateX(90deg)` }}
      aria-hidden
    >
      <defs>
        <linearGradient id="orbit-colors" x1="0" y1="0" x2="1" y2="1">
          {/* shades of the front product's colour, gently flowing; stop-color transitions in CSS */}
          <stop offset="0%" className="orbit-stop" style={{ stopColor: accent }} />
          <stop offset="50%" className="orbit-stop" style={{ stopColor: `color-mix(in srgb, ${accent} 55%, #ffffff)` }} />
          <stop offset="100%" className="orbit-stop" style={{ stopColor: accent }} />
          <animateTransform attributeName="gradientTransform" type="rotate" from="0 0.5 0.5" to="360 0.5 0.5" dur="10s" repeatCount="indefinite" />
        </linearGradient>
        {/* after rotateX(90deg), SVG bottom = towards the viewer, so bottom-left = front-left */}
        <linearGradient id="orbit-fade" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff" stopOpacity="1" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.68" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0.22" />
        </linearGradient>
        <mask id="orbit-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={size} height={size}>
          <rect width={size} height={size} fill="url(#orbit-fade)" />
        </mask>
        {/* glow filling the base circle: dense in the middle, fading out towards the rim */}
        <radialGradient id="orbit-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" className="orbit-stop" style={{ stopColor: accent, stopOpacity: 0.9 }} />
          <stop offset="45%" className="orbit-stop" style={{ stopColor: accent, stopOpacity: 0.55 }} />
          <stop offset="80%" className="orbit-stop" style={{ stopColor: accent, stopOpacity: 0.2 }} />
          <stop offset="100%" className="orbit-stop" style={{ stopColor: accent, stopOpacity: 0 }} />
        </radialGradient>
        <filter id="orbit-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <circle cx={c} cy={c} r={r} fill="url(#orbit-glow)" className="orbit-glow" />
      <g mask="url(#orbit-mask)">
        <circle cx={c} cy={c} r={r} fill="none" stroke="url(#orbit-colors)" strokeWidth="12" opacity="0.5" filter="url(#orbit-blur)" />
        <circle cx={c} cy={c} r={r} fill="none" stroke="url(#orbit-colors)" strokeWidth="5" />
      </g>
    </svg>
  );
}

/** A 2:3 card with a thin department-colour border and a mirror reflection underneath. */
function Card({ dept, priority }) {
  return (
    <>
      <div className="ring3d-face" style={{ '--c': dept.accent, '--sweep-delay': `${-dept.number * 0.55}s` }}>
        <span className="ring3d-sweep" aria-hidden />
        <ProductImage
          src={dept.heroImage}
          photo={dept.heroPhoto}
          alt={dept.alt}
          priority={priority}
          className="block h-full w-full"
          imgClassName="h-full w-full object-contain p-[2%] scale-[1.12]"
        />
      </div>
      <div className="ring3d-reflection" aria-hidden>
        <div className="ring3d-reflection-inner">
          <div className="ring3d-face" style={{ '--c': dept.accent }}>
            <ProductImage src={dept.heroImage} photo={dept.heroPhoto} alt="" className="block h-full w-full" imgClassName="h-full w-full object-contain p-[2%] scale-[1.12]" />
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * True CSS-3D ring: six 2:3 cards stand on a circle (rotateY + translateZ), seen
 * from slightly above. Cards keep their back faces visible, so a card swinging
 * round the back shows its image reversed. Rotation is one number (`state.rot`,
 * degrees) shared by the auto timer, GSAP tweens and Draggable throws.
 */
const CircularCarousel = forwardRef(function CircularCarousel({ reducedMotion, progressRef }, ref) {
  const stageRef = useRef(null);
  const sceneRef = useRef(null);
  const ringRef = useRef(null);
  const proxyRef = useRef(null);
  const cardRefs = useRef([]);
  const state = useRef({ rot: 0, r: 420, w: 220 });
  const timer = useRef({ elapsed: 0, last: 0 });
  const flags = useRef({ dragging: false, visible: true });
  const parallax = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const tweenRef = useRef(null);
  const setHeroIndex = useUiStore((s) => s.setHeroIndex);
  const frontAccent = DEPARTMENTS[useUiStore((s) => s.heroIndex)].accent;
  const [geo, setGeo] = useState({ r: 0, h: 0 });

  const activeFromRot = (rot) => mod(Math.round(rot / STEP), N);

  const render = useCallback(() => {
    const { rot, r } = state.current;
    if (ringRef.current) ringRef.current.style.transform = `translateZ(${-r}px) rotateY(${-rot}deg)`;
    const active = activeFromRot(rot);
    for (let i = 0; i < N; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const a = ((i * STEP - rot) * Math.PI) / 180;
      const depth = (Math.cos(a) + 1) / 2; // 1 = front, 0 = back
      el.style.filter = `brightness(${(0.38 + 0.62 * depth).toFixed(3)})`;
      el.dataset.active = i === active ? 'true' : 'false';
    }
    setHeroIndex(active);
  }, [setHeroIndex]);

  const restartTimer = () => {
    timer.current.elapsed = 0;
  };

  /** Rotate the shortest way so card `index` comes to the front. */
  const goTo = useCallback(
    (index, { duration = 1.15 } = {}) => {
      const s = state.current;
      const diff = mod(index * STEP - s.rot + 180, 360) - 180;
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

  // card size and radius follow the stage size
  useEffect(() => {
    const stage = stageRef.current;
    const measure = () => {
      const sw = stage.clientWidth;
      const sh = stage.clientHeight;
      const s = state.current;
      s.w = Math.round(Math.max(170, Math.min((sh * 0.84) / 1.5, sw * 0.4, 500)) + 14); // front card fills the stage height (+14px ≈ 3.5mm)
      s.r = Math.round(s.w * RADIUS_FACTOR);
      const h = Math.round(s.w * 1.5); // 2:3
      const scene = sceneRef.current;
      Object.assign(scene.style, {
        width: `${s.w}px`,
        height: `${h}px`,
        marginLeft: `${-s.w / 2}px`,
        marginTop: `${-h / 2}px`,
        transformOrigin: `50% 50% ${-s.r}px`,
      });
      cardRefs.current.forEach((el, i) => {
        if (el) el.style.transform = `rotateY(${i * STEP}deg) translateZ(${s.r}px)`;
      });
      setGeo((g) => (g.r === s.r && g.h === h ? g : { r: s.r, h }));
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
      throwResistance: 2400,
      maxDuration: 1.4,
      snap: (v) => Math.round(v / snapPx) * snapPx,
      onPressInit() {
        tweenRef.current?.kill();
        gsap.set(proxy, { x: -state.current.rot / DEG_PER_PX });
      },
      onDragStart() {
        flags.current.dragging = true;
        stage.dataset.dragging = 'true';
      },
      onDrag() {
        state.current.rot = -this.x * DEG_PER_PX;
        render();
      },
      onThrowUpdate() {
        state.current.rot = -this.x * DEG_PER_PX;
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

  // one rAF loop: 4s auto-advance + timer lines + pointer parallax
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
      progressRef?.current?.style.setProperty('--hero-progress', Math.min(1, timer.current.elapsed / AUTO_DURATION).toFixed(4));
      const p = parallax.current;
      p.x += (p.tx - p.x) * 0.07;
      p.y += (p.ty - p.y) * 0.07;
      if (sceneRef.current) {
        sceneRef.current.style.transform = `rotateZ(${SLANT}deg) rotateX(${(CAMERA_TILT - p.y * PARALLAX).toFixed(2)}deg) rotateY(${(p.x * PARALLAX).toFixed(2)}deg)`;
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
      className="ring3d-stage relative h-full w-full touch-pan-y select-none outline-none [&[data-dragging]]:cursor-grabbing"
    >
      <div ref={proxyRef} className="pointer-events-none absolute h-px w-px opacity-0" aria-hidden />
      <div className="ring3d-floor pointer-events-none absolute left-1/2 top-[64%] h-[26%] w-[86%] -translate-x-1/2" aria-hidden />
      {/* light glowing from the middle of the ring: densest at the centre, fading out a little beyond the front card */}
      <div
        className="ring3d-glow pointer-events-none absolute left-1/2 top-[45%]"
        style={{ '--glow': frontAccent, width: geo.r ? geo.r * 1.75 : '60%', height: geo.r ? geo.r * 1.75 : '60%' }}
        aria-hidden
      />
      <div ref={sceneRef} className="ring3d-scene absolute left-1/2 top-[45%]">
        <OrbitLine r={geo.r} h={geo.h} accent={frontAccent} />
        <div ref={ringRef} className="ring3d-ring absolute inset-0">
          {DEPARTMENTS.map((d, i) => (
            <div key={d.id} ref={(el) => (cardRefs.current[i] = el)} data-index={i} className="ring3d-card absolute inset-0">
              <Card dept={d} priority={i < 2} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default CircularCarousel;
