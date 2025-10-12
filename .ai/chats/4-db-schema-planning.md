# Planowanie schematu bazy danych PostgreSQL
_Exported on 10/12/2025 at 18:44:10 GMT+2 from Cursor (1.7.44)_

---

**User**

Jesteś asystentem AI, którego zadaniem jest pomoc w zaplanowaniu schematu bazy danych w PostgreSQL dla MVP (Minimum Viable Product) na podstawie dostarczonych informacji. Twoim celem jest wygenerowanie listy pytań i zaleceń, które zostaną wykorzystane w kolejnym promptowaniu do utworzenia schematu bazy danych, relacji i zasad bezpieczeństwa na poziomie wierszy (RLS).

Prosimy o uważne zapoznanie się z poniższymi informacjami:

<product_requirements>
@prd.md 
</product_requirements>

<tech_stack>
@tech-stack.md 
</tech_stack>

Przeanalizuj dostarczone informacje, koncentrując się na aspektach istotnych dla projektowania bazy danych. Rozważ następujące kwestie:

1. Zidentyfikuj kluczowe encje i ich atrybuty na podstawie wymagań produktu.
2. Określ potencjalne relacje między jednostkami.
3. Rozważ typów danych i ograniczeń, które mogą być konieczne.
4. Pomyśl o skalowalności i wpływie na wydajność.
5. Oceń wymagania bezpieczeństwa i ich wpływ na projekt bazy danych.
6. Rozważ wszelkie konkretne funkcje PostgreSQL, które mogą być korzystne dla projektu.

Na podstawie analizy wygeneruj listę pytań i zaleceń. Powinny one dotyczyć wszelkich niejasności, potencjalnych problemów lub obszarów, w których potrzeba więcej informacji, aby stworzyć skuteczny schemat bazy danych. Rozważ pytania dotyczące:

1. Relacje i kardynalność jednostek
2. Typy danych i ograniczenia
3. Strategie indeksowania
4. Partycjonowanie (jeśli dotyczy)
5. Wymagania bezpieczeństwa na poziomie wierszy
6. Rozważania dotyczące wydajności
7. Kwestie skalowalności
8. Integralność i spójność danych

Dane wyjściowe powinny mieć następującą strukturę:

<pytania>
Wymień tutaj swoje pytania i zalecenia, ponumerowane dla przejrzystości:

Na przykład:
1. Czy encja „użytkownicy” powinna mieć powiązanie z „postami”?

Rekomendacja: Tak, encja „użytkownicy” powinna mieć powiązanie z „postami”, ponieważ użytkownicy mogą tworzyć posty.
</pytania>

Pamiętaj, że Twoim celem jest dostarczenie kompleksowej listy pytań i zaleceń, które pomogą w stworzeniu solidnego schematu bazy danych PostgreSQL dla MVP. Skoncentruj się na jasności, trafności i dokładności swoich wyników. Nie dołączaj żadnych dodatkowych komentarzy ani wyjaśnień poza określonym formatem wyjściowym.

Kontynuuj ten proces, generując nowe pytania i rekomendacje w oparciu o przekazany kontekst i odpowiedzi użytkownika, dopóki użytkownik wyraźnie nie poprosi o podsumowanie.

Pamiętaj, aby skupić się na jasności, trafności i dokładności wyników. Nie dołączaj żadnych dodatkowych komentarzy ani wyjaśnień poza określonym formatem wyjściowym.

---

**Cursor**

<pytania>
1. Czy `cards.owner_id` ma być kluczem obcym do `auth.users(id)` w Supabase?
Rekomendacja: Tak; użyj `uuid` i FK do `auth.users(id)` z `ON DELETE CASCADE`. Jeśli uprawnienia Supabase utrudnią FK, pozostaw `uuid` bez FK, egzekwuj spójność via RLS i triggery.

2. Czy potrzebujemy tabeli `profiles` dla minimalnego profilu użytkownika?
Rekomendacja: Nie w MVP; korzystaj wyłącznie z `auth.users`. Dodaj `profiles` dopiero, gdy pojawią się dodatkowe atrybuty.

