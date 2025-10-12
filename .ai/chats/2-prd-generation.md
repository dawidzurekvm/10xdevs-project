# Tworzenie dokumentu wymagań produktu
_Exported on 10/12/2025 at 12:29:34 GMT+2 from Cursor (1.7.44)_

---

**User**

Jesteś doświadczonym menedżerem produktu, którego zadaniem jest stworzenie kompleksowego dokumentu wymagań produktu (PRD) w oparciu o poniższe opisy:

<project_description>
@mvp.md 
</project_description>

<project_details>
<conversation_summary>
<decisions>
1. Docelowi użytkownicy: uczniowie, programiści, uczestnicy kursów.
2. Brak decków — jedna globalna pula zapisanych fiszek.
3. Wejście do generowania: dowolny język, długość 1000–10000 znaków, formatowanie zmienne.
4. Struktura fiszki: tekstowy „przód” (≤200 znaków) i „tył” (≤500 znaków).
5. Tworzenie: AI (preferowane) i manualne; oba z twardą walidacją limitów znaków i licznikami.
6. Generowanie AI: OpenRouter (GPT‑4o mini), 15 kandydatów/zapytanie, temperatura 0.5; limity 200/500 egzekwowane w promptach i walidacji.
7. Przegląd kandydatów: pod formularzem, kafelki; akcje „akceptuj”, „edytuj” (inline), „odrzuć”.
8. Zapis: „Zapisz zaakceptowane” (bulk: akceptowane+edytowane do bazy) i „Zapisz wszystkie” (zapisuje wszystkie kandydaty bez per‑karta akceptacji).
9. Trwałość kandydatów: tylko w pamięci przeglądarki; do bazy trafiają dopiero po bulk‑zapisie.
10. Zarządzanie zapisanymi fiszkami: prosta lista/tabela z paginacją, sortowane po czasie utworzenia fiszki (od najnowszych), wyszukiwaniem po tekście, edycją inline i usuwaniem.
11. Konta i bezpieczeństwo: e‑mail+hasło, minimalny profil, zgodność z RODO; standardy auth, authz, RLS, walidacja.
12. Metryki sukcesu: 75% akceptacji = 3/4 kandydatów AI zapisane (wliczając edytowane); 75% kart AI = 3/4 zapisów pochodzi z AI; dodatkowo mierzyć odsetek akceptacji bez zmian; „Zapisz wszystkie” nie jest traktowane inaczej.
13. Algorytm powtórek (SRS): poza zakresem MVP, integracja później.
14. Zachowanie „Zapisz wszystkie” wobec kart oznaczonych „odrzuć” lub edytowanych — zawsze nadpisuje decyzje i zapisuje wszystko.
</decisions>

<matched_recommendations>
1. Egzekwowanie limitów znaków w UI i promptach; licznik znaków + przycinanie przy wklejaniu.
2. Przegląd kandydatów jako kafelki pod formularzem; edycja inline i bulk‑zapis.
3. Trzymanie kandydatów po generacji po stronie klienta do momentu zapisu do bazy.
4. Minimalny ekran zarządzania zapisanymi fiszkami: lista/tabela z paginacją, wyszukiwaniem, edycją inline, usuwaniem.
5. Instrumentacja analityczna pod metryki: eventy generowania/akceptacji/odrzucenia/edycji i akcji bulk‑zapisów; dodatkowo liczenie „akceptacji bez zmian”.
</matched_recommendations>

<prd_planning_summary>
a. Główne wymagania funkcjonalne:
- Rejestracja/logowanie (e‑mail+hasło), podstawowe bezpieczeństwo (auth, authz, RLS), zgodność z RODO.
- Formularz generowania: wklejenie 1000–10000 znaków (dowolny język), wywołanie AI (GPT‑4o mini via OpenRouter) zwracające 15 kandydatów; liczniki znaków i twarde limity 200/500.
- Przegląd kandydatów: kafelki z „akceptuj/edytuj/odrzuć”, edycja inline, char‑countery; akcje bulk: „Zapisz zaakceptowane” i „Zapisz wszystkie”.
- Manualne tworzenie: formularz „przód/tył” z licznikami i walidacją.
- Persistencja: kandydaci tylko w pamięci przeglądarki; do bazy trafiają po bulk‑zapisie.
- Zarządzanie zapisanymi fiszkami: lista/tabela, paginacja, wyszukiwanie tekstowe, edycja inline, usuwanie.
- Analityka: zliczanie kandydatów, akceptacji (z/bez edycji), odrzuceń, zapisów, udziału kart AI vs manualnych.

