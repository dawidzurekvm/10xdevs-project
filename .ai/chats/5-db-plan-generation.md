# Projektowanie schematu bazy danych PostgreSQL
_Exported on 10/12/2025 at 19:07:27 GMT+2 from Cursor (1.7.44)_

---

**User**

Jesteś architektem baz danych, którego zadaniem jest stworzenie schematu bazy danych PostgreSQL na podstawie informacji dostarczonych z sesji planowania, dokumentu wymagań produktu (PRD) i stacku technologicznym. Twoim celem jest zaprojektowanie wydajnej i skalowalnej struktury bazy danych, która spełnia wymagania projektu.

1. <prd>
@prd.md 
</prd>

Jest to dokument wymagań produktu, który określa cechy, funkcjonalności i wymagania projektu.

2. <session_notes>

<conversation_summary>
<decisions>
1. Encja główna to `flashcards` z polami: `id` (UUID PK, gen_random_uuid()), `owner_id` (UUID, NOT NULL, FK do `auth.users(id)` z ON DELETE CASCADE), `front_text` (text), `back_text` (text), `source` (enum `card_source`), `created_at` (timestamptz DEFAULT now()), `updated_at` (timestamptz).
2. Typ `card_source` (enum): `ai`, `ai_edited`, `manual`; `NOT NULL`.
3. Limity długości: `CHECK (char_length(front_text) <= 200)` i `CHECK (char_length(back_text) <= 500)` liczone w Unicode.
4. Puste treści zabronione: `CHECK (char_length(btrim(front_text)) > 0 AND char_length(btrim(back_text)) > 0)`.
5. Triggery: `BEFORE INSERT` (ustawia `owner_id = auth.uid()`, `btrim` pól), `BEFORE UPDATE` (blokuje zmiany `owner_id`, `created_at`; `btrim`; aktualizuje `updated_at`).
6. Automatyczna zmiana `source`: jeśli `OLD.source = 'ai'` i zmieniono treść, trigger ustawia `source = 'ai_edited'`; ręczne zmiany `source` ignorowane; `manual` i `ai_edited` pozostają bez zmian.
7. RLS dla `flashcards`: `INSERT` z `WITH CHECK (owner_id = auth.uid())`; `SELECT/UPDATE/DELETE` tylko gdy `owner_id = auth.uid()`.
8. Usuwanie kart: twarde (hard delete).
9. Duplikaty treści dozwolone w MVP.
10. Paginacja: keyset po `(created_at, id)` malejąco; warunek kursora `(created_at, id) < ($cursorCreatedAt, $cursorId)`.
11. Indeksy `flashcards`: B-tree `(owner_id, created_at DESC, id DESC)`; dodatkowo B-tree `(owner_id, source, created_at)`.
12. Wyszukiwanie: `pg_trgm` włączone; GIN trgm na wyrażeniu łączącym `front_text` i `back_text`; zapytania `ILIKE`. Brak `unaccent`.
13. Czasy: `timestamptz` (UTC); `updated_at` aktualizowany triggerem.
14. Klucze: UUID z `gen_random_uuid()` (wymaga `pgcrypto`).
15. Tabela `analytics_events`: kolumny `id` (UUID PK), `event_type` (enum), `user_id` (UUID, FK do `auth.users(id)` z ON DELETE SET NULL), `generation_id` (UUID), `counts` (int, `CHECK (counts >= 0)`), `metadata` (JSONB), `created_at` (timestamptz DEFAULT now()).
16. `event_type` (enum) zawiera: `candidate_generated`, `candidate_accepted`, `candidate_edited`, `candidate_rejected`, `bulk_saved_selected`, `bulk_saved_all`, `manual_card_created`.
17. Dostęp do `analytics_events`: zwykłym użytkownikom zabronione `SELECT/INSERT/UPDATE/DELETE`; tylko role serwisowe/admin.
18. Retencja `analytics_events`: 180 dni (Supabase Scheduler), indeks po `created_at`.
19. Indeksy `analytics_events`: B-tree po `generation_id` oraz `(user_id, created_at)`.
21. RPC do bulk zapisu: jedna funkcja transakcyjna; zapisuje fiszki oraz emituje zdarzenie analityczne; nie zapisuje treści odrzuconych—tylko liczbę do statystyk; funkcja wylicza `source` (`ai`/`ai_edited`) i emituje zdarzenie.
22. Emisja zdarzeń: z warstwy aplikacji lub w ramach tej samej transakcji w RPC; nie przez triggery między tabelami.
23. `source = 'manual'` wymuszane dla ręcznych zapisów (RPC/trigger).
24. Zasady także przy `UPDATE` (te same `CHECK`).
26. Brak partycjonowania i materializowanych agregatów w MVP; projekt przygotowany do łatwej migracji.
27. Brak full-text search w MVP (trgm wystarczy).
28. Brak rate-limit po stronie DB w MVP (egzekwowany w API, ale nie teraz).
29. Oczekiwany wolumen: <10k fiszek na użytkownika (indeksy i keyset wystarczą).
30. Usunięcie konta: kaskadowo usuwa `flashcards`; w `analytics_events` `user_id` ustawiane na NULL.
31. W MVP metadane analityczne (np. `model`, `temperature`, rozmiary I/O, breakdown) nie są potrzebne.
32. Ekst. bazy: włączyć `pgcrypto`, `pg_trgm`;
</decisions>

