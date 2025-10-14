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
- Rejestracja, logowanie, wylogowanie (e‑mail + hasło), minimalny profil (korzystając z gotowego modułu Supabase).
- Autoryzacja na poziomie danych: RLS w Supabase; użytkownik widzi i modyfikuje wyłącznie własne fiszki.
- Walidacja danych wejściowych, bezpieczne przechowywanie haseł.

3.2. Formularz generowania
- Pole wklejenia materiału źródłowego: minimalnie 1000, maksymalnie 10000 znaków; licznik znaków, twarda walidacja i przycinanie przy wklejaniu.
- Materiał może być w dowolnym języku, z różnym formatowaniem (nagłówki, listy, kod itp.).
- Przycisk generowania aktywny tylko, gdy spełnione są limity.

3.3. Generowanie kandydatów (AI)
- Model: GPT‑4o mini via OpenRouter; temperatura 0.5; 15 kandydatów na żądanie.
- Limity długości kandydatów egzekwowane w promptach i po stronie klienta: front ≤ 200 znaków, back ≤ 500 znaków.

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
- Fiszka: id, owner_id, front_text, back_text, source {ai|ai_edited|manual}, created_at, updated_at.
- Zapis poprzez API/edge functions lub bezpośrednio do Supabase z RLS.

3.8. Zarządzanie zapisanymi fiszkami
- Lista/tabela fiszek użytkownika; sortowanie domyślnie po created_at malejąco.
- Paginacja (np. 20 na stronę) i wyszukiwanie pełnotekstowe po front/back (prosty LIKE/ILIKE).
- Edycja inline z walidacją 200/500 i licznikami; przycisk zapisz/anuluj.
- Usuwanie z potwierdzeniem.

3.9. Analityka produktu
- Instrumentacja zdarzeń: candidate_generated, candidate_accepted, candidate_edited, candidate_rejected, bulk_saved_selected, bulk_saved_all, manual_card_created.
- Atrybuty zdarzeń: user_id (pseudonimizowany), counts (ile wygenerowano/zaakceptowano/odrzucono/edytowano), source, timestamps, generation_id.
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
- Zaawansowany algorytm powtórek (SRS) open source; integracja nastąpi później.
- Import/eksport wielu formatów (PDF, DOCX itp.).
- Współdzielenie zestawów między użytkownikami.
- Integracje z platformami zewnętrznymi.
- Aplikacje mobilne natywne.
- Obsługa stanów błędu i powtórzeń (np. błąd sieci, timeout): czytelne komunikaty, możliwość ponowienia.
- Ograniczenie nadużyć: podstawowe limity częstotliwości wywołań per użytkownik (np. prosty cooldown).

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
- Po rejestracji użytkownik jest zalogowany.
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
- Edutowane fiszki zapisane są z aktualną treścią, po edycji.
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
- Dla każdego kandydata AI zapisanego bez edycji source ustawiane jest na "ai".
- Dla każdego kandydata AI zapisanego po edycji przez użytkownika source ustawiane jest na "ai_edited".

US‑022
Tytuł: Blokada akcji przy niespełnionych warunkach
Opis: Jako użytkownik nie chcę móc zapisać, gdy nie ma nic do zapisania.
Kryteria akceptacji:
- „Zapisz zaakceptowane” jest nieaktywne, gdy brak zaakceptowanych/edytowanych; „Zapisz wszystkie” zawsze aktywne przy obecności kandydatów.

US‑023
Tytuł: Usunięcie konta i danych (RODO)
Opis: Jako użytkownik chcę móc usunąć konto wraz z danymi.
Kryteria akceptacji:
- Po potwierdzeniu konto i powiązane fiszki są usuwane lub oznaczane do usunięcia zgodnie z polityką.

US‑024
Tytuł: Dostępność i klawiatura
Opis: Jako użytkownik chcę obsługiwać główne akcje z klawiatury.
Kryteria akceptacji:
- Fokus jest widoczny; skróty/tabulator działają dla akceptuj/edytuj/odrzuć i zapisów bulk.


## 6. Metryki sukcesu

Definicje kluczowe:
- Akceptacja AI: odsetek kandydatów AI, które kończą zapisane (w tym edytowane). Liczone jako sumarycznie zapisani kandydaci AI / sumarycznie wygenerowane kandydaci AI.
- Udział AI: odsetek zapisanych fiszek, które pochodzą z AI (vs manualne). Liczone jako zapisy AI / wszystkie zapisy.
- Akceptacje bez zmian: odsetek zapisanych kandydatów AI zaakceptowanych bez edycji.

Cele MVP:
- Akceptacja AI ≥ 75%.
- Udział AI w zapisach ≥ 75%.
- Dodatkowo monitorowane: czas generacji do wyświetlenia (p95), skuteczność zapisów (odsetek powodzeń), błędy generacji.

Instrumentacja i raportowanie:
- Zdarzenia: candidate_generated, candidate_accepted, candidate_edited, candidate_rejected, bulk_saved_selected, bulk_saved_all, manual_card_created.
- Atrybuty: liczby sztuk, źródło (ai/ai_edited/manual), generation_id, timestamp, user (pseudonimizowany).
- Raporty dzienne/tygodniowe per użytkownik i globalnie; brak odrębnego traktowania „Zapisz wszystkie”.