3. Czy podstawowa encja to `cards` z polami: `id`, `owner_id`, `front_text`, `back_text`, `source`, `created_at`, `updated_at`?
Rekomendacja: Tak; to minimalny zestaw zgodny z PRD.

4. Czy `front_text` i `back_text` powinny być typu `text` z ograniczeniami długości?
Rekomendacja: Tak; użyj `text` + `CHECK (char_length(front_text) <= 200)` i `CHECK (char_length(back_text) <= 500)`.

5. Czy limity 200/500 liczymy w znakach Unicode (code points) czy bajtach?
Rekomendacja: W znakach (`char_length`), aby wspierać Unicode/emoji.

6. Czy `source` powinien być enumem bazy?
Rekomendacja: Tak; utwórz typ `card_source` z wartościami `ai`, `ai_edited`, `manual` i `NOT NULL`.

7. Czy `source` ma być niezmienny po pierwszym zapisie karty?
Rekomendacja: Tak; zamrażaj `source` przy insercie, by stabilnie liczyć metryki „akceptacji bez zmian”.

8. Czy przechowywać historię edycji kart (wersjonowanie)?
Rekomendacja: Nie w MVP; wystarczy `updated_at`. Rozważ wersjonowanie później.

9. Czy potrzebny jest audyt zmian/usunięć?
Rekomendacja: Nie w MVP. Jeśli wymagany, dodaj lekką tabelę `audit_log` z triggerami.

10. Czy tworzyć tabelę sesji generacji AI (`generation_sessions`)?
Rekomendacja: Nie w MVP. Wykorzystaj wyłącznie zdarzenia analityczne z `generation_id`.

11. Czy przechowywać materiał źródłowy użyty do generacji?
Rekomendacja: Nie; z uwagi na RODO i minimalizację danych nie zapisuj źródła.

12. Czy logować poszczególnych kandydatów AI jako rekordy?
Rekomendacja: Nie w MVP; loguj wyłącznie liczniki w zdarzeniach.

13. Jaki format `generation_id`?
Rekomendacja: `uuid` (v4) generowany po stronie klienta/serwera i przekazywany w zdarzeniach.

14. Czy wprowadzić tabelę `analytics_events`?
Rekomendacja: Tak; kolumny typowane (`event_type` enum, `user_id` uuid, `generation_id` uuid, `counts` int, `created_at` timestamptz) + `metadata` JSONB.

15. Jakie RLS dla `analytics_events`?
Rekomendacja: Zakaz `SELECT/INSERT/UPDATE/DELETE` dla zwykłych użytkowników; dostęp tylko przez role serwisowe/admin. Opcjonalnie widok z ograniczeniem do własnych zdarzeń.

16. Czy partycjonować `analytics_events`?
Rekomendacja: Tak, miesięcznie po `created_at` przy oczekiwanym wyższym wolumenie; w przeciwnym razie zaprojektuj tabelę z myślą o łatwej migracji do partycjonowania.

17. Czy utrzymywać agregaty dzienne?
Rekomendacja: Opcjonalnie materializowane widoki dzienne dla metryk; nie wymagane w MVP.

18. Czy potrzebna jest tabela `bulk_saves`?
Rekomendacja: Nie w MVP; rejestruj `bulk_saved_selected`/`bulk_saved_all` w `analytics_events`.

19. Jak zapewnić atomowość zapisów bulk?
Rekomendacja: Użyj funkcji SQL/RPC (transakcja) przyjmującej tablicę kart, która wstawia rekordy i emituje zdarzenie analityczne w tej samej transakcji.

20. Jak ustawiać `owner_id` przy insercie kart?
Rekomendacja: BEFORE INSERT trigger ustawiający `owner_id := auth.uid()`; ignoruj dane z klienta.

21. Jakie polityki RLS dla `cards`?
Rekomendacja: `SELECT/UPDATE/DELETE` tylko gdy `owner_id = auth.uid()`; `INSERT` z `WITH CHECK (owner_id = auth.uid())`.

22. Czy blokować puste/whitespace-only treści?
Rekomendacja: Tak; `CHECK (char_length(btrim(front_text)) > 0 AND char_length(btrim(back_text)) > 0)`.

