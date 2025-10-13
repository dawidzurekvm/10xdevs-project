# Plan implementation for REST API endpoint
_Exported on 10/13/2025 at 10:33:52 GMT+2 from Cursor (1.7.44)_

---

**User**

Jesteś doświadczonym architektem oprogramowania, którego zadaniem jest stworzenie szczegółowego planu wdrożenia punktu końcowego REST API. Twój plan poprowadzi zespół programistów w skutecznym i poprawnym wdrożeniu tego punktu końcowego.

Zanim zaczniemy, zapoznaj się z poniższymi informacjami:

1. Route API specification:
<route_api_specification>
@api-plan.md 
</route_api_specification>

2. Related database resources:
<related_db_resources>
@db-plan.md 
</related_db_resources>

3. Definicje typów:
<type_definitions>
@types.ts 
</type_definitions>

3. Tech stack:
<tech_stack>
@tech-stack.md 
</tech_stack>

4. Implementation rules:
<implementation_rules>
@shared.mdc @astro.mdc @backend.mdc 
</implementation_rules>

Twoim zadaniem jest stworzenie kompleksowego planu wdrożenia endpointu interfejsu API REST dla endpointu generate-candidates. Przed dostarczeniem ostatecznego planu użyj znaczników <analysis>, aby przeanalizować informacje i nakreślić swoje podejście. W tej analizie upewnij się, że:

1. Podsumuj kluczowe punkty specyfikacji API.
2. Wymień wymagane i opcjonalne parametry ze specyfikacji API.
3. Wymień niezbędne typy DTO i Command Modele.
4. Zastanów się, jak wyodrębnić logikę do service (istniejącego lub nowego, jeśli nie istnieje).
5. Zaplanuj walidację danych wejściowych zgodnie ze specyfikacją API endpointa, zasobami bazy danych i regułami implementacji.
6. Określenie sposobu rejestrowania błędów w tabeli błędów (jeśli dotyczy).
7. Identyfikacja potencjalnych zagrożeń bezpieczeństwa w oparciu o specyfikację API i stack technologiczny.
8. Nakreśl potencjalne scenariusze błędów i odpowiadające im kody stanu.

Po przeprowadzeniu analizy utwórz szczegółowy plan wdrożenia w formacie markdown. Plan powinien zawierać następujące sekcje:

1. Przegląd punktu końcowego
2. Szczegóły żądania
3. Szczegóły odpowiedzi
4. Przepływ danych
5. Względy bezpieczeństwa
6. Obsługa błędów
7. Wydajność
8. Kroki implementacji

W całym planie upewnij się, że
- Używać prawidłowych kodów stanu API:
  - 200 dla pomyślnego odczytu
  - 201 dla pomyślnego utworzenia
  - 400 dla nieprawidłowych danych wejściowych
  - 401 dla nieautoryzowanego dostępu
  - 404 dla nie znalezionych zasobów
  - 500 dla błędów po stronie serwera
- Dostosowanie do dostarczonego stacku technologicznego
- Postępuj zgodnie z podanymi zasadami implementacji

Końcowym wynikiem powinien być dobrze zorganizowany plan wdrożenia w formacie markdown. Oto przykład tego, jak powinny wyglądać dane wyjściowe:

``markdown
# API Endpoint Implementation Plan: [Nazwa punktu końcowego]

## 1. Przegląd punktu końcowego
[Krótki opis celu i funkcjonalności punktu końcowego]

## 2. Szczegóły żądania
- Metoda HTTP: [GET/POST/PUT/DELETE]
- Struktura URL: [wzorzec URL]
- Parametry:
  - Wymagane: [Lista wymaganych parametrów]
  - Opcjonalne: [Lista opcjonalnych parametrów]
- Request Body: [Struktura treści żądania, jeśli dotyczy]

## 3. Wykorzystywane typy
[DTOs i Command Modele niezbędne do implementacji]

## 3. Szczegóły odpowiedzi
[Oczekiwana struktura odpowiedzi i kody statusu]

## 4. Przepływ danych
[Opis przepływu danych, w tym interakcji z zewnętrznymi usługami lub bazami danych]

## 5. Względy bezpieczeństwa
[Szczegóły uwierzytelniania, autoryzacji i walidacji danych]

## 6. Obsługa błędów
[Lista potencjalnych błędów i sposób ich obsługi]

## 7. Rozważania dotyczące wydajności
[Potencjalne wąskie gardła i strategie optymalizacji]

