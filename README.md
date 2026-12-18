# JPC Championship Series · strona sezonu

Statyczna strona (GitHub Pages) z aktualną rotacją, punktacją bloków i zasadami.
Czyste ES modules, bez kroku budowania i bez zależności (poza Google Fonts).
Kod jest po angielsku, teksty widoczne na stronie są po polsku w `src/locale/pl.js`.

## Struktura

```
index.html                 punkt wejścia (ładuje styles/main.css i src/main.js)
.nojekyll                  wyłącza Jekylla na GitHub Pages
data/                      DANE – tylko te pliki edytujesz na co dzień
  season.json              sezon: tytuł, format, punktacja, gracze, zasady, lista bloków
  blocks/<id>.json         jeden plik na blok: nazwa, aktualny dodatek, dodatki z logo i meczami
img/logos/                 (opcjonalnie) lokalne pliki z logo dodatków
styles/                    CSS według poziomów atomic design
  tokens.css               kolory, fonty, promienie (motyw)
  base.css · atoms.css · molecules.css · organisms.css · templates.css
  main.css                 importuje wszystko w kolejności
src/
  main.js                  start: wczytuje dane, renderuje stronę i włącza automatyczne odświeżanie
  locale/pl.js             wszystkie polskie teksty interfejsu
  lib/                     html.js (szablony z auto-escape), data.js (ładowanie i składanie JSON),
                           validate.js (wykrywanie pomyłek), scoring.js (punktacja),
                           liveReload.js (automatyczne odświeżanie danych)
  components/
    atoms/                 PokeBall, BadgeDot, Rank, Avatar, StatusPill, Score, ProgressBar, Button, DiffValue
    molecules/             RotationSlot, SectionHead, TabButton, ExpansionItem, MatchRow, StandingsRow, ViewHead, RuleCard
    organisms/             RotationNav, Hero, BlockTabs, BlockPanel, ExpansionList, StandingsTable, MatchList, RulesGrid, SiteFooter
    templates/             PageLayout
  pages/                   HomePage (łączy dane z organizmami i podpina zachowania)
```

Zasada zależności: atom importuje tylko `lib/html.js`, molekuła atomy, organizm molekuły i atomy,
szablon nie zna danych, a strona (`pages/`) łączy dane z komponentami.
Komponent to funkcja `(props) => html\`...\``, a zachowanie organizmu jest w osobnej funkcji `bind…`.

## Aktualizacja danych

### `data/season.json`
- `season`, `title`, `description`, `footer` – teksty nagłówka i stopki.
- `format` (`"BO3"`) – format meczu.
- `placementPoints` (domyślnie `[4, 3, 2, 1, 0]`) – punkty do bloku za 1., 2., 3.… miejsce w dodatku.
- `compensationPacks` (domyślnie `[0, 2, 4, 6, 8]`) – handicap (compensation) packi za 1., 2., 3.… miejsce w dodatku.
  Kolumna „Paczki” jest tylko w tabeli dodatku. Przy wspólnym miejscu każdy dostaje paczki za to miejsce.
  Stare pole `scoring` nie jest już używane i można je usunąć.
- `box` (`{ "cards": 100, "packs": 36 }`) – ile paczek otwiera się w dodatku: tyle kart w secie = cały box,
  mniej kart = proporcjonalnie mniej paczek, zaokrąglone w górę (np. 66 kart → 24 paczki).
- `visibleExpansions` (8) – ile dodatków mieści się naraz w rotacji na górze i jak wysoka jest co najmniej lista dodatków.
  Blok może mieć dowolnie dużo dodatków: przy większej liczbie rotacja dostaje strzałki w lewo/prawo, a lista się wydłuża.
- `players` – lista wszystkich graczy sezonu. Imiona muszą się zgadzać z tymi w pojedynkach.
  W bloku grają ci gracze, których pary są wpisane w pliku bloku. Nowy gracz dołącza od kolejnego bloku:
  dopisz go tutaj i wpisz jego pary tylko w nowym bloku, a starsze bloki zostaną bez zmian.
