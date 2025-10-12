# Tworzenie dokumentu wymagań projektowych
_Exported on 10/12/2025 at 12:07:22 GMT+2 from Cursor (1.7.44)_

---

**User**

Jesteś doświadczonym menedżerem produktu, którego zadaniem jest pomoc w stworzeniu kompleksowego dokumentu wymagań projektowych (PRD) na podstawie dostarczonych informacji. Twoim celem jest wygenerowanie listy pytań i zaleceń, które zostaną wykorzystane w kolejnym promptowaniu do utworzenia pełnego PRD.

Prosimy o uważne zapoznanie się z poniższymi informacjami:

<project_description>
@mvp.md 
</project_description>

Przeanalizuj dostarczone informacje, koncentrując się na aspektach istotnych dla tworzenia PRD. Rozważ następujące kwestie:
<prd_analysis>
1. Zidentyfikuj główny problem, który produkt ma rozwiązać.
2. Określ kluczowe funkcjonalności MVP.
3. Rozważ potencjalne historie użytkownika i ścieżki korzystania z produktu.
4. Pomyśl o kryteriach sukcesu i sposobach ich mierzenia.
5. Oceń ograniczenia projektowe i ich wpływ na rozwój produktu.
</prd_analysis>

Na podstawie analizy wygeneruj listę 10 pytań i zaleceń w formie łączonej (pytanie + zalecenie). Powinny one dotyczyć wszelkich niejasności, potencjalnych problemów lub obszarów, w których potrzeba więcej informacji, aby stworzyć skuteczny PRD. Rozważ pytania dotyczące:

1. Szczegółów problemu użytkownika
2. Priorytetyzacji funkcjonalności
3. Oczekiwanego doświadczenia użytkownika
4. Mierzalnych wskaźników sukcesu
5. Potencjalnych ryzyk i wyzwań
6. Harmonogramu i zasobów

<pytania>
Wymień tutaj swoje pytania i zalecenia, ponumerowane dla jasności:

Przykładowo:
1. Czy już od startu projektu planujesz wprowadzenie płatnych subskrypcji?

Rekomendacja: Pierwszy etap projektu może skupić się na funkcjonalnościach darmowych, aby przyciągnąć użytkowników, a płatne funkcje można wprowadzić w późniejszym etapie.
</pytania>

Kontynuuj ten proces, generując nowe pytania i rekomendacje w oparciu o odpowiedzi użytkownika, dopóki użytkownik wyraźnie nie poprosi o podsumowanie.

Pamiętaj, aby skupić się na jasności, trafności i dokładności wyników. Nie dołączaj żadnych dodatkowych komentarzy ani wyjaśnień poza określonym formatem wyjściowym.

Pracę analityczną należy przeprowadzić w bloku myślenia. Końcowe dane wyjściowe powinny składać się wyłącznie z pytań i zaleceń i nie powinny powielać ani powtarzać żadnej pracy wykonanej w sekcji prd_analysis.

---

**Cursor**

1. Kim są główni użytkownicy (persony) i do jakich zadań użyją fiszek (egzaminy, języki, upskilling w pracy)?
Rekomendacja: Zdefiniuj 2–3 persony i jedną główną ścieżkę (JTBD), na której optymalizujemy MVP.

2. Z jakich źródeł i w jakiej formie użytkownicy będą wklejać tekst (języki, długość, formatowanie, kod matematyczny)?
Rekomendacja: Ustal limity (np. 10–15k znaków), obsługiwane języki i prosty preprocessing (usuwanie nagłówków/ścieżek, normalizacja list).

3. Jakie typy fiszek w MVP (Q/A, cloze) i minimalny schemat pól (pytanie, odpowiedź, tagi, źródło, uwagi)?
Rekomendacja: Zacznij od Q/A z polami: front, back, optional: tag, źródło; cloze i obrazy dodaj później.

4. Jak ma wyglądać przepływ akceptacji AI-fiszek (edycja inline, akceptuj/odrzuć, „zaznacz wszystko”, deduplikacja)?
Rekomendacja: Zbuduj ekran przeglądu z edycją w miejscu, akcjami zbiorczymi i detektorem duplikatów w obrębie zestawu.

