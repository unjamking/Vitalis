import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { MotionConfig } from 'framer-motion';
import { BASE } from './lib/motion';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* Honour the OS 'reduce motion' setting everywhere. */}
      <MotionConfig reducedMotion="user" transition={BASE}>
        <App />
      </MotionConfig>
    </BrowserRouter>
  </React.StrictMode>
);
