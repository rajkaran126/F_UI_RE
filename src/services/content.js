import { PARTNERS, TESTIMONIALS } from '../data/content';
import { API_URL, http } from './http';

export async function fetchTestimonials() {
  if (API_URL) return http('/api/testimonials');
  return TESTIMONIALS;
}

export async function fetchBrands() {
  if (API_URL) return http('/api/brands');
  return PARTNERS;
}