23. Czy automatycznie przycinać białe znaki?
Rekomendacja: Tak; BEFORE INSERT/UPDATE trigger `btrim` obu pól.

24. Jaki generator kluczy głównych?
Rekomendacja: `uuid` przez `gen_random_uuid()`; włącz rozszerzenie `pgcrypto`.

25. Jakie typy czasów?
Rekomendacja: `timestamptz` w UTC; `created_at DEFAULT now()`, `updated_at` aktualizowany triggerem.

26. Paginacja: offset czy keyset?
Rekomendacja: Keyset po `(created_at, id)` dla skalowalności; domyślnie sortuj po `created_at DESC`.

27. Jak indeksować listę kart?
Rekomendacja: B-tree `(owner_id, created_at DESC, id)` dla keyset i sortowania.

28. Jak realizować wyszukiwanie `LIKE/ILIKE` po `front/back`?
Rekomendacja: Włącz `pg_trgm` i utwórz GIN trgm na wyrażeniu złączonym (np. `front_text` i `back_text`); pozostaw zapytania `ILIKE`.

29. Czy dodać indeks pod raporty po `source`?
Rekomendacja: B-tree `(owner_id, source, created_at)`.

30. Czy zezwolić na duplikaty treści kart?
Rekomendacja: Tak w MVP; brak ograniczeń unikalności.

31. Usuwanie kart: twarde czy miękkie?
Rekomendacja: Twarde (hard delete) zgodnie z PRD.

32. Usunięcie konta: co z danymi?
Rekomendacja: `ON DELETE CASCADE` dla `cards`; dla `analytics_events` rozważ `ON DELETE SET NULL` na `user_id`, aby zachować globalne metryki bez naruszania prywatności.

33. Czy implementować rate-limit generacji w bazie?
Rekomendacja: Nie w MVP; egzekwuj w warstwie API. Opcjonalnie tabela `generation_requests` dla audytu.

34. Czy rozważyć full-text search?
Rekomendacja: Nie w MVP (wielojęzyczność); `pg_trgm` wystarczy.

35. Czy walidacje długości mają obowiązywać również przy UPDATE?
Rekomendacja: Tak; te same `CHECK` obowiązują przy INSERT/UPDATE.

36. Czy potrzebne wyjątki RLS dla ról serwisowych?
Rekomendacja: Tak; użyj roli serwisowej (bypass RLS) tylko dla backendu zaufanego/cronów.

37. Czy używać osobnego schematu (np. `app`) zamiast `public`?
Rekomendacja: Można zostać przy `public` w MVP; rozdziel schematy w kolejnych iteracjach.

38. Czy indeksować `generation_id` w `analytics_events`?
Rekomendacja: Tak; B-tree po `generation_id` i `(user_id, created_at)`.

39. Jak rozstrzygać `source` przy „Zapisz wszystkie” dla edytowanych kandydatów?
Rekomendacja: Zapisuj edytowane jako `ai_edited`, nieedytowane jako `ai`; funkcja bulk powinna to deterministycznie ustalać.

40. Gdzie emitować zdarzenia analityczne: triggery czy warstwa aplikacji?
Rekomendacja: Warstwa aplikacji lub funkcja RPC (w tej samej transakcji co insert), aby uniknąć skomplikowanych triggerów między tabelami.

41. Jakie metadane w `analytics_events.metadata`?
Rekomendacja: Przechowuj `model`, `temperature`, rozmiary wejścia/wyjścia, liczby akceptacji/odrzuceń, `source_breakdown`.

42. Czy wymusić `source = 'manual'` przy ręcznym tworzeniu niezależnie od danych klienta?
Rekomendacja: Tak; enforce w funkcji RPC lub triggerze BEFORE INSERT.

43. Czy dodać ograniczenia integralności na `owner_id` (NOT NULL)?
Rekomendacja: Tak; `owner_id NOT NULL` i RLS wymuszające zgodność z `auth.uid()`.

44. Czy przewidzieć retencję dla `analytics_events` (TTL)?
Rekomendacja: Tak; polityka usuwania/archiwizacji (np. 180–365 dni) zgodna z RODO.

