import { useSyncExternalStore } from 'react';

// The signed-in session, kept in localStorage so a reload stays signed in.
type Session = { accessToken: string | null; refreshToken: string | null; user: any | null };

let session: Session = {
  accessToken: localStorage.getItem('at'),
  refreshToken: localStorage.getItem('rt'),
  user: JSON.parse(localStorage.getItem('user') ?? 'null'),
};
const listeners = new Set<() => void>();
const set = (s: Session) => { session = s; listeners.forEach(l => l()); };
export const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const getSession = () => session;
export const useSession = () => useSyncExternalStore(subscribe, getSession);

export function setSession({ accessToken, refreshToken, user }: { accessToken: string; refreshToken: string; user: any }) {
  localStorage.setItem('at', accessToken);
  localStorage.setItem('rt', refreshToken);
  localStorage.setItem('user', JSON.stringify(user));
  set({ accessToken, refreshToken, user });
}

export function logout() {
  // Only the session: the sign-in screen's remembered name (vitalis.lastUser) stays on this computer.
  for (const k of ['at', 'rt', 'user']) localStorage.removeItem(k);
  set({ accessToken: null, refreshToken: null, user: null });
}
