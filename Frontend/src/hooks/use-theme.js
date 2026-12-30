import { useEffect, useSyncExternalStore } from 'react';
import { useSelector } from 'react-redux';

const query = '(prefers-color-scheme: dark)';
const subscribe = (onChange) => {
  const list = window.matchMedia(query);
  list.addEventListener('change', onChange);
  return () => list.removeEventListener('change', onChange);
};
const deviceIsDark = () => window.matchMedia(query).matches;

/** True when the page shows the dark theme: chosen, or System on a dark device. */
export function useIsDark() {
  const theme = useSelector((s) => s.ui.theme);
  const device = useSyncExternalStore(subscribe, deviceIsDark, () => false);
  return theme === 'system' ? device : theme === 'dark';
}

/** Puts the theme on the page. The script in index.html does the same before the first draw. */
export function useApplyTheme() {
  const isDark = useIsDark();
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);
  return isDark;
}

export const useMediaQuery = (q) =>
  useSyncExternalStore(
    (cb) => {
      const l = window.matchMedia(q);
      l.addEventListener('change', cb);
      return () => l.removeEventListener('change', cb);
    },
    () => window.matchMedia(q).matches,
    () => false,
  );