## 8. Etapy wdrożenia
1. [Krok 1]
2. [Krok 2]
3. [Krok 3]
...
```

Końcowe wyniki powinny składać się wyłącznie z planu wdrożenia w formacie markdown i nie powinny powielać ani powtarzać żadnej pracy wykonanej w sekcji analizy.

Pamiętaj, aby zapisać swój plan wdrożenia jako .ai/generate-candidates-implementation-plan.md. Upewnij się, że plan jest szczegółowy, przejrzysty i zapewnia kompleksowe wskazówki dla zespołu programistów.

---

**Cursor**

```markdown
# API Endpoint Implementation Plan: generate-candidates

## 1. Przegląd punktu końcowego
- Celem endpointu jest wygenerowanie 15 kandydatów fiszek na podstawie obszernego `source_text` użytkownika, bez trwałego zapisu fiszek w bazie.
- Wymaga autoryzowanego użytkownika Supabase; dane generowane są przez usługę OpenRouter (model GPT-4o mini) i zwracane jako odpowiedź JSON.
- Endpoint rejestruje ewentualne zdarzenia telemetryczne (`candidate_generated`) oraz propaguje spójny kształt odpowiedzi i błędów zgodnie z kontraktem API.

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
  - `language`: opcjonalny hint (np. ISO code), max 20 znaków po `trim()`.
  - `temperature`: opcjonalny float 0–1; domyślnie 0.5 jeśli pominięty.

## 3. Wykorzystywane typy
- `GenerateCandidatesCommand` (request payload, `src/types.ts`).
- `GenerateCandidatesResponseDto` (pełna odpowiedź, `src/types.ts`).
- `GeneratedCandidateDto` (element listy kandydatów, `src/types.ts`).
- `AnalyticsEventCommand` (wysłanie zdarzenia `candidate_generated`, `src/types.ts`).
- Serwisowe typy pomocnicze (np. `OpenRouterCandidate`, `OpenRouterRequestPayload`) zdefiniowane lokalnie w `src/lib/services/ai/generateCandidates.ts` lub dedykowanym kliencie.

## 4. Szczegóły odpowiedzi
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
- Zawsze 15 kandydatów; puste/wadliwe odpowiedzi traktujemy jako błąd serwera.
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

## 5. Przepływ danych
- Astro API route `src/pages/api/generate-candidates.ts` (lub `.astro`) pobiera Supabase client z `context.locals.supabase`.
- Waliduje request Zod schematem i przygotowuje `GenerateCandidatesCommand` (uzupełnia wartości domyślne, przycina teksty).
- Wywołuje serwis `generateCandidatesService` w `src/lib/services/ai/generateCandidates.ts`:
  - Buduje payload dla OpenRouter (`model`, `messages`, `temperature`, limity toków).
  - Używa dedykowanego klienta HTTP (`fetch` z AbortController, timeout np. 15s) z kluczem `import.meta.env.OPENROUTER_API_KEY`.
  - Normalizuje odpowiedź, waliduje liczbę kandydatów i pola (`≤200/500` znaków) oraz generuje `generation_id` (UUID v4).
- Po sukcesie enqueue/tworzy wpis telemetryczny:
  - albo bezpośrednim insertem do `public.analytics_events` przy użyciu roli serwisowej (jeśli dostępna w `locals.supabaseAdmin`),
  - albo deleguje do `src/lib/services/analytics/logCandidateGenerated.ts` (async bez blokowania odpowiedzi).
- Zwraca `GenerateCandidatesResponseDto` klientowi; brak trwałego zapisu kandydatów.

## 6. Względy bezpieczeństwa
- Wymuszenie sesji Supabase: sprawdzenie `getUser()`; brak użytkownika => 401.
- Ograniczenie rozmiaru wejścia: odrzucenie >10k znaków oraz wprowadzenie limitu na body (np. Astro `request.bodyUsed`, manualny check `Content-Length`).
- Sanitizacja inputów (trim, usunięcie znaków kontrolnych) przed logowaniem/analizą.
- Konfiguracja fetch do OpenRouter z `https`, ustawienie nagłówka `HTTP-Referer`/`X-Title` jeśli wymagane przez provider.
- Unikanie wycieku klucza API: przechowywanie w env, brak ekspozycji w odpowiedzi.
- Opcjonalnie wprowadzenie throttlingu (per-user cooldown) z użyciem Supabase RLS + `analytics_events` lub KV store (np. upsert w RPC) — z błędnym ruchem zwracamy 400 `RATE_LIMITED`.
- Logowanie serwerowe bez zawartości pełnego `source_text` (tylko hash/length) w celu ochrony danych.