45. Czy potrzebne są widoki administacyjne do raportowania?
Rekomendacja: Opcjonalnie widoki `admin_daily_metrics` nad `analytics_events` dla szybkich zapytań.
</pytania>

---

**User**

1. Tak; użyj uuid i FK do auth.users(id) z ON DELETE CASCADE.
2. Nie w MVP; korzystaj wyłącznie z auth.users (obsługiwane przez Supabase)
3. Tak, ale nazwa encji to "flashcards"
4. Tak; użyj text + CHECK (char_length(front_text) <= 200) i CHECK (char_length(back_text) <= 500).
5. W znakach (char_length), aby wspierać Unicode/emoji.
6. Tak; utwórz typ card_source z wartościami ai, ai_edited, manual i NOT NULL.
7. Nie, w przypadki wstępnej akceptacji fiszki-kandydata AI przez użytkownika, ale późniejszej edycji tej fiszki (z widoku zarządzania fiszkami) przez użytkownika source powinno zostać ustawione na ai_edited.
8. Nie w MVP; wystarczy updated_at.
9. Nie w MVP.
10. Nie w MVP. Wykorzystaj wyłącznie zdarzenia analityczne z generation_id.
11.  Nie; z uwagi na RODO i minimalizację danych nie zapisuj źródła.
12.  Nie w MVP; loguj wyłącznie liczniki w zdarzeniach.
13. uuid (v4) generowany po stronie klienta/serwera i przekazywany w zdarzeniach.
14.  Tak; kolumny typowane (event_type enum, user_id uuid, generation_id uuid, counts int, created_at timestamptz) + metadata JSONB.
15. Zakaz SELECT/INSERT/UPDATE/DELETE dla zwykłych użytkowników; dostęp tylko przez role serwisowe/admin.
16. Nie w MVP, ale zaprojektuj tabelę z myślą o łatwej migracji do partycjonowania.
17. Nie w MVP.
18. Nie w MVP; rejestruj bulk_saved_selected/bulk_saved_all w analytics_events.
19. Użyj funkcji SQL/RPC (transakcja) przyjmującej tablicę kart, która wstawia rekordy i emituje zdarzenie analityczne w tej samej transakcji.
20. BEFORE INSERT trigger ustawiający owner_id := auth.uid(); ignoruj dane z klienta.
21. SELECT/UPDATE/DELETE tylko gdy owner_id = auth.uid(); INSERT z WITH CHECK (owner_id = auth.uid()).
22. Tak; CHECK (char_length(btrim(front_text)) > 0 AND char_length(btrim(back_text)) > 0).
23. Tak; BEFORE INSERT/UPDATE trigger btrim obu pól.
24. uuid przez gen_random_uuid()
25. timestamptz w UTC; created_at DEFAULT now(), updated_at aktualizowany triggerem.
26.  Keyset po (created_at, id) dla skalowalności; domyślnie sortuj po created_at DESC.
27. B-tree (owner_id, created_at DESC, id) dla keyset i sortowania.
28. Włącz pg_trgm i utwórz GIN trgm na wyrażeniu złączonym (np. front_text i back_text); pozostaw zapytania ILIKE
29. B-tree (owner_id, source, created_at)
30. Tak w MVP; brak ograniczeń unikalności.
31. Twarde (hard delete) zgodnie z PRD.
32. ON DELETE CASCADE dla cards; dla analytics_events ON DELETE SET NULL na user_id
33. Nie w MVP,  egzekwuj w warstwie API, ale również nie w MVP.
34. Nie w MVP
35. Tak; te same CHECK obowiązują przy INSERT/UPDATE.
36. Tak; użyj roli serwisowej (bypass RLS) tylko dla backendu zaufanego/cronów.
37. Nie w MVP.
38. Tak; B-tree po generation_id i (user_id, created_at).
39. Zapisuj edytowane jako ai_edited, nieedytowane jako ai; funkcja bulk powinna to deterministycznie ustalać.
40. Warstwa aplikacji lub funkcja RPC (w tej samej transakcji co insert), aby uniknąć skomplikowanych triggerów między tabelami.
41. Przechowuj model, temperature, rozmiary wejścia/wyjścia, liczby akceptacji/odrzuceń, source_breakdown.
42. Tak; enforce w funkcji RPC lub triggerze BEFORE INSERT.
43. Tak; owner_id NOT NULL i RLS wymuszające zgodność z auth.uid().
44. Tak; polityka usuwania/archiwizacji 180 dni zgodna z RODO.
45. Nie w MVP. Póki co użyjemy tooli Supabase do tego celu.

