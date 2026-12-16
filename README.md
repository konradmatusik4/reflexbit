# ReflexBit

[Zagraj i zobacz ranking TOP 20](https://reflexbit-z504-7.web.app/)

Wpisz pseudonim i reaguj na strzałki na matrycy micro:bit. Naciśnij A dla lewej strony lub B dla prawej. Możesz też używać strzałek klawiatury. Każde trafienie daje punkt i skraca czas na odpowiedź. Po trzech błędach gra się kończy.

[Program MakeCode](game/main.ts) działa w symulatorze osadzonym na stronie. Firebase Authentication przypisuje graczowi anonimowy UID. Cloud Firestore przechowuje najlepszy wynik każdego gracza i aktualizuje ranking na żywo.

## Dokumentacja

- [Bezpieczeństwo](docs/bezpieczenstwo.md)
- [Raport testów API](docs/testy.md)
- [Kolekcja Postmana dla emulatorów Firebase](api/ReflexBit.postman_collection.json)
