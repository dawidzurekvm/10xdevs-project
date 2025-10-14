# Comprehensive REST API plan development
_Exported on 10/13/2025 at 08:55:38 GMT+2 from Cursor (1.7.44)_

---

**User**

<db-plan>
@db-plan.md 
</db-plan>

<prd>
@prd.md 
</prd>

<tech-stack>
@tech-stack.md 
</tech-stack>

Jesteś doświadczonym architektem API, którego zadaniem jest stworzenie kompleksowego planu API REST. Twój plan będzie oparty na podanym schemacie bazy danych, dokumencie wymagań produktu (PRD) i stacku technologicznym podanym powyżej. Uważnie przejrzyj dane wejściowe i wykonaj następujące kroki:

1. Przeanalizuj schemat bazy danych:
   - Zidentyfikuj główne encje (tabele)
   - Zanotuj relacje między jednostkami
   - Rozważ wszelkie indeksy, które mogą mieć wpływ na projekt API
   - Zwróć uwagę na warunki walidacji określone w schemacie.

2. Przeanalizuj PRD:
   - Zidentyfikuj kluczowe cechy i funkcjonalności
   - Zwróć uwagę na konkretne wymagania dotyczące operacji na danych (pobieranie, tworzenie, aktualizacja, usuwanie)
   - Zidentyfikuj wymagania logiki biznesowej, które wykraczają poza operacje CRUD

3. Rozważ stack technologiczny:
   - Upewnij się, że plan API jest zgodny z określonymi technologiami.
   - Rozważ, w jaki sposób te technologie mogą wpłynąć na projekt API

4. Tworzenie kompleksowego planu interfejsu API REST:
   - Zdefiniowanie głównych zasobów w oparciu o encje bazy danych i wymagania PRD
   - Zaprojektowanie punktów końcowych CRUD dla każdego zasobu
   - Zaprojektuj punkty końcowe dla logiki biznesowej opisanej w PRD
   - Uwzględnienie paginacji, filtrowania i sortowania dla punktów końcowych listy.
   - Zaplanuj odpowiednie użycie metod HTTP
   - Zdefiniowanie struktur ładunku żądania i odpowiedzi
   - Uwzględnienie mechanizmów uwierzytelniania i autoryzacji, jeśli wspomniano o nich w PRD
   - Rozważenie ograniczenia szybkości i innych środków bezpieczeństwa

Przed dostarczeniem ostatecznego planu, pracuj wewnątrz tagów <api_analysis> w swoim bloku myślenia, aby rozbić swój proces myślowy i upewnić się, że uwzględniłeś wszystkie niezbędne aspekty. W tej sekcji:

1. Wymień główne encje ze schematu bazy danych. Ponumeruj każdą encję i zacytuj odpowiednią część schematu.
2. Wymień kluczowe funkcje logiki biznesowej z PRD. Ponumeruj każdą funkcję i zacytuj odpowiednią część PRD.
3. Zmapuj funkcje z PRD do potencjalnych punktów końcowych API. Dla każdej funkcji rozważ co najmniej dwa możliwe projekty punktów końcowych i wyjaśnij, który z nich wybrałeś i dlaczego.
4. Rozważ i wymień wszelkie wymagania dotyczące bezpieczeństwa i wydajności. Dla każdego wymagania zacytuj część dokumentów wejściowych, która je obsługuje.
5. Wyraźnie mapuj logikę biznesową z PRD na punkty końcowe API.
6. Uwzględnienie warunków walidacji ze schematu bazy danych w planie API.

Ta sekcja może być dość długa.

Ostateczny plan API powinien być sformatowany w markdown i zawierać następujące sekcje:

