# LumoGo – aplikacja mobilna (Expo SDK 54)

## Uruchomienie z backendem Natalii

Backend: https://github.com/NataliaBala/LumoGo

1. Sklonuj backend i uruchom w jego katalogu `run.bat`, `run.ps1` albo `docker compose up --build`.
2. Sprawdź `http://localhost:8080/api/health`.
3. Skopiuj `.env.example` do `.env` i ustaw `EXPO_PUBLIC_API_URL`:
   - emulator Androida: `http://10.0.2.2:8080`
   - symulator iOS: `http://localhost:8080`
   - fizyczny telefon: `http://<IP-komputera-w-WiFi>:8080`
4. Na fizycznym telefonie komputer i telefon muszą być w tej samej sieci, a port 8080 musi być dostępny w zaporze.
5. Uruchom `npm install`, a po zmianie `.env`: `npx expo start --clear` lub `npx expo run:android --device`.

Wszystkie żądania aplikacji przechodzą przez `src/api/client.ts`. Logowanie i rejestracja zwracają JWT,
który jest przechowywany przez `expo-secure-store` i wysyłany jako `Authorization: Bearer <token>`.
Użytkownik chronionych endpointów wynika z tokena — frontend nie wysyła `userId` ani `email` w URL.

Kalendarz Google pozostaje wyłączony przez `EXPO_PUBLIC_CALENDAR_ENABLED=false`, ponieważ backend Natalii
nie udostępnia jeszcze `/api/calendar/*`.
