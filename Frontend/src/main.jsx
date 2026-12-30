// Demo build only (GitHub Pages): runs the backend in the browser. Empty otherwise; must load first.
import 'virtual:qless-demo';
import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider, useSelector } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { App as AntApp, ConfigProvider } from 'antd';
import { StyleProvider } from '@ant-design/cssinjs';
import enUS from 'antd/locale/en_US';
import { store } from './app/store';
import { queryClient } from './app/queryClient';
import { injectStore } from './lib/api';
import { getTheme } from './design-system';
import { CheckIcon, ChevronDownIcon, XIcon } from './design-system/icons';
import App from './App';
import './index.css';

injectStore(store);

// shadcn's icons inside AntD's own controls: a muted chevron on selects, a check on the
// chosen option, and an X to close dialogs, sheets and messages.
const closeIcon = <XIcon style={{ fontSize: 16 }} />;
const componentIcons = {
  select: { suffixIcon: <ChevronDownIcon style={{ fontSize: 16, opacity: 0.7 }} />, menuItemSelectedIcon: <CheckIcon style={{ fontSize: 16 }} /> },
  modal: { closeIcon },
  drawer: { closeIcon, closable: { placement: 'end' } },
  notification: { closeIcon },
  alert: { closeIcon },
  collapse: { expandIcon: ({ isActive }) => <ChevronDownIcon style={{ fontSize: 16, transform: isActive ? 'rotate(180deg)' : undefined, transition: 'transform 0.15s' }} /> },
};

function ThemedApp() {
  const mode = useSelector((s) => s.ui.themeMode);
  useEffect(() => {
    document.documentElement.dataset.theme = mode;
  }, [mode]);
  return (
    // AntD styles go into the "antd" CSS layer so Tailwind utilities can override layout.
    <StyleProvider layer>
      {/* Failed submits move focus to the first invalid field, so its error is announced. */}
      <ConfigProvider
        theme={getTheme(mode)}
        locale={enUS}
        form={{ requiredMark: true, scrollToFirstError: { focus: true, block: 'center' } }}
        {...componentIcons}
      >
        <AntApp notification={{ placement: 'topRight', maxCount: 4 }} message={{ maxCount: 3 }}>
          <App />
        </AntApp>
      </ConfigProvider>
    </StyleProvider>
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
