import { StrictMode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/tokens.css';
import './styles/base.css';

const root = createRoot(document.getElementById('root')!);
// Commit the first render synchronously, before the window `load` event: the browser restores the
// scroll position of a reload at that point, and it can only do so if the page already has its height.
flushSync(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
