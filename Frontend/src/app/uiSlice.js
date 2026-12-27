import { createSlice } from '@reduxjs/toolkit';

// Per-device UI preferences. Storage can throw (private mode, blocked site data),
// so every access is guarded and the app works without it.
const load = (key, fallback) => {
  try {
    return localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
};
const save = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
};

// Light is the default for every new session. ?theme=dark (used by the
// accessibility tests and handy for demos) switches the current tab only.
const initialTheme = () => {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get('theme');
    if (fromUrl === 'dark' || fromUrl === 'light') sessionStorage.setItem('qless.theme', fromUrl);
    return sessionStorage.getItem('qless.theme') === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    // Always start in light mode; dark mode is an opt-in for the current session only.
    themeMode: initialTheme(),
    siderCollapsed: load('qless.sider', 'false') === 'true',
    liveStatus: 'offline', // connecting | connected | offline
  },
  reducers: {
    toggleTheme(state) {
      state.themeMode = state.themeMode === 'dark' ? 'light' : 'dark';
      try {
        sessionStorage.setItem('qless.theme', state.themeMode);
      } catch {
        /* ignore */
      }
    },
    setSiderCollapsed(state, { payload }) {
      state.siderCollapsed = payload;
      save('qless.sider', String(payload));
    },
    setLiveStatus(state, { payload }) {
      state.liveStatus = payload;
    },
  },
});

export const { toggleTheme, setSiderCollapsed, setLiveStatus } = uiSlice.actions;
export default uiSlice.reducer;