```markdown
# REST API Plan

## 1. Zasoby
- Wymień każdy główny zasób i odpowiadającą mu tabelę bazy danych

## 2. Punkty końcowe
Dla każdego zasobu podaj:
- Metoda HTTP
- Ścieżka URL
- Krótki opis
- Parametry zapytania (jeśli dotyczy)
- Struktura ładunku żądania JSON (jeśli dotyczy)
- Struktura ładunku odpowiedzi JSON
- Kody i komunikaty powodzenia
- Kody i komunikaty błędów

## 3. Uwierzytelnianie i autoryzacja
- Opisz wybrany mechanizm uwierzytelniania i szczegóły implementacji

## 4. Walidacja i logika biznesowa
- Lista warunków walidacji dla każdego zasobu
- Opisz, w jaki sposób logika biznesowa jest zaimplementowana w API
```

Upewnij się, że Twój plan jest kompleksowy, dobrze skonstruowany i odnosi się do wszystkich aspektów materiałów wejściowych. Jeśli musisz przyjąć jakieś założenia z powodu niejasnych informacji wejściowych, określ je wyraźnie w swojej analizie.

Końcowy wynik powinien składać się wyłącznie z planu API w formacie markdown w języku angielskim, który zapiszesz w .ai/api-plan.md i nie powinien powielać ani powtarzać żadnej pracy wykonanej w bloku myślenia.

---

**Cursor**

I'll set up a task list for drafting the REST API plan, then start writing the plan into `.ai/api-plan.md`.

I'll analyze the inputs and start drafting the REST API plan, then write it to `.ai/api-plan.md`.

I’ve finalized the REST API plan contents and will write them to `.ai/api-plan.md`.

