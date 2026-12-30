import { createSlice } from '@reduxjs/toolkit';

// UI preferences. Storage can throw (private mode, blocked site data), so every access
// is guarded and the app works without it.
// The theme is Light, Dark or System (follows the device), as in TaskFlow. System is the
// default; index.html applies the saved choice before the first draw.
const THEMES = ['light', 'dark', 'system'];

const initialTheme = () => {
  try {
    const saved = localStorage.getItem('qless.theme');
    return THEMES.includes(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: initialTheme(),
    liveStatus: 'offline', // connecting | connected | offline
  },
  reducers: {
    setTheme(state, { payload }) {
      state.theme = THEMES.includes(payload) ? payload : 'system';
      try {
        localStorage.setItem('qless.theme', state.theme);
      } catch {
        /* the choice still applies to this visit */
      }
    },
    setLiveStatus(state, { payload }) {
      state.liveStatus = payload;
    },
  },
});

export const { setTheme, setLiveStatus } = uiSlice.actions;
export default uiSlice.reducer;
