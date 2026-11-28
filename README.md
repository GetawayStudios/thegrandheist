# The Grand Heist I — San Corazon V30.13 · naprawa startu

**Status V30.13: kandydat źródłowy, nie certyfikowane wydanie gry.** Kod i paczki zostały sprawdzone statycznie. W środowisku autora nie udało się uzyskać biblioteki Three.js i kontekstu WebGL. Nie ma w archiwum niezweryfikowanego pliku wykonywalnego HTML. Nie potwierdzono usunięcia białego ekranu na komputerze gracza.

## Uruchamianie w ChatGPT
Podgląd załącznika nie jest środowiskiem testowym gry. Nie można z kodu HTML wymusić uprawnień do JavaScript, WebGL ani dźwięku. Osobny plik TGH_V30_13_START.html zawiera wszystkie 52 paczki i automatyczny start, ale pobiera Three.js przez internet. Nie jest zatwierdzonym wydaniem offline. Nowa powłoka pokazuje informację o ograniczeniach i błędach jeszcze przed inicjalizacją gry. Test `python tests/preview.py /ścieżka/do/TGH_V30_13_START.html` sprawdza ekran w Chromium, nie pełną rozgrywkę.

## GitHub Pages — uruchomienie przez link (najprościej)

1. Rozpakuj ZIP. Na GitHub utwórz repozytorium `the-grand-heist-i` jako **Public** (bez płatnego planu) i zainicjalizuj je plikiem README. Jeżeli masz już repozytorium gry, zachowaj kopię wcześniejszej wersji.
2. W zakładce Code wybierz Add file → Upload files. Przeciągnij **zawartość rozpakowanego folderu**, razem z katalogami, a nie sam ZIP i nie nadrzędny folder. Zatwierdź przez Commit changes. Możesz także użyć GitHub Desktop. Upewnij się, że plik `.github/workflows/verify.yml` jest obecny; ukryte pliki mogą zostać pominięte przez menedżer plików. `package.json`, `src/`, `world/` i `.github/` muszą być na głównym poziomie repozytorium.
3. W Settings → Pages → Build and deployment ustaw Source: **GitHub Actions**. Nie wybieraj Deploy from a branch. Nie dodawaj CNAME ani domeny niestandardowej.
4. W Actions wybierz **Build and publish TGH** → Run workflow → domyślna gałąź (zwykle `main`), zaznacz `publish_pages` i kliknij zielone Run workflow. Jeżeli Actions są wyłączone, włącz je w Settings → Actions → General. Workflow jest uruchamiany ręcznie, nie przy każdym przesłaniu pliku.
5. Po zaliczeniu obu zadań (Build and test game oraz Publish to GitHub Pages) przejdź do **Settings → Pages → Visit site**. Adres jest również w podsumowaniu workflow. Typowy adres: `https://TWOJ-LOGIN.github.io/the-grand-heist-i/`. To przykład, nie istniejąca domena. GitHub utworzy właściwy URL automatycznie.
6. Aby pobrać jeden samodzielny HTML, otwórz udane uruchomienie workflow i na dole strony, w Artifacts, pobierz `TGH-V30.13-tested-HTML`. W środku znajduje się `index.html` (wraz z Three.js i zasobami) oraz suma kontrolna. Gra startuje automatycznie, bez przycisku. Dźwięk może podlegać ograniczeniom autoplay przeglądarki.

Nie trzeba instalować Node.js, Pythona ani Three.js na własnym komputerze, jeśli korzystasz z GitHub Actions. Nie wgrywaj niezweryfikowanego HTML w miejsce wyniku kompilacji.

Jeżeli workflow jest czerwony, otwórz pierwszą nieudaną czynność w zadaniu Build and test game lub Publish to GitHub Pages. W zakładce Artifacts dostępny może być `TGH-validation-reports`. Nie oznacza to, że gra została opublikowana. Nie omijaj nieudanych testów. W środowisku autora nie udało się uruchomić rzeczywistego WebGL ani pobrać Three.js; nowe zdalne wykonanie jest konieczne. Repozytorium publiczne udostępnia kod i zasoby każdemu, nie tylko grę.