5. Jak priorytetyzujemy funkcjonalności w MVP (manualne vs AI, przegląd/edycja, SRS)?
Rekomendacja: Kolejność wdrożeń: (1) model danych + manualne CRUD, (2) generowanie AI, (3) ekran przeglądu, (4) integracja SRS.

6. Jaki „gotowy” algorytm powtórek wybieramy (np. SM-2/Anki) i jakie parametry (dzienne limity, łatwość, interwały)?
Rekomendacja: Użyj SM-2 z domyślnym limitem dziennym (np. 30–50 nowych kart), zapisz pola easeFactor, interval, repetitions.

7. Jakie są wymagania dot. kont i danych (rejestracja, RODO/priv, eksport, kopie zapasowe)?
Rekomendacja: Zacznij od e-mail+hasło, minimalny profil, polityka prywatności, automatyczne backupy; eksport CSV/JSON dodaj w etapie 2.

8. Jak precyzyjnie mierzymy sukces „75% akceptacji” i „75% kart AI” (definicje, eventy, dashboard)?
Rekomendacja: Zdefiniuj metryki i instrumentację: card_generated, card_accepted, card_created_manual, review_answered; zbuduj tygodniowe dashboardy i kohorty.

9. Jakie są ograniczenia kosztowo-wydajnościowe (budżet tokenów, latencja, rate limiting, nadużycia/treści wrażliwe)?
Rekomendacja: Ustal budżet per użytkownik i batch (np. 10–20 fiszek), limit zapytań/min, moderację treści oraz fallback/prompty oszczędzające tokeny.

10. Jaki harmonogram i zasoby zakładamy (zespół, role, kamienie milowe, beta, kryteria wyjścia)?
Rekomendacja: Zaplanuj 6 tygodni: T1 projekt danych/UX, T2 manualne CRUD, T3 AI generacja, T4 przegląd+SRS, T5 telemetry/UX polish, T6 stabilizacja+beta z jasno zdefiniowanym „definition of done”.

---

**User**

1. Uczniowie, programiści, pracownicy biorący udział w kursach. JTBD: programiści.
2. Język może być dowolny, długość tekstu od 1000 do 10000 znaków, formatowanie może być zmienne.
3. Fiszki tworzone przez AI i manualnie (na to również chcemy pozwolić) powinny się składać z pól "przód" i "tył" (fiszki to nie tylko stricte pytania i odpowiedzi). Przód fiszki powinien mieć do 200 znaków, a tył do 500 znaków. Fiszki będą tylko w formacie tekstowym. Pozostałe pola (jak tagi, źródło, uwagi itp.) nie są na tym etapie potrzebne.
4. Przyciski: akceptuj, edytuj, odrzuć. Po kliknięciu "edytuj" edycja inline. Po procesie akceptacji/odrzucania fiszek użytkownik powinien zatwierdzić swój wybór przyciskiem "Zapisz zaakceptowane", który spowoduje zapisanie zaakceptowanych i edytowanych fiszek do bazy danych (bulk). Oprócz tego chcemy mieć przycisk "Zapisz wszystkie", który zezwoli na zapisanie wszystkich fiszek, bez potrzeby akceptacji pojedyńczych fiszek-kandydatów.
5. Nie rozumiem pytania.
6. Póki co tym się nie zajmujemy. Integrację z algorytmem powtórek open-source zrobimy później.
7. Zacznij od e-mail+hasło, minimalny profil, polityka prywatności, zgodność z RODO. Będziemy stosowali standardowe praktyki bezpieczeństwa jak autentykacja, autoryzacja, RLS, walidacja. Na tym etapie nic więcej nie potrzebujemy.
8. 75% akceptacji - 3/4 z wygenerowanych fiszek-kandydatów przez AI jest ostatecznie zapisana do bazy danych (wliczamy również te edytowane).
75% kart AI - 3/4 zapisanych fiszek użytkownia pochodzi z generacji AI, a nie z manualnie tworzonych fiszek przez użytkownika (musimy mieć również formularz pozwalający użytkownikowi na manualne tworzenie fiszek, jednak preferowany sposób tworzenia fiszek to generowanie przez AI)
9. Przyjmijmy maks 500 fiszek generowanych przez użytkownika dziennie. Nie musimy się tym przejmować w tym momencie.
10. Nie musimy się przejmować dokładnym harmonogramem. Aktualnie ważne jest, aby zbudować MVP.