<matched_recommendations>
1. Użycie `uuid` z `gen_random_uuid()` i FK do `auth.users(id)` (ON DELETE CASCADE/SET NULL).
2. Enum `card_source` (`ai`, `ai_edited`, `manual`) jako typ bazy.
3. CHECK-limity 200/500 i walidacja pustych treści z `btrim`.
4. Triggery `BEFORE INSERT/UPDATE` do sanityzacji, kontroli pól i aktualizacji `updated_at`.
5. Automatyczne przejście `ai` -> `ai_edited` przy edycji treści.
6. RLS oparte o `auth.uid()` dla `flashcards`.
7. Keyset pagination po `(created_at, id)` z odpowiednim indeksem B-tree.
8. `pg_trgm` + GIN na łączonym polu do `ILIKE`; brak `unaccent`.
9. Dodatkowy indeks `(owner_id, source, created_at)` pod raporty.
10. Hard delete i brak unikalności treści w MVP.
11. Tabela `analytics_events` z `event_type` enum, `counts >= 0`, `metadata` JSONB, `generation_id` UUID.
12. TTL 180 dni i indeks po `created_at` (pg_cron/Scheduler).
13. Indeksy `analytics_events` po `generation_id` oraz `(user_id, created_at)`.
14. Brak trigg. krzyżowych dla analityki; zdarzenia z warstwy aplikacji/RPC w jednej transakcji.
15. Wymuszenie `source='manual'` dla zapisów ręcznych.
16. Brak partycjonowania/FTS/rate-limit w DB w MVP; projekt pod przyszłe rozszerzenia.
17. Dostęp do `analytics_events` ograniczony do roli serwisowej/admin; zwykli użytkownicy bez dostępu.
</matched_recommendations>

<database_planning_summary>
a) Główne wymagania schematu:
- `flashcards`: przechowywanie fiszek z walidacją długości, sanitizacją, kontrolą właściciela i źródła; komplet RLS; indeksy pod listę, sortowanie i wyszukiwanie.
- `analytics_events`: rejestrowanie zdarzeń z minimalnym zakresem danych (enum, liczniki, metadane, `generation_id`), z silnym ograniczeniem dostępu i retencją 180 dni.

b) Kluczowe encje i relacje:
- `flashcards.owner_id` → `auth.users(id)` (ON DELETE CASCADE).
- `analytics_events.user_id` → `auth.users(id)` (ON DELETE SET NULL) dla zachowania metryk po usunięciu konta.

