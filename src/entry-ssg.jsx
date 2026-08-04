// Punkt wejścia dla prerenderu (SSG). Budowany osobno przez vite.ssg.config.js do
// dist-ssg/entry-ssg.js, a następnie konsumowany przez scripts/prerender.mjs.
//
// Klient (src/main.jsx) pozostaje NIETKNIĘTY i nadal używa createRoot — świadomie nie
// przechodzimy na hydrateRoot. Aplikacja nie spełniłaby wymogu zgodności co do bajta
// (Footer renderuje bieżący rok, About ma stan fallbacku zdjęcia, Portfolio filtr,
// Navbar stan scrolla), a createRoot po prostu renderuje od nowa — zero ryzyka
// niezgodności hydratacji. Crawler i tak czyta statyczny HTML zanim JS wystartuje.
import { StrictMode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import './styles/index.css'
import App from './App.jsx'

// Zwraca surowy markup dla podanej ścieżki. React 19 wynosi <title>/<meta>/<link>/
// <script ld+json> na POCZĄTEK zwróconego stringa — rozdziela je prerender.mjs.
export function render(path) {
  return renderToStaticMarkup(
    <StrictMode>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
}

export { routes } from './lib/routes.js'