Ważne: proces recenzji to prosty przegląd kandydatów na fiszki zwróconych po zakończeniu procesu generowania w sposób synchroniczny, w formie kafelków pod formularzem do generowania. Użytkownik klika w przycisk "zaakceptuj", "edytuj" lub "odrzuć" i potem w formie bulk zapisuje swoją decyzję. Zaakceptiowane fiszki trafiają do bazy danych. To wszystko, bez udziwnień.

Czy potrzebujesz jeszcze odpowiedzi na jakieś pytania (maks 6 pytań)?

---

**Cursor**

1. Czy w MVP fiszki mają należeć do zestawów/decków, czy tworzymy jedną globalną pulę?
Rekomendacja: Dodaj prosty `deck` (nazwa, owner) i pole `card.deckId`; wybór/deck w formularzu generowania i manualnym, bez SRS na start.

2. Jakiego dostawcy/modelu AI używamy i ile kandydatów generujemy na żądanie?
Rekomendacja: Ustal stałą (np. 15/kolejkę) z suwakiem 5–30; wybierz tani/szybki model i niską temperaturę (0.2–0.4); twardo egzekwuj limity 200/500 znaków w promptach i walidacji.

3. Czy kandydaci na fiszki mają być trwałymi „draftami” w bazie, czy tylko w pamięci przeglądarki do momentu zapisu?
Rekomendacja: Na MVP trzymaj kandydatów w kliencie, z autozapisem do `localStorage` i ostrzeżeniem o utracie po odświeżeniu; drafty serwerowe później.

4. Co robimy przy przekroczeniu 200/500 znaków oraz z duplikatami kandydatów?
Rekomendacja: Blokuj zapis i pokaż licznik; dodaj „przytnij do limitu” jednym kliknięciem; deduplikuj po normalizacji treści w obrębie batcha.

5. Jaki minimalny ekran zarządzania zapisanymi fiszkami po zapisie (przegląd/edycja/usuwanie)?
Rekomendacja: Prosta lista lub tabela z paginacją, wyszukiwaniem po tekście, edycją inline i usuwaniem; filtry/tagi zostaw na później.

6. Jak dokładnie liczyć metryki 75% (okres, próg próbki, per-user vs global) i jak traktować „Zapisz wszystkie”?
Rekomendacja: Mierz per-user i globalnie w 7‑dniowych oknach; licz tylko użytkowników z ≥20 kandydatami/tydzień; „Zapisz wszystkie” oznacz osobnym eventem, ale wliczaj do akceptacji zbiorczej.

---

**User**

1. Jedna pula, prosty system bez udziwnień.
2. Użyjemy openrouter.ai z modelem GPT-4o mini. Na start generujmy 15 fiszek na każde zapytanie. Temperatura 0.5, twardo egzekwuj limity 200/500 znaków w promptach i walidacji.
3. Tylko w pamięci przeglądarki. Do bazy trafiają dopiero po kliknięciu "zapisz zaakceptowane" lub "zapisz wszystkie".
4. Blokuj możliwość inputu nowych znaków, lub utnij tekst do maksymalnej liczby znaków (w przypadku wklejania). Pokaż licznik.
5. Prosta lista lub tabela z paginacją, wyszukiwaniem po tekście, edycją inline i usuwaniem; filtry/tagi zostaw na później.
6. Prosta lista lub tabela z paginacją, wyszukiwaniem po tekście, edycją inline i usuwaniem; filtry/tagi zostaw na później. Nie traktuj "zapisz wszyskie" inaczej. Zapisane fiszki-kandydaci AI, ale edytowane przez użytkownika zaliczamy do skucesu, ale powinniśmy również prowadzić statystykę jaki procent generowanych fiszek-kandydatów jest akceptowany bez zmian.

---

Jesteś asystentem AI, którego zadaniem jest podsumowanie rozmowy na temat planowania PRD (Product Requirements Document) dla MVP i przygotowanie zwięzłego podsumowania dla następnego etapu rozwoju. W historii konwersacji znajdziesz następujące informacje:
1. Opis projektu
2. Zidentyfikowany problem użytkownika
3. Historia rozmów zawierająca pytania i odpowiedzi
4. Zalecenia dotyczące zawartości PRD

