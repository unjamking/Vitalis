import { useEffect, useRef } from 'react';
import { animate } from 'framer-motion';
import type { Icon } from '@phosphor-icons/react';
import { EASE } from '../../lib/motion';
import { Tile, type TileTone } from '../ui/tile';
import { cn } from '../../lib/utils';

type Tone = 'teal' | 'blue' | 'emerald' | 'rose' | 'amber' | 'violet';

interface KPIProps {
  label: string;
  value: React.ReactNode;
  tone?: Tone;
  hint?: string;
  icon?: Icon;
  iconTone?: TileTone;
  /** The one reading a row leads with: filled deep green instead of white. */
  accent?: boolean;
  /** A small visual on the right (a gauge), drawn from data the card already has. */
  aside?: React.ReactNode;
}

/**
 * One reading. A row of these sits in a grid.
 * Colour only when the value needs attention; at most one accent card per row.
 */
export const KPI = ({ label, value, tone = 'teal', hint, icon, iconTone = 'teal', accent, aside }: KPIProps) => (
  // A reading card floating on the canvas: round icon, plain label, big number.
  <div className={cn(
    'flex items-center gap-4 rounded-[28px] px-6 py-5 min-w-0 shadow-card',
    accent ? 'text-white bg-[linear-gradient(135deg,hsl(175_77%_21%)_0%,hsl(174_62%_28%)_100%)]' : 'bg-card',
  )}>
    {icon && <Tile icon={icon} tone={iconTone} size="lg" round className="w-14 h-14" />}
    <div className="min-w-0 flex-1">
      <div className={cn('text-[14px] leading-snug line-clamp-2', accent ? 'text-white/75' : 'text-muted-foreground')}>{label}</div>
      <div className={cn('num mt-1.5 text-[32px] leading-none font-extrabold tracking-[-0.03em]', accent ? 'text-white' : tone === 'rose' ? 'text-[hsl(var(--sos))]' : tone === 'amber' ? 'text-[hsl(var(--warn))]' : 'text-foreground')}>
        {typeof value === 'number' ? <CountTo value={value} /> : value}
      </div>
      {hint && <div className={cn('mt-1 text-xs', accent ? 'text-white/70' : 'text-muted-foreground')}>{hint}</div>}
    </div>
    {aside}
  </div>
);

/** Numbers glide to their new value instead of snapping. */
const CountTo = ({ value }: { value: number }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const controls = animate(from.current, value, {
      duration: 0.6,
      ease: EASE,
      onUpdate: v => { el.textContent = String(Math.round(v)); },
    });
    from.current = value;
    return () => controls.stop();
  }, [value]);
  return <span ref={ref}>{value}</span>;
};
