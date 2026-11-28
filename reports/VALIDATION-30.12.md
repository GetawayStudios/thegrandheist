# Audyt V30.12 — PROMPT 40–43

**Wydanie NIEZATWIERDZONE do rozgrywki.** Brak dostępnego Three.js w środowisku budowania, próby pobrania zakończone niepowodzeniem; Chromium nie tworzyło WebGL ani WebGL2 w pięciu sprawdzonych konfiguracjach. Nie udało się potwierdzić przyczyny białego ekranu na urządzeniu gracza.

## Sprawdzone źródła i poprawki

- V30.9, V30.10, V30.11 (wrapper i pełny), V30.11 NAPRAWIONA, LIGHT, AUTO — 7 plików; składnia wszystkich wykonywalnych skryptów i integralność wszystkich zapisanych paczek sprawdzone (szczegóły: `historical-audit.json`). Nie oznacza to poprawnego uruchomienia gry.
- Baza V30.12: pełne dane V30.11 NAPRAWIONA oraz ścieżka rozruchu AUTO. AUTO wymuszał tryb zgodności, który wyłączał część efektów; przywrócono domyślną normalną grafikę. Pięć pełnych tekstur zastępuje zredukowane paczki AUTO. 45 paczek identycznych z pełną wersją, sześć elewacji zmienionych (subtelne AO, do 8,56% przyciemnienia). Dane geometrii i układ mapy bez zmian.
- P40: zachowano 22 profile PBR, 5 dodanych map normalnych i wcześniejsze normalne elewacji, wspólną panoramę odbić 256×128; brak kamer dynamicznych odbić.
- P41: wcześniejsze 3 lokalne światła uliczne i maks. 3 we wnętrzach, płynne przejścia, stabilizacja mapy cieni; dodano odświeżanie przy większym skoku i ograniczenie aktualizacji, selekcję bliskich sektorów oraz neutralne AO. Nie jest to pełne wypalanie wszystkich statycznych cieni.
- P42: zachowano gotową geometrię brzegu i piany, shadery mokrego piasku, wody, roślin; przywrócono je w zwykłym trybie. Nie zweryfikowano wyglądu i kompilacji GPU. Nie powiększano mapy.
- P43: progowy LOD według rozmiaru ekranowego z histerezą 12%; culling wybranych grup i pojazdów, zachowany rejestr ID, wspólne obliczenia nóg (długości 0,39 i 0,37 m), poprawione obroty kół. Brak pełnego audytu wizualnego wszystkich modeli, crossfade oraz gwarancji tożsamości specjalnych obiektów po ponownym użyciu z puli.

## Testy faktycznie przeprowadzone

- 51/51 paczek V30.12 poprawnych pod względem SHA-256, CRC32 i rozmiaru; 20 407 819 bajtów po rozpakowaniu.
- 6 plików JS silnika/biblioteki — poprawna składnia; osobno skrypty testowe i Python sprawdzone składniowo.
- 12 089 sprawdzeń numerycznych LOD, projekcji, nóg, ruchu oraz kół; maksymalny błąd docelowej pozycji stopy w tym zestawie 0,03486 m. To nie jest pomiar ślizgania w grze.
- Chromium: natywna dekompresja i Pako odczytały 51/51 paczek każda; widoczny komunikat braku silnika, brak wymuszonego trybu zgodności i pominięcia intro; test wstrzykniętej awarii WebGL poprawnie wyświetla błąd. Brak błędów `pageerror` w tych scenariuszach.
- Kompilator odmawia wydania bez przypiętego Three.js. Diagnostyczny HTML z celowo brakującym silnikiem nie jest dystrybuowany.
- Nie wykonano bramki rzeczywistego startu, pierwszej klatki rozgrywki, dźwięku, jazdy ani testów GPU. Workflow GitHub Actions przygotowano, ale nie uruchomiono w zdalnym repozytorium.

## Decyzje własne

Start od niższej rozdzielczości, bez antyaliasingu MSAA, z opcjonalnym trybem zgodności zamiast wymuszania go. Progi ekranowe 44/13/5/2 px zależne od jakości, histereza 12%, sześć map AO. Automatyczny start bez przycisku. Przeglądarka może zablokować automatyczny dźwięk. Pojedynczy HTML jest generowany przez kompilator dopiero po uzyskaniu biblioteki; publikacja artefaktu na GitHub wymaga zaliczenia testów przeglądarkowych.
