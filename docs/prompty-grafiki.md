# Prompty do grafik projektów — WARIANT CIEMNY (odrzucony)

> ⚠️ **To NIE jest wariant użyty na stronie.** Obowiązujące prompty:
> [prompty-grafiki-jasne.md](prompty-grafiki-jasne.md).
>
> Ciemne rendery (granat + złota poświata) były pierwszym podejściem. Wyglądały dobrze
> same w sobie, ale jako ciemne kafle na białych kartach rozbijały jasny layout strony.
> Jasny wariant wtapia się w stronę i wygrał w porównaniu. Ten plik zostaje jako zapis
> decyzji — gdyby kiedyś powstała ciemna wersja strony, prompty są gotowe.

Gotowe prompty do wygenerowania 7 izometrycznych grafik do kart portfolio.
Generujesz w dowolnym narzędziu (Midjourney, DALL·E, ChatGPT, Sora, Ideogram…),
wrzucasz pliki do `assets-src/projects/`, uruchamiasz `npm run graphics`.

**Kolejność pracy:** najpierw wygeneruj TYLKO `translatescorm` i `meterbill`.
Obejrzymy je na żywo w karcie, skorygujemy prompt, dopiero potem pozostałe 5.
Inaczej ryzykujesz przegenerowanie siedmiu sztuk zamiast dwóch.

---

## A. Style header — doklej do KAŻDEGO promptu

To jest część gwarantująca, że siedem grafik wygląda jak jedna rodzina, a nie jak
siedem przypadkowych obrazków. Nie modyfikuj jej między projektami.

```
Isometric 3D illustration, 30-degree isometric angle, dark navy background with subtle
vertical gradient from #141B2E to #202A45. Primary accent color warm gold #C4992A with
soft golden glow; secondary accents in muted amber #D4AA3A. Clean minimal geometric
shapes, subtle depth shadows, thin glowing connection lines between elements.
Professional B2B software aesthetic — restrained, not playful, not cartoonish, no
neon cyberpunk. No text, no letters, no numbers, no logos, no brand marks, no UI labels
anywhere in the image. Centered composition with generous empty space around all edges.
```

**Dlaczego „no text, no letters, no numbers" jest krytyczne:** generatory produkują
bełkotliwe napisy udające angielski. Nic tak szybko nie zdradza AI-grafiki. Wszystkie
podpisy niesie strona — tytuł projektu, badge i stack stoją tuż pod obrazkiem.

**Dlaczego „no neon cyberpunk":** modele domyślnie dryfują w fiolet i neonowy cyan przy
haśle „isometric tech illustration". Twoja paleta to granat i złoto — ten zapis to blokuje.

---

## B. Prompty tematyczne

Każdy = **temat poniżej + style header z sekcji A**. Motywy wynikają z realnego
mechanizmu projektu (pole `how[]` w `src/data/projects.js`), nie są ozdobnikiem.

### 1. `translatescorm` — platforma tłumaczeń kursów ⭐ generuj jako pierwszą

```
A single glowing stack of document layers at the center, splitting and fanning out into
multiple identical translucent layers arranged in an arc, each layer a slightly different
shade — visualizing one source document becoming many language versions. A luminous golden
core at the center of the stack emits the transformation. Thin light beams connect the
source stack to the fanned-out copies.
```

⚠️ Tę jedną wygeneruj **dwa razy**: w 16:9 oraz w 8:3 (bardzo szeroka).
Karta tego projektu na stronie głównej zajmuje pełną szerokość siatki i potrzebuje
szerszego kadru. Nazwy plików: `translatescorm.png` i `translatescorm-wide.png`.

### 2. `meterbill` — rozliczanie energii ⭐ generuj jako drugą

```
A row of isometric utility meter devices on the left, each emitting a thin golden data
stream. The streams converge into a small glowing gateway box in the center, which then
emits organized sheets of paper documents fanning out to the right. Sense of flow from
scattered physical devices to clean automated output.
```

### 3. `draft-generator` — generator kursów e-learning