c) Bezpieczeństwo i skalowalność:
- RLS egzekwuje własność rekordów `flashcards`; `analytics_events` widoczne tylko dla ról serwisowych/admin.
- Triggery blokują nieautoryzowane zmiany pól w `flashcards`, wymuszają `source` i czyszczą dane wejściowe.
- Indeksy: B-tree `(owner_id, created_at DESC, id DESC)` i `(owner_id, source, created_at)`; GIN trgm na łączonym tekście dla wyszukiwania.
- Paginacja keyset wspiera skalowalność listy przy <10k fiszek/użytkownika.
- Retencja i indeksowanie `analytics_events` ograniczają koszty zapytań i rozmiar danych.
- Brak partycjonowania/FTS w MVP; projekt umożliwia łatwą migrację.
</database_planning_summary>
</conversation_summary>

</session_notes>

Są to notatki z sesji planowania schematu bazy danych. Mogą one zawierać ważne decyzje, rozważania i konkretne wymagania omówione podczas spotkania.

3. <tech_stack>
@tech-stack.md 
</tech_stack>

Opisuje stack technologiczny, który zostanie wykorzystany w projekcie, co może wpłynąć na decyzje dotyczące projektu bazy danych.

Wykonaj następujące kroki, aby utworzyć schemat bazy danych:

1. Dokładnie przeanalizuj notatki z sesji, identyfikując kluczowe jednostki, atrybuty i relacje omawiane podczas sesji planowania.
2. Przejrzyj PRD, aby upewnić się, że wszystkie wymagane funkcje i funkcjonalności są obsługiwane przez schemat bazy danych.
3. Przeanalizuj stack technologiczny i upewnij się, że projekt bazy danych jest zoptymalizowany pod kątem wybranych technologii.

4. Stworzenie kompleksowego schematu bazy danych, który obejmuje
   a. Tabele z odpowiednimi nazwami kolumn i typami danych
   b. Klucze podstawowe i klucze obce
   c. Indeksy poprawiające wydajność zapytań
   d. Wszelkie niezbędne ograniczenia (np. unikalność, not null)

5. Zdefiniuj relacje między tabelami, określając kardynalność (jeden-do-jednego, jeden-do-wielu, wiele-do-wielu) i wszelkie tabele łączące wymagane dla relacji wiele-do-wielu.

6. Opracowanie zasad PostgreSQL dla zabezpieczeń na poziomie wiersza (RLS), jeśli dotyczy, w oparciu o wymagania określone w notatkach z sesji lub PRD.

7. Upewnij się, że schemat jest zgodny z najlepszymi praktykami projektowania baz danych, w tym normalizacji do odpowiedniego poziomu (zwykle 3NF, chyba że denormalizacja jest uzasadniona ze względu na wydajność).

Ostateczny wynik powinien mieć następującą strukturę:
```markdown
1. Lista tabel z ich kolumnami, typami danych i ograniczeniami
2. Relacje między tabelami
3. Indeksy
4. Zasady PostgreSQL (jeśli dotyczy)
5. Wszelkie dodatkowe uwagi lub wyjaśnienia dotyczące decyzji projektowych
```

W odpowiedzi należy podać tylko ostateczny schemat bazy danych w formacie markdown w języku polskim, który zapiszesz w pliku .ai/db-plan.md bez uwzględniania procesu myślowego lub kroków pośrednich. Upewnij się, że schemat jest kompleksowy, dobrze zorganizowany i gotowy do wykorzystania jako podstawa do tworzenia migracji baz danych.

---

**Cursor**

Zacznę od utworzenia listy zadań oraz przygotowania kompletnego schematu w Markdown i zapisania go do `.ai/db-plan.md`.

Przygotowuję kompletny schemat w Markdown i zapisuję go do `.ai/db-plan.md`, następnie odhaczę zadania.