## 7. Obsługa błędów
- 400 `VALIDATION_ERROR`: brak `source_text`, długość poza zakresem, `temperature` poza 0–1, zbyt długie `language`.
- 401 `AUTH_REQUIRED`: brak tokenu, nieważna sesja Supabase.
- 400 `RATE_LIMITED`: przekroczenie ustalonego limitu wywołań (jeśli throttling aktywny).
- 500 `AI_PROVIDER_ERROR`: timeout, status 5xx z OpenRouter, niepoprawny JSON, brak 15 kandydatów.
- 500 `INTERNAL_ERROR`: problemy z Supabase (np. zapis telemetryczny), błędy w serwisie.
- Wszystkie błędy logowane z kontekstem (user id, trace id, skrócony hash `source_text`).

## 8. Rozważania dotyczące wydajności
- Ograniczyć maksymalny rozmiar wejścia (10k) i wprowadzić guard na duże payloady (odrzucić > ~25 KB JSON) aby chronić serwer.
- Reużyć pojedynczego fetch (brak dodatkowych roundtripów); ustawić timeout i retry (1 retry na 429/503) w serwisie.
- Walidacja odpowiedzi AI odbywa się po stronie serwera; ewentualne przycinanie tekstów do limitów 200/500 znaków.
- Możliwe cache’owanie `language`/`source_text` hash → response dla identycznych zapytań (opcjonalne; nie w MVP).
- Telemetria wykonywana asynchronicznie (nie blokuje odpowiedzi) lub z krótkim timeoutem.

## 9. Etapy wdrożenia
1. Utwórz schemat Zod w `src/lib/validation/generateCandidates.schema.ts` oraz testy jednostkowe walidacji.
2. Dodaj serwis `src/lib/services/ai/openRouterClient.ts` (konfiguracja fetch, timeout, obsługa błędów) oraz `generateCandidates.ts` (transformacja danych, walidacja wyników, generacja `generation_id`).
3. Przygotuj helper telemetryczny `src/lib/services/analytics/logEvent.ts` (wspólny dla innych endpointów), z fallbackiem w razie braku roli serwisowej.
4. Zaimplementuj Astro API route `src/pages/api/generate-candidates.ts`: auth guard, walidacja, wywołanie serwisu, obsługa błędów z mapowaniem statusów, logowanie.
5. Dodaj testy integracyjne (np. Vitest) pokrywające sukces, błędy walidacji, brak auth, symulację błędu OpenRouter (mock fetch).
6. Zaktualizuj dokumentację OpenAPI/README i .ai/api-plan.md, jeśli trzeba doprecyzować sekcję (np. limit temperatury, rate limiting).
7. Wprowadź monitoring logów (np. wrapper loggera) oraz upewnij się, że klucze env są skonfigurowane w środowiskach (Dev/Prod).

```

```markdown
# API Endpoint Implementation Plan: generate-candidates

## 1. Przegląd punktu końcowego
- Celem endpointu jest wygenerowanie 15 kandydatów fiszek na podstawie obszernego `source_text` użytkownika, bez trwałego zapisu w bazie.
- Wymaga autoryzowanego użytkownika Supabase; dane generowane są przez usługę OpenRouter (model GPT-4o mini) i zwracane jako odpowiedź JSON.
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
- Wykorzystywane typy: `GenerateCandidatesResponseDto`, `GeneratedCandidateDto`, `GenerateCandidatesCommand`, `AnalyticsEventCommand` (wszystkie w `src/types.ts`).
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
  - Używa dedykowanego klienta HTTP (`fetch` z AbortController, timeout np. 15s) z kluczem `import.meta.env.OPENROUTER_API_KEY`.
  - Normalizuje odpowiedź, waliduje liczbę kandydatów i pola (`≤200/500` znaków) oraz generuje `generation_id` (UUID v4).
- Po sukcesie enqueue/tworzy wpis telemetryczny:
  - albo bezpośrednim insertem do `public.analytics_events` przy użyciu roli serwisowej (jeśli dostępna w `locals.supabaseAdmin`),
  - albo deleguje do `src/lib/services/analytics/logCandidateGenerated.ts` (async bez blokowania odpowiedzi).
- Zwraca `GenerateCandidatesResponseDto` klientowi; kandydaci pozostają efemeryczni.