## Lokalna kompilacja (Node.js 22, Python 3, Chromium)

```sh
npm install --ignore-scripts --no-audit --no-fund
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

Po przejściu wszystkich poleceń plik `build/index.html` zawiera całą grę, w tym Three.js r160 (npm 0.160.0), Pako i zasoby mapy. Nie wymaga CDN ani serwera do działania. Testy blokują połączenia z zewnętrznymi adresami. Nie zmieniaj nazwy/lokalizacji poprzednich plików zapisów bez kopii: localStorage może mieć inny zakres dla `file://` i GitHub Pages.

## PROMPT 44 — moduły wnętrz

- `npm run bake:interiors` ponownie eksportuje deterministyczną paczkę `interiorPack44` z 24 układami, macierzami instancji, kolizjami, interakcjami, schodami/windą oraz stałym wyposażeniem dwóch sklepów. Wszystkie 51 wcześniejszych paczek zachowano bez zmian.
- `npm test` sprawdza wszystkie paczki, wcześniejsze reguły renderowania oraz 80 688 sprawdzenia danych wnętrz i izolowanych funkcji. Test przejść wykorzystuje siatkę 20 cm i promień 30 cm; nie zastępuje testu rozgrywki.
- Osobny test `node tests/interior-browser.cjs build/index.html` wymaga prawdziwego Three.js i WebGL. Na tymczasowej kopii gry sprawdza wejście, wyjście, granice oraz przełączenie pięter. Nie publikuje kontrolerów testowych. Workflow wymaga zaliczenia zarówno tego testu, jak i dotychczasowego testu startu.
- Domy i budynki publiczne nadal tworzą obiekty Three.js i bufory przy pierwszym przygotowaniu danego szablonu, ale bez generowania układu pomieszczeń. Ponowne wejścia korzystają z puli; drzwi i wyposażenie interaktywne pozostają dynamiczne. Kawiarnie na zewnątrz, warsztaty i garaże zachowują dotychczasową geometrię, nie są w pełni objęte nową paczką.

## Struktura

- `src/shell.html` — powłoka HTML, CSS i UI; `src/game.js` — zachowany silnik i rozgrywka, PBR, światło, środowisko, NPC.
- `src/boot.js`, `startup.js`, `pack-reader.js` — automatyczny start i komunikaty błędów; `render-policy.js` — obliczenia LOD, ruchu i animacji.
- `world/` — 52 przygotowanych, oddzielnych paczek gzip i manifest SHA-256/CRC32.
- `vendor/` — Pako wraz z licencją; Three.js jest pobierany w procesie budowania w przypiętej wersji.
- `tools/build.py` — kompilator pojedynczego HTML; sprawdza każdą paczkę. Tryb `--diagnostic` celowo nie osadza Three.js i służy wyłącznie testom awarii.
- `tests/` — kontrola kodu i danych, obliczeń, rzeczywistego startu w Chromium oraz dodatkowe testy diagnostyczne.
- `.github/workflows/` — bramka wydania; `reports/` — wyniki dostępnych testów i audyt.

Test przeglądarkowy obejmuje rzeczywiste WebGL, intro i audio (z zezwoleniem na autoplay w przeglądarce testowej), przejście do gry, ruch pojazdu, błędy konsoli, brak połączeń zewnętrznych oraz pierwszy i kolejny start. Nie zastępuje testowania całej gry, wszystkich wnętrz, kart graficznych ani wizualnego audytu wszystkich NPC.

Opcjonalne testy diagnostyczne: `pip install playwright`, `python -m playwright install chromium`, `python tests/diagnostics.py`. Ustaw `CHROMIUM_PATH`, jeżeli używasz lokalnie zainstalowanego Chromium. Test awarii celowo symuluje brak biblioteki lub WebGL; nie jest dowodem działania rozgrywki.
