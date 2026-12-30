// Dane realizacji. Każdy projekt zasila zarówno kartę (ui/ProjectCard.jsx) jak i
// dedykowaną podstronę /portfolio/:slug (pages/ProjectDetail.jsx).
//
// Pola karty:    badge, title, problem, results, stack, image?, imageAlt?
// Pola podstrony: tagline, overview, how[], features[], benefits[], solution, liveUrl?
//
// Etap prac:     status? (np. 'Beta', 'Prototyp') + statusNote?. Brak `status` = projekt
//                wdrożony / w codziennym użyciu; tylko takie liczy sekcja „O mnie".
// Kafelek na stronie głównej: home? = { order, name, task, before?, after? }. Projekt bez
//                `home` widać tylko na /portfolio. Wdrożone idą do siatki „Problemy, które już
//                rozwiązałem", projekty ze `status` do rzędu „Nad tym teraz pracuję".
//                Liczby w before/after muszą zgadzać się z `results`.
//                thumb? / crop? = kadr grafiki (object-position): miniatura na telefonie /
//                kafelek na komputerze.
//
// Treść opisów pochodzi z realnej dokumentacji projektów (README/CLAUDE.md), nie jest
// zmyślona. `results` używa par before→after albo pojedynczej wartości.
//
// Grafiki (image/imageAlt) są opcjonalne — projekt bez nich renderuje się normalnie,
// tylko bez obrazka. To izometryczne rendery 16:9 z public/projects/ (kremowe tło
// #FAFAF8, złoto jako materiał), generowane w AI wg promptów z
// docs/prompty-grafiki-jasne.md albo renderowane przez scripts/render-project-images.py i optymalizowane do WebP przez `npm run graphics`.
//
// Kafelki na stronie głównej używają lżejszych wersji na białym tle z
// public/projects/kafle/ (ten sam skrypt je generuje).

