# API Endpoint Implementation Plan: generate-candidates

## 1. Przegląd punktu końcowego
- Celem endpointu jest wygenerowanie 15 kandydatów fiszek na podstawie obszernego `source_text` użytkownika, bez trwałego zapisu w bazie.
- Wymaga autoryzowanego użytkownika Supabase [póki co niewymagane]; dane generowane są przez usługę OpenRouter (model GPT-4o mini) [póki co mock] i zwracane jako odpowiedź JSON.
- Endpoint rejestruje zdarzenia telemetryczne (`candidate_generated`) oraz propaguje spójny kształt odpowiedzi i błędów zgodnie z kontraktem API.

## 2. Szczegóły żądania
- Metoda HTTP: POST
- Struktura URL: `/api/generate-candidates`
- Nagłówki: `Authorization: Bearer <jwt>` lub Supabase cookies; `Content-Type: application/json`
- Parametry:
  - Wymagane: `source_text`
  - Opcjonalne: `language`, `temperature`
- Request Body (JSON):
  ```json
  {
    "source_text": "string",
    "language": "string | null",
    "temperature": 0.5
  }
  ```
  - `source_text`: po `trim()` 1000–10000 znaków, wymagane.
  - `language`: opcjonalny hint (np. ISO code), sugerowany limit 20 znaków po `trim()`.
  - `temperature`: opcjonalny float 0–1; domyślnie 0.5 jeśli pominięty.

## 3. Szczegóły odpowiedzi
- Zwracane DTO: `GenerateCandidatesResponseDto` zawiera `generation_id` oraz listę `GeneratedCandidateDto`; request korzysta z `GenerateCandidatesCommand`; telemetria używa `AnalyticsEventCommand` (`src/types.ts`).
- Sukces `200 OK` z JSON:
  ```json
  {
    "generation_id": "uuid",
    "candidates": [
      {
        "candidate_id": "string",
        "front_text": "string",
        "back_text": "string"
      }
    ]
  }
  ```
- Zawsze 15 kandydatów; puste lub wadliwe odpowiedzi traktujemy jako błąd serwera.
- Błędy zwracane jako envelope:
  ```json
  {
    "error": {
      "code": "AUTH_REQUIRED|VALIDATION_ERROR|AI_PROVIDER_ERROR|RATE_LIMITED|INTERNAL_ERROR",
      "message": "human readable",
      "details": {"field": "explanation"}
    }
  }
  ```
- Kody statusu: 200 przy sukcesie, 400 przy walidacji, 401 przy braku autoryzacji, 500 dla błędów usług zewnętrznych lub niespodziewanych.

## 4. Przepływ danych
- Astro API route `src/pages/api/generate-candidates.ts` (lub `.astro`) pobiera Supabase client z `context.locals.supabase`.
- Waliduje request Zod schematem i przygotowuje `GenerateCandidatesCommand` (uzupełnia wartości domyślne, przycina teksty).
- Wywołuje serwis `generateCandidatesService` w `src/lib/services/ai/generateCandidates.ts`:
  - Buduje payload dla OpenRouter (`model`, `messages`, `temperature`, limity toków).
  - Używa dedykowanego klienta HTTP (`fetch` z AbortController, timeout np. 15s) z kluczem `import.meta.env.OPENROUTER_API_KEY`. (póki co mock, nie rób faktycznego fetcha z openrouter)
  - Normalizuje odpowiedź, waliduje liczbę kandydatów i pola (`≤200/500` znaków) oraz generuje `generation_id` (UUID v4).
- Po sukcesie enqueue/tworzy wpis telemetryczny:
  - albo bezpośrednim insertem do `public.analytics_events` przy użyciu roli serwisowej (jeśli dostępna w `locals.supabaseAdmin`),
  - albo deleguje do `src/lib/services/analytics/logCandidateGenerated.ts` (async bez blokowania odpowiedzi).
- Zwraca `GenerateCandidatesResponseDto` klientowi; kandydaci pozostają efemeryczni.

## 5. Względy bezpieczeństwa
- Ograniczenie rozmiaru wejścia: odrzucenie >10k znaków oraz guard na wielkość body (np. limit ~25 KB).
- Sanitizacja inputów (trim, usunięcie znaków kontrolnych) przed logowaniem/analizą.
- Konfiguracja fetch do OpenRouter z `https`, ustawienie nagłówków wymaganych przez provider (np. `Authorization: Bearer`, `HTTP-Referer`).
- Klucz API wyłącznie w env (`import.meta.env.OPENROUTER_API_KEY`); brak ekspozycji w logach/odpowiedziach.
- Logowanie serwerowe ograniczone do metadanych (hash/length `source_text`) w celu ochrony danych.

## 6. Obsługa błędów
- 400 `VALIDATION_ERROR`: brak `source_text`, długość poza zakresem, `temperature` poza 0–1, zbyt długie `language`.
- 401 `AUTH_REQUIRED`: brak tokenu lub nieważna sesja Supabase.
- 400 `RATE_LIMITED`: przekroczenie ustalonego limitu wywołań (jeśli throttling aktywny).
- 500 `AI_PROVIDER_ERROR`: timeout, status 5xx z OpenRouter, niepoprawny JSON, brak 15 kandydatów.
- 500 `INTERNAL_ERROR`: problemy z Supabase (np. zapis telemetryczny), błędy serwisowe, nieprzewidziane wyjątki.
- Wszystkie błędy logowane z kontekstem (user id, trace id, skrócony hash `source_text`).

## 7. Rozważania dotyczące wydajności
- Ograniczyć maksymalny rozmiar wejścia (10k) i wprowadzić guard na duże payloady (odrzucić > ~25 KB JSON), aby chronić serwer.
- Reużyć pojedynczego fetch do OpenRouter; ustawić timeout i delikatny retry (1x dla 429/503) w serwisie. (póki co mock, nie rób faktycznego fetcha z openrouter)
- Walidacja odpowiedzi AI odbywa się po stronie serwera; w razie potrzeby przycinać teksty do limitów 200/500 znaków.
- Telemetria wykonywana asynchronicznie (nie blokuje odpowiedzi) lub z krótkim timeoutem.
- Monitorować opóźnienia API (logging czasu roundtrip) w celu szybkiej diagnozy regresji.

## 8. Kroki implementacji
1. Utwórz schemat Zod w `src/lib/validation/generateCandidates.schema.ts` oraz testy jednostkowe walidacji.
2. Dodaj serwis `src/lib/services/ai/openRouterClient.ts` (póki co mock, nie rób faktycznego fetcha z openrouter) oraz `generateCandidates.ts` (transformacja danych, walidacja wyników, generacja `generation_id`).
3. Przygotuj helper telemetryczny `src/lib/services/analytics/logEvent.ts` (wspólny dla innych endpointów) z fallbackiem w razie braku roli serwisowej.
4. Zaimplementuj Astro API route `src/pages/api/generate-candidates.ts`: auth guard, walidacja, wywołanie serwisu, obsługa błędów z mapowaniem statusów, logowanie.
5. Zaktualizuj dokumentację (OpenAPI/README) oraz `.ai/api-plan.md`, jeśli trzeba doprecyzować limit `temperature` lub zasady rate limitingu.

