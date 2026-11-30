import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';

export function mount(root, initialLang, requestedLang) {
  const app = <StrictMode><App initialLang={initialLang} requestedLang={requestedLang} /></StrictMode>;
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
