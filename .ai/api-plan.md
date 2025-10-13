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


## 3. Authentication and Authorization

- Mechanism: Supabase Auth (JWT). Endpoints require a valid session; server code creates a Supabase server client from request cookies/headers. The database enforces RLS, so users only see and mutate their own `flashcards`.
- Authorization:
  - Protected endpoints requre the token in the `Authorization` header.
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

## 6. Request/Response Schemas (informal)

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

## 7. Implementation Notes (Astro + TypeScript + Supabase)

- Place endpoints under `src/pages/api/*` using Astro API routes with TypeScript.
- Use Supabase server client for authenticated calls; pass user JWT from cookies/headers.
- For flashcards list/search/update/delete: use Supabase query API; for manual create and bulk save, call RPCs `public.rpc_create_manual_flashcard` and `public.rpc_bulk_save_candidates`.
- Connect to OpenRouter via server-side fetch with API key in environment variables; never expose key to clients.
- Validate payloads with a type-safe schema (e.g., Zod) and map validation errors to 422.
- Respect DB constraints; return 409 on constraint violations when surfaced by Supabase.
- Ensure responses are stable, typed, and documented above for easy client integration.


