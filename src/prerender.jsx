import { renderToString } from 'react-dom/server';
import App from './App.jsx';

export function renderPage(lang) {
  return renderToString(<App initialLang={lang} />);
}
