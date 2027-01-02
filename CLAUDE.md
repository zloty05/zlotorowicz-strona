# CLAUDE.md — Kacper Złotorowicz · Strona osobista

Strona-wizytówka konsultanta automatyzacji procesów biznesowych.
Cel: pozyskiwanie klientów MŚP przez formularz kontaktowy.
Język: polski.

**STATUS: LIVE w produkcji.**
- 🌐 Domena: **https://zlotorowicz.com** (Active, SSL; `www` też)
- 🔗 Repo: **https://github.com/zloty05/zlotorowicz-strona** (publiczne, branch `master`)
- ☁️ Cloudflare Pages projekt: **`zlotorowicz`** (połączony z GitHub — auto-deploy)
- ✉️ Formularz → Resend → maile dochodzą na `kacper.zlotorowicz@outlook.com` ✅

---

## ⚠️ Niuanse środowiska — przeczytaj zanim cokolwiek uruchomisz

1. **npm/build/dev wymagają systemowych certyfikatów.** Sieć blokuje rejestr npm
   błędem `UNABLE_TO_VERIFY_LEAF_SIGNATURE`. Każde polecenie npm/npx/vite/wrangler
   poprzedzaj `NODE_OPTIONS="--use-system-ca"` (Bash) lub
   `$env:NODE_OPTIONS="--use-system-ca"` (PowerShell).

2. **Ten katalog ma WŁASNE, niezależne repo git** (`origin` = `zlotorowicz-strona`
   na GitHub). Katalog domowy `C:/Users/zloty` nie jest już repozytorium git.
   Commituj normalnie z tego katalogu — `git add` / `git commit` / `git push` są OK.

3. **Sekrety nie trafiają do repo.** `.dev.vars` i `.env*` są w `.gitignore`.
   Klucz Resend trzymany lokalnie w `.dev.vars`, na produkcji jako zmienna
   środowiskowa w panelu Cloudflare Pages. `.dev.vars.example` ma tylko placeholder.

4. **Norton (false positive).** Bywa, że Norton (IDP.Helu.PSE*) blokuje `node.exe`/
   `wrangler`/`powershell` przy operacjach sieciowych. To fałszywy alarm narzędzi dev.
   Jeśli CLI nagle pada — to może być Norton; alternatywą jest deploy przez GitHub
   (auto-build), który nie wymaga lokalnego CLI.

---

## Stack (realny, zainstalowany)

- **Vite 8** + **React 19**
- **Tailwind CSS 3** (+ `@tailwindcss/typography` — klasa `prose` w treści wpisów bloga)
- **React Router 7** (SPA, BrowserRouter)
- **Framer Motion 12** (animacje wejścia sekcji)
- **React Hook Form 7** (formularz kontaktowy)
- **Lucide React** (ikony)
- **markdown-it + gray-matter** (wpisy bloga: Markdown → HTML na etapie builda)
- **Font:** DM Sans (300–700) — hostowany **lokalnie** (`public/fonts/`), bez CDN Google
- **Hosting:** Cloudflare Pages + Pages Functions
- **Mail:** Resend (przez funkcję serverless)

---

## Skrypty

```bash
NODE_OPTIONS="--use-system-ca" npm install      # instalacja
NODE_OPTIONS="--use-system-ca" npm run dev       # dev (Vite, ~5173) — UWAGA: /api/* NIE działa
NODE_OPTIONS="--use-system-ca" npm run build     # produkcja → dist/ (pełny łańcuch, niżej)
NODE_OPTIONS="--use-system-ca" npm run posts     # tylko wpisy bloga: content/blog/*.md → src/data/posts.generated.js
NODE_OPTIONS="--use-system-ca" npm run lint      # eslint
NODE_OPTIONS="--use-system-ca" npm run preview   # podgląd builda (statyka, bez funkcji)

# Pełny stack lokalnie (statyka + funkcja /api/contact + Resend):
NODE_OPTIONS="--use-system-ca" npx wrangler pages dev dist --compatibility-date=2026-06-08
```

`npm run dev` serwuje tylko frontend — Cloudflare Functions (`/api/contact`) działają
wyłącznie pod `wrangler pages dev dist`.

