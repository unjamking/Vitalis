/**
 * A half-ring gauge: one percentage, a short label under it. An empty track and a dash when there
 * is no data. At or above 80 % (the dispatch target) it reads calm; under it, amber, then red.
 * `onDark` draws it for the deep-green accent card.
 */
export const Gauge = ({ value, label, onDark = false, width = 128 }: { value: number | null; label: string; onDark?: boolean; width?: number }) => {
  const stroke = 11;
  const r = (width - stroke) / 2;
  const cy = r + stroke / 2;
  const length = Math.PI * r;
  const pct = value == null ? 0 : Math.max(0, Math.min(100, value));
  const color = value == null
    ? 'transparent'
    : pct >= 80 ? (onDark ? '#fff' : 'hsl(var(--teal))')
    : pct >= 50 ? (onDark ? 'hsl(36 95% 62%)' : 'hsl(var(--warn))')
    : (onDark ? 'hsl(0 85% 72%)' : 'hsl(var(--sos))');
  const arc = `M ${stroke / 2} ${cy} A ${r} ${r} 0 0 1 ${width - stroke / 2} ${cy}`;
  return (
    <div className="relative shrink-0" style={{ width, height: cy + stroke / 2 }} role="img" aria-label={`${label}: ${value == null ? 'no data' : `${pct}%`}`}>
      <svg width={width} height={cy + stroke / 2} className="absolute inset-0" aria-hidden>
        <path d={arc} fill="none" stroke={onDark ? 'hsl(0 0% 100% / 0.18)' : 'hsl(var(--muted))'} strokeWidth={stroke} strokeLinecap="round" />
        <path
          d={arc} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={length} strokeDashoffset={length * (1 - pct / 100)}
          style={{ transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center leading-none">
        <div className={`num text-[20px] font-extrabold tracking-[-0.02em] ${onDark ? 'text-white' : 'text-foreground'}`}>{value == null ? '—' : `${pct}%`}</div>
        <div className={`mt-1 text-[11px] font-medium ${onDark ? 'text-white/75' : 'text-muted-foreground'}`}>{label}</div>
      </div>
    </div>
  );
};
