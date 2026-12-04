import { useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Lock, Mail, UserRound } from 'lucide-react';
import { useShopStore } from '../store/useShopStore';
import { DEMO_ACCOUNT, signInRequest } from '../services/auth';
import { ROUTES } from '../constants/routes';

export default function SignIn() {
  const id = useId();
  const navigate = useNavigate();
  const { state } = useLocation();
  const signIn = useShopStore((s) => s.signIn);
  const user = useShopStore((s) => s.user);
  const signOut = useShopStore((s) => s.signOut);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    try {
      signIn(await signInRequest(email, password));
      navigate(state?.from || ROUTES.home);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = 'field-box flex h-12 items-center gap-3 rounded-xl border border-line px-4 transition-colors focus-within:border-purple';

  return (
    <section className="container-x flex justify-center pb-28 pt-14 md:pt-20">
      <div className="w-full max-w-[440px] rounded-[28px] border border-line bg-white p-8 shadow-[0_30px_70px_-45px_rgba(0,0,0,0.4)] md:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#F3E8FF] text-purple">
          <UserRound size={26} aria-hidden />
        </span>
        <h1 className="mt-5 text-center text-[28px] font-bold tracking-[-0.03em] text-pitch">Welcome back</h1>
        <p className="mt-1 text-center text-[14px] text-muted">Sign in to your Nexora account</p>

        {user ? (
          <div className="mt-8 text-center">
            <p className="text-[15px]">
              Signed in as <span className="font-semibold">{user.name}</span>.
            </p>
            <button type="button" onClick={signOut} className="mt-5 h-11 rounded-full border border-line px-6 text-[14px] font-semibold hover:border-pitch">
              Sign out
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
            <div>
              <label htmlFor={`${id}-email`} className="text-[14px] font-semibold">
                Email address
              </label>
              <div className={`${field} mt-2`}>
                <Mail size={18} className="text-muted" aria-hidden />
                <input
                  id={`${id}-email`}
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="arjun@example.com"
                  className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-pitch/35"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor={`${id}-password`} className="text-[14px] font-semibold">
                  Password
                </label>
                <Link to={ROUTES.signIn} className="text-[13px] font-semibold text-purple hover:underline" onClick={(e) => e.preventDefault()} aria-disabled="true">
                  Forgot password?
                </Link>
              </div>
              <div className={`${field} mt-2`}>
                <Lock size={18} className="text-muted" aria-hidden />
                <input
                  id={`${id}-password`}
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-pitch/35"
                />
              </div>
            </div>
            <p role="alert" className="min-h-[18px] text-[13px] text-red-600">
              {error}
            </p>
            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-purple text-[15px] font-semibold text-white transition-colors hover:bg-[#7e22ce] disabled:opacity-70"
            >
              {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : null}
              Sign in
              {!busy && <ArrowRight size={18} aria-hidden />}
            </button>
          </form>
        )}

        <hr className="my-7 border-line" />
        <p className="text-center text-[14px] text-muted">
          Don’t have an account?{' '}
          <Link to={ROUTES.register} className="font-semibold text-pitch hover:text-purple">
            Create an account
          </Link>
        </p>
        <p className="mt-5 rounded-xl bg-offwhite px-4 py-3 text-center text-[13px] text-muted">
          Demo user: <span className="font-semibold text-pitch">{DEMO_ACCOUNT.email}</span> <span className="mx-1 text-line">|</span> Pass:{' '}
          <span className="font-semibold text-pitch">{DEMO_ACCOUNT.password}</span>
        </p>
      </div>
    </section>
  );
}
