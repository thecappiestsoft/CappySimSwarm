# Dostępność – CappySimSwarm

Cel: WCAG 2.2, poziom AA. Wzorzec: cappy-a11y v1.
Ostatni przegląd: 2026-12-27 (axe-core w Chrome, klawiatura sprawdzona skryptem, szerokość 320 px czyli powiększenie 400%, zwiększone odstępy tekstu, ograniczony ruch, czytanie kodu).
Czytnik ekranu (NVDA) i test ręczny: jeszcze nie wykonane.

Błędy WCAG w axe przed i po poprawkach: 0 → 0. Liczone łącznie na wszystkich sprawdzonych ekranach, po polsku i angielsku, przy 1280 i 320 px. Test automatyczny wykrywa tylko część problemów.

## Spełnione

- [x] Język strony zmienia się razem z przełącznikiem PL/EN (3.1.1)
- [x] Link „Przejdź do treści”, `<main>`, nagłówek główny i tytuł strony z nazwą ekranu (1.3.1, 2.4.1, 2.4.2)
- [x] Po przerysowaniu ekranu fokus klawiatury zostaje na miejscu, a po zmianie ekranu przechodzi na treść (2.4.3)
- [x] Kontrast tekstu co najmniej 4,5 : 1 na sprawdzonych ekranach (1.4.3)
- [x] Szerokość 320 px (powiększenie 400%) i zwiększone odstępy tekstu bez przewijania strony w bok (1.4.10, 1.4.12)
- [x] Lekcja, edytor reguł i telefon ucznia działają z klawiatury (2.1.1, 2.1.2)
- [x] Skróty jednoklawiszowe można wyłączyć w panelu; litery WASD działają tylko na planszy (2.1.4)
- [x] Kroki lekcji, kwestie Kapi, wynik rundy i pauza są ogłaszane (4.1.3)
- [x] Powtórkę rundy można zatrzymać, animacje wyłączyć (2.2.2)
- [x] Linie na wykresie mają numer rundy, nie tylko kolor (1.4.1)

## Do zrobienia

- [ ] Test z NVDA i ręczny test klawiaturą.

## Znane ograniczenia

- Mapa na rzutniku jest rysunkiem. Czytnik dostaje liczbę nasion i wynik rundy, ale nie ruch pojedynczych mrówek.
- Ekran dołączania pochodzi ze wspólnej biblioteki CappyRoom. Sprawdzono go w axe, ale nie zmieniano.

## Zgłaszanie problemów

Problemy z dostępnością: zakładka Issues w tym repozytorium albo kontakt przez cappysoft.pl.
