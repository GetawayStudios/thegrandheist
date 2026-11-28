# V30.13 — PROMPT 44: raport wydania

**Status: kandydat źródłowy. Brak zatwierdzonego HTML.** Próba pobrania Three.js r160 z rejestru npm zakończyła się błędem DNS. Chromium nie tworzyło WebGL2. Kompilator zgodnie z projektem odmówił wydania bez przypiętej biblioteki. Nie sprawdzono prawdziwej rozgrywki, dźwięku ani shaderów. Nie uruchomiono zdalnego GitHub Actions.

## Wykonane zmiany

- 24 moduły: 16 wariantów domów (4 style × 4 układy), 7 publicznych i 1 ogólny. 4 704 części i 1 505 partii instancji. Dodatkowe 78 części wieży schodów i windy, 52 części sklepu z wyposażeniem, 120 części supermarketu, 10 etykiet supermarketu i 2 stanowiska kasowe.
- Wymiana generatorów `homeBlueprint86`, `publicPlan89`, `buildInterior85` na odczyt gotowych danych. `batch44` kopiuje gotowe macierze. Wieża i stałe wyposażenie sklepów korzystają z gotowych opisów. Wyposażenie ruchome i modele postaci są nadal obsługiwane przez wcześniejsze fabryki/pule.
- Sufity domów (po 5 paneli, balkon otwarty), sufit i ciągła podłoga sklepu wyposażenia. Wizualne drzwi wejściowe w 8 układach publicznych/ogólnym i obu sklepach; lokale teleportowane zachowują E do wejścia/wyjścia. Wyposażenie ogólnego holu, 3 przełączniki światła i 80 dodatkowych footprintów donic/lamp w 16 wariantach domów; dodatkowy collider wyposażenia holu.
- Kolizje pięter czytają nowy moduł; kamera używa jego części. Bezpieczny punkt wyjścia wybierany z pozycji wejścia i maks. 5 m od wejścia budynku. Jeśli brak bezpiecznego miejsca, gracz pozostaje w środku i dostaje komunikat. Przygotowanie obu pięter przy wyborze domu; pracownicy publiczni są współdzieleni, a animacje supermarketu za przegrodą lub poza kadrem są pomijane, bez zatrzymywania logiki zakupów.
- Zachowane wcześniejsze 51 paczek, geometria mapy, ekonomia, zapis i automatyczny start. Nowa paczka ma SHA-256 `164cdf006a545af41e0b06c4eaa35c2f57db504b7948e4a8771f6eada6b641b7`. 52/52 poprawne sumy, CRC32 i rozmiary. Dwa eksporty identyczne bajtowo.

## Weryfikacja

- `npm test`: 6 skryptów źródłowych/bibliotecznych poprawnych składniowo, 15 sprawdzeń źródła, 12 089 wcześniejszych testów numerycznych, 80 688 nowych sprawdzeń modułów i izolowanej logiki. Raport szczegółowy `interiors-offline.json`.
- Siatka 20 cm, margines gracza 30 cm: dostęp do 120 stref w 24 układach przy otwartych drzwiach; zamknięte drzwi izolują strefy boczne. 6 stref supermarketu dostępnych. Nie jest to dowód dostępu do każdego mebla/każdego budynku z ulicy.
- Sprawdzono 20 stopni i zgodność ich wysokości z danymi kolizji; macierze wszystkich statycznych partii, identyfikatory interakcji, objętości i obecność wyposażenia. Izolowane testy algorytmu powrotu na ulicę i przecięcia kamery z powierzchnią.
- Test diagnostyczny Chromium celowo bez Three.js: widoczny błąd zamiast białej strony, 52/52 paczek odczytane w trybie natywnym i Pako, symulowana awaria WebGL sygnalizowana, brak błędów pageerror. To nie jest udany start gry.
- Dodatkowy test rzeczywistych wejść, wyjść i przełączenia pięter przygotowany do CI; niewykonany lokalnie. Workflow wydaje pojedynczy HTML tylko po przejściu wszystkich bramek. Test nie symuluje pełnego chodu po schodach ani jazdy windą.

## Ograniczenia i decyzje

Nowa paczka opisuje szablony pomieszczeń, a nie osobne unikalne wnętrze każdego adresu. Pierwsze użycie nadal wymaga utworzenia obiektów/instancji i uploadu GPU, ale bez ponownego proceduralnego układania mebli. Wcześniejsze kawiarnie zewnętrzne, warsztaty, garaże oraz ruchome wyposażenie sklepów pozostają poza pełnym wypalaniem. Lokale teleportowane mają wizualne drzwi i przejście E, nie fizyczny korytarz łączący mapy. Brak wizualnej gwarancji przenikania kamery, pracy windy i wszystkich kolizji. Dobór paneli sufitowych, wyposażenia holu, marginesu i promienia powrotu oraz cullingu magazynu jest decyzją projektową autora aktualizacji. Dźwięk automatyczny zależy od polityki przeglądarki.
