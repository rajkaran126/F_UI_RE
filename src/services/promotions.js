import { OFFERS, PROMOTION } from '../data/content';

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
export function validateCoupon(code, { subtotal, isFirstOrder = true }) {
  const offer = OFFERS.find((o) => o.code === String(code).trim().toUpperCase());
  if (!offer) return { valid: false, reason: 'Unknown coupon code.' };
  if (offer.code === PROMOTION.code && Date.now() > getPromotionExpiry()) return { valid: false, reason: 'This promotion has ended.' };
  if (offer.firstOrderOnly && !isFirstOrder) return { valid: false, reason: 'Valid on your first order only.' };
  if (subtotal < offer.minimum) return { valid: false, reason: `Minimum order is ₹${offer.minimum.toLocaleString('en-IN')}.` };
  const discount = offer.type === 'percent' ? Math.round((subtotal * offer.value) / 100) : offer.value;
  return { valid: true, code: offer.code, discount };
}
