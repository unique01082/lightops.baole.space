import { createRoot } from 'react-dom/client';
import App from './app/App.tsx';
import './i18n/index.ts';
import './styles/index.css';
import { initAnalytics } from './app/lib/analytics';

initAnalytics();

createRoot(document.getElementById('root')!).render(<App />);