## 5. Względy bezpieczeństwa
- Wymuszenie sesji Supabase: sprawdzenie `getUser()`; brak użytkownika => 401.
- Ograniczenie rozmiaru wejścia: odrzucenie >10k znaków oraz guard na wielkość body (np. limit ~25 KB).
- Sanitizacja inputów (trim, usunięcie znaków kontrolnych) przed logowaniem/analizą.
- Konfiguracja fetch do OpenRouter z `https`, ustawienie nagłówków wymaganych przez provider (np. `Authorization: Bearer`, `HTTP-Referer`).
- Klucz API wyłącznie w env (`import.meta.env.OPENROUTER_API_KEY`); brak ekspozycji w logach/odpowiedziach.
- Opcjonalny throttling (per-user cooldown) z użyciem Supabase RLS + `analytics_events` lub dedykowanego storage; przy naruszeniu zwracamy 400 `RATE_LIMITED`.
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
- Reużyć pojedynczego fetch do OpenRouter; ustawić timeout i delikatny retry (1x dla 429/503) w serwisie.
- Walidacja odpowiedzi AI odbywa się po stronie serwera; w razie potrzeby przycinać teksty do limitów 200/500 znaków.
- Telemetria wykonywana asynchronicznie (nie blokuje odpowiedzi) lub z krótkim timeoutem.
- Monitorować opóźnienia API (logging czasu roundtrip) w celu szybkiej diagnozy regresji.

## 8. Kroki implementacji
1. Utwórz schemat Zod w `src/lib/validation/generateCandidates.schema.ts` oraz testy jednostkowe walidacji.
2. Dodaj serwis `src/lib/services/ai/openRouterClient.ts` (konfiguracja fetch, timeout, obsługa błędów) oraz `generateCandidates.ts` (transformacja danych, walidacja wyników, generacja `generation_id`).
3. Przygotuj helper telemetryczny `src/lib/services/analytics/logEvent.ts` (wspólny dla innych endpointów) z fallbackiem w razie braku roli serwisowej.
4. Zaimplementuj Astro API route `src/pages/api/generate-candidates.ts`: auth guard, walidacja, wywołanie serwisu, obsługa błędów z mapowaniem statusów, logowanie.
5. Dodaj testy integracyjne (np. Vitest) pokrywające sukces, błędy walidacji, brak auth, symulację błędu OpenRouter (mock fetch).
6. Zaktualizuj dokumentację (OpenAPI/README) oraz `.ai/api-plan.md`, jeśli trzeba doprecyzować limit `temperature` lub zasady rate limitingu.
7. Wprowadź monitoring logów (wrapper loggera) i upewnij się, że klucze env są skonfigurowane w środowiskach (Dev/Prod).


```

```markdown
# API Endpoint Implementation Plan: generate-candidates

## 1. Przegląd punktu końcowego
- Celem endpointu jest wygenerowanie 15 kandydatów fiszek na podstawie obszernego `source_text` użytkownika, bez trwałego zapisu w bazie.
- Wymaga autoryzowanego użytkownika Supabase; dane generowane są przez usługę OpenRouter (model GPT-4o mini) i zwracane jako odpowiedź JSON.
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

## 3. Wykorzystywane typy
- `GenerateCandidatesCommand` (request payload).
- `GenerateCandidatesResponseDto` (pełna odpowiedź).
- `GeneratedCandidateDto` (element listy kandydatów).
- `AnalyticsEventCommand` (zdarzenia telemetryczne).

## 4. Szczegóły odpowiedzi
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

## 5. Przepływ danych
- Astro API route `src/pages/api/generate-candidates.ts` (lub `.astro`) pobiera Supabase client z `context.locals.supabase`.
- Waliduje request Zod schematem i przygotowuje `GenerateCandidatesCommand` (uzupełnia wartości domyślne, przycina teksty).
- Wywołuje serwis `generateCandidatesService` w `src/lib/services/ai/generateCandidates.ts`:
  - Buduje payload dla OpenRouter (`model`, `messages`, `temperature`, limity toków).
  - Używa dedykowanego klienta HTTP (`fetch` z AbortController, timeout np. 15s) z kluczem `import.meta.env.OPENROUTER_API_KEY`.
  - Normalizuje odpowiedź, waliduje liczbę kandydatów i pola (`≤200/500` znaków) oraz generuje `generation_id` (UUID v4).
- Po sukcesie enqueue/tworzy wpis telemetryczny:
  - albo bezpośrednim insertem do `public.analytics_events` przy użyciu roli serwisowej (jeśli dostępna w `locals.supabaseAdmin`),
  - albo deleguje do `src/lib/services/analytics/logCandidateGenerated.ts` (async bez blokowania odpowiedzi).
- Zwraca `GenerateCandidatesResponseDto` klientowi; kandydaci pozostają efemeryczni.