```
Scattered raw fragments on the left — tilted slide rectangles and audio waveform ribbons
floating in disorder — being drawn into a glowing golden processing core in the center.
On the right they emerge as a neat vertical stack of uniform aligned modules. Chaos
entering, order leaving.
```

### 4. `ksiega-kancelaryjna` — księga kancelaryjna AI

```
A single document sheet hovering and being scanned by a soft golden beam of light from
above. Below it, an isometric filing cabinet with several drawers, one drawer glowing
gold and slightly open — the document is being guided into exactly that drawer by a thin
curved light trail. Sense of automatic correct sorting.
```

### 5. `konfigurator-wago` — konfigurator zestawu

```
Isometric modular blocks being assembled into a compact product bundle on the left,
blocks snapping together with soft golden edge highlights. On the right, a glowing golden
arrow flows from the assembled bundle into a small stylized contact database cylinder.
Sense of self-service configuration turning into a captured contact.
```

### 6. `etykiety-dymo` — etykiety z Worda

```
An isometric document sheet with one small highlighted golden band across a line of it.
A single glowing golden click ripple above that band. To the right, a compact isometric
label printer with a small blank label sheet emerging from its slot, lit by golden glow.
Minimal, only three elements, lots of empty space.
```

### 7. `podcast-z-biuletynu` — podcast z biuletynu

```
An isometric envelope opening on the left, from which a document sheet unfolds and
transforms into two intertwining golden audio waveform ribbons flowing to the right.
The ribbons weave around each other — two distinct voices — and converge into a simple
glowing circular play button. Sense of written content becoming spoken audio.
```

---

## C. Ustawienia techniczne

| Parametr | Wartość |
|---|---|
| Proporcje | **16:9** (w Midjourney: `--ar 16:9`) |
| Wyjątek | `translatescorm` dodatkowo w **8:3** (`--ar 8:3`) |
| Szerokość | minimum **1280 px** (im więcej tym lepiej — skrypt zmniejszy) |
| Format | PNG lub JPG, bez znaczenia — skrypt konwertuje na WebP |
| Nazwa pliku | dokładnie `<slug>.png`, np. `meterbill.png`, `translatescorm-wide.png` |
| Katalog | `assets-src/projects/` (oryginały, poza gitem) |

Slugi do nazw plików: `translatescorm`, `translatescorm-wide`, `meterbill`,
`draft-generator`, `ksiega-kancelaryjna`, `konfigurator-wago`, `etykiety-dymo`,
`podcast-z-biuletynu`.

Po wrzuceniu plików:

```bash
NODE_OPTIONS="--use-system-ca" npm run graphics
```

Skrypt zmniejszy do 1280 px, skonwertuje na WebP (~60–70% lżejsze od PNG) i zapisze
gotowe pliki w `public/projects/`. Oryginały zostają lokalnie, nie idą do repo.

---

## D. Checklist — kiedy odrzucić generację

Odrzuć i generuj ponownie, jeśli:

- [ ] **Jakikolwiek tekst, litery lub cyfry** w obrazie — nawet drobne, nawet rozmyte.
      To jest powód odrzucenia numer jeden.
- [ ] **Logotypy** albo cokolwiek udającego znak firmowy.
- [ ] **Kolory poza paletą** — fiolet, neonowy cyan, róż. Ma być granat + złoto.
      Jeśli model uparcie dryfuje, dopisz na końcu promptu: `no purple, no cyan, no pink`.
- [ ] **Kompozycja dotyka krawędzi** — w karcie obrazek jest przycinany (`object-cover`),
      więc elementy przy brzegu znikną. Musi być zapas pustego tła dookoła.
- [ ] **Zbyt jasny lub zbyt kontrastowy środek** — pod obrazkiem stoi tytuł karty;
      grafika ma być tłem dla treści, nie konkurencją dla niej.
- [ ] **Zbyt dosłowne ikony** (ludziki, żarówki, chmurki z uśmiechem) — to ma wyglądać
      jak profesjonalna wizualizacja techniczna, nie clipart.

Nie musisz trafiać za pierwszym razem. Wygeneruj po 3–4 warianty na projekt i wybierz.
