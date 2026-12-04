import { useId, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import SectionLabel from '../common/SectionLabel';
import { NEWSLETTER } from '../../data/content';
import { isValidEmail, subscribe } from '../../services/newsletter';

export default function Newsletter() {
  const id = useId();
  const [email, setEmail] = useState('');
  const [clientError, setClientError] = useState('');
  const mutation = useMutation({ mutationFn: subscribe });

  const onSubmit = (e) => {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setClientError('Please enter a valid email address.');
      return;
    }
    setClientError('');
    mutation.mutate(email, { onSuccess: () => setEmail('') });
  };

  const error = clientError || (mutation.isError ? mutation.error.message : '');
  const success = mutation.isSuccess && !clientError;

  return (
    <div className="grid gap-12 pb-16 md:pb-24 lg:grid-cols-2 lg:gap-20">
      <div>
        <SectionLabel tone="light">{NEWSLETTER.label}</SectionLabel>
        <h2 className="mt-6 leading-[1.02]">
          <span className="block font-['Calibri','Carlito',sans-serif] text-[clamp(44px,5.2vw,86px)] font-bold tracking-[-0.03em] text-white">
            {NEWSLETTER.heading}
          </span>
          <span className="serif-italic mt-1 block text-[clamp(30px,3.4vw,56px)] text-white/40">{NEWSLETTER.headingMuted}</span>
        </h2>
      </div>
      <form onSubmit={onSubmit} noValidate className="self-end">
        <label htmlFor={`${id}-email`} className="sr-only">
          Email address
        </label>
        <div className={`flex items-center border-b pb-3 transition-colors duration-300 ${error ? 'border-red-400' : 'border-white/30 focus-within:border-white'}`}>
          <input
            id={`${id}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder={NEWSLETTER.placeholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (clientError) setClientError('');
              if (mutation.isError || mutation.isSuccess) mutation.reset();
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={`${id}-note ${id}-status`}
            className="min-w-0 flex-1 bg-transparent py-2 text-[clamp(17px,1.5vw,21px)] text-white outline-none placeholder:text-white/30"
          />
          <button
            type="submit"
            disabled={mutation.isPending}
            aria-label="Subscribe"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-pitch transition-transform duration-500 ease-out-expo hover:translate-x-1 disabled:opacity-60"
          >
            {mutation.isPending ? <Loader2 size={20} className="animate-spin" /> : success ? <Check size={20} /> : <ArrowRight size={20} />}
          </button>
        </div>
        <p id={`${id}-status`} role="status" className={`mt-3 min-h-[20px] text-sm ${error ? 'text-red-300' : 'text-lilac'}`}>
          {error || (success ? 'You’re in. Check your inbox on launch day.' : '')}
        </p>
        <p id={`${id}-note`} className="mt-2 max-w-[460px] text-[14px] leading-relaxed text-white/45">
          {NEWSLETTER.note}
        </p>
      </form>
    </div>
  );
}