## 6. Względy bezpieczeństwa
- Wymuszenie sesji Supabase: sprawdzenie `getUser()`; brak użytkownika => 401.
- Ograniczenie rozmiaru wejścia: odrzucenie >10k znaków oraz guard na wielkość body (np. limit ~25 KB).
- Sanitizacja inputów (trim, usunięcie znaków kontrolnych) przed logowaniem/analizą.
- Konfiguracja fetch do OpenRouter z `https`, ustawienie nagłówków wymaganych przez provider (np. `Authorization: Bearer`, `HTTP-Referer`).
- Klucz API wyłącznie w env (`import.meta.env.OPENROUTER_API_KEY`); brak ekspozycji w logach/odpowiedziach.
- Opcjonalny throttling (per-user cooldown) z użyciem Supabase RLS + `analytics_events` lub dedykowanego storage; przy naruszeniu zwracamy 400 `RATE_LIMITED`.
- Logowanie serwerowe ograniczone do metadanych (hash/length `source_text`) w celu ochrony danych.

## 7. Obsługa błędów
- 400 `VALIDATION_ERROR`: brak `source_text`, długość poza zakresem, `temperature` poza 0–1, zbyt długie `language`.
- 401 `AUTH_REQUIRED`: brak tokenu lub nieważna sesja Supabase.
- 400 `RATE_LIMITED`: przekroczenie ustalonego limitu wywołań (jeśli throttling aktywny).
- 500 `AI_PROVIDER_ERROR`: timeout, status 5xx z OpenRouter, niepoprawny JSON, brak 15 kandydatów.
- 500 `INTERNAL_ERROR`: problemy z Supabase (np. zapis telemetryczny), błędy serwisowe, nieprzewidziane wyjątki.
- Wszystkie błędy logowane z kontekstem (user id, trace id, skrócony hash `source_text`).

## 8. Rozważania dotyczące wydajności
- Ograniczyć maksymalny rozmiar wejścia (10k) i wprowadzić guard na duże payloady (odrzucić > ~25 KB JSON), aby chronić serwer.
- Reużyć pojedynczego fetch do OpenRouter; ustawić timeout i delikatny retry (1x dla 429/503) w serwisie.
- Walidacja odpowiedzi AI odbywa się po stronie serwera; w razie potrzeby przycinać teksty do limitów 200/500 znaków.
- Telemetria wykonywana asynchronicznie (nie blokuje odpowiedzi) lub z krótkim timeoutem.
- Monitorować opóźnienia API (logging czasu roundtrip) w celu szybkiej diagnozy regresji.

## 9. Kroki implementacji
1. Utwórz schemat Zod w `src/lib/validation/generateCandidates.schema.ts` oraz testy jednostkowe walidacji.
2. Dodaj serwis `src/lib/services/ai/openRouterClient.ts` (konfiguracja fetch, timeout, obsługa błędów) oraz `generateCandidates.ts` (transformacja danych, walidacja wyników, generacja `generation_id`).
3. Przygotuj helper telemetryczny `src/lib/services/analytics/logEvent.ts` (wspólny dla innych endpointów) z fallbackiem w razie braku roli serwisowej.
4. Zaimplementuj Astro API route `src/pages/api/generate-candidates.ts`: auth guard, walidacja, wywołanie serwisu, obsługa błędów z mapowaniem statusów, logowanie.
5. Dodaj testy integracyjne (np. Vitest) pokrywające sukces, błędy walidacji, brak auth, symulację błędu OpenRouter (mock fetch).
6. Zaktualizuj dokumentację (OpenAPI/README) oraz `.ai/api-plan.md`, jeśli trzeba doprecyzować limit `temperature` lub zasady rate limitingu.
7. Wprowadź monitoring logów (wrapper loggera) i upewnij się, że klucze env są skonfigurowane w środowiskach (Dev/Prod).


```

```markdown
# API Endpoint Implementation Plan: generate-candidates

## 1. Przegląd punktu końcowego
- Celem endpointu jest wygenerowanie 15 kandydatów fiszek na podstawie obszernego `source_text` użytkownika, bez trwałego zapisu w bazie.
- Wymaga autoryzowanego użytkownika Supabase; dane generowane są przez usługę OpenRouter (model GPT-4o mini) i zwracane jako odpowiedź JSON.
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
  - Używa dedykowanego klienta HTTP (`fetch` z AbortController, timeout np. 15s) z kluczem `import.meta.env.OPENROUTER_API_KEY`.
  - Normalizuje odpowiedź, waliduje liczbę kandydatów i pola (`≤200/500` znaków) oraz generuje `generation_id` (UUID v4).
- Po sukcesie enqueue/tworzy wpis telemetryczny:
  - albo bezpośrednim insertem do `public.analytics_events` przy użyciu roli serwisowej (jeśli dostępna w `locals.supabaseAdmin`),
  - albo deleguje do `src/lib/services/analytics/logCandidateGenerated.ts` (async bez blokowania odpowiedzi).
- Zwraca `GenerateCandidatesResponseDto` klientowi; kandydaci pozostają efemeryczni.

