import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import Journey from './components/Journey.jsx';
import { pagePaths } from './lib/share.js';
import App from './App.jsx';

export function mount(root, initialLang, requestedLang) {
  const path = location.pathname.replace(/\/$/, '');
  const Page = pagePaths.includes(path) ? Journey : App;
  const app = <StrictMode><Page scentNumber={path === '/delivery' ? new URLSearchParams(location.search).get('scent') : undefined} path={path} initialLang={initialLang} requestedLang={requestedLang} /></StrictMode>;
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
