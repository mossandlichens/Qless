import axios from 'axios';

// The store is injected at startup to avoid a circular import with authSlice.
let store;
export const injectStore = (s) => {
  store = s;
};

export const api = axios.create({ baseURL: '/api', withCredentials: true });

api.interceptors.request.use((config) => {
  const token = store?.getState().auth.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Single-flight refresh: concurrent 401s share one /auth/refresh call.
let refreshPromise = null;
export const refreshSession = () => {
  refreshPromise ??= axios
    .post('/api/auth/refresh', null, { withCredentials: true })
    .then(({ data }) => {
      store.dispatch({ type: 'auth/setCredentials', payload: data });
      return data.accessToken;
    })
    .catch((err) => {
      store.dispatch({ type: 'auth/clearCredentials' });
      throw err;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthCall = original?.url?.startsWith('/auth/');
    if (error.response?.status === 401 && !original._retry && !isAuthCall) {
      original._retry = true;
      const token = await refreshSession();
      original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    }
    return Promise.reject(error);
  },
);

export const errorMessage = (err) => err?.response?.data?.message ?? err?.message ?? 'Something went wrong';
