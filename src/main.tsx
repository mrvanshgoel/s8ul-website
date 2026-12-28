import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './style.css';
import './brand-theme.css';
import './admin.css';
import './live-now.css';
import './award-stories.css';
import './mobile.css';
import './home-film.css';
import { loadContent } from './contentStore';

void loadContent().finally(() => createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter><App /></BrowserRouter>
  </React.StrictMode>,
));
