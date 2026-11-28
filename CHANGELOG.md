## Kampania — walidacja tras
- Informacja o godzinach otwarcia celu we wnętrzu; kontrola wszystkich 45 nowych tras i migracji zapisów bez danych świata. Test przeglądarkowy waliduje punkty docelowe, nie pełne przejście kampanii.

## Kampania — rozszerzenie fabularne
- 10 dotychczasowych rozdziałów jako główne punkty fabularne, 45 nowych autorskich misji pomiędzy nimi, razem 55 misji i 185 celów. Dialogi Leo, Mii, Marcusa, Mateo i Evelyn, dowody, kontakty, przygotowania i ewakuacja. E przy odbiorze/przekazaniu, inspekcje w dostępnych wnętrzach, kontakty bez pościgu. Istniejące budynki, bez dodatkowych aktywnych NPC.
- Migracja starszych zapisów do odpowiadającej misji głównej, zachowanie identyfikatorów wypłat i ukończonej kampanii. Nowe zapisy oznaczone campaignVersion:54.
- Cel docelowy >70 godzin wymaga dalszych unikatowych mechanik i pomiarów pełnego przejścia. Nie deklarujemy czasu na podstawie liczby znaczników.

## Krótsza plansza studia
- GETAWAY STUDIO przez 1 sekundę po załadowaniu gry, bez podtytułu; pozostałe ujęcia zachowują czas trwania. Cała sekwencja skrócona z 27 do 25 sekund, muzyka dopasowana do cięć.

## Wczytywanie wnętrz — poprawka
- Wejście oczekujące na zasoby ma priorytet również na urządzeniach z wolnym renderowaniem. Test hotelu oczekuje na rzeczywistą gotowość tekstur do 120 s i nadal kończy się błędem przy braku zasobów. Poprzedni CI zatrzymał się na teksturach atlas:label:2 i atlas:label:3.

## Obrzeża San Corazon i drzwi
- Istniejące wylotowe ulice: dodatkowe odcinki chodników, latarnie z dotychczasową pulą oświetlenia i drewniane ławki do siadania (E, ruch wstaje). Bez nowych budynków.
- 21 pieszych i 8 samochodów w ograniczonej populacji obrzeży, istniejące renderowanie LOD i kontrola ruchu. Lokalne kolizje i widoczność wyposażenia.
- Płynny obrót drzwi wejściowych, bez natychmiastowego przygotowania drugiego piętra przy wejściu. Testy logiki i składni; płynność i rzeczywiste rozmieszczenie do weryfikacji WebGL.

## Konto Getaway Studios — zapis online
- Oryginalna strona Liquid Glass w `src/account.html`, publikowana obok gry; wspólna sesja Supabase. Tabela `tgh_game_saves` z istniejącą polityką własności RLS.
- Przy starcie zweryfikowane konto przywraca własny zapis; oddzielne klucze lokalne kont i gościa, jawna zgoda na przeniesienie starego postępu, kontrola konfliktu aktualizacji, automatyczny zapis co 15 s oraz przycisk Save to cloud i Log out.
- Chmura jest dostępna w wersji HTTPS. Brak konta lub błąd połączenia nie blokuje lokalnej gry. Testy z rzeczywistym kontem i publikacja wymagają weryfikacji.

## PROMPT 49–50 — dopracowanie warsztatu i zapisu
- Odbiór zapisanych pojazdów w menu warsztatu, zachowanie stanu technicznego po niepowodzeniu. Zapamiętanie zabranych aut z ekspozycji. Parking domu wyznaczany na wolnym fragmencie istniejącej mapy, bez tworzenia budynku.
- Rejestr diagnostyczny TGHVehicleRegistry49; testy wizualne i faktyczne dostępne miejsca wymagają sprawdzenia.

## PROMPT 50 — wspólny wybór interakcji
- Rozszerzony InteractionManager wybiera pojedynczą dostępną akcję E (drzwi, wyposażenie, pojazd, paliwo, zakupy, zadanie), uwzględniając odległość, kierunek patrzenia i stan gracza. F/T/B pozostają skrótami kompatybilności. Wczesne anulowanie wsiadania przez Esc.
- Ruch uliczny może skierować maksymalnie dwa pojazdy do stacji, tylko przy sprawdzonej trasie wolnej od kolizji. Postój 7 s, uzupełnienie paliwa i powrót do ruchu. AI nie wyzwala efektu zapłonu dystrybutora.
- Testy jednostkowe logiki, bez potwierdzenia wizualnego tras i wszystkich interakcji.

