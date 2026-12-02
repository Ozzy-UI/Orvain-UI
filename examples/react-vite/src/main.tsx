import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@orvain/tokens/css'; // design tokens, imported once
import { ToastProvider } from '@orvain/react';
import { App } from './App';
import './app.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <App />
    </ToastProvider>
  </StrictMode>,
);
