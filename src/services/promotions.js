import { PROMOTION } from '../data/content';

const toMs = ({ days = 0, hours = 0, minutes = 0, seconds = 0 }) =>
  (((days * 24 + hours) * 60 + minutes) * 60 + seconds) * 1000;

/**
 * Returns the persisted expiry timestamp for the launch campaign.
 * First visit initialises it; refreshes keep counting down from the same moment.
 */
export function getPromotionExpiry() {
  try {
    const stored = Number(localStorage.getItem(PROMOTION.storageKey));
    if (Number.isFinite(stored) && stored > 0) return stored;
    const expiresAt = Date.now() + toMs(PROMOTION.initialDuration);
    localStorage.setItem(PROMOTION.storageKey, String(expiresAt));
    return expiresAt;
  } catch {
    return Date.now() + toMs(PROMOTION.initialDuration);
  }
}

/** Client-side eligibility preview. Final validation belongs on a server. */
export function validateCoupon(code, { subtotal, isFirstOrder }) {
  if (String(code).trim().toUpperCase() !== PROMOTION.code) return { valid: false, reason: 'Unknown coupon code.' };
  if (Date.now() > getPromotionExpiry()) return { valid: false, reason: 'This promotion has ended.' };
  if (PROMOTION.firstOrderOnly && !isFirstOrder) return { valid: false, reason: 'Valid on your first order only.' };
  if (subtotal < PROMOTION.minimumOrder) return { valid: false, reason: 'Minimum order is ₹5,000.' };
  return { valid: true, discount: Math.round((subtotal * PROMOTION.discountPercent) / 100) };
}