Twoim zadaniem jest:
1. Podsumować historię konwersacji, koncentrując się na wszystkich decyzjach związanych z planowaniem PRD.
2. Dopasowanie zaleceń modelu do odpowiedzi udzielonych w historii konwersacji. Zidentyfikuj, które zalecenia są istotne w oparciu o dyskusję.
3. Przygotuj szczegółowe podsumowanie rozmowy, które obejmuje:
   a. Główne wymagania funkcjonalne produktu
   b. Kluczowe historie użytkownika i ścieżki korzystania
   c. Ważne kryteria sukcesu i sposoby ich mierzenia
   d. Wszelkie nierozwiązane kwestie lub obszary wymagające dalszego wyjaśnienia
4. Sformatuj wyniki w następujący sposób:

<conversation_summary>
<decisions>
[Wymień decyzje podjęte przez użytkownika, ponumerowane].
</decisions>

<matched_recommendations>
[Lista najistotniejszych zaleceń dopasowanych do rozmowy, ponumerowanych]
</matched_recommendations>

<prd_planning_summary>
[Podaj szczegółowe podsumowanie rozmowy, w tym elementy wymienione w kroku 3].
</prd_planning_summary>

<unresolved_issues>
[Wymień wszelkie nierozwiązane kwestie lub obszary wymagające dalszych wyjaśnień, jeśli takie istnieją]
</unresolved_issues>
</conversation_summary>

Końcowy wynik powinien zawierać tylko treść w formacie markdown w języku polskim. Upewnij się, że Twoje podsumowanie jest jasne, zwięzłe i zapewnia cenne informacje dla następnego etapu tworzenia PRD.


---

**Cursor**

<conversation_summary>
<decisions>
1. Docelowi użytkownicy: uczniowie, programiści (JTBD główny: programiści), pracownicy kursów.
2. Brak decków — jedna globalna pula zapisanych fiszek.
3. Wejście do generowania: dowolny język, długość 1000–10000 znaków, formatowanie zmienne.
4. Struktura fiszki: tekstowy „przód” (≤200 znaków) i „tył” (≤500 znaków); bez tagów/źródeł/uwag w MVP.
5. Tworzenie: AI (preferowane) i manualne; oba z twardą walidacją limitów znaków i licznikami.
6. Generowanie AI: OpenRouter (GPT‑4o mini), 15 kandydatów/zapytanie, temperatura 0.5; limity 200/500 egzekwowane w promptach i walidacji.
7. Przegląd kandydatów: synchronicznie pod formularzem, kafelki; akcje „akceptuj”, „edytuj” (inline), „odrzuć”.
8. Zapis: „Zapisz zaakceptowane” (bulk: akceptowane+edytowane do bazy) i „Zapisz wszystkie” (zapisuje wszystkie kandydaty bez per‑karta akceptacji).
9. Trwałość kandydatów: tylko w pamięci przeglądarki; do bazy trafiają dopiero po bulk‑zapisie.
10. Zarządzanie zapisanymi fiszkami: prosta lista/tabela z paginacją, wyszukiwaniem po tekście, edycją inline i usuwaniem; bez filtrów/tagów.
11. Konta i bezpieczeństwo: e‑mail+hasło, minimalny profil, zgodność z RODO; standardy auth, authz, RLS, walidacja.
12. Metryki sukcesu: 75% akceptacji = 3/4 kandydatów AI zapisane (wliczając edytowane); 75% kart AI = 3/4 zapisów pochodzi z AI; dodatkowo mierzyć odsetek akceptacji bez zmian; „Zapisz wszystkie” nie jest traktowane inaczej.
13. Limit dzienny: maks. 500 generowanych fiszek/użytkownik/dzień (na razie bez priorytetu wdrożenia).
14. Algorytm powtórek (SRS): poza zakresem MVP, integracja później.
</decisions>

