import { API_URL, http } from './http';

const KEY = 'nexora:newsletter';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isValidEmail = (email) => EMAIL_RE.test(String(email).trim()) && email.length <= 254;

const readList = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};

export async function subscribe(rawEmail) {
  const email = String(rawEmail).trim().toLowerCase();
  if (!isValidEmail(email)) throw new Error('Please enter a valid email address.');
  if (API_URL) return http('/api/newsletter/subscribe', { method: 'POST', body: { email } });
  const list = readList();
  if (list.includes(email)) throw new Error('You’re already subscribed with this email.');
  localStorage.setItem(KEY, JSON.stringify([...list, email]));
  return { email };
}

export async function unsubscribe(rawEmail) {
  const email = String(rawEmail).trim().toLowerCase();
  if (API_URL) return http('/api/newsletter/unsubscribe', { method: 'POST', body: { email } });
  localStorage.setItem(KEY, JSON.stringify(readList().filter((e) => e !== email)));
  return { email };
}
