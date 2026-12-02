import { renderToString } from 'react-dom/server';
import App from './App.jsx';

import Journey from './components/Journey.jsx';

export function renderPage(lang, path, scentNumber) {
  return renderToString(path === '/' ? <App initialLang={lang} /> : <Journey scentNumber={scentNumber} path={path} initialLang={lang} />);
}