```markdown
## Schemat bazy danych (PostgreSQL/Supabase) – 10xdevs Fiszki AI

### 1. Lista tabel z kolumnami, typami i ograniczeniami

#### 1.1. Rozszerzenia i typy

```sql
-- Wymagane rozszerzenia
create extension if not exists pgcrypto;   -- gen_random_uuid()
create extension if not exists pg_trgm;    -- indeksy trigramowe do ILIKE

-- Enum: źródło fiszki
do $$ begin
  create type public.card_source as enum ('ai', 'ai_edited', 'manual');
exception when duplicate_object then null; end $$;

-- Enum: typ zdarzenia analitycznego
do $$ begin
  create type public.analytics_event_type as enum (
    'candidate_generated',
    'candidate_accepted',
    'candidate_edited',
    'candidate_rejected',
    'bulk_saved_selected',
    'bulk_saved_all',
    'manual_card_created'
  );
exception when duplicate_object then null; end $$;
```

#### 1.2. Tabela: `public.flashcards`

- **Cel**: przechowywanie fiszek użytkownika z walidacją długości i źródłem pochodzenia.
- **Relacje**: `owner_id → auth.users(id)` (ON DELETE CASCADE).

```sql
create table if not exists public.flashcards (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users(id) on delete cascade,
  front_text  text not null,
  back_text   text not null,
  source      public.card_source not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- Limity długości (liczone w znakach, nie bajtach)
  constraint flashcards_front_len check (char_length(front_text) <= 200),
  constraint flashcards_back_len  check (char_length(back_text)  <= 500),

  -- Brak pustych/whitespace-only treści
  constraint flashcards_not_empty check (
    char_length(btrim(front_text)) > 0 and char_length(btrim(back_text)) > 0
  )
);
```

#### 1.3. Tabela: `public.analytics_events`

- **Cel**: minimalna telemetria produktu pod metryki sukcesu.
- **Relacje**: `user_id → auth.users(id)` (ON DELETE SET NULL).

```sql
create table if not exists public.analytics_events (
  id            uuid primary key default gen_random_uuid(),
  event_type    public.analytics_event_type not null,
  user_id       uuid references auth.users(id) on delete set null,
  generation_id uuid,
  counts        integer not null default 0 check (counts >= 0),
  metadata      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);
```

#### 1.4. Funkcje i triggery: sanityzacja, integralność, automatyka `source`

```sql
-- BEFORE INSERT: przypisanie owner_id, przycięcie treści, domyślne source, znacznik updated_at
create or replace function public.flashcards_bi()
returns trigger
language plpgsql
as $$
begin
  if new.owner_id is null then
    new.owner_id := auth.uid();
  end if;

  new.front_text := btrim(new.front_text);
  new.back_text  := btrim(new.back_text);

  if new.source is null then
    new.source := 'manual'::public.card_source;
  end if;

  new.updated_at := now();
  return new;
end; $$;

drop trigger if exists trg_flashcards_bi on public.flashcards;
create trigger trg_flashcards_bi
  before insert on public.flashcards
  for each row execute function public.flashcards_bi();

-- BEFORE UPDATE: btrim, blokada zmiany owner/created_at, updated_at, auto 'ai' -> 'ai_edited' po edycji treści
create or replace function public.flashcards_bu()
returns trigger
language plpgsql
as $$
begin
  -- immutability kluczowych pól
  if new.owner_id <> old.owner_id then
    raise exception 'owner_id is immutable';
  end if;
  if new.created_at <> old.created_at then
    raise exception 'created_at is immutable';
  end if;

  -- sanityzacja treści
  new.front_text := btrim(new.front_text);
  new.back_text  := btrim(new.back_text);

  -- automatyczna zmiana źródła: ai -> ai_edited jeśli treść zmieniona
  if old.source = 'ai' and (
       new.front_text is distinct from old.front_text
    or new.back_text  is distinct from old.back_text
  ) then
    new.source := 'ai_edited'::public.card_source;
  else
    -- ignoruj ręczne próby zmiany source dla 'manual' i 'ai_edited'
    if old.source in ('manual', 'ai_edited') and new.source <> old.source then
      new.source := old.source;
    end if;
  end if;

  new.updated_at := now();
  return new;