## PROMPT 49 — trwały rejestr aut
- Stan techniczny, paliwo, lakier i pozycja własnego auta zapisywane; ograniczona pula instancji dla zaparkowanych pojazdów. Odbiór w warsztacie złodziei.
- Salony i skupy wykorzystują istniejące dostępne budynki południowej części miasta; miejsca ekspozycyjne wybierane z wolnych obszarów poza jezdnią. Wycena lokalna zależy od stanu, paliwa, modelu i pochodzenia auta. Brak zewnętrznego AI.
- Przejęcie nieposiadanego auta i sprzedaż skradzionego pojazdu uruchamia istniejący system zgłoszeń policji.

## PROMPT 47–48 — dopracowanie
- Pojemność floty zależna od miejsc parkingowych posiadanych lub wynajętych nieruchomości; zachowane dotychczasowe pojazdy.
- Bohater obraca się płynnie w kierunku rzeczywistego chodu. Ujednolicona cena paliwa.

## PROMPT 48 — nieruchomości i animacje
- Własność i najem istniejących domów oraz dwóch istniejących parkingów podziemnych, ceny, współrzędne adresowe, zapis stanu, schowki i 3 zestawy kolorów ubioru. Miejsca parkingowe są pojemnością logiczną, nie wydzielonymi fizycznie stanowiskami.
- Korekta osi kończyn, faza chodu bohatera zależna od przebytej drogi, uproszczone dwie nogi w dalekim LOD. Bez nowej populacji.
- Settings / Account: czerwony znacznik braku logowania, przyciski Sign in i Log out nieaktywne do czasu podłączenia rzeczywistego dostawcy tożsamości. Brak lokalnych haseł i fikcyjnego logowania.

## PROMPT 47 — lokalna ekonomia
- Wspólny rejestr transakcji gotówkowych, zaokrąglenie do centów, kontrola środków i ograniczona historia identyfikatorów wypłat.
- Nagrody rozdziałów zbalansowane jako osobisty udział gracza w łupie; starsze zapisy zachowują saldo. Bank nie zawyża statystyk przychodu i wydatków.
- Lokalny zapis nie jest zabezpieczeniem antycheat ani kontem internetowym.

## Etap VIII — dopracowanie celów i gotowości wnętrz
- Opisy checkpointów dopasowane do fabuły, jazda miejska ograniczona do istniejącej siatki ulic; zapisy po niepowodzeniu zachowują ukończone rozdziały.
- Przy wejściu do wnętrza zachowywany jest wybrany lokal podczas ładowania, a test weryfikuje faktyczną gotowość assetów i przygotowuje model bezpośrednio przed wejściem. Poprzedni przebieg CI zakończył się błędem Cannot enter hotel; skuteczność poprawki wymaga kolejnego testu.

## Etap VIII — PROMPT 46 (pierwsza iteracja)
- Rozszerzenie Żyjącego świata o taxi, wyścig na czas z checkpointem, zakupy z rzeczywistą płatnością oraz pomoc podczas wydarzenia miejskiego. Limit lokalnych aktorów bez zmian.
- Zadania korzystają z istniejących lokacji, pojazdów, menu i zapisu. Transport pasażera jest reprezentowany stanem zadania; bez animacji wsiadania NPC. Testy logiki zaliczone, pełna weryfikacja w przeglądarce nadal wymagana.

## Etap VIII — PROMPT 45 (pierwsza iteracja)
- Wspólny MissionManager: dziesięć zachowanych rozdziałów, cele piesze i samochodowe, checkpointy, ucieczki, zapis i ponowienie misji.
- Testy logiki misji; pełne przejście kampanii i wizualna weryfikacja nadal wymagane.

