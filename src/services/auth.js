/**
 * DEMO auth only: there is no backend in this phase, so accounts live in the
 * browser. The demo account is built in; accounts made on /register are kept in
 * localStorage with a SHA-256 hash of the password (never the password itself).
 * Replace with POST /api/auth/login and POST /api/auth/register.
 */
export const DEMO_ACCOUNT = { email: 'arjun@example.com', password: 'user@123', name: 'Arjun Sharma' };

const STORE_KEY = 'nexora-accounts';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const norm = (email) => email.trim().toLowerCase();

async function hash(text) {
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  // fallback for non-secure contexts (plain http): simple string hash, demo only
  let h = 0;
  for (const c of text) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
  return `fallback-${h}`;
}

function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || [];
  } catch {
    return [];
  }
}

export async function signInRequest(email, password) {
  await wait(450);
  const e = norm(email);
  if (e === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password) {
    return { name: DEMO_ACCOUNT.name, email: DEMO_ACCOUNT.email };
  }
  const account = readAccounts().find((a) => a.email === e);
  if (account && account.passwordHash === (await hash(password))) {
    return { name: account.name, email: account.email };
  }
  throw new Error('That email and password don’t match an account.');
}

export async function registerRequest({ name, email, phone, password }) {
  await wait(600);
  const e = norm(email);
  const accounts = readAccounts();
  if (e === DEMO_ACCOUNT.email || accounts.some((a) => a.email === e)) {
    throw new Error('An account with this email already exists. Try signing in.');
  }
  const account = { name: name.trim(), email: e, phone: phone.trim(), passwordHash: await hash(password), createdAt: Date.now() };
  localStorage.setItem(STORE_KEY, JSON.stringify([...accounts, account]));
  return { name: account.name, email: account.email };
}

/** 0–4 score used by the strength meter on the Create Account page. */
export function passwordScore(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return pw ? Math.max(1, s) : 0;
}
