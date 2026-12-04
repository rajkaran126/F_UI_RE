import { useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import SectionLabel from '../components/common/SectionLabel';
import { DEPARTMENTS } from '../data/departments';

/** Neutral stand-in for routes whose designs are outside this phase. */
export default function ComingSoon({ title, notFound = false }) {
  const { slug } = useParams();
  const dept = slug && DEPARTMENTS.find((d) => d.slug === slug);
  const heading = dept ? dept.name : title;
  return (
    <section className="container-x flex min-h-[62vh] flex-col justify-center py-24">
      <SectionLabel>{notFound ? '404' : 'Coming in a later phase'}</SectionLabel>
      <h1 className="mt-6 text-5xl font-bold tracking-[-0.03em] md:text-7xl">{heading}</h1>
      <p className="mt-5 max-w-md text-lg text-muted">
        {notFound ? 'This page doesn’t exist.' : 'This route is reserved. Its design will be added in a later phase.'}
      </p>
      <Link to="/" className="mt-10 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em]">
        <ArrowLeft size={16} aria-hidden /> Back to home
      </Link>
    </section>
  );
}