**Łańcuch `npm run build` (kolejność ma znaczenie):**
`posts` → `build:client` → `build:ssg` → `prerender` → `sitemap` → `rss`.
`posts` MUSI iść pierwsze — generuje `src/data/posts.generated.js`, który importuje
`src/lib/routes.js` (źródło prawdy o trasach). Bez tego prerender nie wie o wpisach.

---

## Design System

### Kolory (tailwind.config.js)

| Token | Hex |
|---|---|
| gold.DEFAULT / light / dark / subtle | #C4992A / #D4AA3A / #A07A18 / #F5EDD6 |
| ink.DEFAULT / soft / muted / faint | #111111 / #333333 / #666666 / #999999 |
| surface.DEFAULT / card / border / hover | #FAFAF8 / #FFFFFF / #E8E4DC / #F2EFE8 |

Marka: złota **błyskawica** (gold→granat) — `favicon.svg` + komponent `ui/Bolt.jsx` w Navbarze.

### Typografia
Font: **DM Sans** (cała strona). H1 `text-5xl font-bold`, H2 `text-3xl font-bold`,
H3 `text-xl font-semibold`, body `text-base text-ink-soft`,
eyebrow `text-xs tracking-widest uppercase text-gold`.

### Konwencje UI
- CTA / przyciski / inputy: `rounded-lg`. Tekst na złotym przycisku jest **czarny** (biały na #C4992A
  ma kontrast 2,6:1). Złoty tekst tylko w odcieniu `gold-dark` i tylko duży/pogrubiony (≥ 19 px bold).
- Karty: `bg-surface-card border border-surface-border rounded-lg border-t-2 border-t-gold`.
- Strona główna, nagłówek i stopka: `max-w-page` (1120 px treści); podstrony: `max-w-5xl`.
- Strona główna: jeden motyw ruchu (patrz „Strona główna — układ i ruch”). Bez fade-in na każdej
  sekcji, bez etykiet wersalikami nad nagłówkami. Podstrony mają dawny styl (`SectionLabel`, karty).

---

## Struktura

```
src/
  components/
    layout/        Navbar.jsx, Footer.jsx
    sections/      Hero, Services, Process, CaseStudies, About, Contact
    ui/            ProjectTile (kafelek na stronie głównej), HeroGrid (tło Hero — canvas),
                   Typo (polskie spójniki, „e-learning” bez łamania), Button, Bolt (logo),
                   ProjectCard, PostCard, SectionLabel, Card, Badge (podstrony),
                   AutomationChart (wykres; NIE jest już osadzony w Hero)
  pages/           Home.jsx, Portfolio.jsx, ProjectDetail.jsx (podstrona projektu),
                   Blog.jsx (lista wpisów), BlogPost.jsx (wpis),
                   PrivacyPolicy.jsx (Polityka Prywatności / RODO)
  data/            projects.js   (12 projektów + lista kategorii)
                   posts.generated.js  ⚠️ GENEROWANY z content/blog/*.md — nie edytuj
  styles/          index.css     (Tailwind + @font-face DM Sans lokalnie + focus gold + smooth scroll)
  App.jsx          routing: / → Home, /portfolio, /portfolio/:slug, /blog, /blog/:slug,
                   /polityka-prywatnosci
  main.jsx         BrowserRouter
content/
  blog/            wpisy bloga w Markdown (źródło; kontrakt frontmattera — patrz niżej)
functions/
  api/contact.js   Cloudflare Pages Function (onRequestPost) → Resend
public/
  favicon.svg      błyskawica (marka) — poświata: miękki wielostopowy radialGradient
  og-image.png     baner Open Graph 1200×630 (podgląd linku na LinkedIn/FB) — generowany
  og-image.svg     źródło banera OG (edytuj TO, potem re-render skryptem)
  logo/            warianty logo + bolt (256/512/1024 px)
  fonts/           DM Sans .woff2 (wagi 300–700 × subset latin + latin-ext) — hostowany lokalnie
  photo-kacper.jpg zdjęcie źródłowe (~108 KB, 3:4, cała sylwetka) — NIE jest używane w UI, zostaje jako oryginał do przekadrowania
  photo-kacper-portret.jpg portret 4:5 (~70 KB) pokazywany w „O mnie" i w Person.image (JSON-LD); generowany skryptem, commitowany
  projects/kafle/ te same grafiki na czystej bieli, 800 px (6–11 KB) — kafelki strony głównej
  projects/       grafiki realizacji (7× .webp, ~20 KB) — izometryczne rendery 16:9 na
                  kremowym tle; generowane w AI, optymalizowane `npm run graphics`
  robots.txt       Allow: / + wskazanie sitemapy
  _routes.json     {"include":["/api/*"]} — tylko API uruchamia Functions; reszta = SPA
  _redirects       przekierowania 301 (m.in. po zmianie sluga wpisu bloga)
scripts/
  build-og-image.mjs  renderuje og-image.svg → og-image.png (sharp + osadzony DM Sans woff2)
  build-photo.mjs     photo-kacper.jpg → photo-kacper-portret.jpg (kadr 4:5; jednorazowo, POZA `npm run build`)
  build-project-images.mjs  assets-src/projects/*.png → public/projects/*.webp (jednorazowo, POZA `npm run build`)
  build-posts.mjs     content/blog/*.md → src/data/posts.generated.js (+ twarda walidacja)
  build-sitemap.mjs   generuje dist/sitemap.xml z tras w src/lib/routes.js
  build-rss.mjs       generuje dist/rss.xml z wpisów bloga
index.html         lang=pl, meta/OG/Twitter/canonical (font przez @font-face w styles/index.css)
.dev.vars(.example) RESEND_API_KEY (lokalnie; .dev.vars w .gitignore)
```

