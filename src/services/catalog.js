import { CATALOG, JUST_LANDED } from '../data/products';
import { API_URL, http } from './http';

const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

const LOCAL_COLLECTIONS = {
  editorial: () => CATALOG.filter((p) => p.editorsPick).sort((a, b) => a.editorsPick - b.editorsPick),
  trending: () => CATALOG.filter((p) => p.trendingScore > 0).sort((a, b) => b.trendingScore - a.trendingScore),
  new: () => [...JUST_LANDED].sort(byNewest),
};

/** Collection ids: 'editorial' | 'trending' | 'new' */
export async function fetchCollection(id, { signal } = {}) {
  if (API_URL) return http(`/api/products/${id}`, { signal });
  const pick = LOCAL_COLLECTIONS[id];
  if (!pick) throw new Error(`Unknown collection "${id}"`);
  return pick().slice(0, 8);
}

/** Whole catalogue (filtering/sorting happen on the catalog page). */
export async function fetchCatalog({ signal } = {}) {
  if (API_URL) return http('/api/products', { signal });
  return CATALOG;
}

export async function searchProducts(query, { signal } = {}) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  if (API_URL) return http(`/api/products/search?q=${encodeURIComponent(q)}`, { signal });
  return CATALOG.filter((p) => `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q)).slice(0, 6);
}