## Usprawnienia intro i płynności
- Animowany tekst wstępny podczas planszy studia; pościgi i zapis gry zachowane.
- Niższa rozdzielczość początkowa, adaptacyjna rozdzielczość intro, szybsze reagowanie trybu Auto na wolne klatki i ograniczenie powtórnego cullingu podczas intro.
- Dodane testy zakresu rozdzielczości i tekstu. Płynność zależy od urządzenia; testy wizualne i wydajność wymagają sprawdzenia w przeglądarce.

## V30.13 — naprawa startu i publikacja
- Wczesny ekran diagnostyczny i obsługa błędów przed inicjalizacją gry.
- Brak przycisku startowego, brak zmian w muzyce, mapie, NPC i grafice.
- Opcjonalny build online z wyraźnym oznaczeniem; bramka wydania odrzuca ten build.
- Opcjonalna automatyczna publikacja GitHub Pages dopiero po zaliczeniu testów.
- Pełny WebGL oraz podgląd ChatGPT niezweryfikowane.

# V30.13 — PROMPT 44: moduły wnętrz

- Nowa paczka WorldBaker: 16 wariantów domów, 7 typów budynków publicznych, moduł ogólny; 4 704 elementy, 1 505 partii z gotowymi macierzami. Dodatkowo 78 elementów schodów/windy i 172 elementy dwóch sklepów.
- Sufity w domach i sklepie z wyposażeniem, ciągła podłoga sklepu, wizualne drzwi wejściowe w lokalach teleportowanych, wyposażenie holu, kolizje donic i lamp.
- Wspólny import gotowych danych dla renderowania, kolizji i kamery. Przygotowanie obu pięter przy podejściu, dotychczasowa pula modeli i aktywacja pomieszczeń. Bezpieczny powrót na ulicę, ograniczenie animacji za przegrodą magazynu.
- Wszystkie wcześniejsze 51 paczek bez zmian, razem 52. Deterministyczny eksport, testy offline i osobna bramka testów wnętrz w GitHub Actions.
- Nie zatwierdzono wydania HTML: brak Three.js i WebGL w środowisku testowym; nie wykonano pełnego audytu wizualnego.

---

# V30.12 — audyt PROMPT 40–43

- Przywrócone pełne paczki tekstur i zwykły tryb PBR, cieni oraz środowiska; start z niższą rozdzielczością, bez MSAA, bez przycisku i bez wymuszonego pomijania intro.
- Naprawiona normalizacja UV widoków atlasu na podstawie rzeczywistych rozmiarów atlasu.
- Sześć wypalonych map elewacji: subtelne przyciemnienie wnęk i narożników bez zapisywania kierunkowego cienia słońca.
- Aktualizacja obszaru cieni po większym skoku pozycji i ograniczenie zbędnych aktualizacji; płynne światła uliczne również podczas intro.
- Zachowane lekkie shadery wody, piany i mokrego piasku oraz lokalne animacje instancjonowanej roślinności.
- LOD postaci i pojazdów według projekcji na ekran, histereza, pomijanie aktualizacji wybranych niewidocznych modeli, zachowanie identyfikatorów rejestru NPC.
- Wspólny model dwuczłonowej nogi dla wybranych poziomów szczegółowości, poprawka obrotów kół na podstawie podpisanego przesunięcia wzdłuż pojazdu, interpolacja obrotów i skręt przednich kół instancji ruchu ulicznego.
- Rozdzielone źródła, gotowe paczki, kompilator i bramka wydania w GitHub Actions.

Status: część zmian przetestowana tylko numerycznie lub statycznie. Nie potwierdzono pełnego renderowania i płynności gry, wizualnego usunięcia deformacji, lewitowania, ślizgania nóg i migotania. Nie ma płynnego crossfade pomiędzy wszystkimi LOD ani jednego wspólnego rejestru dla wszystkich specjalnych postaci.

## V30.13 — paczka publikacyjna GitHub Pages
- Zachowano bez zmian kod rozgrywki i 52 paczki świata.
- Ręczny workflow `Build and publish TGH` kompiluje samodzielny HTML i publikuje wyłącznie po zaliczeniu testów.
- Adres strony wypisywany w podsumowaniu zadania publikacji; suma kontrolna pliku ma ścieżkę względną `index.html`.
- Uzupełniono instrukcję wgrywania kompletnego repozytorium. Zdalny workflow nie był uruchomiony w środowisku autora.