**Grafiki generowane:** po edycji `public/og-image.svg` uruchom
`NODE_OPTIONS="--use-system-ca" node scripts/build-og-image.mjs`.
`favicon.svg` jest wektorowy — serwowany bez renderu.
Po wymianie zdjęcia źródłowego: `npm run photo` (stałe `CROP` w skrypcie są dobrane
pod konkretne zdjęcie — przy nowym pliku trzeba je dobrać od nowa i obejrzeć wynik).

**Pliki generowane przy buildzie** (nie edytować ręcznie): `src/data/posts.generated.js`,
`dist/sitemap.xml`, `dist/rss.xml`. Sitemapa i RSS powstają z `src/lib/routes.js` oraz
wpisów, więc po dodaniu projektu lub wpisu wystarczy `npm run build` — nic nie trzeba
dopisywać ręcznie. `posts.generated.js` jest commitowany, żeby `npm run dev` działał
bez wcześniejszego builda.

Sekcje strony głównej (kolejność w `Home.jsx`):
Hero → CaseStudies → Services → Process → About → Contact.
Każda sekcja ma `id` zgodne z menu: `uslugi`, `realizacje`, `o-mnie`, `kontakt`
(+ `proces`). Hero = góra strony. Navbar po kliknięciu menu ustawia też hash w URL
(`/#o-mnie`) przez `history.replaceState` — kopiowalne kotwice.

### Strona główna — układ i ruch

Motyw: **bałagan układa się w porządek**. Trzy miejsca, jedna zasada:

1. `ui/HeroGrid.jsx` — rozrzucone punkty układają się w siatkę wyrównaną do krawędzi kolumny
   (tych samych, na których stoją kafelki). Po ok. 5 s pętla się kończy, nic nie działa w tle.
   Siatka wypełnia całe Hero, a pod tekstem blednie: krycie wynika z odległości od prawdziwych
   prostokątów tekstu i przycisków, więc po zmianie hasła nic nie trzeba dostrajać. Siłę pod
   tekstem ustawia `UNDER_TEXT`, a zasięg blednięcia `TEXT_FADE`. Ułożona siatka jest rysowana
   raz i trzymana w pamięci.
2. `lib/tileEntrance.js` — kafelki realizacji wchodzą lekko rozrzucone i trafiają na miejsca,
   potem złota linia przekreśla „przed” i odsłania „po”.
3. `Process.jsx` — złota linia łączy cztery kroki, wypełnia się z przewijaniem.

Reszta strony stoi. Usługi są listą z linkami do projektów; wygląd kafelka = projekt.
Projekty ze `status` mają przerywaną ramkę i plakietkę etapu. Na telefonie kafelki są poziome.

