import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Icon from '../common/Icon';
import ProductImage from '../common/ProductImage';
import TiltCard from '../common/TiltCard';
import { ROUTES } from '../../constants/routes';

export default function DepartmentCard({ dept, large = false, className = '' }) {
  return (
    <TiltCard
      as={Link}
      to={ROUTES.category(dept.slug)}
      data-cursor-label="Explore"
      className={`dept-card group relative block overflow-hidden rounded-[22px] border border-line bg-white text-pitch ${className}`}
      aria-label={`${dept.name} — ${dept.description}`}
    >
      <ProductImage
        src={dept.departmentImage}
        photo={dept.departmentPhoto}
        fallbackExt="jpg"
        alt=""
        className="absolute inset-0 -z-10"
        imgClassName="zoom-img h-full w-full object-cover"
        sizes={large ? '(min-width: 1024px) 55vw, 100vw' : '(min-width: 1024px) 33vw, 100vw'}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-white via-white/30 to-transparent" aria-hidden />
      <div className="flex h-full flex-col justify-between p-6 md:p-7">
        <div className="flex items-start justify-between">
          <Icon name={dept.icon} size={24} strokeWidth={1.6} className="text-pitch" />
          <span className="tabular text-sm font-bold text-pitch/60">{dept.number}</span>
        </div>
        <div className="dept-copy pr-14">
          <p className="max-w-[320px] text-[15px] leading-snug text-pitch/60">{dept.description}</p>
          <h3 className={`mt-2 font-bold tracking-[-0.035em] ${large ? 'text-[clamp(40px,4.6vw,76px)] leading-[0.95]' : 'text-[clamp(30px,2.6vw,44px)] leading-none'}`}>
            {dept.name}
          </h3>
        </div>
      </div>
      <span className="corner-icon absolute bottom-6 right-6 grid h-11 w-11 place-items-center rounded-full bg-pitch text-white md:bottom-7 md:right-7" aria-hidden>
        <ArrowUpRight size={20} strokeWidth={2} />
      </span>
    </TiltCard>
  );
}