- `blocks` – lista plików bloków w kolejności zakładek, np. `["block-1", "block-2"]`.
- `rules` – zasady jako jeden dokument:
  - `intro` – wstęp (tekst albo lista akapitów),
  - `sections` – działy (np. Blok, Dodatek, Dodatkowe zasady): `title` oraz `items`,
  - każdy podpunkt w `items` ma `title` oraz `text` (akapit) i/lub `points` (lista punktów). Numeracja (01, 1.1…) robi się sama.

### `data/blocks/block-1.json`
```json
{
  "name": "Blok 1",
  "current": "Fossil",
  "rerolls": { "Darek": 3, "Czesiu": 2, "Gibi": 3, "Rudy": 1, "Marcin": 3 },
  "expansions": [
    {
      "name": "Base Set",
      "logo": "img/logos/base-set-1.png",
      "matches": [
        ["Darek",  "Czesiu", "2:1"],
        ["Darek",  "Gibi",   ""],
        ...
      ]
    },
    { "name": "Fossil", "logo": "img/logos/fossil.png", "matches": [] }
  ]
}
```
- `expansions` – dodatki w kolejności (dowolna liczba).
- `cards` w dodatku – liczba kart w secie (wszystkie karty, które mogą wypaść z paczek: główne, secret rare, Shiny Vault itp.; wg Bulbapedii).
  Pod nazwą dodatku na liście widać np. „66 kart · 24 paczki”.
- `"core": true` w dodatku – dodatek jest już w kartach core bloku: nie ma meczów (pole `matches` można pominąć),
  nie liczy się do punktacji, nie da się w niego kliknąć, a zamiast „Rozegrany”/„Aktualny” ma status „Core”.
  Przykład: `{ "name": "Jungle", "logo": "img/logos/jungle.png", "core": true }`.
- `rerolls` – ile re-rolli **zostało** każdemu graczowi w tym bloku (wpisujesz ręcznie; na start 1 re-roll na każde 3 dodatki bez Core, zaokrąglone w dół, np. 6 dodatków = 2).
  Widać je w kolumnie „Re-rolle” w punktacji bloku. Bez tego pola kolumna się nie pokazuje.
- `current` – **nazwa** dodatku, który właśnie trwa. Dodatki przed nim są „rozegrane”, po nim „wkrótce”.
  Żeby przejść do kolejnego dodatku, zmieniasz tylko to pole.
  `null` = brak trwającego dodatku: dodatki z kompletem wyników są „rozegrane”, reszta „wkrótce”.
  Gdy `current` jest `null` i **wszystkie** wyniki są wpisane (albo dopiszesz `"finished": true`),
  blok jest **zamknięty**: punktacja pokazuje „Blok zamknięty” i zwycięzcę (przy remisie wszystkich z 1. miejsca).
- `logo` – pełny URL albo plik w `img/logos/`. Puste = ikona Poké Balla.
  Logo z pokesymbols: `https://pokesymbols.com/images/tcg/sets/logos/<końcówka adresu strony dodatku>.png`.
- `matches` – wszystkie pary są już wpisane, wynik uzupełniasz w trzecim polu: `"2:1"`
  (pierwsza liczba to pierwszy gracz w linijce). Pusty wynik `""` = mecz „Do rozegrania”.
  Jeśli dojdzie nowy gracz, brakujące pary i tak pokażą się na stronie jako „Do rozegrania” – dopisz je, gdy będą wyniki.

- `tiebreakers` – dogrywki przy remisie, ten sam format co `matches`, np. `["Darek", "Gibi", "2:1"]`.
  Wpisujesz je tylko wtedy, gdy są potrzebne. Wygrane dogrywki rozstrzygają remis w „Wyniku dodatku”
  (nie liczą się jako zwycięstwa w dodatku). Na stronie pokazują się w sekcji „Dogrywki”.
  To samo pole `tiebreakers` na poziomie bloku (obok `rerolls`) rozstrzyga remis w punktacji bloku.

**Nowy blok:** skopiuj `block-2.json` jako np. `block-3.json`, wypełnij i dopisz `"block-3"` do `blocks` w `season.json`.

### Rotacja (pasek u góry)
Pasek pokazuje dodatki **aktualnego bloku** (tego, w którym jest `current`; jeśli żaden blok nie trwa –
ostatniego, w którym coś rozegrano), z ich nazwami i logo. Aktualny dodatek jest podświetlony. Do 8 dodatków pasek pokazuje tylko tyle miejsc, ile dodatków ma blok, wyśrodkowanych;
przy większej liczbie pojawiają się strzałki do przewijania, a na start widać aktualny dodatek. Tego samego bloku zakładka otwiera się na starcie.

