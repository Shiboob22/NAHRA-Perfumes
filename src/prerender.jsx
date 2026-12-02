import { renderToString } from 'react-dom/server';
import App from './App.jsx';

import Journey from './components/Journey.jsx';

export function renderPage(lang, path) {
  return renderToString(path === '/' ? <App initialLang={lang} /> : <Journey path={path} initialLang={lang} />);
}
