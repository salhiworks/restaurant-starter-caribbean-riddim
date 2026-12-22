/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Two self-hosted OFL families. Gasoek One is a sign painter's block letter, as fat and as plain as
// wood type: it sets every line that is meant to be read across a street. Barlow Semi Condensed,
// drawn after highway and bus signs, sets the facts.
import '@fontsource/gasoek-one/latin-400.css';
import '@fontsource/gasoek-one/latin-ext-400.css';
import '@fontsource/barlow-semi-condensed/latin-500.css';
import '@fontsource/barlow-semi-condensed/latin-700.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