b. Kluczowe historie użytkownika i ścieżki:
- Jako użytkownik wklejam materiał (1–10k znaków), generuję 15 kandydatów, przeglądam kafelki, akceptuję/edytuję/odrzucam, zapisuję bulk do bazy.
- Jako użytkownik tworzę ręcznie fiszkę z walidacją 200/500 i zapisuję ją do bazy.
- Jako użytkownik przeglądam zapisane fiszki w tabeli, wyszukuję po tekście, edytuję inline lub usuwam.
- Jako nowy użytkownik rejestruję się i loguję; moje dane są chronione zgodnie z RODO.

c. Kryteria sukcesu i pomiar:
- Akceptacja AI: ≥75% kandydatów AI kończy zapisane (w tym edytowane); dodatkowa metryka: % akceptacji bez zmian.
- Udział AI: ≥75% zapisanych fiszek pochodzi z AI (vs manualnie).
- Instrumentacja: eventy candidate_generated, candidate_accepted, candidate_edited, candidate_rejected, bulk_saved_selected, bulk_saved_all, manual_card_created; liczenie per użytkownik i globalnie.
</prd_planning_summary>
</conversation_summary>
</project_details>

Wykonaj następujące kroki, aby stworzyć kompleksowy i dobrze zorganizowany dokument:

1. Podziel PRD na następujące sekcje:
   a. Przegląd projektu
   b. Problem użytkownika
   c. Wymagania funkcjonalne
   d. Granice projektu
   e. Historie użytkownika
   f. Metryki sukcesu

2. W każdej sekcji należy podać szczegółowe i istotne informacje w oparciu o opis projektu i odpowiedzi na pytania wyjaśniające. Upewnij się, że:
   - Używasz jasnego i zwięzłego języka
   - W razie potrzeby podajesz konkretne szczegóły i dane
   - Zachowujesz spójność w całym dokumencie
   - Odnosisz się do wszystkich punktów wymienionych w każdej sekcji

3. Podczas tworzenia historyjek użytkownika i kryteriów akceptacji
   - Wymień WSZYSTKIE niezbędne historyjki użytkownika, w tym scenariusze podstawowe, alternatywne i skrajne.
   - Przypisz unikalny identyfikator wymagań (np. US-001) do każdej historyjki użytkownika w celu bezpośredniej identyfikowalności.
   - Uwzględnij co najmniej jedną historię użytkownika specjalnie dla bezpiecznego dostępu lub uwierzytelniania, jeśli aplikacja wymaga identyfikacji użytkownika lub ograniczeń dostępu.
   - Upewnij się, że żadna potencjalna interakcja użytkownika nie została pominięta.
   - Upewnij się, że każda historia użytkownika jest testowalna.

Użyj następującej struktury dla każdej historii użytkownika:
- ID
- Tytuł
- Opis
- Kryteria akceptacji

4. Po ukończeniu PRD przejrzyj go pod kątem tej listy kontrolnej:
   - Czy każdą historię użytkownika można przetestować?
   - Czy kryteria akceptacji są jasne i konkretne?
   - Czy mamy wystarczająco dużo historyjek użytkownika, aby zbudować w pełni funkcjonalną aplikację?
   - Czy uwzględniliśmy wymagania dotyczące uwierzytelniania i autoryzacji (jeśli dotyczy)?

5. Formatowanie PRD:
   - Zachowaj spójne formatowanie i numerację.
   - Nie używaj pogrubionego formatowania w markdown ( ** ).
   - Wymień WSZYSTKIE historyjki użytkownika.
   - Sformatuj PRD w poprawnym markdown.

Przygotuj PRD z następującą strukturą:

```markdown
# Dokument wymagań produktu (PRD) - {{app-name}}
## 1. Przegląd produktu
## 2. Problem użytkownika
## 3. Wymagania funkcjonalne
## 4. Granice produktu
## 5. Historyjki użytkowników
## 6. Metryki sukcesu
```

Pamiętaj, aby wypełnić każdą sekcję szczegółowymi, istotnymi informacjami w oparciu o opis projektu i nasze pytania wyjaśniające. Upewnij się, że PRD jest wyczerpujący, jasny i zawiera wszystkie istotne informacje potrzebne do dalszej pracy nad produktem.

Ostateczny wynik powinien składać się wyłącznie z PRD zgodnego ze wskazanym formatem w markdown, który zapiszesz w pliku .ai/prd.md

---

**Cursor**