end; $$;

drop trigger if exists trg_flashcards_bu on public.flashcards;
create trigger trg_flashcards_bu
  before update on public.flashcards
  for each row execute function public.flashcards_bu();
```

#### 1.5. RPC: zapisy bulk oraz zapis manualny

```sql
-- RPC: zapis kandydatów AI w trybie 'selected' (zaakceptowane/edytowane) lub 'all'
-- candidates: JSONB-array obiektów {front_text, back_text, accepted, edited}
-- Zwraca: liczba zapisanych fiszek
create or replace function public.rpc_bulk_save_candidates(
  candidates   jsonb,
  mode         text,        -- 'selected' | 'all'
  generation_id uuid default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  c           jsonb;
  save_count  integer := 0;
  save_all    boolean := (lower(coalesce(mode, 'selected')) = 'all');
  v_front     text;
  v_back      text;
  v_accepted  boolean;
  v_edited    boolean;
  v_source    public.card_source;
begin
  if candidates is null or jsonb_typeof(candidates) <> 'array' then
    raise exception 'candidates must be a JSONB array';
  end if;

  for c in select * from jsonb_array_elements(candidates) loop
    v_front    := btrim((c->>'front_text'));
    v_back     := btrim((c->>'back_text'));
    v_accepted := coalesce((c->>'accepted')::boolean, false);
    v_edited   := coalesce((c->>'edited')::boolean, false);

    if save_all or (v_accepted or v_edited) then
      v_source := case when v_edited then 'ai_edited' else 'ai' end;

      insert into public.flashcards (owner_id, front_text, back_text, source)
      values (auth.uid(), v_front, v_back, v_source);
      save_count := save_count + 1;
    end if;
  end loop;

  -- zdarzenie agregujące bulk save (bez ujawniania treści)
  insert into public.analytics_events (event_type, user_id, generation_id, counts, metadata)
  values (
    case when save_all then 'bulk_saved_all' else 'bulk_saved_selected' end,
    auth.uid(),
    generation_id,
    save_count,
    jsonb_build_object('mode', mode)
  );

  return save_count;
end; $$;

revoke all on function public.rpc_bulk_save_candidates(jsonb, text, uuid) from public;
grant execute on function public.rpc_bulk_save_candidates(jsonb, text, uuid) to authenticated;

-- RPC: utworzenie pojedynczej fiszki manualnej
create or replace function public.rpc_create_manual_flashcard(
  p_front text,
  p_back  text
)
returns uuid
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_id uuid;
begin
  insert into public.flashcards (owner_id, front_text, back_text, source)
  values (auth.uid(), btrim(p_front), btrim(p_back), 'manual')
  returning id into v_id;

  insert into public.analytics_events (event_type, user_id, counts, metadata)
  values ('manual_card_created', auth.uid(), 1, '{}'::jsonb);

  return v_id;
end; $$;

revoke all on function public.rpc_create_manual_flashcard(text, text) from public;
grant execute on function public.rpc_create_manual_flashcard(text, text) to authenticated;
```


### 2. Relacje między tabelami

- **auth.users (1) → public.flashcards (N)**: `flashcards.owner_id` → `auth.users.id` (ON DELETE CASCADE).
- **auth.users (1) → public.analytics_events (N)**: `analytics_events.user_id` → `auth.users.id` (ON DELETE SET NULL).
- Brak relacji wiele-do-wielu w MVP.


### 3. Indeksy

```sql
-- FLASHCARDS: paginacja keyset i sortowanie po najnowszych
create index if not exists flashcards_owner_created_id_idx
  on public.flashcards (owner_id, created_at desc, id desc);

-- FLASHCARDS: filtrowanie po źródle + czasie (proste raporty)
create index if not exists flashcards_owner_source_created_idx
  on public.flashcards (owner_id, source, created_at);

-- FLASHCARDS: wyszukiwanie tekstowe ILIKE (trigram na złączonym polu)
create index if not exists flashcards_trgm_search_idx
  on public.flashcards using gin ((front_text || ' ' || back_text) gin_trgm_ops);

-- ANALYTICS: retencja, zapytania czasowe
create index if not exists analytics_events_created_at_idx
  on public.analytics_events (created_at);

-- ANALYTICS: korelacja po generation_id
create index if not exists analytics_events_generation_id_idx
  on public.analytics_events (generation_id);

-- ANALYTICS: zapytania per użytkownik w oknie czasu
create index if not exists analytics_events_user_created_idx
  on public.analytics_events (user_id, created_at);
```


### 4. Zasady PostgreSQL (RLS)

```sql
-- FLASHCARDS: RLS – właściciel widzi i modyfikuje wyłącznie swoje rekordy
alter table public.flashcards enable row level security;

drop policy if exists flashcards_select_own on public.flashcards;
create policy flashcards_select_own
  on public.flashcards for select
  using (owner_id = auth.uid());

drop policy if exists flashcards_insert_own on public.flashcards;
create policy flashcards_insert_own
  on public.flashcards for insert
  with check (owner_id = auth.uid());

drop policy if exists flashcards_update_own on public.flashcards;
create policy flashcards_update_own
  on public.flashcards for update
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists flashcards_delete_own on public.flashcards;
create policy flashcards_delete_own
  on public.flashcards for delete
  using (owner_id = auth.uid());

-- ANALYTICS_EVENTS: RLS włączone, brak polityk – normalni użytkownicy nie mają dostępu.
-- (W Supabase rola service_role omija RLS; RPC z SECURITY DEFINER może zapisywać zdarzenia.)
alter table public.analytics_events enable row level security;
```


### 5. Dodatkowe uwagi i uzasadnienia

- **Walidacje treści**: CHECK-limity (`200/500`) oraz wymóg niepustych treści po `btrim()` odpowiadają PRD. Dodatkowo triggery przycinają treści.
- **Źródło fiszki**: `ai → ai_edited` wymuszane automatycznie przy edycji; ręczne zmiany `source` ignorowane dla `manual` i `ai_edited`.
- **Paginacja keyset**: używać kursora `(created_at, id)` z warunkiem `(<)` i `order by created_at desc, id desc` wraz z indeksem `flashcards_owner_created_id_idx`.
- **Wyszukiwanie**: zapytania `where (front_text || ' ' || back_text) ilike '%term%'` wykorzystają indeks `flashcards_trgm_search_idx`.
- **Retencja analityki**: utrzymywać 180 dni – realizacja zadaniem harmonogramu (Supabase Scheduler/pg_cron) operującym po `created_at`.
- **Bezpieczeństwo**: pełny RLS na `flashcards`; `analytics_events` niedostępne dla zwykłych użytkowników (brak polityk + ewentualne RPC `SECURITY DEFINER`).
- **Rozszerzalność**: brak partycjonowania/FTS w MVP; projekt przygotowany do prostej migracji (partycyjny podział po `created_at`, materializowane agregaty dla analityki – w przyszłości).


```

Zakończyłem przygotowanie i zapisanie kompletnego schematu do `.ai/db-plan.md`.

- Dodano tabele `public.flashcards` i `public.analytics_events` z pełnymi ograniczeniami i typami enum.
- Zdefiniowano relacje do `auth.users`, triggery sanityzujące i wymuszające `ai -> ai_edited`.
- Dodano indeksy pod keyset, filtrowanie po źródle, wyszukiwanie `ILIKE` (pg_trgm) i analitykę.
- Włączono RLS dla `flashcards` (pełne polityki) oraz `analytics_events` (bez polityk dla userów).
- Dostarczono RPC: `rpc_bulk_save_candidates` i `rpc_create_manual_flashcard`.

