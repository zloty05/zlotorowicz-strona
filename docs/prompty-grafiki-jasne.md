# Prompty do grafik projektów — WARIANT JASNY ✅ OBOWIĄZUJĄCY

**To są prompty użyte do grafik, które są na stronie.** Wszystkie 7 projektów ma
komplet renderów w `public/projects/*.webp`.

Jeśli dodajesz nowy projekt albo przegenerowujesz istniejącą grafikę — użyj style
headera z sekcji A, żeby nowa sztuka pasowała do pozostałych.

Odrzucony wariant ciemny (granat + poświata) leży w
[prompty-grafiki.md](prompty-grafiki.md) — zapis decyzji, nie do użytku.

---

## Czego się spodziewać (przeczytaj przed generowaniem)

Na jasnym tle **nie zadziała złota poświata** — a to ona niesie połowę efektu w wersji
ciemnej. Światło jest widoczne tylko na ciemnym tle. Dlatego ciężar wizualny przenosimy
na trzy inne rzeczy:

1. **Bryłę** — wyraźniejsze ścianki, mocniejsza geometria, czytelne krawędzie.
2. **Cień** — miękki, długi cień izometryczny buduje głębię zamiast blasku.
3. **Złoto jako materiał** — nasycony, matowy kolor przedmiotu, nie źródło światła.

Efekt będzie **spokojniejszy i bardziej „premium editorial"** niż ciemna wersja, która
czyta się jako „tech". Oba są dobre — to kwestia tego, czego chcesz dla marki.

Ryzyko odwrotne niż przy ciemnym: jasne grafiki mogą się **za bardzo wtopić** w białą
kartę i przestać być zauważalne. Dlatego tło grafiki to kremowy `#FAFAF8`, o ton
ciemniejszy od białej karty (`#FFFFFF`) — to daje delikatną, ale widoczną granicę.

---

## A. Style header — doklej do KAŻDEGO promptu

```
Isometric 3D illustration, 30-degree isometric angle, light warm off-white background
#FAFAF8, completely flat and even, no vignette. Objects rendered in soft matte cream
and pale warm grey (#FFFFFF to #E8E4DC) with clearly defined edges. Primary accent
color rich matte gold #C4992A used as solid object material, not as light source —
one or two elements in gold, everything else neutral. Soft long diffused drop shadows
below objects grounding them on the surface, shadows in warm grey, never black.
Bright even studio lighting from upper left. Clean minimal geometric shapes, generous
empty background space. Professional editorial illustration for a B2B consultancy —
restrained, elegant, not playful, not cartoonish. No glow, no neon, no dark background,
no text, no letters, no numbers, no logos, no brand marks anywhere in the image.
```

**Kluczowe różnice względem wersji ciemnej:**
- `no glow` — poświata na jasnym tle wygląda jak brud, nie jak światło
- `shadows in warm grey, never black` — czarny cień na kremowym tle jest brudny
- `gold as solid object material, not as light source` — złoto ma być farbą, nie lampą
- `one or two elements in gold` — na jasnym tle złoto szybko przytłacza; ma być akcentem

---

## B. Prompty tematyczne

Każdy = **temat poniżej + style header z sekcji A**.

### 1. `translatescorm` — platforma tłumaczeń ⭐ generuj jako pierwszą

```
A single solid gold stack of document layers at the center, from which thin clean lines
radiate outward to a wide arc of identical cream-colored document sheets, each standing
on a small base. The gold source stack is the only gold element; all copies are neutral
cream. Sense of one original becoming many versions.
```

⚠️ Wygeneruj **dwa razy**: `--ar 16:9` → `translatescorm.png`, oraz `--ar 8:3` (bardzo
szeroki kadr) → `translatescorm-wide.png`.

W poprzedniej turze wariant „wide" wyszedł w 16:9 i był słabszy — kompozycja skupiona
w środku z pustkami po bokach. **Jeśli i tym razem nie wyjdzie dobrze, po prostu go
pomiń** — użyjemy zwykłego 16:9 także dla karty flagship.