⚠️ **Treść nie może mignąć i zniknąć.** Prerender pokazuje kafelki od razu, React startuje później
i renderuje od nowa (createRoot). Skrypt w `index.html` trzyma je ukryte najwyżej 1,2 s (klasa
`start`); jeśli React nie zdąży, kafelki w kadrze zostają na miejscu bez animacji. Bez JS i przy
`prefers-reduced-motion` nic nie jest ukrywane.

**Przejście kafelek → podstrona** (`lib/projectTransition.js`): View Transitions API, bez biblioteki.
BrowserRouter commituje trasę asynchronicznie, więc `ProjectDetail` i `Home` zgłaszają `domReady()`
w `useLayoutEffect`. Powrót przywraca pozycję przewinięcia i fokus. Przewijanie na wejściu musi być
`behavior: 'instant'`, bo `html` ma `scroll-behavior: smooth`.

⚠️ Prerender woła renderer w gołym Node, bez `window`. Canvas, observery i pomiary trzymać wyłącznie
w efektach.

`AutomationChart` (wykres „Efekt automatyzacji") **nie jest już używany** — plik zostaje
w repo, bo decyzja jest odwracalna.

---

## Blog — `/blog` i `/blog/:slug`

Wpisy o funkcjach wdrażanych we własnych projektach. Sekcja w menu nazywa się **„Blog"**,
ale H1 strony listy to **„Jak to budowałem"** (świadomy wyróżnik).

### Jak dodać wpis

1. Utwórz `content/blog/<slug>.md` z frontmatterem (niżej).
2. `NODE_OPTIONS="--use-system-ca" npm run build` — reszta dzieje się sama:
   trasa, prerender, sitemapa, RSS, meta, JSON-LD i tag na liście filtrów.
3. `git push origin master`.

### Kontrakt frontmattera

```yaml
---
slug: gdzie-sprawdzasz-zanim-wlaczysz   # kebab-case, bez polskich znaków; wyznacza URL
title: Pełny tytuł wpisu
date: '2026-08-05'              # YYYY-MM-DD, W CUDZYSŁOWIE (bez niego YAML da obiekt Date)
tags: [Supabase, Migracje]      # opcjonalne; zasilają filtr na /blog
project: translatescorm         # opcjonalne; slug z src/data/projects.js
lead: >                         # blok „Co z tego wynika dla firmy" — patrz niżej
  Kilka zdań językiem skutku i ryzyka, bez kodu i nazw narzędzi.
excerpt: Jedno zdanie.          # max 160 zn.; <meta description> + karta na liście + RSS
---
```

`build-posts.mjs` waliduje to twardo i **wywala build** przy: braku wymaganego pola,
złym formacie daty lub sluga, zduplikowanym slugu, `excerpt` > 160 znaków i `project`,
którego nie ma w `projects.js`. Lepiej zatrzymać build niż opublikować wpis bez daty
(psuje JSON-LD) albo z linkiem do nieistniejącego projektu.

### Zasada redakcyjna: dwie ścieżki czytania

Strona sprzedaje automatyzację **właścicielom MŚP**, a wpisy są techniczne. Dlatego
każdy wpis otwiera wyróżniony blok **„Co z tego wynika dla firmy"** (pole `lead`):
3–5 zdań o ryzyku, koszcie i skutku — **bez kodu i nazw narzędzi**. Nietechniczny
czytelnik ma wyjść z sensem całości, czytając tylko ten blok. Pod nim idzie pełna
techniczna głębia, bez rozwadniania — to ona dowodzi rzemiosła.

### Architektura (dlaczego przez plik generowany)

`src/lib/routes.js` (źródło prawdy o trasach) jest importowany **gołym Node** przez
`prerender.mjs` i `build-sitemap.mjs` — bez Vite i bez bundlera. Taki import nie
przełknie pluginu markdownowego ani JSX. Dlatego Markdown zamieniamy na czysty ESM
(`src/data/posts.generated.js`) na etapie builda, a przeglądarka i prerender dostają
gotowy HTML. **Markdown nigdy nie jest parsowany w przeglądarce.**

Konsekwencja: `npm run posts` musi iść pierwsze w łańcuchu builda.

Gdyby kiedyś potrzebne były interaktywne komponenty w treści (MDX), wymiana dotyczy
tylko renderera w `build-posts.mjs` — trasy, komponenty i SEO zostają nietknięte.

### Schematy i ramki w treści wpisu

`markdown-it` ma włączone `html: true`, więc w `.md` można wstawiać gotowy HTML.
Klasy są zdefiniowane raz w `src/styles/index.css` (`@layer components`) — wpisy
odwołują się do nazw, nie do klas Tailwinda:

- **`<figure class="post-figure">`** + `<div class="scroll-x">` + inline `<svg>` — schemat.
  W SVG używaj `currentColor` (dziedziczy kolor tekstu) i `#C4992A` / `#B4453A` tylko
  tam, gdzie kolor niesie znaczenie. Wymagane `role="img"` i `aria-label` opisujący,
  co rysunek pokazuje. `min-w` w CSS + `scroll-x` sprawiają, że na mobile schemat
  przewija się w swoim kontenerze, a nie rozpycha strony.
- **`<div class="post-prompt">`** z `<div class="head">` i `<div class="body">` —
  ramka z gotowym promptem do skopiowania.

Uwaga na `id` w SVG (np. `<marker id="ar">`): są globalne w obrębie strony. Gdy jeden
wpis ma kilka schematów, definiuj `<defs>` raz w pierwszym i odwołuj się do tych samych
identyfikatorów w kolejnych — dokładnie tak jest w istniejącym wpisie.

### Uwagi implementacyjne

- Treść wpisu renderuje `dangerouslySetInnerHTML` w `BlogPost.jsx`. Bezpieczne:
  źródłem są pliki z repo, nie input użytkownika. Z tego samego powodu `markdown-it`
  może mieć `html: true`.
- Zmiana sluga opublikowanego wpisu = martwy link. Dopisz przekierowanie 301
  w `public/_redirects` (oba warianty: ze ukośnikiem i bez).
- Klasa `prose prose-brand` — wariant skonfigurowany w `tailwind.config.js` na tokenach
  marki (ink/gold/surface), żeby wpis nie wyglądał jak obca wyspa.
- `formatDatePl()` w `src/lib/seo.js` ma ręczną tablicę miesięcy zamiast
  `toLocaleDateString('pl-PL')` — prerender działa w Node, przeglądarka we własnym ICU,
  a różnica dałaby inny tekst w statycznym HTML niż po przejęciu strony przez React.
- `lastmod` w sitemapie i `pubDate` w RSS pochodzą z daty wpisu, nie z daty builda.
- Nieistniejący wpis: Cloudflare serwuje `dist/404.html` z prawdziwym statusem 404;
  gałąź `!post` w `BlogPost.jsx` obsługuje tylko nawigację po stronie klienta.

---

## Formularz kontaktowy → Resend

- Front: `Contact.jsx` (React Hook Form) → `fetch('/api/contact', POST json)`.
- Funkcja: `functions/api/contact.js` — waliduje po stronie serwera, escapuje HTML,
  woła `https://api.resend.com/emails`.
  - `FROM = 'Kacper Złotorowicz <kacper@zlotorowicz.com>'` — MUSI być na zweryfikowanej
    domenie zlotorowicz.com (inaczej Resend odrzuci).
  - `TO = 'kacper.zlotorowicz@outlook.com'` — skrzynka, którą realnie odbiera Kacper
    (domena zlotorowicz.com nie ma własnej poczty). `reply_to` = e-mail z formularza.
- Sekret `RESEND_API_KEY`: lokalnie w `.dev.vars`, na produkcji w Cloudflare Pages
  (Settings → Environment variables).
- **Status: działa.** Domena zlotorowicz.com jest zweryfikowana w Resend, test
  zwrócił `{"ok":true}`, maile dochodzą. Odpowiedź funkcji: `200 {ok:true}` /
  `400` (walidacja) / `502` (błąd Resend).

---

## Deploy — automatyczny przez GitHub ✅

Projekt Cloudflare Pages `zlotorowicz` jest **połączony z repo GitHub**. Deploy to
po prostu **push na branch `master`**:

```bash
git add -A
git commit -m "..."
git push origin master       # ← Cloudflare sam: clone → npm run build → publish (z Functions)
```

Build w chmurze CF: command `npm run build`, output `dist`, framework Vite.
Cloudflare wykrywa `functions/` i deployuje Functions automatycznie.
Zmienna `RESEND_API_KEY` jest ustawiona w panelu (Settings → Environment variables).

**Ważne (czego NIE robić):** nie wgrywać ZIP-em przez „Upload assets" — direct-upload
NIE deployuje Pages Functions (formularz by nie działał) i tworzy projekt, którego
nie da się połączyć z Git. Zostajemy przy auto-deployu z GitHub.

Deploy ręczny z CLI (awaryjnie, gdy GitHub niedostępny):
`NODE_OPTIONS="--use-system-ca" npx wrangler pages deploy dist --project-name=zlotorowicz`

### Historia konfiguracji (dlaczego tak)
Domena zlotorowicz.com była początkowo błędnie podpięta do projektu z ZIP-a (HTTP 522).
Naprawione przez: usunięcie projektu direct-upload → utworzenie projektu połączonego z
Git → podpięcie domeny przez panel (Custom domains → Set up → Activate; panel sam
tworzy rekordy DNS, czego API z tokenem OAuth wranglera NIE robi — brak `dns_records:edit`).

---

## Dane projektów — src/data/projects.js

12 projektów (slug). Wdrożone: `translatescorm` (flagship, SaaS), `meterbill` (SaaS),
`draft-generator` (AI), `ksiega-kancelaryjna` (AI), `podcast-z-biuletynu` (AI),
`konfigurator-wago` (Automatyzacja biurowa), `etykiety-dymo` (Automatyzacja biurowa),
`studio-kursow` (AI). W toku (mają `status`): `bajkomowka` (beta), `multiplatform`
(wersja demonstracyjna), `klientai` (pilotaż), `lampa-zar` (prototyp, IoT i elektronika).
Strona /portfolio filtruje po `category`.

`status` + `statusNote` = etap prac projektu niewdrożonego (plakietka na karcie, notka na
podstronie, sekcja „W liczbach" zamiast „Wyniki"). Po wdrożeniu usuń oba pola.
`home: { order, name, task, before?, after?, thumb?, crop? }` = kafelek na stronie głównej; bez tego
pola projekt widać tylko na /portfolio. Liczby muszą zgadzać się z `results`.

⚠️ Sekcja „O mnie" liczy projekty BEZ `status` — po wdrożeniu projektu
liczba na stronie głównej zmienia się sama. Nie hardkoduj jej nigdzie.

Schemat projektu zasila **kartę** i **podstronę** `/portfolio/:slug`:
- Pola karty (`ui/ProjectCard.jsx`): `badge`, `title`, `problem`, `results`, `stack`,
  `image?`, `imageAlt?`.
- Pola podstrony (`pages/ProjectDetail.jsx`): `tagline`, `overview`, `how[]`,
  `features[]`, `benefits[]`, `solution`, opcjonalnie `liveUrl`.
- `results`: para `{label, before, after}` albo `{label, value}`.

Cała karta `ProjectCard` jest linkiem do `/portfolio/:slug`. Treść opisów pochodzi
z realnej dokumentacji projektów (README/CLAUDE.md w katalogu `PROJEKTY KZ 2026`),
nie jest zmyślona.

### Grafiki realizacji

Każdy projekt ma izometryczny render 16:9 (`image` → `public/projects/<slug>.webp`)
pokazywany na karcie i w hero podstrony. Styl: kremowe tło `#FAFAF8`, przedmioty
w odcieniach bieli, złoto `#C4992A` jako **materiał** (nie źródło światła), miękkie
ciepłe cienie. Jeden–dwa złote elementy na grafikę.

Grafiki powstają w generatorze obrazów wg promptów z **`docs/prompty-grafiki-jasne.md`**
(tam też style header do nowych sztuk i checklist odrzucania generacji). Pipeline:
oryginał (~1 MB) → `assets-src/projects/` → `npm run graphics` → `public/projects/*.webp`
(~20 KB). ⚠️ Oryginały MUSZĄ leżeć poza `public/` — Vite kopiuje `public/` do `dist/`
w całości, więc trafiłyby do produkcyjnego builda. Skrypt tworzy też wersje kafelkowe
na białym tle (`public/projects/kafle/`). `assets-src/` jest w `.gitignore`.

Pięć nowszych grafik (`bajkomowka`, `multiplatform`, `studio-kursow`, `klientai`,
`lampa-zar`) to rendery z Blendera, nie z generatora: sceny opisuje
`scripts/render-project-images.py` (polecenie w nagłówku pliku), potem `npm run graphics`.

Na karcie obrazek jest dekoracyjny (`alt=""` + `aria-hidden`) — tuż obok stoi tytuł
i opis. W hero podstrony ma pełny `imageAlt`, bo stoi samodzielnie.

`og:image` i `creativeWorkLd.image` celowo zostają na `DEFAULT_OG` — crawlery
LinkedIn/Facebook słabo obsługują WebP. Per-projektowe OG wymagałoby eksportu JPG.

---

## Placeholdery do uzupełnienia (zostały)

- [ ] Rekomendacje/opinie i pasek liczb (np. „X projektów") — świadomie pominięte
      do czasu dostarczenia realnych cytatów/danych (nie zmyślamy).
- [ ] **Banner cookies** — NIE potrzebny dziś (brak analityki/pikseli). Dodać DOPIERO
      gdy podepniesz Google Analytics / piksel marketingowy: prosty komponent
      `CookieConsent` (wybór w `localStorage`) ładujący skrypty śledzące *dopiero po
      akceptacji* (consent-first) + aktualizacja sekcji „Cookies" w
      `src/pages/PrivacyPolicy.jsx` (wymienić konkretne narzędzia/cele/okresy).

## Gotowe (nie placeholdery)

- ✅ Odbiorca formularza: `kacper.zlotorowicz@outlook.com`; `from:` `kacper@zlotorowicz.com`
- ✅ LinkedIn: https://www.linkedin.com/in/kacper-z%C5%82otorowicz-5a68b4159/
- ✅ Domena zlotorowicz.com live + zweryfikowana w Resend
- ✅ Backend formularza działa (maile dochodzą)
- ✅ Zdjęcie w „O mnie" — portret 4:5 (`public/photo-kacper-portret.jpg`) w karcie ze
  złotym offsetem, widoczny TAKŻE na mobile (nad tekstem). Liczba wdrożeń
  w tekście jest liczona z `projects.js` (nic nie jest hardkodowane).
- ✅ Polityka Prywatności (RODO) — podstrona `/polityka-prywatnosci`
  (`src/pages/PrivacyPolicy.jsx`), podlinkowana w stopce + nota przy formularzu.
  Administrator: osoba prywatna (Kacper Złotorowicz, kontakt e-mail, bez NIP/adresu).
- ✅ Font DM Sans hostowany lokalnie (`public/fonts/*.woff2`, `@font-face` w
  `src/styles/index.css`) — bez CDN Google, strona nie wysyła IP użytkowników do Google.
  Subsety latin + latin-ext (polskie znaki), wagi 300/400/500/600/700.
- ✅ SEO/social: `index.html` ma komplet meta (description PL, OG z `og:image`,
  Twitter Card, `canonical`). Baner podglądu `public/og-image.png` (marka: granat +
  złota błyskawica, DM Sans), `robots.txt` + `sitemap.xml` (10 URL: strona główna,
  /portfolio, 6× projekt, /blog, 1× wpis). Po deployu warto zgłosić sitemapę w Google
  Search Console i odświeżyć cache w LinkedIn Post Inspector.
- ✅ Blog (`/blog`, `/blog/:slug`) — wpisy w Markdown, prerenderowane, z kanałem RSS
  (`/rss.xml`) i JSON-LD `BlogPosting`. Pierwszy wpis: `gdzie-sprawdzasz-zanim-wlaczysz`
  (ze schematami SVG w treści).
  Szczegóły i kontrakt frontmattera w sekcji „Blog" wyżej.

---

## Zasady kodowania

- Komponenty funkcyjne + hooks. Treść z `data/projects.js`, nie hardkodowana w komponentach.
- Mobile first (`sm:` → `md:` → `lg:`). Max width `max-w-5xl mx-auto px-6`.
- Semantic HTML, focus gold widoczny (a11y).
- Po każdej zmianie: `npm run build` + `npm run lint` (z `NODE_OPTIONS=--use-system-ca`).
