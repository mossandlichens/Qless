import { createSlice } from '@reduxjs/toolkit';

// UI preferences for this tab. Storage can throw (private mode, blocked site data),
// so every access is guarded and the app works without it.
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
    liveStatus: 'offline', // connecting | connected | offline
  },
  reducers: {
    toggleTheme(state) {
      uiSlice.caseReducers.setTheme(state, { payload: state.themeMode === 'dark' ? 'light' : 'dark' });
    },
    setTheme(state, { payload }) {
      state.themeMode = payload === 'dark' ? 'dark' : 'light';
      try {
        sessionStorage.setItem('qless.theme', state.themeMode);
      } catch {
        /* ignore */
      }
    },
    setLiveStatus(state, { payload }) {
      state.liveStatus = payload;
    },
  },
});

export const { toggleTheme, setTheme, setLiveStatus } = uiSlice.actions;
export default uiSlice.reducer;
