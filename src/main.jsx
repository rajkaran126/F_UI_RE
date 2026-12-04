import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// Type system: Inter Tight for everything, Playfair Display italic for editorial accents.
import '@fontsource/inter-tight/400.css';
import '@fontsource/inter-tight/500.css';
import '@fontsource/inter-tight/600.css';
import '@fontsource/inter-tight/700.css';
import '@fontsource/inter-tight/800.css';
import '@fontsource/inter-tight/900.css';
import '@fontsource/playfair-display/400-italic.css';
import '@fontsource/carlito/700.css'; // Calibri-compatible bold, newsletter headline only
import { RESPECT_REDUCED_MOTION } from './constants/motion';
import './styles/index.css';
import App from './App.jsx';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 } },
});

// Sandboxed hosts (e.g. an artifact viewer) can't use path routing: build with VITE_ROUTER=memory.
if (RESPECT_REDUCED_MOTION) document.documentElement.classList.add('respect-reduced-motion');

const memory = import.meta.env.VITE_ROUTER === 'memory';
// In the sandboxed build a plain #ring-carousel hash opens the component showcase.
const initialEntries = [window.location.hash === '#ring-carousel' ? '/ring-carousel' : '/'];
const Router = memory ? (props) => <MemoryRouter initialEntries={initialEntries} {...props} /> : BrowserRouter;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <Router>
        <App />
      </Router>
    </QueryClientProvider>
  </StrictMode>,
);