```markdown
# REST API Plan

## 1. Resources
- Flashcard — table `public.flashcards`
- CandidateGeneration (ephemeral) — not stored; returned by AI generator
- AnalyticsEvent — table `public.analytics_events` (server-only)
- Auth/Session — provided by Supabase Auth (JWT-based)

## 2. Endpoints

### 2.1 Flashcards

- Method: GET
  - Path: /api/flashcards
  - Description: List current user’s flashcards with keyset pagination, optional search and filters.
  - Query params:
    - limit (number; default 20, max 50)
    - cursor (string; base64 of `{created_at,id}` for keyset pagination)
    - q (string; full-text ILIKE over `front_text || ' ' || back_text`)
    - source (enum: ai | ai_edited | manual)
    - since (ISO timestamp; inclusive lower bound on created_at)
    - until (ISO timestamp; inclusive upper bound on created_at)
  - Response JSON:
    {
      "items": [
        {
          "id": "uuid",
          "front_text": "string",
          "back_text": "string",
          "source": "ai|ai_edited|manual",
          "created_at": "ISO-8601",
          "updated_at": "ISO-8601"
        }
      ],
      "next_cursor": "string|null",
      "has_more": true
    }
  - Success:
    - 200 OK
  - Errors:
    - 401 Unauthorized — AUTH_REQUIRED
    - 422 Unprocessable Entity — VALIDATION_ERROR (bad query params)
    - 500 Internal Server Error — INTERNAL_ERROR

- Method: GET
  - Path: /api/flashcards/{id}
  - Description: Fetch a single flashcard owned by current user.
  - Response JSON:
    {
      "id": "uuid",
      "front_text": "string",
      "back_text": "string",
      "source": "ai|ai_edited|manual",
      "created_at": "ISO-8601",
      "updated_at": "ISO-8601"
    }
  - Success:
    - 200 OK
  - Errors:
    - 401 Unauthorized — AUTH_REQUIRED
    - 404 Not Found — NOT_FOUND
    - 403 Forbidden — FORBIDDEN (RLS denies)
    - 500 Internal Server Error — INTERNAL_ERROR

- Method: POST (manual creation)
  - Path: /api/flashcards
  - Description: Create a manual flashcard. Persists via DB RPC to ensure analytics event.
  - Request JSON:
    {
      "front_text": "string (trimmed, ≤200 chars)",
      "back_text": "string (trimmed, ≤500 chars)"
    }
  - Response JSON:
    {
      "id": "uuid"
    }
  - Success:
    - 201 Created
  - Errors:
    - 401 Unauthorized — AUTH_REQUIRED
    - 422 Unprocessable Entity — VALIDATION_ERROR (lengths/empty)
    - 409 Conflict — CONSTRAINT_VIOLATION (check constraints)
    - 500 Internal Server Error — INTERNAL_ERROR

- Method: PATCH
  - Path: /api/flashcards/{id}
  - Description: Update `front_text` and/or `back_text` inline. DB trigger auto-updates `source` from `ai` → `ai_edited` when content changes; `owner_id` and `created_at` are immutable.
  - Request JSON:
    {
      "front_text": "string (optional; trimmed, ≤200 chars)",
      "back_text": "string (optional; trimmed, ≤500 chars)"
    }
  - Response JSON:
    {
      "id": "uuid",
      "front_text": "string",
      "back_text": "string",
      "source": "ai|ai_edited|manual",
      "created_at": "ISO-8601",
      "updated_at": "ISO-8601"
    }
  - Success:
    - 200 OK
  - Errors:
    - 401 Unauthorized — AUTH_REQUIRED
    - 403 Forbidden — FORBIDDEN (not owner per RLS)
    - 404 Not Found — NOT_FOUND
    - 422 Unprocessable Entity — VALIDATION_ERROR (lengths/empty)
    - 409 Conflict — IMMUTABLE_FIELD (attempt to change `owner_id`/`created_at`)
    - 500 Internal Server Error — INTERNAL_ERROR

- Method: DELETE
  - Path: /api/flashcards/{id}
  - Description: Delete a flashcard owned by current user.
  - Response JSON:
    {
      "id": "uuid",
      "deleted": true
    }
  - Success:
    - 200 OK
  - Errors:
    - 401 Unauthorized — AUTH_REQUIRED
    - 403 Forbidden — FORBIDDEN
    - 404 Not Found — NOT_FOUND
    - 500 Internal Server Error — INTERNAL_ERROR

### 2.2 Bulk save selected/all AI candidates

- Method: POST
  - Path: /api/flashcards/bulk-save
  - Description: Persist candidates produced by AI. Uses DB RPC `public.rpc_bulk_save_candidates` to enforce server-side rules and emit aggregated analytics events.
  - Request JSON:
    {
      "mode": "selected" | "all",
      "generation_id": "uuid|null",
      "candidates": [
        {
          "front_text": "string (trimmed, ≤200)",
          "back_text": "string (trimmed, ≤500)",
          "accepted": true,
          "edited": false
        }
      ]
    }
  - Response JSON:
    {
      "saved_count": 15
    }
  - Headers (optional):
    - Idempotency-Key: string (optional; deduplicate client retries for up to 24h)
  - Success:
    - 200 OK
  - Errors:
    - 401 Unauthorized — AUTH_REQUIRED
    - 422 Unprocessable Entity — VALIDATION_ERROR (bad payload/lengths)
    - 429 Too Many Requests — RATE_LIMITED (cooldown on generation-to-save flow)
    - 500 Internal Server Error — INTERNAL_ERROR

### 2.3 AI candidate generation (ephemeral)

- Method: POST
  - Path: /api/generate-candidates
  - Description: Generate 15 candidate flashcards from pasted text via OpenRouter (GPT-4o mini). Enforces 1–10k char input, server-side validation, and returns ephemeral candidates only in response.
  - Request JSON:
    {
      "source_text": "string (trim to ≤10000 chars; must be ≥1000)",
      "language": "string (optional; hints model)",
      "temperature": 0.5
    }
  - Response JSON:
    {
      "generation_id": "uuid",
      "candidates": [
        {
          "candidate_id": "string",
          "front_text": "string (≤200)",
          "back_text": "string (≤500)"
        }
      ]
    }
  - Success:
    - 200 OK
  - Errors:
    - 401 Unauthorized — AUTH_REQUIRED
    - 422 Unprocessable Entity — VALIDATION_ERROR (input length)
    - 429 Too Many Requests — RATE_LIMITED (per-user cooldown)
    - 502 Bad Gateway — AI_PROVIDER_ERROR
    - 500 Internal Server Error — INTERNAL_ERROR

### 2.4 Analytics events (server-collected)

- Method: POST
  - Path: /api/analytics/events
  - Description: Record minimal product telemetry for client-side actions that aren’t already captured by DB RPCs (e.g., candidate_accepted/edited/rejected, candidate_generated). Endpoint writes to `public.analytics_events` with server credentials; no reads exposed to end users.
  - Request JSON:
    {
      "event_type": "candidate_generated|candidate_accepted|candidate_edited|candidate_rejected",
      "generation_id": "uuid|null",
      "counts": 1,
      "metadata": { "any": "json" }
    }
  - Response: no content
  - Success:
    - 204 No Content
  - Errors:
    - 401 Unauthorized — AUTH_REQUIRED (for authenticated user events)
    - 422 Unprocessable Entity — VALIDATION_ERROR
    - 429 Too Many Requests — RATE_LIMITED
    - 500 Internal Server Error — INTERNAL_ERROR

### 2.5 Auth (proxied; optional)

Auth is primarily handled client-side via Supabase Auth SDK. If SSR or same-origin constraints require it, provide thin proxy endpoints:

- POST /api/auth/sign-up — { email, password } → 201 Created | 400/409/422
- POST /api/auth/sign-in — { email, password } → 200 OK | 400/401
- POST /api/auth/sign-out — no body → 204 No Content | 401
- POST /api/auth/reset-password — { email } → 204 No Content | 400

Responses: mirror Supabase errors in standardized format (see Error Model).

### 2.6 Health

- GET /api/health — returns { status: "ok", time: ISO-8601 }

## 3. Authentication and Authorization

- Mechanism: Supabase Auth (JWT). Endpoints require a valid session; server code creates a Supabase server client from request cookies/headers. The database enforces RLS, so users only see and mutate their own `flashcards`.
- Authorization:
  - Flashcard endpoints: authenticated users only; RLS restricts to `owner_id = auth.uid()`.
  - Analytics event writer: server-side with service role or SECURITY DEFINER RPC; endpoint itself requires at least an authenticated user context and additional server guardrails to prevent abuse.
- Token transport: Authorization: Bearer <jwt> or Supabase session cookies. CSRF mitigated by same-site cookies and POST-only for state changes.
- Session invalidation: handled by Supabase. Logout clears auth cookies client-side.

## 4. Validation and Business Logic

- Flashcard constraints (enforced by API and DB):
  - `front_text` length ≤ 200 chars; `back_text` length ≤ 500 chars; both must be non-empty after trim.
  - `owner_id` and `created_at` immutable on update; enforced by trigger.
  - `source` auto-changes: `ai` → `ai_edited` when content is modified; manual edits cannot force-change `source` away from `manual`/`ai_edited`.
- Generation input constraints:
  - `source_text` must be 1,000–10,000 chars after trimming. Server trims and rejects out-of-range.
  - Always return exactly 15 candidates; enforce per PRD with post-generation validation.
- Pagination:
  - Keyset pagination using `(created_at desc, id desc)` with `next_cursor` representing the last item’s composite key. Uses index `flashcards_owner_created_id_idx`.
- Search:
  - ILIKE over concatenated fields with trigram index `flashcards_trgm_search_idx`. Query param `q` applies to both front/back.
- Filtering:
  - `source` filter and time-window filters (`since`, `until`) use indexes `flashcards_owner_source_created_idx` and `analytics_events_*` for server-side analytics.
- Bulk save logic:
  - Mode `selected`: only candidates with `accepted = true OR edited = true` are saved.
  - Mode `all`: all provided candidates are saved; edited content takes precedence.
  - Source attribution: saved candidates set `source = 'ai_edited'` if edited, else `ai`.
  - Aggregated analytics event emitted by RPC (`bulk_saved_selected|bulk_saved_all`).
- Manual creation logic:
  - Uses RPC to create and emit `manual_card_created` analytics event.

## 5. Error Model (standardized)

All error responses use a consistent JSON envelope:
{
  "error": {
    "code": "AUTH_REQUIRED|FORBIDDEN|NOT_FOUND|VALIDATION_ERROR|CONSTRAINT_VIOLATION|IMMUTABLE_FIELD|RATE_LIMITED|AI_PROVIDER_ERROR|INTERNAL_ERROR",
    "message": "human-readable explanation",
    "details": { "field": "explanation" }
  }
}

## 6. Rate Limiting and Security

- Candidate generation: per-user cooldown and rate caps (e.g., 5/minute, burst 10). Return 429 RATE_LIMITED.
- Analytics event ingestion: cap to reasonable limits (e.g., 60/minute) and validate `event_type` against allowlist. Drop bodies over size limit (e.g., 4KB metadata).
- Flashcard CRUD: moderate caps (e.g., 120/minute) to prevent abuse.
- Implementation: middleware-based token bucket (e.g., KV/Redis or in-DB lightweight counters) keyed by user id + route. Idempotency supported on bulk-save via `Idempotency-Key` header.
- Input hardening: JSON schema validation, size limits, and trimming on server.
- RLS: final guardrail on all DB access; server code never bypasses RLS for user-facing reads/writes (only for server-only analytics writes).

## 7. Request/Response Schemas (informal)

- Flashcard object:
  {
    "id": "uuid",
    "front_text": "string (≤200)",
    "back_text": "string (≤500)",
    "source": "ai|ai_edited|manual",
    "created_at": "ISO-8601",
    "updated_at": "ISO-8601"
  }

- GenerateCandidates request:
  { "source_text": "string", "language": "string?", "temperature": 0.5 }

- BulkSave request:
  { "mode": "selected|all", "generation_id": "uuid?", "candidates": [ { "front_text": "string", "back_text": "string", "accepted": true, "edited": false } ] }

- AnalyticsEvent write request:
  { "event_type": "candidate_generated|candidate_accepted|candidate_edited|candidate_rejected", "generation_id": "uuid?", "counts": 1, "metadata": { } }

## 8. Implementation Notes (Astro + TypeScript + Supabase)

- Place endpoints under `src/pages/api/*` using Astro API routes with TypeScript.
- Use Supabase server client for authenticated calls; pass user JWT from cookies/headers.
- For flashcards list/search/update/delete: use Supabase query API under RLS; for manual create and bulk save, call RPCs `public.rpc_create_manual_flashcard` and `public.rpc_bulk_save_candidates`.
- Connect to OpenRouter via server-side fetch with API key in environment variables; never expose key to clients.
- Validate payloads with a type-safe schema (e.g., Zod) and map validation errors to 422.
- Respect DB constraints; return 409 on constraint violations when surfaced by Supabase.
- Ensure responses are stable, typed, and documented above for easy client integration.


```

I drafted the full REST API plan and saved it to `.ai/api-plan.md`.

- Key resources: `flashcards`, ephemeral AI candidate generation, and server-only `analytics_events`.
- CRUD and business endpoints: list/get/create/update/delete flashcards, bulk-save candidates via RPC, AI candidate generation, analytics ingestion, optional auth proxies, and health check.
- AuthN/AuthZ: Supabase Auth (JWT), RLS-enforced access; server-only writes for analytics.
- Validation/business rules: 200/500 limits, trimming, triggers for `source` transitions, keyset pagination using `(created_at,id)`, trigram search, filters, and standardized error envelope.
- Security/perf: rate limits, idempotency for bulk save, size limits, server-side OpenRouter calls, schema validation.

If you want, I can also scaffold the Astro API route files under `src/pages/api/` next.

