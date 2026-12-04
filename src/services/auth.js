/**
 * DEMO sign-in only: there is no backend in this phase, so the single demo
 * account below is checked in the browser. Replace with POST /api/auth/login.
 */
export const DEMO_ACCOUNT = { email: 'arjun@example.com', password: 'user@123', name: 'Arjun Sharma' };

export async function signInRequest(email, password) {
  await new Promise((r) => setTimeout(r, 450));
  if (email.trim().toLowerCase() === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password) {
    return { name: DEMO_ACCOUNT.name, email: DEMO_ACCOUNT.email };
  }
  throw new Error('That email and password don’t match an account.');
}