## 5. Względy bezpieczeństwa
- Wymuszenie sesji Supabase: sprawdzenie `getUser()`; brak użytkownika => 401.
- Ograniczenie rozmiaru wejścia: odrzucenie >10k znaków oraz guard na wielkość body (np. limit ~25 KB).
- Sanitizacja inputów (trim, usunięcie znaków kontrolnych) przed logowaniem/analizą.
- Konfiguracja fetch do OpenRouter z `https`, ustawienie nagłówków wymaganych przez provider (np. `Authorization: Bearer`, `HTTP-Referer`).
- Klucz API wyłącznie w env (`import.meta.env.OPENROUTER_API_KEY`); brak ekspozycji w logach/odpowiedziach.
- Opcjonalny throttling (per-user cooldown) z użyciem Supabase RLS + `analytics_events` lub dedykowanego storage; przy naruszeniu zwracamy 400 `RATE_LIMITED`.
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
- Reużyć pojedynczego fetch do OpenRouter; ustawić timeout i delikatny retry (1x dla 429/503) w serwisie.
- Walidacja odpowiedzi AI odbywa się po stronie serwera; w razie potrzeby przycinać teksty do limitów 200/500 znaków.
- Telemetria wykonywana asynchronicznie (nie blokuje odpowiedzi) lub z krótkim timeoutem.
- Monitorować opóźnienia API (logging czasu roundtrip) w celu szybkiej diagnozy regresji.

## 8. Kroki implementacji
1. Utwórz schemat Zod w `src/lib/validation/generateCandidates.schema.ts` oraz testy jednostkowe walidacji.
2. Dodaj serwis `src/lib/services/ai/openRouterClient.ts` (konfiguracja fetch, timeout, obsługa błędów) oraz `generateCandidates.ts` (transformacja danych, walidacja wyników, generacja `generation_id`).
3. Przygotuj helper telemetryczny `src/lib/services/analytics/logEvent.ts` (wspólny dla innych endpointów) z fallbackiem w razie braku roli serwisowej.
4. Zaimplementuj Astro API route `src/pages/api/generate-candidates.ts`: auth guard, walidacja, wywołanie serwisu, obsługa błędów z mapowaniem statusów, logowanie.
5. Dodaj testy integracyjne (np. Vitest) pokrywające sukces, błędy walidacji, brak auth, symulację błędu OpenRouter (mock fetch).
6. Zaktualizuj dokumentację (OpenAPI/README) oraz `.ai/api-plan.md`, jeśli trzeba doprecyzować limit `temperature` lub zasady rate limitingu.
7. Wprowadź monitoring logów (wrapper loggera) i upewnij się, że klucze env są skonfigurowane w środowiskach (Dev/Prod).


