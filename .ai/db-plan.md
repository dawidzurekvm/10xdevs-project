## Schemat bazy danych (PostgreSQL/Supabase) – 10xdevs Fiszki AI

### 1. Lista tabel z kolumnami, typami i ograniczeniami

#### 1.1. Rozszerzenia i typy

```sql
-- Wymagane rozszerzenia
create extension if not exists pgcrypto;   -- gen_random_uuid()
create extension if not exists pg_trgm;    -- indeksy trigramowe do ILIKE

-- Zależności supabase
- auth.users jest zarządzane przez Supabase Auth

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


