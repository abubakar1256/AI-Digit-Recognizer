import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './pages/App.js';

function renderFallback(message: string) {
  const root = document.getElementById('root');
  if (!root) return;
  root.innerHTML = `
    <div style="min-height:100vh;display:grid;place-items:center;background:#050816;color:#fff;padding:24px;font-family:Inter,system-ui,sans-serif">
      <div style="max-width:720px;border:1px solid rgba(255,255,255,0.1);border-radius:24px;padding:24px;background:rgba(11,16,32,0.92);box-shadow:0 20px 60px rgba(15,23,42,0.45)">
        <h1 style="margin:0 0 12px;font-size:24px;">AI Digit Recognizer failed to load</h1>
        <pre style="white-space:pre-wrap;word-break:break-word;margin:0;color:#cbd5e1">${message}</pre>
      </div>
    </div>
  `;
}

window.addEventListener('error', (event) => {
  const message = event.error instanceof Error ? event.error.stack || event.error.message : event.message;
  renderFallback(message || 'Unknown frontend runtime error');
});

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  const message =
    reason instanceof Error ? reason.stack || reason.message : typeof reason === 'string' ? reason : JSON.stringify(reason);
  renderFallback(message || 'Unhandled promise rejection');
});

try {
  const root = document.getElementById('root');
  if (!root) {
    throw new Error('Missing #root container');
  }

  root.innerHTML = `
    <div style="min-height:100vh;display:grid;place-items:center;background:#050816;color:#cbd5e1;font-family:Inter,system-ui,sans-serif">
      <div style="text-align:center;max-width:420px;padding:24px">
        <div style="margin:0 auto 16px;height:44px;width:44px;border-radius:9999px;border:4px solid rgba(34,211,238,0.25);border-top-color:#22d3ee;animation:spin 0.9s linear infinite"></div>
        <div style="font-size:20px;font-weight:600;color:#fff">Loading AI Digit Recognizer</div>
        <div style="margin-top:8px;font-size:14px;line-height:1.5">If this screen stays here, the browser is blocking the app bundle or a runtime error occurred.</div>
      </div>
    </div>
  `;

  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
} catch (error) {
  const message = error instanceof Error ? error.stack || error.message : String(error);
  renderFallback(message);
}