Jeśli potrzebujesz więcej informacji zadaj maks 10 pytań.

---

**Cursor**

<pytania>
1. Czy wdrożyć trigger DB `BEFORE UPDATE` na `flashcards`, który automatycznie ustawi `source = 'ai_edited'`, gdy `OLD.source = 'ai'` i zmieni się `front_text` lub `back_text`?
Rekomendacja: Tak; trigger powinien ignorować próby bezpośredniej zmiany `source` przez klienta, zachowywać `manual` i `ai_edited` bez zmian przy kolejnych edycjach.

2. Czy blokować aktualizacje kolumn niedozwolonych na `flashcards` (np. `owner_id`, `created_at`, `source` poza dozwolonym przejściem)?
Rekomendacja: Tak; w triggerze `BEFORE UPDATE` odrzucaj/ignoruj zmiany tych kolumn oraz wykonuj `btrim` na `front_text`/`back_text`.

3. Jaki ma być interfejs funkcji RPC do zapisu bulk (selected/all) i jakie pola przyjmuje?
Rekomendacja: Jedna funkcja (np. `flashcards_bulk_save(payload JSONB)`) z `operation` ∈ {'selected','all'}, `generation_id` UUID i `candidates`: [{`front_text`,`back_text`,`was_edited` bool, `was_accepted` bool}]; funkcja wylicza `source` i ignoruje `source` z payloadu; zwraca `inserted_count` i listę `ids`.

4. Czy wymagana jest idempotencja dla zapisu bulk (ponowienia/retry)?
Rekomendacja: Tak; dodaj tabelę `bulk_write_log` z unikalnym `(owner_id, generation_id, operation)`; funkcja zaczyna od insertu do logu i w razie konfliktu zwraca wynik bez ponownego tworzenia rekordów.

5. Czy wymagana jest idempotencja dla `analytics_events`?
Rekomendacja: Tak; dodaj `idempotency_key` (UUID) z unikalnym indeksem; dla zdarzeń `bulk_*` alternatywnie unikalność `(user_id, event_type, generation_id)`.

6. Czy wyszukiwanie ma być akcento- i case-insensitive?
Rekomendacja: Jeśli tak, włącz `unaccent` i załóż GIN trgm na wyrażeniu `unaccent(lower(front_text || ' ' || back_text))`; zapytania używają `unaccent(lower(...)) ILIKE unaccent(lower($q))`.

7. Potwierdzić szczegóły keyset pagination (kursor i porządek indeksu)?
Rekomendacja: Używaj kursora `(created_at, id)` i warunku `WHERE owner_id = auth.uid() AND (created_at, id) < ($cursorCreatedAt, $cursorId)`; indeks B-tree `(owner_id, created_at DESC, id DESC)`.

8. Czy dodać ograniczenia integralności w `analytics_events` dla pól licznikowych?
Rekomendacja: Tak; `CHECK (counts >= 0)` oraz `event_type` jako enum: {'candidate_generated','candidate_accepted','candidate_edited','candidate_rejected','bulk_saved_selected','bulk_saved_all','manual_card_created'}.

9. Jaki mechanizm TTL/retencji 180 dni dla `analytics_events` preferowany?
Rekomendacja: `pg_cron` (lub Supabase Scheduler) z cyklicznym `DELETE WHERE created_at < now() - interval '180 days'`; indeks po `created_at`.

10. Jaka przewidywana liczba fiszek per użytkownik w MVP?
Rekomendacja: Jeżeli >50k, rozważ dodatkowe strojenie (agresywniejszy autovacuum dla `flashcards`, ewentualny dodatkowy indeks `(owner_id, id)`); w przeciwnym razie obecny zestaw indeksów wystarczy.
</pytania>