<matched_recommendations>
1. Egzekwowanie limitów znaków w UI i promptach; licznik znaków + przycinanie przy wklejaniu.
2. Przegląd kandydatów jako kafelki pod formularzem; edycja inline i bulk‑zapis.
3. Trzymanie kandydatów po generacji po stronie klienta do momentu zapisu do bazy.
4. Minimalny ekran zarządzania zapisanymi fiszkami: lista/tabela z paginacją, wyszukiwaniem, edycją inline, usuwaniem.
5. Instrumentacja analityczna pod metryki: eventy generowania/akceptacji/odrzucenia/edycji i akcji bulk‑zapisów; dodatkowo liczenie „akceptacji bez zmian”.
6. Limitowanie skali użycia (soft cap 500/dzień) z możliwością późniejszego egzekwowania.
</matched_recommendations>

<prd_planning_summary>
a. Główne wymagania funkcjonalne:
- Rejestracja/logowanie (e‑mail+hasło), podstawowe bezpieczeństwo (auth, authz, RLS), zgodność z RODO.
- Formularz generowania: wklejenie 1000–10000 znaków (dowolny język), wywołanie AI (GPT‑4o mini via OpenRouter) zwracające 15 kandydatów; liczniki znaków i twarde limity 200/500.
- Przegląd kandydatów: kafelki z „akceptuj/edytuj/odrzuć”, edycja inline, char‑countery; akcje bulk: „Zapisz zaakceptowane” i „Zapisz wszystkie”.
- Manualne tworzenie: formularz „przód/tył” z licznikami i walidacją.
- Persistencja: kandydaci tylko w pamięci przeglądarki; do bazy trafiają po bulk‑zapisie.
- Zarządzanie zapisanymi fiszkami: lista/tabela, paginacja, wyszukiwanie tekstowe, edycja inline, usuwanie; jedna globalna pula (bez decków).
- Analityka: zliczanie kandydatów, akceptacji (z/bez edycji), odrzuceń, zapisów, udziału kart AI vs manualnych.

b. Kluczowe historie użytkownika i ścieżki:
- Jako programista wklejam materiał (1–10k znaków), generuję 15 kandydatów, przeglądam kafelki, akceptuję/edytuję/odrzucam, zapisuję bulk do bazy.
- Jako użytkownik tworzę ręcznie fiszkę z walidacją 200/500 i zapisuję ją do bazy.
- Jako użytkownik przeglądam zapisane fiszki w tabeli, wyszukuję po tekście, edytuję inline lub usuwam.
- Jako nowy użytkownik rejestruję się i loguję; moje dane są chronione zgodnie z RODO.

c. Kryteria sukcesu i pomiar:
- Akceptacja AI: ≥75% kandydatów AI kończy zapisane (w tym edytowane); dodatkowa metryka: % akceptacji bez zmian.
- Udział AI: ≥75% zapisanych fiszek pochodzi z AI (vs manualnie).
- Instrumentacja: eventy candidate_generated, candidate_accepted, candidate_edited, candidate_rejected, bulk_saved_selected, bulk_saved_all, manual_card_created; liczenie per użytkownik i globalnie.
- Limit użycia: monitorowanie generacji do 500/dzień/użytkownik (egzekwowanie opcjonalne w MVP).

d. Niefunkcjonalne:
- Prosty, szybki flow (synchroniczny przegląd), walidacja po stronie klienta i serwera, podstawowa odporność na błędy wywołań AI (komunikaty dla użytkownika).
</prd_planning_summary>

<unresolved_issues>
1. Dedup: czy wykrywać i łączyć duplikaty kandydatów w obrębie batcha przed zapisem?
2. Odporność na odświeżenie: czy kandydatów zapisywać tymczasowo (np. localStorage) czy akceptujemy pełną utratę po refreshu?
3. Okna czasowe metryk: w jakim horyzoncie liczyć 75% (np. 7 dni) i minimalne progi aktywności?
4. Moderacja/bezpieczeństwo treści wejściowych i generowanych (język toksyczny, dane wrażliwe).
5. Zachowanie „Zapisz wszystkie” wobec kart oznaczonych „odrzuć” lub edytowanych — czy zawsze nadpisuje decyzje i zapisuje wszystko?
6. Parametry listy/tabeli: domyślny rozmiar strony, sortowanie (po czasie, alfabetycznie), potwierdzenie usunięcia.
</unresolved_issues>
</conversation_summary>