### Punktacja
1. **Dodatek:** gdy wszystkie mecze dodatku mają wynik, nad listą meczów pojawia się „Wynik dodatku” –
   miejsca graczy i punkty za miejsce (domyślnie 4 / 3 / 2 / 1 / 0).
   Liczą się tylko zwycięstwa (2:0 i 2:1 to po jednym zwycięstwie). Przy równej liczbie zwycięstw decydują
   wygrane dogrywki (`tiebreakers`); jeśli ich nie ma, gracze dzielą miejsce i dostają punkty za to miejsce.
2. **Blok:** suma punktów za miejsca ze wszystkich skończonych dodatków bloku.
   Przy równej liczbie punktów gracze grają dogrywkę: wpisz ją w pliku bloku jako `"tiebreakers"`
   (ten sam format co w dodatku, np. `"tiebreakers": [["Darek", "Gibi", "2:1"]]`). Wygrane dogrywki ustalają kolejność
   i zwycięzcę bloku; dopóki ich nie ma, gracze dzielą miejsce (np. 1, 2, 2, 4). Dogrywki widać pod punktacją bloku.
Logika jest w `src/lib/scoring.js`.

### Sprawdzanie pomyłek
Jeśli w danych jest pomyłka (nieznany gracz, zła nazwa w `current`, zły wynik jak `"2-1"`, `"1:1"` czy `"3:0"`,
zdublowana para itp.), na górze strony – także na GitHub Pages – pojawia się czerwony pasek „Uwaga: w danych są błędy”.
Po kliknięciu „Szczegóły” widać listę (po angielsku, z nazwą pliku i dodatku).
- Błędny wynik albo pojedynek z nieznanym graczem **nie jest liczony** (pokazuje się jako „Do rozegrania”),
  więc literówka nigdy nie daje nikomu wygranej.
- Gdy ta sama para jest wpisana dwa razy, liczy się tylko **pierwszy** wpis.

### Automatyczne odświeżanie
Otwarta strona sama pobiera dane co **60 sekund** i od razu po powrocie na kartę przeglądarki,
więc gracze nie muszą jej przeładowywać. Po wypchnięciu zmian na GitHuba (publikacja trwa zwykle ok. minuty)
nowe wyniki pojawią się u wszystkich najpóźniej po kolejnej minucie.
- Strona przerysowuje się **tylko wtedy, gdy dane naprawdę się zmieniły**. Zostaje ta sama zakładka bloku,
  ten sam otwarty dodatek i to samo przewinięcie. Kto oglądał aktualny blok, a zaczął się nowy, przechodzi na nowy.
- Gdy karta jest w tle (inna karta, zminimalizowana przeglądarka, zablokowany telefon), strona niczego nie pobiera.
- Jeśli plik jest uszkodzony albo niepełny (literówka w JSON, brak pliku bloku dopisanego do `blocks`),
  strona zostaje przy ostatnich dobrych danych i spróbuje znowu za minutę. Błąd widać w konsoli (F12).
- Każde sprawdzenie to kilka małych plików JSON (kilkadziesiąt KB), z dopiskiem `?t=…`, żeby ominąć pamięć podręczną.
  Odstęp zmienisz w `src/lib/liveReload.js` (`REFRESH_SECONDS`).

## Uruchomienie lokalnie

Przeglądarka nie wczyta modułów ani JSON-ów przy otwarciu pliku z dysku (`file://`),
więc odpal prosty serwer w tym folderze:

```
npx serve .              # → http://localhost:3000
python -m http.server    # → http://localhost:8000
```

W VS Code działa też rozszerzenie Live Server.

## Wdrożenie na GitHub Pages

1. Wrzuć zawartość tego folderu do repozytorium (gałąź `main`).
2. Repo → **Settings → Pages → Build and deployment → Source: Deploy from a branch**, gałąź `main`, folder `/ (root)`.
3. Po minucie strona jest pod `https://<login>.github.io/<repo>/`.

Wszystkie ścieżki są względne, więc strona działa też w podkatalogu repozytorium.