---

**User**

1. Tak; trigger powinien ignorować próby bezpośredniej zmiany source przez klienta, zachowywać manual i ai_edited bez zmian przy kolejnych edycjach.
2. Tak; w triggerze BEFORE UPDATE odrzucaj/ignoruj zmiany tych kolumn oraz wykonuj btrim na front_text/back_text.
3. Może być taka funkcja, ale rozważ, czy potrzebne są informacje o odrzuconych fiszkach. Nie interesuje nas ich treść, jedynie liczba, potrzebna dla statystyk.
4. Nie w MVP
5. Nie w MVP
6. Nie
7. Używaj kursora (created_at, id) i warunku WHERE owner_id = auth.uid() AND (created_at, id) < ($cursorCreatedAt, $cursorId); indeks B-tree (owner_id, created_at DESC, id DESC).
8. Tak; CHECK (counts >= 0) oraz event_type jako enum: {'candidate_generated','candidate_accepted','candidate_edited','candidate_rejected','bulk_saved_selected','bulk_saved_all','manual_card_created'}.
9. pg_cron (lub Supabase Scheduler) z cyklicznym DELETE WHERE created_at < now() - interval '180 days'; indeks po created_at.
10. <10k

---

Jesteś asystentem AI, którego zadaniem jest podsumowanie rozmowy na temat planowania bazy danych dla MVP i przygotowanie zwięzłego podsumowania dla następnego etapu rozwoju. W historii konwersacji znajdziesz następujące informacje:
1. Dokument wymagań produktu (PRD)
2. Informacje o stacku technologicznym
3. Historia rozmów zawierająca pytania i odpowiedzi
4. Zalecenia dotyczące modelu

Twoim zadaniem jest:
1. Podsumować historii konwersacji, koncentrując się na wszystkich decyzjach związanych z planowaniem bazy danych.
2. Dopasowanie zaleceń modelu do odpowiedzi udzielonych w historii konwersacji. Zidentyfikuj, które zalecenia są istotne w oparciu o dyskusję.
3. Przygotuj szczegółowe podsumowanie rozmowy, które obejmuje:
   a. Główne wymagania dotyczące schematu bazy danych
   b. Kluczowe encje i ich relacje
   c. Ważne kwestie dotyczące bezpieczeństwa i skalowalności
   d. Wszelkie nierozwiązane kwestie lub obszary wymagające dalszego wyjaśnienia
4. Sformatuj wyniki w następujący sposób:

<conversation_summary>
<decisions>
[Wymień decyzje podjęte przez użytkownika, ponumerowane].
</decisions>

<matched_recommendations>
[Lista najistotniejszych zaleceń dopasowanych do rozmowy, ponumerowanych]
</matched_recommendations>

<database_planning_summary> [Podsumowanie planowania bazy danych]
[Podaj szczegółowe podsumowanie rozmowy, w tym elementy wymienione w kroku 3].
</database_planning_summary>

<unresolved_issues>
[Wymień wszelkie nierozwiązane kwestie lub obszary wymagające dalszych wyjaśnień, jeśli takie istnieją]
</unresolved_issues>
</conversation_summary>

Końcowy wynik powinien zawierać tylko treść w formacie markdown w języku polskim. Upewnij się, że Twoje podsumowanie jest jasne, zwięzłe i zapewnia cenne informacje dla następnego etapu planowania bazy danych.

---

