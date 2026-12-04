export default function EmptyState({ title = 'Nothing here yet.', children }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[20px] border border-dashed border-line px-6 text-center">
      <p className="text-2xl font-bold tracking-[-0.02em] md:text-3xl">{title}</p>
      {children && <div className="mt-3 text-muted">{children}</div>}
    </div>
  );
}
