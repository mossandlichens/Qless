// Demo build only (GitHub Pages): runs the backend in the browser. Empty otherwise; must load first.
import 'virtual:qless-demo';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ConfirmProvider } from '@/components/confirm';
import { useApplyTheme } from '@/hooks/use-theme';
import { store } from './app/store';
import { queryClient } from './app/queryClient';
import { injectStore } from './lib/api';
import App from './App';
import './index.css';

injectStore(store);

function ThemedApp() {
  const isDark = useApplyTheme();
  return (
    <TooltipProvider>
      <ConfirmProvider>
        <App />
      </ConfirmProvider>
      {/* Toasts (Sonner), as in TaskFlow. Top right, below the header's icon buttons. */}
      <Toaster theme={isDark ? 'dark' : 'light'} position="top-right" offset={{ top: 72 }} visibleToasts={4} />
    </TooltipProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <ThemedApp />
        </BrowserRouter>
      </QueryClientProvider>
    </Provider>
  </StrictMode>,
);