**Cursor**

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
18. Retencja `analytics_events`: 180 dni (pg_cron / Supabase Scheduler), indeks po `created_at`.
19. Indeksy `analytics_events`: B-tree po `generation_id` oraz `(user_id, created_at)`.
20. Brak tabel: `profiles`, `generation_sessions`, `bulk_saves` (nie w MVP).
21. RPC do bulk zapisu: jedna funkcja transakcyjna; zapisuje fiszki oraz emituje zdarzenie analityczne; nie zapisuje treści odrzuconych—tylko liczbę do statystyk.
22. Emisja zdarzeń: z warstwy aplikacji lub w ramach tej samej transakcji w RPC; nie przez triggery między tabelami.
23. `source = 'manual'` wymuszane dla ręcznych zapisów (RPC/trigger).
24. Zasady także przy `UPDATE` (te same `CHECK`).
25. Rola serwisowa może omijać RLS tylko w zaufanych ścieżkach (backend/cron).
26. Brak partycjonowania i materializowanych agregatów w MVP; projekt przygotowany do łatwej migracji.
27. Brak full-text search w MVP (trgm wystarczy).
28. Brak rate-limit po stronie DB w MVP (egzekwowany w API, ale nie teraz).
29. Oczekiwany wolumen: <10k fiszek na użytkownika (indeksy i keyset wystarczą).
30. Usunięcie konta: kaskadowo usuwa `flashcards`; w `analytics_events` `user_id` ustawiane na NULL.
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
16. Brak dodatkowych tabel (`profiles`, `generation_sessions`, `bulk_saves`) w MVP.
17. Brak partycjonowania/FTS/rate-limit w DB w MVP; projekt pod przyszłe rozszerzenia.
18. Dostęp do `analytics_events` ograniczony do roli serwisowej/admin; zwykli użytkownicy bez dostępu.
</matched_recommendations>

<database_planning_summary>
a) Główne wymagania schematu:
- `flashcards`: przechowywanie fiszek z walidacją długości, sanitizacją, kontrolą właściciela i źródła; komplet RLS; indeksy pod listę, sortowanie i wyszukiwanie.
- `analytics_events`: rejestrowanie zdarzeń z minimalnym zakresem danych (enum, liczniki, metadane, `generation_id`), z silnym ograniczeniem dostępu i retencją 180 dni.

b) Kluczowe encje i relacje:
- `flashcards.owner_id` → `auth.users(id)` (ON DELETE CASCADE).
- `analytics_events.user_id` → `auth.users(id)` (ON DELETE SET NULL) dla zachowania metryk po usunięciu konta.
- Brak dodatkowych encji w MVP (np. `profiles`, `generation_sessions`, `bulk_saves`).

c) Bezpieczeństwo i skalowalność:
- RLS egzekwuje własność rekordów `flashcards`; `analytics_events` widoczne tylko dla ról serwisowych/admin.
- Triggery blokują nieautoryzowane zmiany pól w `flashcards`, wymuszają `source` i czyszczą dane wejściowe.
- Indeksy: B-tree `(owner_id, created_at DESC, id DESC)` i `(owner_id, source, created_at)`; GIN trgm na łączonym tekście dla wyszukiwania.
- Paginacja keyset wspiera skalowalność listy przy <10k fiszek/użytkownika.
- Retencja i indeksowanie `analytics_events` ograniczają koszty zapytań i rozmiar danych.
- Brak partycjonowania/FTS w MVP; projekt umożliwia łatwą migrację.

d) Nierozwiązane kwestie/obszary do wdrożenia:
- RPC do bulk zapisu: jedna funkcja transakcyjna; payload bez treści odrzuconych (tylko liczniki); funkcja wylicza `source` (`ai`/`ai_edited`) i emituje zdarzenie.
- Metadane analityczne: klucze w `metadata` (np. `model`, `temperature`, rozmiary I/O, breakdown) zgodnie z PRD.
- Scheduler retencji: wybór między `pg_cron` a Supabase Scheduler i harmonogram.
- Ekst. bazy: włączyć `pgcrypto`, `pg_trgm`; upewnić się o uprawnieniach roli serwisowej (bypass RLS).
</database_planning_summary>

<unresolved_issues>
1. Finalny kształt payloadu i odpowiedzi funkcji RPC `bulk_save` (nazwy pól, typy; sposób przekazania liczby odrzuconych).
2. Dokładny zestaw kluczy w `analytics_events.metadata` (schema kontraktu do raportowania).
3. Wybór i konfiguracja harmonogramu retencji: `pg_cron` vs Supabase Scheduler (częstotliwość, okno utrzymania).
4. Polityka rozmiaru/limitu `metadata` (np. maksymalny rozmiar JSONB) i ewentualne indeksy po wybranych kluczach metadanych w przyszłości.
</unresolved_issues>
</conversation_summary>