### 2. `meterbill` — rozliczanie energii ⭐ generuj jako drugą

```
A row of four cream-colored isometric utility meter devices on the left, each connected
by a thin gold line to a single small gold gateway box in the center. From the gateway,
neat cream document sheets fan out to the right in an orderly arrangement. Only the
gateway box and the connecting lines are gold.
```

### 3. `draft-generator` — generator kursów

```
Scattered tilted cream rectangles and thin ribbon shapes floating in disorder on the
left, flowing into a solid gold cube-shaped processing block in the center. On the right
they emerge as a neat aligned vertical stack of uniform cream modules. Only the central
cube is gold. Chaos entering, order leaving.
```

### 4. `ksiega-kancelaryjna` — księga kancelaryjna

```
A cream document sheet hovering above an isometric filing cabinet, with a soft gold
directional band leading from the sheet into one specific drawer that is slightly open
and gold-colored. All other drawers are neutral cream. Sense of automatic correct filing.
```

### 5. `konfigurator-wago` — konfigurator zestawu

```
Isometric modular cream blocks assembling into a compact bundle on the left, with gold
edge highlights where blocks connect. A clean gold arrow flows from the bundle to a small
cream cylinder database shape on the right. Only the connecting arrow and block edges
are gold.
```

### 6. `etykiety-dymo` — etykiety z Worda

```
An isometric cream document sheet with one narrow gold band highlighting a single line
on it. To the right, a compact cream label printer with a small blank label emerging from
its slot. Only three elements total, very minimal, lots of empty background.
```

### 7. `podcast-z-biuletynu` — podcast z biuletynu

```
An isometric cream envelope opening on the left, from which a document sheet unfolds and
transforms into two intertwining gold ribbon waves flowing to the right, converging into
a simple gold circle. The ribbons are the only gold elements. Sense of written content
becoming audio.
```

---

## C. Ustawienia techniczne

**16:9** (`--ar 16:9`), min. **1280 px** szerokości, PNG lub JPG.
Nazwa pliku = slug projektu, np. `meterbill.png`.

Wrzuć do **`assets-src/projects/`** (nie do `public/` — Vite kopiuje `public/` do
`dist/` w całości, więc oryginały po ~1 MB lądowałyby w produkcyjnym buildzie),
potem:

```bash
NODE_OPTIONS="--use-system-ca" npm run graphics
```

Skrypt zmniejszy do 1280 px i skonwertuje na WebP (~1 MB → ~20 KB), zapisując wynik
w `public/projects/`. Na koniec podepnij `image` i `imageAlt` w `src/data/projects.js`.

Osobny szeroki wariant dla karty flagship **nie jest potrzebny** — kadruje ona zwykłą
grafikę 16:9 do 8:3, a rendery mają dość zapasu pustego tła.

---

## D. Checklist — kiedy odrzucić generację

Poza standardowymi (tekst, logotypy, kompozycja przy krawędzi) — dla wariantu jasnego
dochodzą trzy specyficzne:

- [ ] **Tło nie jest równe** — gradient, winieta lub szare przyciemnienie w rogach.
      Musi być płaskie `#FAFAF8`, inaczej kafel odetnie się od karty brudną obwódką.
- [ ] **Za dużo złota** — jeśli złote jest wszystko, grafika staje się musztardowa.
      Ma być jeden, maksymalnie dwa złote elementy na neutralnym tle.
- [ ] **Czarne lub zimne cienie** — na kremowym tle wyglądają jak zabrudzenie.
      Cień ma być ciepły, szary, miękki.
- [ ] **Grafika ginie** — jeśli po wstawieniu w białą kartę nie widać, gdzie kończy się
      obrazek a zaczyna karta, potrzeba mocniejszych krawędzi lub głębszych cieni.
