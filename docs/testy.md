# Raport z testów ReflexBit

Testy wykonano lokalnie 16 grudnia 2026 r. na Windows z Node.js 24, Firebase CLI 15.40.0, emulatorem Authentication i Firestore 1.22.0. Użyto projektu demonstracyjnego demo-reflexbit.

## Kolekcja Postmana

Newman 6.2.1 wykonał 7 żądań i 11 asercji. Wszystkie przeszły. Odpowiedzi 403 w ostatnich trzech próbach są oczekiwane.

| Próba | HTTP | Obserwacja |
| --- | --- | --- |
| Logowanie anonimowe | 200 | Otrzymano UID i token ID |
| Utworzenie rekordu | 200 | Odpowiedź zawiera czas zatwierdzenia |
| Odczyt własnego wyniku | 200 | Wartość wynosi 0 |
| Publiczny ranking | 200 | Otrzymano od 1 do 20 rekordów w kolejności nierosnącej |
| Ten sam wynik ponownie | 403 | Baza odmówiła aktualizacji |
| Zapis bez tokenu | 403 | Brak uprawnień |
| Zapytanie o 21 rekordów | 403 | Przekroczony limit |

Poniżej znajduje się zrzut zapisanego wyjścia Newmana dla [kolekcji Postmana](../api/ReflexBit.postman_collection.json). Zawiera adresy emulatorów i testowy UID.

![Wyniki żądań REST i asercji Newmana](newman.png)

## Gra i baza

- Chrome i Firefox przeszły próbę odrzucenia za krótkiej nazwy, dwóch trafień z klawiatury i przycisku na płytce, trzech przekroczeń czasu, wyniku 2 i ponownego startu.
- W Chrome z emulatorami Web SDK zalogował gracza anonimowo. Wynik 2 pojawił się w rankingu. Druga partia zakończyła się wynikiem 0 i zachowała wcześniejszy rekord.
- Cztery testy logiki objęły format danych, źródło wiadomości, kolejność i duplikaty oraz graniczny wynik 9999.
- Szesnaście prób REST sprawdziło m.in. obcy UID, zły typ dostawcy, dodatkowe pola, ułamki, przekroczenie zakresu, usuwanie i ograniczenie zapytania.
