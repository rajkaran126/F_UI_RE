import { ANNOUNCEMENT } from '../../data/content';

export default function AnnouncementBar() {
  return (
    <div className="relative flex h-9 items-center justify-center border-b border-white/10 bg-deep px-4 text-white" role="region" aria-label="Announcement">
      <p className="flex min-w-0 max-w-full items-center gap-3 text-center text-[12.5px] leading-none tracking-[0.01em] text-white/90">
        <span className="pulse-dot shrink-0" aria-hidden />
        <span className="truncate">{ANNOUNCEMENT}</span>
      </p>
    </div>
  );
}
