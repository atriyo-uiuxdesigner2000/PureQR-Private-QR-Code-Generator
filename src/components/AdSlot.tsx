interface AdSlotProps {
  variant: 'top-banner' | 'bottom-rectangle';
}

export function AdSlot({ variant }: AdSlotProps) {
  const sizeClasses =
    variant === 'top-banner'
      ? 'h-[50px] sm:h-[68px] py-1.5'
      : 'min-h-[250px] py-3';

  return (
    <aside
      aria-label="Advertisement"
      className={`w-full ${sizeClasses} rounded-2xl border border-dashed border-slate-300/80 bg-white/60 backdrop-blur-xs flex items-center justify-center px-4`}
    >
      <span className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
        Advertisement
      </span>
    </aside>
  );
}
