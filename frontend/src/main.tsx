import 'antd/dist/reset.css';
import { App as AppAntd, ConfigProvider } from 'antd';
import frFR from 'antd/locale/fr_FR';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ignorerGestionnaires } from './gestionnaires';

dayjs.locale('fr');
ignorerGestionnaires();

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <ConfigProvider locale={frFR}>
      <AppAntd>
        <App />
      </AppAntd>
    </ConfigProvider>
  </StrictMode>,
);
