import { useSyncExternalStore } from 'react';
import { RESPECT_REDUCED_MOTION } from '../constants/motion';

export function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const useOsReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
/** Reduced motion only applies when RESPECT_REDUCED_MOTION is enabled. */
export const useReducedMotion = () => useOsReducedMotion() && RESPECT_REDUCED_MOTION;
/** True when any attached pointer can hover precisely (mouse / trackpad), even on touch laptops. */
export const useFinePointer = () => useMediaQuery('(any-hover: hover) and (any-pointer: fine)');
