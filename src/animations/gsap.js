import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);
gsap.defaults({ ease: 'power3.out' });

export { gsap, ScrollTrigger, Draggable, InertiaPlugin };

/** Shared motion tokens for Framer Motion. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
