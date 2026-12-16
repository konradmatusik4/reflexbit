# Bezpieczeństwo komunikacji ReflexBit

## Identyfikacja gracza

Firebase Authentication wystawia anonimowy UID i token ID. SDK przechowuje stan logowania w przeglądarce i odświeża token. Pseudonim służy wyłącznie do prezentacji. Powtórzenie nazwy nie daje prawa do zmiany cudzego wyniku. Usunięcie danych przeglądarki może spowodować utratę dostępu do rekordu.

## Granice zaufania

- Firebase Hosting udostępnia aplikację przez HTTPS. Publiczna konfiguracja Web SDK określa projekt. O prawie do zapisu decyduje token i reguły Firestore. Aplikacja nie zawiera kluczy administracyjnych.
- Symulator ładuje się z tej samej domeny. Przed załadowaniem PXT skrypt guard.js blokuje komunikaty spoza okna rodzica i obcej domeny. Strona sprawdza origin, source, identyfikator partii, format i kolejność zdarzeń. Tylko jedna zgodna wiadomość SCORE:n może zakończyć grę.
- Strona renderuje pseudonim przez textContent. Walidacja po obu stronach dopuszcza 3–20 liter polskich lub łacińskich, cyfr, znaków podkreślenia i myślników.
- [Reguły Firestore](../firestore.rules) wymagają anonimowego użytkownika i ścieżki scores/{uid} zgodnej z jego UID. Dokument zawiera tylko nickname, całkowity score z zakresu 0–9999 i updatedAt równe czasowi serwera. Aktualizacja wymaga wyższego wyniku. Transakcja zabezpiecza przed równoczesnymi próbami w dwóch kartach. Usuwanie przez klienta jest zabronione.

## Dane publiczne i ograniczenia

Ranking ujawnia pseudonimy, wyniki, znaczniki czasu i techniczne identyfikatory w ścieżkach dokumentów. Używaj pseudonimu bez danych osobowych. Pojedynczy publiczny odczyt listy jest ograniczony do 20 dokumentów. Kolejne zapytania mogą odczytać dalsze pozycje, więc kolekcja nie powinna zawierać sekretów.

W prototypie działającym w przeglądarce można sfabrykować wynik w dozwolonym zakresie lub utworzyć kolejne anonimowe konto. Limit zapytania nie ogranicza łącznej liczby żądań. Do zastosowań konkursowych potrzebna byłaby weryfikacja przebiegu gry przez zaufany serwer i ograniczanie ruchu. Obecny projekt działa na Spark.

[Reguły dostępu Firestore](https://firebase.google.com/docs/firestore/security/rules-conditions) oraz [uwierzytelnianie REST](https://firebase.google.com/docs/firestore/use-rest-api) opisują zastosowane mechanizmy.
