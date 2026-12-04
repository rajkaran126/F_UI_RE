import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import './RingCarousel.css';

export interface RingItem {
  category: string;
  name: string;
  spec: string;
  illustration: ReactNode;
}

interface RingCarouselProps {
  items: RingItem[];
  /** Optional accessible label for the whole carousel. */
  label?: string;
  className?: string;
}

const RADIUS_PADDING = 0.38; // extra radius as a fraction of card width: more = more gap between cards
const DRAG_FACTOR = 0.55; // drag sensitivity: pos = startPos - dx / (R * DRAG_FACTOR); smaller = faster
const LERP = 0.1; // easing toward the target each frame (0–1)
const WHEEL_COOLDOWN = 380; // ms between wheel-driven steps

const mod = (n: number, m: number) => ((n % m) + m) % m;

/**
 * 3D ring carousel built only from CSS 3D transforms.
 * Cards sit on a circle of radius R; the ring rotates by a float index `pos`
 * that eases toward an integer `target` with a requestAnimationFrame lerp.
 */
export default function RingCarousel({ items, label = 'Product carousel', className = '' }: RingCarouselProps) {
  const n = items.length;
  const step = 360 / n;
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const pos = useRef(0);
  const target = useRef(0);
  const raf = useRef(0);
  const drag = useRef({ active: false, moved: false, startX: 0, startPos: 0, id: -1 });
  const lastWheel = useRef(0);
  const [size, setSize] = useState({ w: 260, h: 340 });
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  // R = (w/2) / tan(π/N) + padding * w  — recomputed when the card size changes.
  const radius = useMemo(() => (size.w / 2) / Math.tan(Math.PI / Math.max(n, 3)) + RADIUS_PADDING * size.w, [size.w, n]);

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const render = useCallback(() => {
    const ring = ringRef.current;
    if (!ring) return;
    ring.style.transform = `translateZ(${-radius}px) rotateY(${-pos.current * step}deg)`;
    let best = 0;
    let bestDepth = -1;
    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      // shortest angular distance of card i from the front
      const d = (mod(i - pos.current + n / 2, n) - n / 2) * ((2 * Math.PI) / n);
      const depth = (Math.cos(d) + 1) / 2;
      el.style.opacity = String(0.18 + 0.82 * Math.pow(depth, 1.6));
      el.style.filter = `brightness(${0.55 + 0.45 * depth})`;
      if (depth > bestDepth) {
        bestDepth = depth;
        best = i;
      }
    }
    for (let i = 0; i < n; i++) cardRefs.current[i]?.classList.toggle('is-active', i === best);
    if (best !== activeRef.current) {
      activeRef.current = best;
      setActive(best);
    }
  }, [n, radius, step]);

  const loop = useCallback(() => {
    const diff = target.current - pos.current;
    if (drag.current.active) {
      raf.current = 0;
      return;
    }
    if (Math.abs(diff) < 0.0005 || reduced()) {
      pos.current = target.current;
      render();
      raf.current = 0;
      return;
    }
    pos.current += diff * LERP;
    render();
    raf.current = requestAnimationFrame(loop);
  }, [render]);

  const kick = useCallback(() => {
    if (!raf.current) raf.current = requestAnimationFrame(loop);
  }, [loop]);

  /** Move to an absolute (float-free) target index. */
  const goTo = useCallback(
    (t: number) => {
      target.current = t;
      kick();
    },
    [kick],
  );
  const stepBy = (delta: number) => goTo(Math.round(target.current) + delta);
  /** Rotate the shortest way so item `i` faces front. */
  const bringToFront = (i: number) => {
    const current = Math.round(target.current);
    const delta = mod(i - current + n / 2, n) - n / 2;
    goTo(current + Math.round(delta));
  };

  // card size follows the CSS breakpoint (260x340, or 210x290 under 640px)
  useLayoutEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const apply = () => setSize(mq.matches ? { w: 210, h: 290 } : { w: 260, h: 340 });
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  // keep transforms in sync when the radius or item count changes
  useLayoutEffect(() => {
    target.current = Math.round(target.current);
    pos.current = target.current;
    render();
  }, [render]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // wheel steps one card (non-passive so the page doesn't scroll while stepping)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const onWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 4) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel.current < WHEEL_COOLDOWN) return;
      lastWheel.current = now;
      goTo(Math.round(target.current) + (delta > 0 ? 1 : -1));
    };
    stage.addEventListener('wheel', onWheel, { passive: false });
    return () => stage.removeEventListener('wheel', onWheel);
  }, [goTo]);

  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest('button')) return;
    drag.current = { active: true, moved: false, startX: e.clientX, startPos: pos.current, id: e.pointerId };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.active || e.pointerId !== d.id) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      stageRef.current?.setPointerCapture(e.pointerId);
      stageRef.current?.setAttribute('data-dragging', 'true');
    }
    if (d.moved) {
      pos.current = d.startPos - dx / (radius * DRAG_FACTOR);
      target.current = pos.current;
      render();
    }
  };
  const endDrag = () => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    stageRef.current?.removeAttribute('data-dragging');
    if (d.moved) goTo(Math.round(pos.current)); // snap
    // keep `moved` until the click that follows this pointerup has been ignored
    setTimeout(() => (drag.current.moved = false), 0);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepBy(-1);
    }
  };

  return (
    <div ref={rootRef} className={`rc ${className}`} role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={stageRef}
        className="rc-stage"
        tabIndex={0}
        aria-label={`${label}. Use the left and right arrow keys to rotate.`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="rc-scene">
          {/* perimeter line + glowing floor, fixed while the ring rotates */}
          <svg
            className="rc-floor"
            width={radius * 2}
            height={radius * 2}
            viewBox={`0 0 ${radius * 2} ${radius * 2}`}
            style={{
              marginLeft: -radius,
              marginTop: -radius,
              transform: `translate3d(0, ${size.h / 2}px, ${-radius}px) rotateX(90deg)`,
            }}
            aria-hidden
          >
            <defs>
              <radialGradient id="rc-floor-glow">
                <stop offset="0%" stopColor="#12b8ff" stopOpacity="0.16" />
                <stop offset="70%" stopColor="#12b8ff" stopOpacity="0.05" />
                <stop offset="100%" stopColor="#12b8ff" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx={radius} cy={radius} r={radius} fill="url(#rc-floor-glow)" />
            {/* back half (far side): dotted */}
            <path
              d={`M 0 ${radius} A ${radius} ${radius} 0 0 1 ${radius * 2} ${radius}`}
              fill="none"
              stroke="#12b8ff"
              strokeWidth="3"
              strokeDasharray="0.1 9"
              strokeLinecap="round"
              opacity="0.75"
            />
            {/* front half (nearest the viewer): solid with glow */}
            <path
              d={`M 0 ${radius} A ${radius} ${radius} 0 0 0 ${radius * 2} ${radius}`}
              fill="none"
              stroke="#12b8ff"
              strokeWidth="2"
              style={{ filter: 'drop-shadow(0 0 6px #12b8ff)' }}
            />
          </svg>

          <div ref={ringRef} className="rc-ring">
            {items.map((item, i) => (
              <article
                key={`${item.name}-${i}`}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="rc-card"
                style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
                aria-hidden={i !== active}
                onClick={() => {
                  if (drag.current.moved) return; // ignore clicks that end a drag
                  if (i !== activeRef.current) bringToFront(i);
                }}
              >
                <div className="rc-meta">
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <span>{item.category}</span>
                </div>
                <div className="rc-art">{item.illustration}</div>
                <div className="rc-divider" />
                <h3 className="rc-name">{item.name}</h3>
                <p className="rc-spec">{item.spec}</p>
              </article>
            ))}
          </div>
        </div>

        <button type="button" className="rc-nav rc-nav--prev" aria-label="Previous item" onClick={() => stepBy(-1)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <button type="button" className="rc-nav rc-nav--next" aria-label="Next item" onClick={() => stepBy(1)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>

      <div className="rc-dots" role="group" aria-label="Choose an item">
        {items.map((item, i) => (
          <button
            key={`dot-${i}`}
            type="button"
            className="rc-dot"
            aria-label={`Show ${item.name}`}
            aria-current={i === active}
            onClick={() => bringToFront(i)}
          />
        ))}
      </div>
      <p className="rc-sr" aria-live="polite">
        {items[active]?.name}: {items[active]?.spec}
      </p>
    </div>
  );
}