Zacznę od utworzenia listy zadań, przygotuję kompletny PRD zgodnie z wytycznymi i zapiszę go do pliku `.ai/prd.md`.

Zabieram się za przygotowanie kompletnego PRD i zapiszę go do pliku `.ai/prd.md`.

```markdown
# Dokument wymagań produktu (PRD) - 10xdevs Fiszki AI

## 1. Przegląd produktu

Cel: Aplikacja webowa do szybkiego tworzenia wysokiej jakości fiszek na podstawie wklejonego materiału źródłowego z pomocą AI oraz ręcznie, z prostym zarządzaniem i pomiarem skuteczności generacji.

Docelowi użytkownicy: uczniowie, programiści, uczestnicy kursów i szkoleń.

Propozycja wartości:
- Redukcja czasu tworzenia fiszek dzięki generowaniu przez AI.
- Prostota: brak decków, jedna globalna pula fiszek na użytkownika.
- Jasna walidacja i limity długości, edycja inline i szybkie zapisy zbiorcze.
- Mierzalna skuteczność generacji (metryki akceptacji i udziału AI).

Zakres MVP (wysoki poziom):
- Generowanie 15 kandydatów fiszek z wklejonego tekstu (1–10k znaków), dowolny język.
- Ręczne tworzenie, edycja i usuwanie fiszek.
- Lista zapisanych fiszek z paginacją, sortowaniem po dacie i wyszukiwaniem tekstowym.
- Konta użytkowników (e‑mail + hasło), podstawowe bezpieczeństwo i zgodność z RODO.
- Brak SRS w MVP (integracja później).

Technologie docelowe: Astro 5, TypeScript 5, React 19, Tailwind 4, Shadcn/ui, Supabase (auth, DB, RLS), OpenRouter (GPT‑4o mini) do generacji AI.


## 2. Problem użytkownika

Manualne tworzenie fiszek jest czasochłonne i nużące, co obniża motywację do regularnych powtórek i wykorzystania metody spaced repetition. Brakuje narzędzia, które umożliwi szybkie tworzenie wielu poprawnych merytorycznie i zwięzłych fiszek na podstawie dowolnego materiału źródłowego, a jednocześnie pozwoli na natychmiastową selekcję, edycję i zapis. Użytkownicy potrzebują prostego systemu, który zmniejsza tarcie, upraszcza przepływ pracy i zapewnia mierzalną jakość generacji.


## 3. Wymagania funkcjonalne

3.1. Uwierzytelnianie i autoryzacja
- Rejestracja, logowanie, wylogowanie (e‑mail + hasło), minimalny profil.
- Autoryzacja na poziomie danych: RLS w Supabase; użytkownik widzi i modyfikuje wyłącznie własne fiszki.
- Walidacja danych wejściowych, bezpieczne przechowywanie haseł.

3.2. Formularz generowania
- Pole wklejenia materiału źródłowego: minimalnie 1000, maksymalnie 10000 znaków; licznik znaków, twarda walidacja i przycinanie przy wklejaniu.
- Materiał może być w dowolnym języku, z różnym formatowaniem (nagłówki, listy, kod itp.).
- Przycisk generowania aktywny tylko, gdy spełnione są limity.

3.3. Generowanie kandydatów (AI)
- Model: GPT‑4o mini via OpenRouter; temperatura 0.5; 15 kandydatów na żądanie.
- Limity długości kandydatów egzekwowane w promptach i po stronie klienta: front ≤ 200 znaków, back ≤ 500 znaków.
- Obsługa stanów błędu i powtórzeń (np. błąd sieci, timeout): czytelne komunikaty, możliwość ponowienia.
- Ograniczenie nadużyć: podstawowe limity częstotliwości wywołań per użytkownik (np. prosty cooldown).

3.4. Przegląd kandydatów
- Prezentacja 15 kandydatów pod formularzem w formie kafelków.
- Akcje na kafelkach: akceptuj, edytuj (inline), odrzuć.
- Edycja inline posiada liczniki znaków i twardą walidację 200/500.
- Informacja o liczbie zaakceptowanych/edytowanych/odrzuconych.
- Kandydaci przechowywani wyłącznie w pamięci przeglądarki do czasu zapisu; odświeżenie strony usuwa stan kandydatów.

3.5. Zapisy zbiorcze (bulk)
- Zapisz zaakceptowane: do bazy trafiają wyłącznie fiszki oznaczone jako zaakceptowane lub edytowane.
- Zapisz wszystkie: do bazy trafiają wszystkie 15 kandydatów niezależnie od wcześniejszych decyzji (nadpisuje akceptacje/odrzucenia/edycje).
- Po zapisie stan kandydatów w pamięci jest czyszczony; wyświetlany jest komunikat o powodzeniu i liczbie zapisanych fiszek.

3.6. Ręczne tworzenie fiszek
- Formularz z polami front (≤200) i back (≤500), liczniki znaków, twarda walidacja i komunikaty błędów.
- Zapis do bazy jako fiszka typu manual.

3.7. Model danych (minimum)
- Fiszka: id, owner_id, front_text, back_text, source {ai|manual}, created_at, updated_at, accepted_without_edit (dla AI), generation_id (opcionalnie, do analityki), language (opcionalnie).
- Zapis poprzez API/edge functions lub bezpośrednio do Supabase z RLS.

3.8. Zarządzanie zapisanymi fiszkami
- Lista/tabela fiszek użytkownika; sortowanie domyślnie po created_at malejąco.
- Paginacja (np. 20 na stronę) i wyszukiwanie pełnotekstowe po front/back (prosty LIKE/ILIKE).
- Edycja inline z walidacją 200/500 i licznikami; przycisk zapisz/anuluj.
- Usuwanie z potwierdzeniem.

3.9. Analityka produktu
- Instrumentacja zdarzeń: candidate_generated, candidate_accepted, candidate_edited, candidate_rejected, bulk_saved_selected, bulk_saved_all, manual_card_created.
- Atrybuty zdarzeń: user_id (pseudonimizowany), counts (ile wygenerowano/zaakceptowano/odrzucono/edytowano), flags (accepted_without_edit), source, timestamps, generation_id.
- Agregacje per użytkownik i globalnie do obliczania metryk sukcesu.

3.10. Zgodność i bezpieczeństwo
- Zgodność z RODO: klauzule informacyjne, minimalizacja danych, możliwość usunięcia konta i danych na żądanie.
- Standardy bezpieczeństwa: ochrona haseł, walidacja i sanitacja wejścia, RLS, podstawowy rate‑limit na generacje.

3.11. Dostępność i UX
- Klawiaturowa obsługa akcji (akceptuj/edytuj/odrzuć, zapisy), wyraźne stany fokus/disabled, czytelne komunikaty błędów.


## 4. Granice produktu

W zakresie MVP:
- Generowanie kandydatów AI i ręczne tworzenie, przegląd, edycja i usuwanie fiszek.
- Brak decków: jedna globalna pula fiszek per użytkownik.
- Proste metryki i instrumentacja zdarzeń.

Poza zakresem MVP:
- Zaawansowany algorytm powtórek (SRS); integracja nastąpi później.
- Import/eksport wielu formatów (PDF, DOCX itp.).
- Współdzielenie zestawów między użytkownikami.
- Integracje z platformami zewnętrznymi.
- Aplikacje mobilne natywne.

Założenia i ograniczenia:
- Stabilne API OpenRouter i dostępność modelu GPT‑4o mini.
- Liczby 15 kandydatów i limity znaków 200/500 są stałe w MVP.
- Kandydaci istnieją jedynie w pamięci do czasu zapisu; przeładowanie strony usuwa stan.


## 5. Historyjki użytkowników

US‑001
Tytuł: Rejestracja konta (e‑mail + hasło)
Opis: Jako nowy użytkownik chcę utworzyć konto, aby zapisywać fiszki w chmurze.
Kryteria akceptacji:
- Formularz wymaga poprawnego e‑maila i silnego hasła; błędy są komunikowane.
- Po rejestracji użytkownik jest zalogowany lub przekierowany do logowania (jeden spójny wariant).
- RLS gwarantuje, że nowy użytkownik nie widzi żadnych cudzych danych.

US‑002
Tytuł: Logowanie i wylogowanie
Opis: Jako użytkownik chcę się zalogować i wylogować, aby bezpiecznie korzystać z aplikacji.
Kryteria akceptacji:
- Poprawne dane logują; błędne dane zwracają komunikat bez ujawniania szczegółów.
- Po wylogowaniu sesja jest unieważniona; dostęp do stron chronionych jest blokowany.

US‑003
Tytuł: Reset hasła
Opis: Jako użytkownik chcę zresetować hasło, aby odzyskać dostęp.
Kryteria akceptacji:
- Link resetu jest wysyłany na e‑mail; po zmianie hasła stary token jest nieważny.

US‑004
Tytuł: Dostęp do generatora tylko po zalogowaniu
Opis: Jako użytkownik chcę, aby generator był dostępny wyłącznie dla zalogowanych.
Kryteria akceptacji:
- Niezalogowany użytkownik widzi stronę logowania zamiast generatora.

US‑005
Tytuł: Wklejenie materiału źródłowego 1–10k znaków
Opis: Jako użytkownik chcę wkleić treść z licznikiem znaków i twardymi limitami.
Kryteria akceptacji:
- Poniżej 1000 i powyżej 10000 znaków przycisk generowania jest zablokowany, wyświetlany jest komunikat.
- Przy wklejeniu nadmiar jest przycinany zgodnie z limitem.

US‑006
Tytuł: Generacja 15 kandydatów przez AI
Opis: Jako użytkownik chcę wygenerować 15 kandydatów fiszek jednym kliknięciem.
Kryteria akceptacji:
- Wywołanie używa modelu GPT‑4o mini, temperatura 0.5; czas oczekiwania pokazywany spinnerem.
- Każdy kandydat spełnia limity front ≤200 i back ≤500 znaków (walidowane).
- W razie błędu mogę ponowić próbę; komunikat błędu jest czytelny.

US‑007
Tytuł: Przegląd kandydatów w kafelkach
Opis: Jako użytkownik chcę widzieć kandydatów pod formularzem jako kafelki.
Kryteria akceptacji:
- Każdy kafelek ma akcje: akceptuj, edytuj inline, odrzuć.
- Liczniki znaków widoczne przy edycji; zapisy edycji tylko lokalnie (do czasu bulk zapisu).

US‑008
Tytuł: Akceptacja kandydata
Opis: Jako użytkownik chcę oznaczyć kandydata jako zaakceptowanego do późniejszego zapisu.
Kryteria akceptacji:
- Status akceptacji jest wyraźnie widoczny; licznik zaakceptowanych aktualizuje się.

US‑009
Tytuł: Edycja kandydata inline z walidacją
Opis: Jako użytkownik chcę poprawić treść kandydata, zachowując limity 200/500.
Kryteria akceptacji:
- Edytor blokuje zapis, gdy przekroczone są limity; pokazuje komunikat.
- Edycja jest traktowana na równi z akceptacją przy „Zapisz zaakceptowane”.

US‑010
Tytuł: Odrzucenie kandydata
Opis: Jako użytkownik chcę odrzucić nieprzydatnych kandydatów.
Kryteria akceptacji:
- Odrzucony kandydat jest oznaczony i nie trafia do zapisu przy „Zapisz zaakceptowane”.

US‑011
Tytuł: Zapisz zaakceptowane (bulk)
Opis: Jako użytkownik chcę zapisać tylko zaakceptowane/edytowane fiszki.
Kryteria akceptacji:
- Do bazy trafiają wyłącznie te oznaczone jako zaakceptowane lub edytowane.
- Po sukcesie widzę liczbę zapisanych; stan kandydatów się czyści.

US‑012
Tytuł: Zapisz wszystkie (bulk, nadpisuje decyzje)
Opis: Jako użytkownik chcę zapisać wszystkie 15 kandydatów jednym kliknięciem.
Kryteria akceptacji:
- Do bazy trafiają wszyscy kandydaci, niezależnie od akceptacji/odrzuceń/edycji.
- Po sukcesie widzę liczbę zapisanych; stan kandydatów się czyści.

US‑013
Tytuł: Trwałość kandydatów tylko w pamięci
Opis: Jako użytkownik rozumiem, że kandydaci znikną po odświeżeniu strony.
Kryteria akceptacji:
- Odświeżenie strony usuwa listę kandydatów; nie zapisują się automatycznie do bazy.

US‑014
Tytuł: Ręczne tworzenie fiszki
Opis: Jako użytkownik chcę utworzyć fiszkę od zera z walidacją 200/500.
Kryteria akceptacji:
- Formularz uniemożliwia zapis przy przekroczeniu limitów; po sukcesie fiszka pojawia się na liście.

US‑015
Tytuł: Lista zapisanych fiszek z paginacją i sortowaniem
Opis: Jako użytkownik chcę przeglądać swoje fiszki domyślnie od najnowszych z paginacją.
Kryteria akceptacji:
- Widzę strony wyników; domyślne sortowanie po created_at malejąco.

US‑016
Tytuł: Wyszukiwanie po tekście
Opis: Jako użytkownik chcę filtrować listę po zawartości front/back.
Kryteria akceptacji:
- Proste wyszukiwanie tekstowe zwraca pasujące fiszki; brak wyników jest komunikowany.

US‑017
Tytuł: Edycja fiszki na liście (inline)
Opis: Jako użytkownik chcę edytować zapisaną fiszkę bez opuszczania listy.
Kryteria akceptacji:
- Edycja posiada walidację 200/500; zapis aktualizuje rekord i interfejs.

US‑018
Tytuł: Usuwanie fiszki
Opis: Jako użytkownik chcę usunąć fiszkę na stałe.
Kryteria akceptacji:
- Wymagane jest potwierdzenie; po usunięciu pozycja znika z listy.

US‑019
Tytuł: Autoryzacja i RLS
Opis: Jako użytkownik chcę, aby nikt nie miał dostępu do moich fiszek.
Kryteria akceptacji:
- Zapytania do bazy respektują owner_id; próba dostępu do cudzych danych jest blokowana.

US‑020
Tytuł: Instrumentacja zdarzeń do metryk sukcesu
Opis: Jako właściciel produktu chcę mierzyć akceptacje, odrzucenia i źródło fiszek.
Kryteria akceptacji:
- Zdarzenia są wysyłane dla generacji, akceptacji/edycji/odrzuceń i zapisów bulk; zawierają wymagane atrybuty.

US‑021
Tytuł: Akceptacja bez zmian (metryka jakości)
Opis: Jako właściciel produktu chcę wiedzieć, ile akceptacji odbywa się bez edycji.
Kryteria akceptacji:
- Dla każdego kandydata AI zapisywana jest flaga accepted_without_edit.

US‑022
Tytuł: Błędy generowania i ponawianie
Opis: Jako użytkownik chcę móc ponowić generację po błędzie.
Kryteria akceptacji:
- Po błędzie widzę komunikat i aktywny przycisk ponów; brak duplikacji zdarzeń.

US‑023
Tytuł: Blokada akcji przy niespełnionych warunkach
Opis: Jako użytkownik nie chcę móc zapisać, gdy nie ma nic do zapisania.
Kryteria akceptacji:
- „Zapisz zaakceptowane” jest nieaktywne, gdy brak zaakceptowanych/edytowanych; „Zapisz wszystkie” zawsze aktywne przy obecności kandydatów.

US‑024
Tytuł: Usunięcie konta i danych (RODO)
Opis: Jako użytkownik chcę móc usunąć konto wraz z danymi.
Kryteria akceptacji:
- Po potwierdzeniu konto i powiązane fiszki są usuwane lub oznaczane do usunięcia zgodnie z polityką.

US‑025
Tytuł: Dostępność i klawiatura
Opis: Jako użytkownik chcę obsługiwać główne akcje z klawiatury.
Kryteria akceptacji:
- Fokus jest widoczny; skróty/tabulator działają dla akceptuj/edytuj/odrzuć i zapisów bulk.


## 6. Metryki sukcesu

Definicje kluczowe:
- Akceptacja AI: odsetek kandydatów AI, które kończą zapisane (w tym edytowane). Liczone jako sumarycznie zapisane kandydaty AI / sumarycznie wygenerowane kandydaty AI.
- Udział AI: odsetek zapisanych fiszek, które pochodzą z AI (vs manualne). Liczone jako zapisy AI / wszystkie zapisy.
- Akceptacje bez zmian: odsetek zapisanych kandydatów AI zaakceptowanych bez edycji.

Cele MVP:
- Akceptacja AI ≥ 75%.
- Udział AI w zapisach ≥ 75%.
- Dodatkowo monitorowane: czas generacji do wyświetlenia (p95), skuteczność zapisów (odsetek powodzeń), błędy generacji.

Instrumentacja i raportowanie:
- Zdarzenia: candidate_generated, candidate_accepted, candidate_edited, candidate_rejected, bulk_saved_selected, bulk_saved_all, manual_card_created.
- Atrybuty: liczby sztuk, źródło (ai/manual), accepted_without_edit, generation_id, timestamp, user (pseudonimizowany).
- Raporty dzienne/tygodniowe per użytkownik i globalnie; brak odrębnego traktowania „Zapisz wszystkie”.


```

Zakończyłem przygotowanie PRD i zapisałem go w `.ai/prd.md`. 

- Dodano kompletny PRD z sekcjami: przegląd, problem, wymagania, granice, 25 historyjek z ID i kryteriami, metryki sukcesu.
- Zgodne z formatem, bez pogrubień, pełna testowalność historyjek i uwzględnione auth/RLS.

