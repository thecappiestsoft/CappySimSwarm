# CappySimSwarm

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappySimSwarm na CappySoft.pl](https://cappysoft.pl/2026/12/26/cappysimswarm/)

**Każda osoba prowadzi jedną mrówkę i widzi tylko 3 × 3 pola. Nikt nie zna mapy, a na rzutniku i tak powstaje droga do jedzenia.** Lekcja o tym, jak z prostych zachowań wielu osób bierze się porządek, którego nikt nie zaplanował (emergencja). Dla klas 5–8 i szkoły średniej: biologia, informatyka, WOS, godzina wychowawcza.

Działa w przeglądarce, bez kont i bez instalacji, po polsku i angielsku. Bez telefonów działa też offline z jednego pliku [`dist/CappySimSwarm.html`](dist/CappySimSwarm.html).

*English: every student steers one ant and sees only 3 × 3 squares, yet a trail to the food appears on the big screen. The whole app is available in English (EN button).*

## Lekcja

1. Otwórz stronę na komputerze przy rzutniku, wybierz łąkę i długość, kliknij **Zacznij lekcję**.
2. Uczniowie skanują kod QR (do 60 osób). Resztę mrówek prowadzi algorytm, więc kolonia zawsze ma tyle samo mrówek.
3. Klawisz **N** prowadzi przez kolejne kroki.

| Runda | Co się dzieje | Pytanie do klasy |
|---|---|---|
| 1. Ślepe mrówki | uczniowie chodzą i niosą nasiona, telefon pokazuje tylko okolicę i zapach | Kto zaplanował tę drogę? |
| 2. Kapi rządzi | jedna komenda naraz dla wszystkich; klasa może tę rundę odrzucić w głosowaniu | Czy szef zawsze pomaga? |
| 3. Programiści roju | każda osoba układa regułę z klocków „gdy… to…”, mrówki działają same | Która prosta reguła dała najwięcej? |
| 4. Kapi depcze | w połowie rundy Kapi wchodzi na ścieżkę | Kto kazał ją odbudować? |

Po każdej rundzie jest wykres, powtórka w 30 sekund, mapa ciepła i długość drogi mrówek w porównaniu z najkrótszą. Na koniec Zeszyt Obserwacji z trzema pytaniami: do pobrania jako PNG albo do druku i PDF. Wariant krótki (około 20 minut) ma rundy 1 i 4.

Klawisze: **N** dalej, **P** pauza, **T** panel nauczyciela, **S** Kapi mówi, **X** tempo, **F** pełny ekran. W rundzie 2 strzałki zastępują polecenia Kapi.

## Model

- Mapa 48 × 32 pola, 4 kroki na sekundę. Ten sam numer losowy i te same ruchy dają zawsze ten sam przebieg.
- Mrówka z nasionem zostawia zapach, tym słabszy, im dłużej niesie. Zapach paruje i rozpływa się. Mrówki bez nasiona częściej idą tam, gdzie pachnie mocniej.
- Na łące „Dwie drogi” krótsza droga wygrała w 97 ze 100 przebiegów po 6 minut (`node tools/test.js`).
- **Uproszczenia:** prawdziwe mrówki znajdują drogę do domu na różne sposoby. Tutaj kierunek do mrowiska pokazuje domek, a mrówki prowadzone przez komputer wracają własnym śladem. Nie ma osobnego zapachu mrowiska.
- W panelu można zmienić parowanie, rozpływanie, siłę zapachu, podążanie za innymi, wzrok i liczbę mrówek.

## Prywatność

Pokój prowadzi [CappyRoom](https://github.com/thecappiestsoft/CappyRoom): bez kont, z wylosowanymi pseudonimami, szyfrowanie między przeglądarkami. Telefon dostaje wyłącznie wycinek wokół swojej mrówki. Wyniki i zeszyt zostają w przeglądarce prowadzącego.

## Co warto wiedzieć

- Gdy ktoś straci połączenie, algorytm przejmuje mrówkę po około 25 sekundach, a po powrocie osoba dostaje tę samą.
- Zmierzone w Chrome na jednym komputerze, 60 osób przez przekaźnik z opóźnieniem 40 ms: od stuknięcia do nowego widoku zwykle 0,3 s.
- Nie sprawdzono na 60 prawdziwych telefonach, w sieci szkolnej ani w Safari i Firefoksie.
- Poza zakresem tej wersji: mrówka-zdrajca, inne roje, budowanie mostów.

## Dla programistów

Czysty JavaScript, bez zależności. `node tools/bundle.js` składa jeden plik, `node tools/test.js` sprawdza silnik, a `node tools/room-test.js` całą lekcję w Chrome z telefonami przez lokalny przekaźnik.

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappySimSwarm/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.

## Licencja

MIT, © 2026 [CappySoft.pl](https://cappysoft.pl). Przy tworzeniu pomagała sztuczna inteligencja.