export const projects = [
  {
    slug: 'translatescorm',
    home: {
      order: 1,
      name: 'TranslateScorm',
      task: 'Tłumaczenie kursu e-learningowego na 8 języków',
      before: '1 700 zł',
      after: '100 zł',
    },
    title: 'TranslateScorm',
    category: 'SaaS',
    badge: 'Projekt własny · SaaS',
    tagline: 'Platforma tłumaczeń kursów e-learning z AI',
    flagship: true,
    liveUrl: 'https://translatescorm.com',
    image: '/projects/translatescorm.webp',
    imageAlt:
      'Grafika: złoty stos dokumentów, od którego rozchodzą się cienkie linie do wachlarza kilkunastu jasnych kopii — jeden kurs w wielu wersjach językowych',
    problem:
      'Tłumaczenie jednego kursu e-learningowego na 8 języków kosztowało 1700 zł i tygodnie pracy z zewnętrznymi tłumaczami.',
    solution:
      'Platforma SaaS która automatycznie dzieli kurs na segmenty, tłumaczy z pomocą AI i słownika branżowego, i eksportuje gotowy plik SCORM. System obsługuje projekty z podziałem ról (admin / tłumacz). Obsługuje 20 języków.',
    overview:
      'TranslateScorm to wielotenantowa aplikacja SaaS do tłumaczenia materiałów e-learningowych. Obsługuje pliki XLIFF (Articulate Storyline), prezentacje PPTX i napisy (SRT/VTT). Tłumaczenia wykonuje model Claude bezpośrednio z przeglądarki, z wykorzystaniem pamięci tłumaczeń i słownika terminologii branżowej — dzięki temu te same terminy są spójne w całym kursie i kolejnych projektach.',
    how: [
      'Wgrywasz plik kursu (XLIFF / PPTX / napisy) — aplikacja dzieli go na segmenty do tłumaczenia.',
      'AI tłumaczy segment po segmencie, korzystając ze słownika terminologii i pamięci wcześniejszych tłumaczeń.',
      'Zespół tłumaczy może przejrzeć i poprawić wynik w panelu (role admin / tłumacz).',
      'Eksportujesz gotowy plik z powrotem w oryginalnym formacie — gotowy do wgrania do LMS.',
    ],
    features: [
      'Obsługa 20 języków',
      'Słownik terminologii i pamięć tłumaczeń (spójność między kursami)',
      'Praca zespołowa z podziałem ról',
      'Rozliczenie kredytowe (1 kredyt = 1000 znaków)',
      'Eksport do oryginalnego formatu (SCORM/PPTX/napisy)',
    ],
    benefits: [
      'Koszt tłumaczenia kursu spada kilkunastokrotnie',
      'Tygodnie pracy skracają się do godzin',
      'Spójna terminologia bez ręcznej korekty',
    ],
    results: [
      { label: 'Koszt tłumaczenia kursu na 8 języków', before: '1 700 zł', after: '100 zł' },
      { label: 'Oszczędność', value: '17×' },
      { label: 'Obsługiwane języki', value: '20' },
    ],
    stack: ['Claude AI', 'Supabase', 'Vanilla JS'],
  },
  {
    slug: 'meterbill',
    home: {
      order: 2,
      name: 'MeterBill',
      task: 'Miesięczne rozliczenie energii w budynku',
      before: '8–12 godzin',
      after: 'kilka kliknięć',
      thumb: '58% 50%',
    },
    title: 'MeterBill — rozliczanie energii',
    category: 'SaaS',
    badge: 'Zarządcy budynków · SaaS',
    tagline: 'Automatyczne rozliczanie prądu między zarządcą a najemcami',
    flagship: false,
    image: '/projects/meterbill.webp',
    imageAlt:
      'Grafika: rząd liczników połączonych złotymi liniami ze złotym gatewayem, z którego wychodzą gotowe faktury',
    problem:
      'Zarządca budynku ręcznie spisywał odczyty liczników, liczył rozliczenie w Excelu i wystawiał faktury — 8–12 godzin pracy miesięcznie na każdy budynek.',
    solution:
      'SaaS który zastępuje ręczne odczyty M-Bus, Excel i wystawianie faktur. Lokalny gateway czyta podliczniki i wysyła odczyty do chmury, a system sam dzieli koszty, generuje faktury PDF i wysyła je najemcom.',
    overview:
      'MeterBill rozwiązuje problem zarządcy, który płaci jeden zbiorczy rachunek do dystrybutora energii, a w budynku ma podliczniki M-Bus na każdy lokal. Zamiast jeździć po odczyty, liczyć podział opłat stałych w Excelu i ręcznie wystawiać faktury, zarządca dostaje gotowe rozliczenie miesięczne. System jest wielotenantowy — obsługuje wiele organizacji i budynków.',
    how: [
      'Lokalny gateway (sterownik WAGO lub konwerter IP) odczytuje podliczniki M-Bus i wysyła odczyty do chmury przez HTTPS.',
      'Backend dzieli zużycie i opłaty stałe (moc, abonament, sieć) między najemców według taryf.',
      'System generuje faktury PDF i wysyła je mailem do każdego najemcy.',
      'Zarządca śledzi płatności w panelu; najemca widzi swoje rozliczenie przez bezpieczny link.',
    ],
    features: [
      'Gateway niezależny od producenta liczników (WAGO / RPi / konwerter IP)',
      'Silnik taryfowy dzielący opłaty stałe i zmienne',
      'Automatyczne faktury PDF + wysyłka mailem',
      'Panel zarządcy i osobny portal najemcy',
      'Architektura wielotenantowa (wiele budynków i organizacji)',
    ],
    benefits: [
      'Z 8–12 godzin pracy miesięcznie zostaje kilka kliknięć',
      'Koniec z błędami ręcznego przepisywania i liczenia w Excelu',
      'Przejrzysty, audytowalny podział kosztów dla najemców',
    ],
    results: [
      { label: 'Czas rozliczenia budynku', before: '8–12 h/mc', after: 'kilka kliknięć' },
      { label: 'Koszt ręcznej obsługi (4 budynki)', before: '~640–960 zł/mc', after: 'zautomatyzowane' },
    ],
    stack: ['FastAPI', 'Supabase', 'React', 'WAGO / M-Bus', 'Docker'],
  },
  {
    slug: 'draft-generator',
    title: 'Generator kursów e-learning',
    category: 'AI',
    badge: 'Zespół szkoleniowy · AI',
    tagline: 'Z surowych materiałów do gotowego draftu kursu w Rise 360',
    flagship: false,
    image: '/projects/draft-generator.webp',
    imageAlt:
      'Grafika: rozrzucone fragmenty materiałów wpadające do złotego sześcianu, z którego wychodzi równy stos uporządkowanych modułów',
    problem:
      'Tworzenie kursu e-learningowego w Articulate Rise 360 było ręcznym, kosztownym procesem — od surowych prezentacji i nagrań do gotowej treści zajmowało zespołowi dni pracy.',
    solution:
      'Aplikacja webowa która przyjmuje surowe materiały (PPTX, napisy SRT/VTT) i z pomocą AI generuje gotową treść kursu w podziale na bloki Rise 360, wraz z materiałami produkcyjnymi: scenariuszami screencastów i instrukcjami warsztatowymi.',
    overview:
      'Narzędzie zbudowane dla małego zespołu szkoleniowego produkującego kursy na platformę Moodle (ok. 5000 użytkowników, 9 języków, 7 krajów). Punkt wejścia to surowe materiały, punkt wyjścia to gotowy do montażu draft kursu. AI prowadzi też wywiad merytoryczny, a zewnętrzni recenzenci mogą komentować draft bez logowania, przez link.',
    how: [
      'Wgrywasz surowe materiały: prezentacje PPTX i napisy z nagrań (SRT/VTT).',
      'AI przeprowadza wywiad merytoryczny, żeby uzupełnić kontekst kursu.',
      'System generuje treść w podziale na bloki Rise 360 + scenariusze i instrukcje.',
      'Recenzenci komentują draft przez publiczny link; po akceptacji trafia do produkcji.',
    ],
    features: [
      'Parsowanie PPTX i napisów (SRT/VTT)',
      'Wywiad merytoryczny prowadzony przez AI (czat streaming)',
      'Treść w strukturze bloków Rise 360',
      'Publiczny review draftu bez logowania (link z tokenem)',
      'Edycja inline i komentarze recenzentów',
    ],
    benefits: [
      'Produkcja kursu skraca się z dni do godzin',
      'Spójna struktura każdego kursu',
      'Recenzja merytoryczna bez zakładania kont',
    ],
    results: [
      { label: 'Od materiałów do draftu kursu', before: 'dni pracy', after: 'godziny' },
    ],
    stack: ['Next.js', 'Claude AI', 'TypeScript', 'SQLite'],
  },
  {
    slug: 'ksiega-kancelaryjna',
    home: {
      order: 3,
      name: 'Księga kancelaryjna',
      task: 'Obsługa pisma z sądu',
      before: 'kilka minut',
      after: '1 kliknięcie',
      crop: '50% 12%',
    },
    title: 'Inteligentna księga kancelaryjna',
    category: 'AI',
    badge: 'Kancelaria prawna · AI',
    tagline: 'AI czyta pisma sądowe i sam proponuje gdzie zapisać plik',
    flagship: false,
    image: '/projects/ksiega-kancelaryjna.webp',
    imageAlt:
      'Grafika: dokument prowadzony złotą strzałką wprost do jednej, wysuniętej złotej szuflady w szafie kartotekowej',
    problem:
      'Każde pismo z sądu wymagało ręcznego przepisania danych (sygnatura, sąd, typ pisma) i ręcznego przeniesienia pliku do folderu sprawy.',
    solution:
      'Aplikacja która czyta skan pisma, automatycznie rozpoznaje sygnaturę sprawy, nazwę sądu i typ pisma, i proponuje radcy właściwy folder. Radca klika "Zatwierdź".',
    overview:
      'Rozwiązanie dla kancelarii prawnej, w której obsługa korespondencji sądowej była w całości ręczna. Aplikacja analizuje skan pisma, wydobywa kluczowe dane i dopasowuje je do istniejącej sprawy, zostawiając radcy jedynie decyzję zatwierdzającą — bez przepisywania i ręcznego porządkowania plików.',
    how: [
      'Wgrywasz lub skanujesz pismo z sądu.',
      'AI rozpoznaje treść: sygnaturę sprawy, nazwę sądu i typ pisma.',
      'System dopasowuje pismo do właściwej sprawy i proponuje folder docelowy.',
      'Radca klika „Zatwierdź" — plik trafia na miejsce, dane są zapisane.',
    ],
    features: [
      'OCR i rozumienie treści pism (Document Intelligence)',
      'Automatyczne wykrywanie sygnatury, sądu i typu pisma',
      'Dopasowanie do istniejącej sprawy',
      'Zatwierdzenie jednym kliknięciem',
    ],
    benefits: [
      'Obsługa pisma skraca się do jednego kliknięcia',
      'Brak błędów ręcznego przepisywania sygnatur',
      'Porządek w plikach spraw bez ręcznej pracy',
    ],
    results: [
      { label: 'Czas obsługi pisma', before: 'kilka minut', after: '1 kliknięcie' },
    ],
    stack: ['AI OCR', 'Python', 'Document Intelligence'],
  },
  {
    slug: 'konfigurator-wago',
    title: 'Konfigurator zestawu promocyjnego',
    category: 'Automatyzacja biurowa',
    badge: 'Sprzedaż B2B · Lead generation',
    tagline: 'Interaktywny konfigurator oferty, który zbiera leady do CRM',
    flagship: false,
    image: '/projects/konfigurator-wago.webp',
    imageAlt:
      'Grafika: moduły złożone w zestaw ze złotymi krawędziami, ze złotą strzałką prowadzącą do bazy kontaktów',
    problem:
      'Przygotowanie spersonalizowanej oferty promocyjnej dla klienta wymagało ręcznego składania zestawu i liczenia rabatów, a kontakt do zainteresowanego klienta często ginął.',
    solution:
      'Jednostronicowy konfigurator, który klient sam wypełnia — buduje zestaw w dwuetapowym koszyku z rabatami, widzi cenę na żywo, a na końcu jego dane trafiają prosto do formularza HubSpot jako lead.',
    overview:
      'Lekkie narzędzie sprzedażowe do osadzenia jako iframe na stronie lub wysłania klientowi jako link. Klient samodzielnie konfiguruje zestaw promocyjny modułów, system na bieżąco liczy cenę z rabatami (−50% / −25% w zależności od koszyka), a podsumowanie z danymi kontaktowymi przekazywane jest do HubSpot — handlowiec dostaje gotowy, skwalifikowany lead.',
    how: [
      'Klient otwiera konfigurator (link lub iframe na stronie).',
      'Składa zestaw w dwóch krokach — koszyk obowiązkowy i dodatkowy, z różnymi rabatami.',
      'Boczny panel pokazuje cenę i skład zestawu na żywo.',
      'Po wypełnieniu danych kontaktowych lead trafia automatycznie do HubSpot.',
    ],
    features: [
      'Dwuetapowy koszyk z automatycznymi rabatami',
      'Podsumowanie ceny na żywo (desktop i mobile)',
      'Integracja z HubSpot (lead prosto do CRM)',
      'Bez zależności i builda — jeden plik do osadzenia',
      'Responsywny, gotowy do iframe',
    ],
    benefits: [
      'Klient sam konfiguruje ofertę — zero pracy handlowca po stronie wyceny',
      'Każde zainteresowanie zamienia się w lead w CRM',
      'Spójne, bezbłędne liczenie rabatów',
    ],
    results: [
      { label: 'Wycena zestawu', before: 'ręcznie', after: 'samoobsługa klienta' },
      { label: 'Kontakt zainteresowanego', before: 'gubił się', after: 'lead w HubSpot' },
    ],
    stack: ['JavaScript', 'HubSpot', 'HTML/CSS'],
  },
  {
    slug: 'etykiety-dymo',
    home: {
      order: 5,
      name: 'Etykiety jednym kliknięciem',
      task: 'Wydruk etykiety prosto z pisma w Wordzie',
      before: 'kilka minut',
      after: '1 sekunda',
      thumb: '82% 50%',
    },
    title: 'Drukowanie etykiet jednym kliknięciem',
    category: 'Automatyzacja biurowa',
    badge: 'Kancelaria prawna · Word Add-in',
    tagline: 'Zaznacz adres w Wordzie, kliknij raz — etykieta gotowa',
    flagship: false,
    image: '/projects/etykiety-dymo.webp',
    imageAlt:
      'Grafika: dokument z jedną linią podświetloną na złoto, obok drukarka wysuwająca gotową etykietę',
    problem:
      'Wydrukowanie etykiety wysyłkowej wymagało otwarcia osobnego programu DYMO, ręcznego wpisania adresu z pisma i wybrania drukarki.',
    solution:
      'Przycisk bezpośrednio w Microsoft Word. Radca zaznacza adres w dokumencie i klika raz — etykieta DYMO drukuje się automatycznie bez otwierania czegokolwiek.',
    overview:
      'Mała automatyzacja o dużym wpływie na codzienną pracę kancelarii. Zamiast przełączać się między Wordem a osobnym programem DYMO i ręcznie przepisywać adres, radca zaznacza go w dokumencie i drukuje etykietę jednym kliknięciem — bezpośrednio z poziomu edytora.',
    how: [
      'Radca zaznacza adres w dokumencie Word.',
      'Klika przycisk dodany do wstążki Worda.',
      'Add-in przekazuje adres do drukarki DYMO.',
      'Etykieta drukuje się — bez otwierania żadnego dodatkowego programu.',
    ],
    features: [
      'Przycisk wbudowany we wstążkę Microsoft Word',
      'Druk z zaznaczonego tekstu, bez przepisywania',
      'Bezpośrednia integracja z drukarką DYMO',
      'Zero przełączania między programami',
    ],
    benefits: [
      'Druk etykiety skraca się z minut do sekundy',
      'Brak błędów przepisywania adresu',
      'Praca bez wychodzenia z Worda',
    ],
    results: [
      { label: 'Czas drukowania etykiety', before: 'kilka minut', after: '1 sekunda' },
    ],
    stack: ['VBA', 'Word Add-in', 'DYMO SDK'],
  },
  {
    slug: 'podcast-z-biuletynu',
    title: 'Podcast z biuletynu technicznego',
    category: 'AI',
    badge: 'Komunikacja B2B · AI + synteza mowy',
    tagline: 'Mailowy biuletyn zamienia się w gotowy do publikacji odcinek podcastu',
    flagship: false,
    image: '/projects/podcast-z-biuletynu.webp',
    imageAlt:
      'Grafika: koperta, z której wysuwa się dokument przechodzący w dwie splecione złote wstęgi zakończone przyciskiem odtwarzania',
    problem:
      'Techniczny biuletyn rozsyłany mailem czytała garstka odbiorców, a przygotowanie z niego odcinka podcastu wymagało napisania scenariusza i zebrania dwóch lektorów na nagranie.',
    solution:
      'Automatyzacja, która zamienia mailowy biuletyn w odcinek podcastu: przepisuje listę newsów na rozmowę dwóch prowadzących i generuje gotowy plik audio dwoma syntetycznymi głosami, pilnując wierności faktom.',
    overview:
      'Ten sam biuletyn, który wcześniej lądował w mailu, staje się odcinkiem podcastu do odsłuchania w drodze. Narzędzie przepisuje suchą listę ogłoszeń na naprzemienny dialog dwóch prowadzących — z zapowiedzią tematów, przejściami i krótkimi reakcjami — a następnie czyta go dwoma syntetycznymi głosami i składa w jeden plik MP3. Zasady redakcyjne są zapisane raz i egzekwowane przy każdym odcinku, więc kolejne wydania brzmią spójnie.',
    how: [
      'Wrzucasz plik biuletynu — narzędzie wyciąga z niego listę tematów.',
      'Każdy temat zostaje przepisany na krótkie, naprzemienne kwestie dwóch prowadzących.',
      'Automatyczna kontrola sprawdza, czy żaden fakt nie zniknął i czy kwestie trafiły do właściwego głosu.',
      'Powstaje scenariusz w Wordzie, a na życzenie od razu gotowy plik MP3.',
    ],
    features: [
      'Dialog dwóch prowadzących zamiast czytanej listy',
      'Zasady redakcyjne pilnowane automatycznie przy każdym odcinku',
      'Wierność źródłu — ceny, numery i daty przepisywane bez zmian',
      'Scenariusz do nagrania i wersja audio z jednego materiału',
      'Długie odcinki dzielone i sklejane automatycznie',
    ],
    benefits: [
      'Ta sama treść dociera też do tych, którzy nie czytają maili',
      'Nowy odcinek bez pisania scenariusza i bez sesji nagraniowej',
      'Każde wydanie brzmi tak samo spójnie',
    ],
    results: [
      { label: 'Scenariusz odcinka', before: 'pisany ręcznie', after: 'gotowy z biuletynu' },
      { label: 'Nagranie', before: 'sesja z lektorami', after: 'plik MP3 z syntezy' },
      { label: 'Format treści', before: 'tylko mail', after: 'mail + podcast' },
    ],
    stack: ['Claude AI', 'ElevenLabs', 'Node.js', 'Python'],
  },
  {
    slug: 'bajkomowka',
    home: {
      order: 8,
      name: 'Bajkomówka',
      task: 'Bajka na dobranoc głosem rodzica',
      thumb: '12% 50%',
    },
    title: 'Bajkomówka',
    category: 'SaaS',
    badge: 'Projekt własny · Aplikacja + AI',
    status: 'Beta',
    statusNote:
      'Aplikacja działa i testują ją pierwsze zaproszone rodziny. Płatności pracują jeszcze w trybie testowym.',
    tagline: 'Bajki na dobranoc czytane głosem rodzica',
    flagship: false,
    image: '/projects/bajkomowka.webp',
    imageAlt:
      'Grafika: mikrofon, od którego biegnie złota fala dźwięku do otwartej książki ze złotym księżycem i gwiazdami',
    problem:
      'Dziecko chce bajki na dobranoc głosem mamy lub taty także wtedy, gdy rodzic jest w delegacji, na nocnej zmianie albo po prostu nie ma już siły czytać.',
    solution:
      'Aplikacja na telefon, w której rodzic raz nagrywa swój głos, a potem dziecko słucha nim czytanych bajek: gotowych z biblioteki, wymyślonych przez AI albo wklejonych.',
    overview:
      'Rodzic czyta do telefonu przez około dwie minuty i na tej podstawie powstaje kopia jego głosu. Od tej chwili aplikacja czyta nim klasyczne bajki i legendy, własne teksty rodzica albo historie napisane przez AI na zamówienie, na przykład o pierwszym dniu w żłobku. Tekst jest dopasowany do wieku dziecka i sprawdzany pod kątem bezpieczeństwa treści, a nagranie kończy się wyciszeniem i spokojną melodią. To kompletny produkt: konta, portfel, płatności, kolejka nagrań, kontrola kosztów i usuwanie danych na żądanie.',
    how: [
      'Rodzic nagrywa w telefonie próbkę głosu, a samouczek prowadzi go krok po kroku.',
      'Wybiera bajkę z biblioteki, wkleja własny tekst albo opisuje w kilku słowach, o czym ma być nowa historia.',
      'Widzi cenę przed zamówieniem. Serwer nagrywa bajkę jego głosem i dodaje melodię na koniec.',
      'Wieczorem układa kolejkę bajek, ustawia wyłącznik czasowy i odkłada telefon.',
    ],
    features: [
      'Kopia głosu rodzica z krótkiej próbki, do czterech głosów na koncie',
      'Bajki pisane przez AI według zasad dla pięciu grup wiekowych',
      'Portfel z doładowaniem przez Stripe i automatyczne zwroty za nieudane nagranie',
      'Kolejka na wieczór, odtwarzanie losowe i wyłącznik czasowy',
      'Usunięcie głosu albo całego konta jednym przyciskiem',
      'Codzienny raport zużycia i ostrzeżenia, zanim skończy się limit usług AI',
    ],
    benefits: [
      'Dziecko zasypia przy znajomym głosie, nawet gdy rodzica nie ma w domu',
      'Koszt każdego nagrania jest znany z góry, dla rodzica i dla właściciela aplikacji',
      'Działa w przeglądarce telefonu, bez instalowania ze sklepu',
    ],
    results: [
      { label: 'Próbka potrzebna do kopii głosu', value: 'ok. 2 minuty' },
      { label: 'Głosy na jednym koncie', value: 'do 4' },
      { label: 'Testy automatyczne', value: 'ponad 1 200' },
    ],
    stack: ['Claude AI', 'ElevenLabs', 'React (PWA)', 'Python', 'Supabase', 'Stripe'],
  },
  {
    slug: 'multiplatform',
    home: {
      order: 6,
      name: 'Multiplatform',
      task: 'Zapisy, kursy, egzaminy i certyfikaty w jednym miejscu',
    },
    title: 'Multiplatform — platforma szkoleniowa',
    category: 'SaaS',
    badge: 'Firmy szkoleniowe · SaaS',
    status: 'Wersja demonstracyjna',
    statusNote:
      'Platforma działa na serwerze demonstracyjnym z danymi przykładowymi i czeka na pierwszego klienta. Nazwa jest robocza.',
    tagline: 'Szkolenia terminowe, kursy online, egzaminy i certyfikaty w jednym miejscu',
    flagship: false,
    image: '/projects/multiplatform.webp',
    imageAlt:
      'Grafika: złota platforma z czterema modułami — kalendarzem, kursem wideo, egzaminem i certyfikatem — połączona liniami z czterema organizacjami',
    problem:
      'Firma szkoleniowa prowadzi zapisy w formularzu, listy obecności w Excelu, kursy w Moodle, a certyfikaty i płatności jeszcze gdzie indziej. Te same dane przepisuje kilka razy.',
    solution:
      'Platforma, która prowadzi uczestnika od zapisu i płatności, przez szkolenie lub kurs online, po egzamin i certyfikat. Każda organizacja ma własny adres, wygląd i zestaw modułów.',
    overview:
      'Multiplatform łączy dwa światy, które zwykle żyją w osobnych narzędziach: szkolenia w konkretnych terminach oraz kursy online do samodzielnego przejścia. Jedna instalacja obsługuje wiele organizacji, a ich dane są rozdzielone na poziomie bazy, co przy każdej zmianie sprawdzają testy automatyczne. Moduły włącza się osobno dla każdego klienta, więc organizator szkoleń stacjonarnych nie widzi funkcji, których nie potrzebuje.',
    how: [
      'Kreator zakłada nową organizację: adres, kolory, logo, moduły i pierwszego administratora.',
      'Administrator publikuje szkolenia z terminami i limitem miejsc albo wgrywa gotowy kurs SCORM.',
      'Uczestnik zapisuje się, płaci online i dostaje przypomnienia. Zwolnione miejsce trafia do osoby z listy oczekujących.',
      'Po zaliczeniu szkolenia lub egzaminu system sam wystawia certyfikat z kodem QR do weryfikacji.',
    ],
    features: [
      'Terminy, zapisy, listy oczekujących i listy obecności',
      'Kursy SCORM 1.2 i 2004 z zapamiętywaniem postępu',
      'Egzaminy z banku pytań, ankiety i raporty z eksportem do Excela',
      'Certyfikaty PDF z publiczną weryfikacją',
      'Płatności przez Stripe i faktury przez Fakturownię',
      'Własna domena klienta i strona z katalogiem szkoleń',
      'Interfejs po polsku i angielsku',
    ],
    benefits: [
      'Dane uczestnika wpisuje się raz, od zapisu po certyfikat',
      'Uczestnik widzi markę organizatora, a nie dostawcy platformy',
      'Organizacja korzysta tylko z tych modułów, których potrzebuje',
    ],
    results: [
      { label: 'Moduły włączane osobno', value: 'szkolenia, kursy, egzaminy, ankiety, certyfikaty' },
      { label: 'Formaty kursów', value: 'SCORM 1.2 i 2004' },
      { label: 'Udokumentowane decyzje techniczne', value: 'ponad 60' },
    ],
    stack: ['FastAPI', 'PostgreSQL', 'React', 'Docker', 'Stripe', 'SCORM'],
  },
  {
    slug: 'studio-kursow',
    home: {
      order: 4,
      name: 'Studio kursów wideo',
      task: 'Lektor, montaż i instrukcja z jednego scenariusza',
      after: '36 gotowych filmów',
    },
    title: 'Studio kursów wideo',
    category: 'AI',
    badge: 'Szkolenia techniczne · AI + wideo',
    tagline: 'Tutoriale z lektorem, napisami i dokumentacją z jednego scenariusza',
    flagship: false,
    image: '/projects/studio-kursow.webp',
    imageAlt:
      'Grafika: sterownik przemysłowy połączony złotą linią z ekranem odtwarzającym film, a dalej z rzędem kart dokumentacji',
    problem:
      'Kurs wideo o oprogramowaniu to nagrywanie ekranu, lektor, montaż, napisy i instrukcja, każde w innym narzędziu. Jedna zmiana w tekście oznacza powtórkę kilku etapów.',
    solution:
      'Zestaw narzędzi, który ze scenariusza tworzy cały kurs: sam steruje programem na ekranie, nagrywa go, dodaje lektora, montuje film i składa dokumentację krok po kroku.',
    overview:
      'Studio powstało przy produkcji kursu wizualizacji WAGO PLC Visu na prawdziwym sterowniku. Najpierw powstaje głos lektora, a potem nagranie ekranu dopasowane do długości każdego zdania, dlatego obraz i słowa idą równo. Sprawdzone narzędzia i zasady zostały wydzielone do wspólnego warsztatu i służą teraz do kolejnego tematu: serii krótkich filmów o panelu WWW sterowników WAGO (WBM), z których każdy odpowiada na jedno pytanie integratora.',
    how: [
      'Powstaje lista ujęć: co widać na ekranie i co w tej chwili mówi lektor. Ekspert ją zatwierdza.',
      'Syntezator czyta tekst, a automat sprawdza wymowę, zamieniając nagranie z powrotem na tekst.',
      'Skrypt wykonuje kroki w przeglądarce lub programie i nagrywa ekran w tempie lektora.',
      'Montaż, kontrola jakości, napisy, rozdziały i dokumentacja ze zrzutami powstają z tych samych danych.',
    ],
    features: [
      'Automatyczne nagrywanie przeglądarki, programów Windows i slajdów',
      'Polski lektor z syntezy mowy z kontrolą wymowy',
      'Napisy i rozdziały do każdego filmu',
      'Dokumentacja DOCX i PDF ze zrzutami z nagrań',
      'Maskowanie wrażliwych danych na ekranie',
      'Zabezpieczenia: na sterowniku przechodzą tylko zatwierdzone zmiany',
    ],
    benefits: [
      'Poprawka zdania zwykle nie wymaga ponownego nagrywania ekranu',
      'Wszystkie filmy mają ten sam głos, tempo i poziom',
      'Ekspert zajmuje się treścią, a nie montażem',
    ],
    results: [
      { label: 'Zmontowane filmy', value: '36 (dwa kursy)' },
      { label: 'Łączny czas filmów', value: 'ponad 100 minut' },
      { label: 'Dokumentacja kursu PLC Visu', value: '429 stron' },
    ],
    stack: ['Claude AI', 'ElevenLabs', 'Playwright', 'Python', 'FFmpeg', 'CODESYS'],
  },
  {
    slug: 'klientai',
    home: {
      order: 7,
      name: 'KlientAI',
      task: 'Trening trudnych rozmów z klientem granym przez AI',
      thumb: '44% 50%',
    },
    title: 'KlientAI — trener rozmów handlowych',
    category: 'AI',
    badge: 'Sprzedaż B2B · Agent głosowy',
    status: 'Pilotaż',
    statusNote:
      'Projekt w fazie pilotażu. Platforma dla kolejnych firm jest zaprojektowana i wchodzi w etap budowy, więc opis pokazuje jej docelowe działanie.',
    tagline: 'Handlowiec ćwiczy trudną rozmowę z wirtualnym klientem, zanim trafi do prawdziwego',
    flagship: false,
    image: '/projects/klientai.webp',
    imageAlt:
      'Grafika: dwa dymki rozmowy z falą dźwięku, jasny i złoty, a obok karta oceny ze złotymi paskami wyników',
    problem:
      'Handlowcy uczą się trudnych rozmów na prawdziwych klientach. Odgrywanie scenek zajmuje czas trenera, a jego ocena zależy od dnia i od osoby.',
    solution:
      'Trener rozmów, w którym handlowiec rozmawia głosowo z klientem AI, a zaraz potem dostaje raport: co wyszło, co poprawić i jakie zdanie powiedzieć następnym razem.',
    overview:
      'KlientAI jest przeznaczony dla firm ze sprzedażą doradczą B2B. Wirtualny klient ma swoją sytuację, obiekcje i pytania techniczne przygotowane na podstawie materiałów firmy. Każdą rozmowę ocenia ta sama, wersjonowana lista kryteriów, dzięki czemu wyniki kolejnych prób da się porównać. Raport z treningu widzi tylko handlowiec, a szef zespołu dostaje wyniki zbiorcze. System nie ocenia tonu głosu ani emocji.',
    how: [
      'Firma przekazuje materiały o produkcie, a AI przygotowuje z nich szkic scenariusza ze wskazaniem źródeł.',
      'Ekspert z firmy sprawdza fakty i zatwierdza scenariusz.',
      'Handlowiec otwiera osobisty link i prowadzi rozmowę głosową z wirtualnym klientem.',
      'Po rozmowie dostaje ocenę, dwie mocne strony, dwie rzeczy do poprawy i zadanie na kolejną próbę.',
    ],
    features: [
      'Rozmowa głosowa w przeglądarce, bez instalacji',
      'Ocena według stałych kryteriów, z cytatami z rozmowy',
      'Scenariusze z materiałów firmy, zatwierdzane przez człowieka',
      'Osobny tryb treningu i egzaminu',
      'Raport końcowy dla zarządu',
      'Bez zapisywania nagrań audio',
    ],
    benefits: [
      'Błędy zdarzają się na treningu, a nie u klienta',
      'Każdy handlowiec jest oceniany według tych samych zasad',
      'Szef zespołu widzi, nad czym pracować, bez podsłuchiwania ćwiczeń',
    ],
    results: [
      { label: 'Raport po rozmowie', value: 'cel: do ok. 3 minut' },
      { label: 'Długość rozmowy', value: 'do 15 minut' },
      { label: 'Planowany pilotaż w firmie', value: '8–10 osób, 4–6 tygodni' },
    ],
    stack: ['Claude AI', 'ElevenLabs Agents', 'TypeScript', 'React', 'Supabase'],
  },
  {
    slug: 'lampa-zar',
    home: {
      order: 9,
      name: 'Lampa „Żar”',
      task: 'Własny sterownik LED z jednym pokrętłem',
      crop: '50% 40%',
    },
    title: 'Lampa „Żar” — sterownik oświetlenia',
    category: 'IoT i elektronika',
    badge: 'Projekt własny · Elektronika',
    status: 'Prototyp',
    statusNote:
      'Oprogramowanie powstało na płytce rozwojowej. Własna płytka i obudowa mają komplet plików produkcyjnych do zamówienia.',
    tagline: 'Od schematu, przez płytkę i obudowę, po sterowanie głosem',
    flagship: false,
    image: '/projects/lampa-zar.webp',
    imageAlt:
      'Grafika: rozłożona na warstwy obudowa sterownika ze złotą płytką elektroniki, połączona przewodem ze zwojem taśmy LED',
    problem:
      'Gotowe sterowniki taśm LED są zwykle za duże, żeby ukryć je w meblu, albo zmuszają do sięgania po telefon, gdy chcesz tylko przyciemnić światło.',
    solution:
      'Miniaturowy sterownik taśmy LED z regulacją jasności i barwy światła. Działa z pokrętła, przez Wi-Fi i głosem przez Alexę, a mieści się w obudowie do przykręcenia w meblu.',
    overview:
      'Lampa „Żar” to projekt sprzętowy przeprowadzony od pomysłu do plików produkcyjnych: schemat, dwuwarstwowa płytka z modułem ESP32-C6, lista elementów dla fabryki, obudowa do druku 3D i oprogramowanie. Prototypem steruje się jednym pokrętłem: kliknięcie włącza światło, obrót zmienia jasność, a obrót z wciśnięciem barwę od ciepłej do zimnej. Kolejne wersje programu wgrywa się przez Wi-Fi, bez rozkręcania mebla.',
    how: [
      'Prototyp na płytce rozwojowej sprawdza sterowanie światłem i obsługę jednym pokrętłem.',
      'Układ trafia na własną płytkę z zabezpieczeniami, przygotowaną do automatycznego montażu.',
      'Obudowa powstaje z wymiarów płytki: zatrzaski, okienka do złączy i uszy do przykręcenia.',
      'Po montażu przewody wpina się w złączki sprężynowe, a aktualizacje idą przez Wi-Fi.',
    ],
    features: [
      'Płynna regulacja jasności i barwy światła',
      'Jedno pokrętło do wszystkiego, bez aplikacji',
      'Sterowanie głosem przez Alexę',
      'Zasilanie 12–24 V i złączki WAGO',
      'Obudowa na zatrzaski, bez kleju',
      'Aktualizacje oprogramowania przez Wi-Fi',
    ],
    benefits: [
      'Światłem steruje się ręką, a telefon i głos są dodatkiem',
      'Sterownik znika w meblu',
      'Elektronika, obudowa i program pasują do siebie, bo powstały razem',
    ],
    results: [
      { label: 'Wymiary płytki', value: '31,5 × 34 mm' },
      { label: 'Zakres barwy światła', value: '2700–6500 K' },
      { label: 'Zasilanie', value: '12–24 V' },
    ],
    stack: ['ESP32', 'C++', 'ESPHome', 'EasyEDA', 'Druk 3D'],
  },
]

export const categories = ['Wszystkie', 'SaaS', 'AI', 'Automatyzacja biurowa', 'IoT i elektronika']
