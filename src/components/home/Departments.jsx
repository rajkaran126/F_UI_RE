import SectionLabel from '../common/SectionLabel';
import DepartmentCard from './DepartmentCard';
import { DEPARTMENTS } from '../../data/departments';
import { DEPARTMENTS_SECTION } from '../../data/content';

export default function Departments() {
  const [phones, laptops, headphones, watches, tablets, accessories] = DEPARTMENTS;
  return (
    <section aria-labelledby="departments-heading" className="container-x pb-24 md:pb-32">
      <SectionLabel>{DEPARTMENTS_SECTION.label}</SectionLabel>
      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <h2 id="departments-heading" className="text-[clamp(36px,4.4vw,76px)] font-bold leading-[0.98] tracking-[-0.045em]">
          {DEPARTMENTS_SECTION.heading}{' '}
          <span className="text-muted">
            <span className="serif-italic">Nothing</span> filler.
          </span>
        </h2>
        <p className="max-w-[340px] text-[15px] leading-relaxed text-pitch/45 lg:pb-2 lg:text-right">{DEPARTMENTS_SECTION.helper}</p>
      </div>

      <div className="mt-12 grid gap-4 md:mt-16 lg:gap-5">
        <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:gap-5">
          <DepartmentCard dept={phones} large className="min-h-[440px] lg:min-h-[640px]" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 lg:gap-5">
            <DepartmentCard dept={laptops} className="min-h-[300px]" />
            <DepartmentCard dept={headphones} className="min-h-[300px]" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          <DepartmentCard dept={watches} className="min-h-[340px]" />
          <DepartmentCard dept={tablets} className="min-h-[340px]" />
          <DepartmentCard dept={accessories} className="min-h-[340px] sm:col-span-2 lg:col-span-1" />
        </div>
      </div>
    </section>
  );
}
