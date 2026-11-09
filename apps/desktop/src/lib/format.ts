// Emergency type names, shared by the map and the pages around it (kept out of MapView so a page
// that only needs a name does not pull Leaflet into its chunk).
export const TYPE_LABEL: Record<string, string> = {
  cardiac: 'Cardiac arrest',
  medical: 'Medical emergency',
  trauma: 'Injury',
  blood_needed: 'Blood needed',
  rare_medicine: 'Medicine needed',
  other: 'Emergency',
};

export const formatEta = (sec?: number | null) => {
  if (sec == null) return '—';
  if (sec < 60) return `${Math.max(1, Math.round(sec))}s`;
  if (sec < 3600) return `${Math.round(sec / 60)} min`;
  const h = Math.floor(sec / 3600);
  const m = Math.round((sec % 3600) / 60);
  return `${h}h ${m}m`;
};

export const timeAgo = (iso: string) => {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return `${Math.floor(diff)}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  // Same day-month style as the rest of the console, whatever the computer's locale.
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: diff > 300 * 86400 ? 'numeric' : undefined });
};

export const shortId = (id: string) => id?.slice(-6).toUpperCase();

/** Morning, afternoon or evening by the clock in Tirana, not the computer's own zone. */
export const greeting = (name?: string) => {
  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Tirane' }).format(new Date()));
  const part = hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 18 ? 'afternoon' : 'evening';
  const first = name?.trim().split(/\s+/)[0];
  return `Good ${part}${first ? `, ${first}` : ''}`;
};