```

# API Endpoint Implementation Plan: generate-candidates

## 1. Przegląd punktu końcowego
- Generuje 15 kandydatów fiszek z podanego `source_text` bez trwałego zapisu.
- Wymaga uwierzytelnionego użytkownika Supabase; korzysta z OpenRouter (GPT-4o mini).
- Zwraca typowaną odpowiedź JSON i loguje zdarzenie `candidate_generated`.

## 2. Szczegóły żądania
- Metoda HTTP: POST
- Struktura URL: `/api/generate-candidates`
- Nagłówki: `Authorization: Bearer <jwt>` lub Supabase cookies; `Content-Type: application/json`
- Parametry:
  - Wymagane: `source_text`
  - Opcjonalne: `language`, `temperature`
- Request Body:
  ```json
  {
    "source_text": "string",
    "language": "string | null",
    "temperature": 0.5
  }
  ```
  - `source_text`: po `trim()` 1000–10000 znaków.
  - `language`: opcjonalny hint, sugerowany limit 20 znaków po `trim()`.
  - `temperature`: float 0–1; domyślnie 0.5.

## 3. Szczegóły odpowiedzi
- Zwracane DTO: `GenerateCandidatesResponseDto` (`generation_id`, lista `GeneratedCandidateDto`); request używa `GenerateCandidatesCommand`; telemetria `AnalyticsEventCommand`.
- Sukces `200 OK`:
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
- Błędy:
  ```json
  {
    "error": {
      "code": "AUTH_REQUIRED|VALIDATION_ERROR|AI_PROVIDER_ERROR|RATE_LIMITED|INTERNAL_ERROR",
      "message": "human readable",
      "details": {"field": "explanation"}
    }
  }
  ```
- Statusy: 200 sukces, 400 walidacja, 401 brak autoryzacji, 500 błędy zewnętrzne/serwera.

## 4. Przepływ danych
- API route `src/pages/api/generate-candidates.ts` uzyskuje `context.locals.supabase`.
- Waliduje payload Zod schematem, trimuje, uzupełnia domyślne wartości.
- Wywołuje `generateCandidatesService` (`src/lib/services/ai/generateCandidates.ts`):
  - Buduje request do OpenRouter (model, messages, temperature, limity toków).
  - Korzysta z `openRouterClient` (`fetch` + AbortController, timeout ~15 s, klucz `import.meta.env.OPENROUTER_API_KEY`).
  - Normalizuje odpowiedź, weryfikuje 15 kandydatów oraz limity 200/500 znaków, generuje `generation_id` (UUID v4).
- Po sukcesie loguje zdarzenie telemetryczne (wstawka do `analytics_events` lub helper `logCandidateGenerated`).
- Zwraca `GenerateCandidatesResponseDto`; brak zapisu kandydatów w DB.

## 5. Względy bezpieczeństwa
- Guard autoryzacji (`supabase.auth.getUser()`); brak użytkownika → 401.
- Limity wejścia: odrzucić >10k znaków, kontrola rozmiaru body (~25 KB).
- Sanitizacja (trim, usunięcie znaków kontrolnych) przed logowaniem.
- Bezpieczny fetch do OpenRouter: HTTPS, wymagane nagłówki, brak ujawnienia klucza.
- Przechowywanie klucza tylko w env; czyszczenie logów z wrażliwych danych.
- Opcjonalny throttling per użytkownik z wykorzystaniem Supabase (np. `analytics_events`).
- Logowanie tylko metadanych (`user_id`, długość, hash `source_text`).

## 6. Obsługa błędów
- 400 `VALIDATION_ERROR`: brak `source_text` lub długość poza zakresem, `temperature` poza 0–1, `language` zbyt długie.
- 401 `AUTH_REQUIRED`: brak/niepoprawny token Supabase.
- 400 `RATE_LIMITED`: przekroczony limit wywołań (jeśli wdrożony).
- 500 `AI_PROVIDER_ERROR`: timeout, niepoprawna odpowiedź OpenRouter, brak 15 kandydatów.
- 500 `INTERNAL_ERROR`: problem z Supabase, telemetrią, nieoczekiwany wyjątek.
- Każdy błąd logowany z kontekstem (user id, trace id, hash `source_text`); brak przechowywania pełnego tekstu.

## 7. Rozważania dotyczące wydajności
- Ograniczenie długości wejścia i JSON payload chroni serwer.
- Jeden request do OpenRouter, timeout + retry (1x na 429/503) w serwisie.
- Walidacja odpowiedzi AI oraz ewentualne przycinanie pól przed zwróceniem.
- Telemetria asynchroniczna lub z krótkim timeoutem, aby nie blokować odpowiedzi.
- Monitoring czasu roundtrip i obserwowalności w logach.

## 8. Kroki implementacji
1. Zdefiniuj schemat Zod w `src/lib/validation/generateCandidates.schema.ts` i dopisz testy walidacji.
2. Stwórz `src/lib/services/ai/openRouterClient.ts` (konfiguracja fetch, timeout, mapowanie błędów) i `generateCandidates.ts` (budowa promptu, walidacja odpowiedzi, UUID).
3. Przygotuj helper telemetryczny `src/lib/services/analytics/logEvent.ts` obsługujący zapis `candidate_generated`.
4. Zaimplementuj endpoint `src/pages/api/generate-candidates.ts`: auth guard, walidacja, wywołanie serwisu, mapowanie błędów do statusów.
5. Dodaj testy integracyjne (np. Vitest) symulujące sukces, walidację, brak auth, błędy OpenRouter (mock fetch).
6. Zaktualizuj dokumentację (OpenAPI/README, `.ai/api-plan.md`) z limitami `temperature` i zasadami rate limitingu.
7. Skonfiguruj logowanie i monitoring (trace id, metadane), upewnij się, że `OPENROUTER_API_KEY` jest ustawiony w środowiskach.

```json
  {
    "source_text": "string",
    "language": "string | null",
    "temperature": 0.5
  }
  ```
  - `source_text`: po `trim()` 1000–10000 znaków.
  - `language`: opcjonalny hint, sugerowany limit 20 znaków po `trim()`.
  - `temperature`: float 0–1; domyślnie 0.5.

## 3. Szczegóły odpowiedzi
- Zwracane DTO: `GenerateCandidatesResponseDto` (`generation_id`, lista `GeneratedCandidateDto`); request używa `GenerateCandidatesCommand`; telemetria `AnalyticsEventCommand`.
- Sukces `200 OK`:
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
- Błędy:
  ```json
  {
    "error": {
      "code": "AUTH_REQUIRED|VALIDATION_ERROR|AI_PROVIDER_ERROR|RATE_LIMITED|INTERNAL_ERROR",
      "message": "human readable",
      "details": {"field": "explanation"}
    }
  }
  ```
- Statusy: 200 sukces, 400 walidacja, 401 brak autoryzacji, 500 błędy zewnętrzne/serwera.

## 4. Przepływ danych
- API route `src/pages/api/generate-candidates.ts` uzyskuje `context.locals.supabase`.
- Waliduje payload Zod schematem, trimuje, uzupełnia domyślne wartości.
- Wywołuje `generateCandidatesService` (`src/lib/services/ai/generateCandidates.ts`):
  - Buduje request do OpenRouter (model, messages, temperature, limity toków).
  - Korzysta z `openRouterClient` (`fetch` + AbortController, timeout ~15 s, klucz `import.meta.env.OPENROUTER_API_KEY`).
  - Normalizuje odpowiedź, weryfikuje 15 kandydatów oraz limity 200/500 znaków, generuje `generation_id` (UUID v4).
- Po sukcesie loguje zdarzenie telemetryczne (wstawka do `analytics_events` lub helper `logCandidateGenerated`).
- Zwraca `GenerateCandidatesResponseDto`; brak zapisu kandydatów w DB.

## 5. Względy bezpieczeństwa
- Guard autoryzacji (`supabase.auth.getUser()`); brak użytkownika → 401.
- Limity wejścia: odrzucić >10k znaków, kontrola rozmiaru body (~25 KB).
- Sanitizacja (trim, usunięcie znaków kontrolnych) przed logowaniem.
- Bezpieczny fetch do OpenRouter: HTTPS, wymagane nagłówki, brak ujawnienia klucza.
- Przechowywanie klucza tylko w env; czyszczenie logów z wrażliwych danych.
- Opcjonalny throttling per użytkownik z wykorzystaniem Supabase (np. `analytics_events`).
- Logowanie tylko metadanych (`user_id`, długość, hash `source_text`).

## 6. Obsługa błędów
- 400 `VALIDATION_ERROR`: brak `source_text` lub długość poza zakresem, `temperature` poza 0–1, `language` zbyt długie.
- 401 `AUTH_REQUIRED`: brak/niepoprawny token Supabase.
- 400 `RATE_LIMITED`: przekroczony limit wywołań (jeśli wdrożony).
- 500 `AI_PROVIDER_ERROR`: timeout, niepoprawna odpowiedź OpenRouter, brak 15 kandydatów.
- 500 `INTERNAL_ERROR`: problem z Supabase, telemetrią, nieoczekiwany wyjątek.
- Każdy błąd logowany z kontekstem (user id, trace id, hash `source_text`); brak przechowywania pełnego tekstu.

## 7. Rozważania dotyczące wydajności
- Ograniczenie długości wejścia i JSON payload chroni serwer.
- Jeden request do OpenRouter, timeout + retry (1x na 429/503) w serwisie.
- Walidacja odpowiedzi AI oraz ewentualne przycinanie pól przed zwróceniem.
- Telemetria asynchroniczna lub z krótkim timeoutem, aby nie blokować odpowiedzi.
- Monitoring czasu roundtrip i obserwowalności w logach.

## 8. Kroki implementacji
1. Zdefiniuj schemat Zod w `src/lib/validation/generateCandidates.schema.ts` i dopisz testy walidacji.
2. Stwórz `src/lib/services/ai/openRouterClient.ts` (konfiguracja fetch, timeout, mapowanie błędów) i `generateCandidates.ts` (budowa promptu, walidacja odpowiedzi, UUID).
3. Przygotuj helper telemetryczny `src/lib/services/analytics/logEvent.ts` obsługujący zapis `candidate_generated`.
4. Zaimplementuj endpoint `src/pages/api/generate-candidates.ts`: auth guard, walidacja, wywołanie serwisu, mapowanie błędów do statusów.
5. Dodaj testy integracyjne (np. Vitest) symulujące sukces, walidację, brak auth, błędy OpenRouter (mock fetch).
6. Zaktualizuj dokumentację (OpenAPI/README, `.ai/api-plan.md`) z limitami `temperature` i zasadami rate limitingu.
7. Skonfiguruj logowanie i monitoring (trace id, metadane), upewnij się, że `OPENROUTER_API_KEY` jest ustawiony w środowiskach.
```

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

```json
  {
    "error": {
      "code": "AUTH_REQUIRED|VALIDATION_ERROR|AI_PROVIDER_ERROR|RATE_LIMITED|INTERNAL_ERROR",
      "message": "human readable",
      "details": {"field": "explanation"}
    }
  }
```

