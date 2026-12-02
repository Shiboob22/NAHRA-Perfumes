import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Journey from './components/Journey.jsx';
import { pagePaths } from './lib/share.js';
import './styles.css';

const path = location.pathname.replace(/\/$/, '');

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {pagePaths.includes(path) ? <Journey path={path} /> : <App />}
  </React.StrictMode>
);
