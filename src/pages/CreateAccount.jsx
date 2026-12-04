import { useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail, Phone, UserRound, UserRoundPlus } from 'lucide-react';
import { useShopStore } from '../store/useShopStore';
import { passwordScore, registerRequest } from '../services/auth';
import { ROUTES } from '../constants/routes';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STRENGTH = [
  { label: '', color: '#e5e5e5' },
  { label: 'Weak', color: '#ef4444' },
  { label: 'Fair', color: '#f59e0b' },
  { label: 'Good', color: '#a855f7' },
  { label: 'Strong', color: '#16a34a' },
];

function Field({ id, label, icon: Icon, error, hint, children, aside }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-[14px] font-semibold">
          {label}
        </label>
        {hint && <span className="text-[12px] text-muted">{hint}</span>}
      </div>
      <div
        className={`field-box mt-2 flex h-12 items-center gap-3 rounded-xl border px-4 transition-colors focus-within:border-purple ${
          error ? 'border-red-400' : 'border-line'
        }`}
      >
        <Icon size={18} className="text-muted" aria-hidden />
        {children}
        {aside}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-[12.5px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

/** Create Account — same card, fields and styling as Sign In. Demo only (accounts stay in this browser). */
export default function CreateAccount() {
  const id = useId();
  const navigate = useNavigate();
  const { state } = useLocation();
  const user = useShopStore((s) => s.user);
  const signIn = useShopStore((s) => s.signIn);
  const signOut = useShopStore((s) => s.signOut);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((er) => ({ ...er, [key]: '' }));
  };

  const score = passwordScore(form.password);

  const validate = () => {
    const er = {};
    if (form.name.trim().length < 2) er.name = 'Enter your full name.';
    if (!EMAIL_RE.test(form.email.trim())) er.email = 'Enter a valid email address.';
    if (form.phone.trim() && !/^\+?[\d\s-]{10,15}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number.';
    if (form.password.length < 8) er.password = 'Use at least 8 characters.';
    else if (score < 3) er.password = 'Add upper and lower case letters, a number or a symbol.';
    if (form.confirm !== form.password || !form.confirm) er.confirm = 'Passwords don’t match.';
    if (!form.terms) er.terms = 'Please accept the terms to continue.';
    return er;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    const er = validate();
    setErrors(er);
    if (Object.values(er).some(Boolean)) {
      const first = Object.keys(er).find((k) => er[k]);
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      signIn(await registerRequest(form));
      navigate(state?.from || ROUTES.home);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const input = 'min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-pitch/35';
  const described = (key) => ({ 'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `${id}-${key}-error` : undefined });

  return (
    <section className="container-x flex justify-center pb-28 pt-14 md:pt-20">
      <div className="w-full max-w-[480px] rounded-[28px] border border-line bg-white p-8 shadow-[0_30px_70px_-45px_rgba(0,0,0,0.4)] md:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#F3E8FF] text-purple">
          <UserRoundPlus size={26} aria-hidden />
        </span>
        <h1 className="mt-5 text-center text-[28px] font-bold tracking-[-0.03em] text-pitch">Create your account</h1>
        <p className="mt-1 text-center text-[14px] text-muted">Join Nexora for faster checkout, wishlists and order tracking</p>

        {user ? (
          <div className="mt-8 text-center">
            <p className="text-[15px]">
              You’re signed in as <span className="font-semibold">{user.name}</span>.
            </p>
            <button type="button" onClick={signOut} className="mt-5 h-11 rounded-full border border-line px-6 text-[14px] font-semibold hover:border-pitch">
              Sign out to create another account
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="mt-8 space-y-5">
            <Field id={`${id}-name`} label="Full name" icon={UserRound} error={errors.name}>
              <input id={`${id}-name`} autoComplete="name" value={form.name} onChange={set('name')} placeholder="Arjun Sharma" className={input} {...described('name')} />
            </Field>
            <Field id={`${id}-email`} label="Email address" icon={Mail} error={errors.email}>
              <input id={`${id}-email`} type="email" autoComplete="email" value={form.email} onChange={set('email')} placeholder="arjun@example.com" className={input} {...described('email')} />
            </Field>
            <Field id={`${id}-phone`} label="Phone number" hint="Optional" icon={Phone} error={errors.phone}>
              <input id={`${id}-phone`} type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} placeholder="+91 98765 43210" className={input} {...described('phone')} />
            </Field>
            <div>
              <Field
                id={`${id}-password`}
                label="Password"
                icon={Lock}
                error={errors.password}
                aside={
                  <button type="button" onClick={() => setShow((v) => !v)} className="text-muted transition-colors hover:text-purple" aria-label={show ? 'Hide passwords' : 'Show passwords'}>
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              >
                <input id={`${id}-password`} type={show ? 'text' : 'password'} autoComplete="new-password" value={form.password} onChange={set('password')} placeholder="At least 8 characters" className={input} {...described('password')} />
              </Field>
              {/* strength meter */}
              <div className="mt-2.5 flex items-center gap-3" aria-live="polite">
                <span className="flex flex-1 gap-1.5" aria-hidden>
                  {[1, 2, 3, 4].map((n) => (
                    <span key={n} className="h-1 flex-1 rounded-full transition-colors duration-300" style={{ background: n <= score ? STRENGTH[score].color : '#ececec' }} />
                  ))}
                </span>
                <span className="w-12 text-right text-[12px] font-semibold" style={{ color: STRENGTH[score].color }}>
                  {STRENGTH[score].label}
                </span>
              </div>
            </div>
            <Field id={`${id}-confirm`} label="Confirm password" icon={Lock} error={errors.confirm}>
              <input id={`${id}-confirm`} type={show ? 'text' : 'password'} autoComplete="new-password" value={form.confirm} onChange={set('confirm')} placeholder="Repeat your password" className={input} {...described('confirm')} />
              {form.confirm && form.confirm === form.password && <Check size={18} className="text-emerald-600" aria-label="Passwords match" />}
            </Field>

            <div>
              <label htmlFor={`${id}-terms`} className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-snug text-pitch/75">
                <input id={`${id}-terms`} type="checkbox" checked={form.terms} onChange={set('terms')} className="mt-0.5 h-4 w-4 shrink-0 accent-[#9333ea]" {...described('terms')} />
                <span>
                  I agree to Nexora’s <span className="font-semibold text-pitch">Terms of Service</span> and <span className="font-semibold text-pitch">Privacy Policy</span>.
                </span>
              </label>
              {errors.terms && (
                <p id={`${id}-terms-error`} className="mt-1.5 text-[12.5px] text-red-600">
                  {errors.terms}
                </p>
              )}
            </div>

            <p role="alert" className="min-h-[18px] text-[13px] text-red-600">
              {formError}
            </p>
            <button
              type="submit"
              disabled={busy}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-purple text-[15px] font-semibold text-white transition-colors hover:bg-[#7e22ce] disabled:opacity-70"
            >
              {busy ? <Loader2 size={18} className="animate-spin" aria-hidden /> : null}
              Create account
              {!busy && <ArrowRight size={18} aria-hidden />}
            </button>
          </form>
        )}

        <hr className="my-7 border-line" />
        <p className="text-center text-[14px] text-muted">
          Already have an account?{' '}
          <Link to={ROUTES.signIn} className="font-semibold text-pitch hover:text-purple">
            Sign in
          </Link>
        </p>
        <p className="mt-5 rounded-xl bg-offwhite px-4 py-3 text-center text-[13px] text-muted">
          Demo only: your account is saved in this browser, and you can sign in with it on the Sign In page.
        </p>
      </div>
    </section>
  );
}
