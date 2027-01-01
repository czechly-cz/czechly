## Czechly 8.6.0 — study-first interface and search

- Global keyboard-accessible search (Ctrl/Cmd+K) covers published lesson titles, vocabulary, examples and accessible sections; queries are processed locally and not saved.
- Reorganized study room: quick links and course progress first, weekly routine and personal study list, clearer responsive cards and dark mode.
- Course catalogue supports saved-only lessons, title/recent sorting and vocabulary search. Existing lesson progress, access control, offline policy and EDU 1.0 remain unchanged.
- New automated regression tests cover published-content search, role filtering, sorting, mobile search, keyboard navigation and cache mirroring.

## Czechly EDU — Česky mezi lidmi, first edition 1.0 (January 2027)

- Volume I A1–B1: textbook (282 pp.), workbook (215 pp.), dictionary and grammar (242 pp.), 739 pages total. Updated content, practical appendices, cover and publication metadata; all 104 PDF QR codes decoded successfully. Internal review only, no independent didactic review or accreditation.
- Full editions remain in protected database chunks; public repository contains only public covers and preview extracts. Reader permissions and earlier edition-specific progress are retained. The next planned volume is B2–C2, not published.

<div align="center">
  <img src="apps/web/public/logo.webp" alt="Czechly – Čeština každý den" width="160">

  # Czechly – Czech Learning Platform

  **Čeština každý den · Чеська мова щодня · Чешский каждый день · Czech every day**

  Nezávislá bezplatná vzdělávací platforma zejména pro lidi, kteří žijí v Česku a potřebují češtinu pro každodenní život.

  [Otevřít Czechly](https://czechly-sigma.vercel.app/) ·
  [Mluv nahlas](https://czechly-sigma.vercel.app/?lang=cs#conversation) ·
  [Lekce](https://czechly-sigma.vercel.app/#beginner) ·
  [Slovník](https://czechly-sigma.vercel.app/#dictionary) ·
  [Materiály](https://czechly-sigma.vercel.app/#materials)

  [![Czechly checks](https://github.com/czechly-cz/czechly/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/czechly-cz/czechly/actions/workflows/ci.yml)
</div>


## Czechly 8.5.0 — personal weekly routine

- Home page: a three-step daily self-checklist (lesson, five words, conversation), quick links to the existing learning tools, and a Monday–Sunday overview in Prague calendar time. Activity is manually marked, separate from quiz results, progress and XP. Checklist data is device-local and separated by account/guest, with a retained 14-day window. No new API, payments or database changes.
- Responsive checklist cards, daily completion indicator, weekly activity and dark-theme styling; educational content and permissions unchanged.

## Czechly 8.4.0 — study workspace and learning resources

- EDU extended previews: four pages per title (one original public editorial sample and three original supplementary web lessons), Czech text with Russian support, translated controls, answers, and responsive page navigation. Full editions and permissions remain unchanged.

- Device-local saved lessons and recently opened lessons, scoped to the signed-in user or guest; no cross-device sync or partially finished quiz restoration.
- Collaboration information in all four languages, focused on educational feedback and accessibility.
- EDU: two new advanced reading texts with exercises, three classroom activities, audio index filters by level and track/title. Book and audio permissions are unchanged.

## Czechly 8.3.0 — Digital publishing workspace
- A dedicated catalogue on both Czechly domains, with search, sort, edition planning, personal reading progress, and filtering of 20 existing public learning PDFs.
- Volume I (A1–B1) remains the current editorial edition. Volume II (B1–C2) is planned, not published. Three original magazine readings introduce practical comprehension tasks with answer keys.
- Reader: current page indicator, dark interface, keyboard page navigation, saved note index and protection against accidentally discarding edited notes. Existing bookmarks, search, contents, focus and two-page modes remain.
- EDU administration: overview, publications/files, readers/permissions and publishing plan. Uses existing private catalogue and permission APIs; does not introduce payment processing or unlock books; no new database migration.
- The four-language website guide knows the expanded catalogue. It remains a non-generative assistant using predefined public knowledge and existing curriculum retrieval.

## Czechly 8.2.0 — Czechly & Czechly EDU identity / website guide
- `brand/czechly.webp` and `brand/czechly-edu.webp`: two distinct brand symbols; PNG wordmarks and the archived original are in `brand/`.
- Refreshed desktop/mobile workspace, course pages, EDU catalogue, reader and English course. The public PWA cache was versioned; existing study data and book grants are unchanged.
- The website guide answers eight categories of Czechly questions in CS/RU/UK/EN and links to relevant pages, can search currently published lessons, and can request a fixed topic response from the existing Vercel endpoint. No raw question, account data, external LLM, or payment integration is used. It is not a generative model.
- Book access control, private audio and the existing public audio migration state are unchanged. No commercial services were activated.

## Czechly 8.1.0 — Unified editorial experience

- Combines the reviewed visual work from PR #22, the editorial audio access implementation from PR #18 and reader search from PR #21. Keeps original logo, both production domains, public exercises and multilingual interface.
- Admin: grouped navigation, live search, overview and links to the existing lesson/game editors, publication and reader management, calendar, support and operations. No new privileged data access is added.
- Reader: two-page layout, focus mode/fullscreen and text search (up to 40 matching pages); retains bookmarks/notes and grant checks.
- Editorial audio: 30 volume-normalized tracks already uploaded to the RLS-protected table. Schema in `supabase/czechly-edu-80.sql`. New player checks admin or confirmed textbook/workbook editorial access, verifies the payload and removes the audio and transcript on sign-out or access loss. No additional commercial features.
- **Staged audio migration:** historical public MP3s remain until a real authorized browser session and live QR page are verified. No private payloads are added to source. After verifying the player, remove only those 30 public audio paths from both deployment trees. Prior Git commits, previews, caches and already-created copies cannot be retroactively revoked.
- Readings and audio are still editorial v0.4 material; linguistic review and improved speech recordings remain separate future work. The free platform has no enabled payments.
- All changed public assets use v81 and are mirrored in both deployment directories; the service worker excludes private book/audio routes.

## Czechly 7.5.1 — reader compatibility fix

- Use the official PDF.js 5.6.205 legacy build (including its matching worker and compatibility polyfills) to support browsers without new TypedArray and Map APIs. The renderer and worker have a fresh versioned URL. Distinct reader errors show whether authentication, permission, fetching or rendering failed. Existing private access policies are unchanged.

## Czechly 7.5.0 — separate Czechly EDU publisher site

- Existing study room: https://czechly-sigma.vercel.app/#books
- Standalone publisher: https://czechly-sigma.vercel.app/edu/ and https://czechly-edu.vercel.app/ (redirects to /edu/ on that domain only).
- Three v0.4 full books are loaded as bounded verified base64 chunks into the RLS-protected `czechly_edu_pdf_chunks` table. This is separate from the Storage metadata system. `supabase/czechly-edu-75.sql` defines the tables and policies but contains no book bytes. All three SHA-256 hashes were checked against the source PDFs before linking them to the catalogue.
- Original administrator and individually granted test readers may open linked books. Future uploads via the admin UI still use the private Storage bucket. Never include full PDFs or database seed payloads in the public repo. Private APIs use no-store requests and no service key in the browser.
- The standalone page on the main domain shares existing login sessions. The new domain uses the same database with its own browser session; email/password login works on that domain. Google, new registrations and recovery remain on the existing verified auth callback origin until the additional redirect is configured in Supabase. Link to the main site is provided.
- Existing student zone, public materials and original audio URLs are preserved. No payment or tracking service was added.

## Czechly 7.4.0 — Czechly EDU editorial library

- Catalogue integrated at [Studovna → Czechly EDU](https://czechly-sigma.vercel.app/#books), with a shared CZ/RU/UA/EN UI. The current books contain Czech and Russian, not four separate translations.
- Three v0.4 publications: textbook (278 pp.), workbook (211 pp.), dictionary and grammar (240 pp.). Covers and one sample page each are public; full editions must never enter this public Git repository.
- Apply `supabase/czechly-edu-74.sql` once after the existing Supabase schema. The separate `czechly-edu-private` bucket is private; access checks use server-side RLS and the existing roles/profile tables. An administrator can link PDF editions and grant or revoke access individually for confirmed users. No payment or commerce modules are included.
- Upload the three local editorial PDFs using **Administration → Learning → Czechly EDU**; select the book, retain edition 0.4 and its page count, then upload (max 5 MiB). To replace a linked document, use a new version. Grant specific test readers only after their profile is confirmed. Admins can read without a separate grant. The storage object path is not a credential; Storage RLS checks every authenticated fetch. The reader checks the version/page count and rechecks access periodically. Notes, bookmarks and current page sync to per-user/per-edition records.
- Reader uses local PDF.js 5.6.205 (Apache-2.0; license in edu/vendor), no PDF CDN. No PDF is stored by the public service-worker cache; reading requires internet. Browser controls do not provide absolute DRM and cannot prevent all copying/screenshots. Do not promise otherwise. The existing public listening URLs remain unchanged.
- The books are editorial drafts until linguistic and pedagogical review is complete. No payments, public full-books or B1–C2 editions are activated.

## Czechly 7.3.0 — Project & Information

- **CZ:** Projekt založil Oleksandr Kukushkin. Czechly vyrostlo z nápadu na krátké výukové příspěvky a pracovní listy v interaktivní bezplatnou studovnu. Pomáhá lidem v Česku skládat správné věty, trénovat jazyk a mluvit s větší jistotou.
- **UA:** Czechly — незалежна безплатна освітня платформа, створена Олександром Кукушкіним. Вона допомагає людям у Чехії вивчати чеську для повсякденного життя, навчання й роботи.
- **EN:** Founded by Oleksandr Kukushkin, Czechly is an independent, free learning platform focused on practical Czech for life in Czechia. A dedicated English course starts with the alphabet.

[O projektu](https://czechly-sigma.vercel.app/?lang=cs#about) · [Jak začít](https://czechly-sigma.vercel.app/?lang=cs#welcome) · [Metodika](https://czechly-sigma.vercel.app/?lang=cs#method) · [FAQ](https://czechly-sigma.vercel.app/?lang=cs#faq) · [Kontakt](https://czechly-sigma.vercel.app/?lang=cs#contact) · [Stav služeb](https://czechly-sigma.vercel.app/?lang=cs#status) · [Releases](https://github.com/czechly-cz/czechly/releases)

- Public information in Czech, Ukrainian, Russian and English. Project name, contact, founder story, methodology, FAQ, roadmap, service information and release history.
- Admin: Settings & contacts retains the existing controls and adds public mission, story, roadmap and service notice fields in each language. Apply `supabase/czechly-73.sql` once after 7.1 on a new database; existing admin-only RLS remains in force. Empty fields use the built-in copy. Never put secrets into public text.
- The service page reports connectivity in the current browser and links to the daily health workflow, not a live uptime guarantee. Privacy and terms remain drafts pending confirmation of the controller/operator and retention details.
- No new paid service. Dedicated English course: [Czechly English](https://czechly-sigma.vercel.app/en/).

## Czechly 6.3 – provoz, analytika a učební osnovy

- [**Dependabot**](https://github.com/czechly-cz/czechly/pulls): každý pondělek v 07:00 pražského času zkontroluje npm workspace a použité GitHub Actions. Menší npm aktualizace sdružuje do jednoho návrhu, hlavní verze a změny workflow posílá ke kontrole. Nikdy automaticky neslučuje návrhy ani nenasazuje nezkontrolované opravy.
- [**CodeQL a Copilot Autofix**](https://github.com/czechly-cz/czechly/security/code-scanning): analýza JavaScriptu, TypeScriptu a GitHub Actions při změnách hlavní větve a pravidelný pondělní sken. Standardní Copilot Autofix může navrhnout opravu podporovaného nálezu. Placený agentický režim není součástí nastavení.
- [**Dostupnost**](https://github.com/czechly-cz/czechly/actions): denně v 05:37 UTC (06:37 SEČ nebo 07:37 SELČ) ověřuje veřejný web, anglický kurz, obsah, manifest a analytický skript. Nejde o nepřetržité monitorování.
- [**Hlášení**](https://github.com/czechly-cz/czechly/issues): při selhání kontrol aktuální hlavní větve vytvoří robot nebo aktualizuje jedno hlášení pro daný workflow. Po úspěšné kontrole jej uzavře. Nekopíruje neveřejné logy ani nespouští kód z cizích pull requestů.
- [**Návštěvnost**](https://vercel.com/czechly1/czechly/analytics): Vercel Web Analytics na Hobby má podle dokumentace limit 50 000 událostí měsíčně. Měření je dobrovolné, po souhlasu od 15 let, pouze na hlavní doméně, bez analytických cookies. Vylučuje soukromé cesty, parametry, názvy konkrétních lekcí a potenciálně citlivé referrery. Rozhraní Nastavení statistiky umožňuje odmítnutí i pozdější odvolání. Nezobrazuje jména ani úplný počet návštěvníků. Přístup k živým statistikám zůstává u oprávněného účtu Vercel.
- Nová sekce **Provoz webu** v administraci (pouze administrátor), orientační osnovy pro každou úroveň A1–C2, doporučení k opakování lekcí podle posledního skóre pod 70 %.
- GitHub e-mailové notifikace závisejí na účtu: [nastavení oznámení](https://github.com/settings/notifications), Actions → Email, volitelně pouze neúspěšné kontroly. Bez placených služeb, dalších klíčů nebo automatického slučování PR.

## Czechly 6.2

[Studovna](https://czechly-sigma.vercel.app/?lang=cs#home) ukazuje další lekci podle studijního plánu, denní cíl, procvičování a pokrok po úrovních. V kurzech i pracovních listech funguje hledání bez diakritiky.

- **Učivo** · [Ukázka slovosledu](https://czechly-sigma.vercel.app/?lang=cs#lesson/clitics). K 60 základním lekcím patří samostatné otázky s odůvodněním ve čtyřech jazycích. Dalších 90 kombinuje 30 témat s patnácti gramatickými a stylistickými vzory. Miniúloha je cvičná, bez bodů. Je i v tiskové verzi s řešením. Dostupnost se řídí publikací lekce.
- **Testy** · U 90 tematických lekcí funkce `refine62` rozlišuje všech 900 zadání podle probíraného tématu, doplňuje mluvnické nápovědy a upravuje slovosled. Klíče, body a pořadí otázek zůstávají stejné. Úpravy se projeví v čtečce a editoru, bez hromadného přepisu databáze. Při uložení konkrétní lekce se uloží její zobrazená verze.
- **[Administrace](https://czechly-sigma.vercel.app/?lang=cs#admin)** · Filtrovatelná knihovna s deseti řádky na stránku, kalendář vydání v pražském čase, správa PDF, videa a kontrola obsahu. Editor umožňuje měnit pořadí otázek i příkladů. Přehled studentů a statistiky jsou jen pro roli admin v připojené aplikaci. Místní ukázka na localhostu nespravuje živá data.
- **Ověření** · `tests/v51.test.mjs` ověřuje mimo jiné cvičení, shodu odpovědí a oddělení rolí. `tests/smoke.py` prochází i mobilní zobrazení a místní ukázku administrace.


**Autor projektu** · Oleksandr Kukushkin · [O projektu](https://czechly-sigma.vercel.app/?lang=cs#about) · [Про проєкт](https://czechly-sigma.vercel.app/?lang=uk#about) · [О проекте](https://czechly-sigma.vercel.app/?lang=ru#about) · [About Czechly](https://czechly-sigma.vercel.app/?lang=en#about)

**Česky** · Bezplatná interaktivní platforma pro výuku češtiny. Vyber si lekci, zkus odpovědět vlastní větou a vrať se k tomu, co ti dělá potíže.

**Українською** · Безплатна платформа для вивчення чеської. Відкрий [уроки](https://czechly-sigma.vercel.app/?lang=uk#beginner) або спробуй [діалоги з повсякденного життя](https://czechly-sigma.vercel.app/?lang=uk#life).

**English** · Start with [Czech from zero](https://czechly-sigma.vercel.app/en/). Listen to a word for each letter, hear how a long vowel changes meaning, then build your first Czech sentences. The independent English study room contains 22 lessons with 90 checks, recorded listening exercises, a phrasebook and progress tracking.

### Od videa k vlastní odpovědi

Vyber si [kavárnu A1](https://czechly-sigma.vercel.app/?lang=cs#conversation/cafe), [nádraží A2](https://czechly-sigma.vercel.app/?lang=cs#conversation/train) nebo [pohovor B2](https://czechly-sigma.vercel.app/?lang=cs#conversation/interview). Poslechni si otázku, sestav odpověď ze slov nebo napiš vlastní větu. Ukázky s českým zvukem a ruskými titulky se přehrávají přímo na webu. Po prvním přehrání je může prohlížeč uložit pro práci offline.

- **Українською** · [Склади відповідь зі слів на вокзалі](https://czechly-sigma.vercel.app/?lang=uk#conversation/train). У розділі «Мій прогрес» знайдеш підказку, що повторити далі.
- **По-русски** · [Попробуй заказать кофе](https://czechly-sigma.vercel.app/?lang=ru#conversation/cafe). После ответа сравни свою фразу с примером.
- **English** · [Try a job interview](https://czechly-sigma.vercel.app/?lang=en#conversation/interview). Type your answer or use the word tiles. The separate [English course](https://czechly-sigma.vercel.app/en/) still starts with the alphabet.

Všech 60 rozhovorů má vlastní odkaz ve tvaru `?lang=cs#conversation/train`. Po chybě průvodce Čenda doporučí opakování. Jinak vybírá nedokončené situace podle studijního plánu. Pracuje s připravenými výklady a odpověďmi. Týdenní rekord v XP se počítá od pondělí podle pražského času z vlastní historie. Jména a výsledky ostatních studentů se nezobrazují.

### Co si vyzkoušet

- [Život v Česku](https://czechly-sigma.vercel.app/?lang=cs#life) přidává 51 rozhovorů s celkem 153 odpověďmi, osm krátkých zpráv a osm pracovních listů s řešením. Třeba [na úřadě](https://czechly-sigma.vercel.app/?lang=cs#life/office) si nacvičíš, jak požádat o kopii nebo se domluvit na termínu.
- [Hry](https://czechly-sigma.vercel.app/?lang=cs#games) mají dvě nové sady pěti otázek na doplňování a poslech. V [testech](https://czechly-sigma.vercel.app/?lang=cs#exam) najdeš sady A2, B1 a B2 po deseti otázkách s následným úkolem pro psaní a mluvení. Slouží pro trénink bez oficiálního hodnocení.
- [Slovník](https://czechly-sigma.vercel.app/?lang=cs#dictionary) umí hledat ve 3 000 heslech podle českého slova i překladu. Každé heslo uvádí vybraný význam, další kontext může vyžadovat jiný překlad.
- [Příspěvky](https://czechly-sigma.vercel.app/?lang=cs#posts) odkazují na [@czechly.cz](https://www.instagram.com/czechly.cz/). V administraci otevři **Rozhovory a videa**, vyber rozhovor, zkopíruj jeho odkaz, stáhni QR kód jako PNG nebo vlož URL zveřejněného Reelu. QR kód otevře rozhovor v aktuálně zvoleném jazyce rozhraní. Zaškrtni viditelnost a ulož. Zrušením zaškrtnutí a uložením odkaz skryješ. Pro každý rozhovor lze uložit jeden Reel. Tři starší příspěvky zůstávají v `extra51.js`. Instagram se otevře až po kliknutí. Web nic neposílá na profil.
- [Můj pokrok](https://czechly-sigma.vercel.app/?lang=cs#profile) ukazuje trénink za 30 dní a osobní výzvu překonat posledních sedm dní. Výsledky nejsou veřejné.

### Technické poznámky

- [Databázová migrace pro Reels](supabase/reels-60.sql) přidává tabulku s ID rozhovoru, kódem příspěvku a viditelností. V novém projektu ji použij jednou po založení tabulky `czechly_roles`. Čtenáři vidí pouze zveřejněné položky. Role editor a admin mohou odkazy měnit. Instagramové přihlašovací údaje nejsou potřeba.
- Videa a náhledy v `reels60/` mají stejnou kopii v `apps/web/public/reels60/`. Výukové klipy využívají upravený zvuk hlasů Kasandra a Jirka. Zdroje a licence jsou uvedené níže a v metadatech videa. Po úpravě adresy nebo ID rozhovorů vygeneruj nové QR kódy příkazem `python3 scripts/reel-codes.py`. Při změně klipů zvyš verzi mezipaměti v `sw.js`.

- Samostatná stránka `apps/web/public/en/` používá stávající přihlášení. Hlavní studovna podporuje starší odkazy s `?lang=en`. Volba English z jiného jazyka otevře nový kurz.
- Soubor [practice-51.sql](supabase/practice-51.sql) definuje soukromou tabulku pro synchronizaci procvičování. Záznam je přes RLS přístupný pouze přihlášenému majiteli s potvrzeným věkem. Odznaky vycházejí z výsledků. Souběžné zápisy chrání revize. Při sloučení starších dat se zachová nejvyšší doložitelný historický základ XP. Původní verze neukládala jednotlivé pokusy ze všech předchozích dnů.
- Ikony se synchronizují s účtem. Vlastní fotka zůstává v prohlížeči. Při spuštění offline bez ověřené relace se postup připisuje hostu. Pro první přehrání nového zvuku je potřeba internet.
- Nové listy generuje `python3 scripts/life-sheets.py` z dat v `scenes.js` pomocí Node.js, ReportLabu, Pillow a písem DejaVu Sans. Balíček ke stažení obsahuje dohromady 20 PDF.
- [Slovníková data](wordbank.js) jsou z projektu [Multilingualism](https://github.com/MethodoxTech/Multilingualism/tree/fe427837f392a90f8d68a3e69c7c9f3c1f716bb9/data) od přispěvatelů [Wiktionary](https://en.wiktionary.org/) prostřednictvím Wiktextract a [kaikki.org](https://kaikki.org/). Czechly vybralo, spojilo, normalizovalo a částečně opravilo překlady. Upravený soubor dat zachovává licenci [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

## Konverzace a diktáty

- V [Konverzacích](https://czechly-sigma.vercel.app/?lang=cs#conversation) vyber jednu z devíti situací od kavárny po veřejnou debatu. Každá obsahuje tři otázky, vzory, přijímané varianty a vysvětlení ve čtyřech jazycích. Zůstává i původních deset krátkých dialogů s výběrem odpovědi.
- Zkus třeba odpověď „Já chtít jednu kávu“. Porovnej ji se vzorem a zopakuj větu. Aplikace porovnává text s připravenými variantami. Další formulace mohou být správné. Výslovnost s ukázkou porovnáváš sám.
- Mikrofon je dobrovolný. Nahrávka zůstává v paměti stránky nejvýše po dobu dané otázky. Jedna nahrávka trvá maximálně 20 sekund. Místní přepis je volitelný a závisí na podpoře češtiny v zařízení. Bez něj napiš odpověď. Aplikace nespouští vzdálené rozpoznávání řeči.
- V [Poslechu](https://czechly-sigma.vercel.app/?lang=cs#pronunciation) zkus diktát z pěti vět na jedné ze tří úrovní A1–A2, B1–B2 nebo C1–C2. Velikost písmen a běžná interpunkce nerozhodují, diakritika ano.
- [Profil](https://czechly-sigma.vercel.app/?lang=cs#account) nabízí denní výzvu, odznaky, body, opakování chyb a soubor pro denní připomínku v kalendáři zařízení. Každá správná úloha má jednou denně hodnotu 10 XP. Den se mění o pražské půlnoci. Přihlášeným studentům se herní pokrok synchronizuje po připojení. Host má data jen v aktuálním prohlížeči. Výsledky dokončených lekcí a slovník mají vlastní synchronizaci.
- [Pomocník](https://czechly-sigma.vercel.app/?lang=cs#ai) nabízí vysvětlení z publikovaného učiva, vybrané opravy a volitelnou online klasifikaci tématu. Vlastní funkce Vercel `api/coach.js` dostane jen číselné příznaky vybraných slov, z nichž lze odvodit téma. Nepřijímá nahrávky. Bez připojení běží stejné porovnání v prohlížeči. Generativní model není zapnutý.
- Administrátor uvidí počty profilů, posledních výsledků, aktivních studentů a souhrnnou úspěšnost. Statistiky návštěv zahrnují pouze účty, které v profilu zapnou sdílení data. Vypnutí záznam odstraní. SQL změna je v `supabase/stats-50.sql`. Funkce používají oprávnění volajícího a databázová pravidla přístupu.

## České hlasy v poslechu

[Poslech a výslovnost](https://czechly-sigma.vercel.app/#pronunciation) nabízí dvě syntetické nahrávky pro každou z 1 357 položek. Porovnejte [Kasandru](https://czechly-sigma.vercel.app/audio/cs/kasandra/5637227cba2ca514b89b.mp3) a [Jirku](https://czechly-sigma.vercel.app/audio/cs/jirka/5637227cba2ca514b89b.mp3) na stejné větě. Výchozí je Kasandra. Volba hlasu a rychlosti (0,75× / 1× / 1,15×) platí pro tento prohlížeč. PWA uchovává přehrané veřejné soubory v mezipaměti podle dostupného místa. Nevyžaduje mikrofon ani živé hlasové API. U nových textů bez MP3 může být k dispozici zvlášť označený hlas zařízení.

- Generátor [Piper](https://github.com/OHF-Voice/piper1-gpl), [Piper Voices](https://huggingface.co/rhasspy/piper-voices). České modely medium (22 050 Hz) se na telefon nestahují.
- [Kasandra](https://huggingface.co/rhasspy/piper-voices/tree/main/cs/cs_CZ/kasandra/medium) © Ondřej Šimek, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Jirka](https://huggingface.co/rhasspy/piper-voices/blob/main/cs/cs_CZ/jirka/medium/MODEL_CARD) využívá dataset CC0. Modely zůstaly beze změny. Výstup prošel úpravou tempa, vložením pauz u dvojic slov, normalizací a převodem do MP3.
- Zdrojové věty pocházejí z veřejného učiva v repozitáři. Po změně veřejných lekcí nebo dialogů v hlavní větvi spustí GitHub Actions úlohu **Build Czech listening audio**. Doplní chybějící MP3 a index do větve `audio/generated-<run_id>` ke kontrole. Větev `audio/czech-voices-v1` lze použít k přípravě a ověření nahrávek už před vydáním. Pro publikaci je třeba sloučit index a nahrávky společně. Nahrávky pro nové položky v editoru Supabase se samy negenerují.
- Kontroly `node scripts/voice-lines.mjs --check` a `python3 scripts/voice-build.py check` ověřují shodu katalogu a souborů. `tests/smoke_voice41.py` přehrává obě ukázky i po vypnutí sítě.

## Czechly 4.0
- Můj profil: nastavení uživatelského jména, cíle a úrovně studia; žádný veřejný profil.
- Studijní plán doporučuje nejslabší již dokončené lekce a následně nové lekce; statistiky vycházejí z posledních výsledků, nikoli kompletní historie.
- Přihlášené dokončené testy se ukládají do místní fronty podle účtu a po připojení odesílají přes zabezpečenou SQL funkci `supabase/study-40.sql`. Hosté mají jen místní výsledky; nezaložená nebo neověřená relace není obnovována offline.
- Slovník, doplňující procvičování a náhled obsahu pro editory. Výslovnost doplňují předem vytvořené české nahrávky.
- Mobilní start vykresluje rozhraní před načítáním lekcí a Supabase; požadavky mají časový limit. PWA nadále ukládá jen veřejné soubory do cache.

## O projektu

Czechly pomáhá studentům osvojit si praktickou češtinu: porozumět gramatice, tvořit vlastní věty, procvičit běžné situace a učit se vlastním tempem. Vedle každodenní výuky nabízí překladové úlohy, slovník, pracovní listy a správu studijního pokroku.

| Obsah verze 3.2 | Rozsah |
|---|---:|
| Lekce celkem | 150 |
| Testové úlohy | 1 500 (včetně doplňování a výběru) |
| Úrovně | 3 (A1–C2) |
| Jazyky rozhraní | 4 (CZ, UK, RU, EN) |
| PDF soubory v knihovně | 12 |
| Lekce dostupné při vydání | 25 |
| Lekce naplánované při vydání | 125 |

Úrovně jsou orientační; nejde o akreditovanou výuku ani oficiální jazykovou certifikaci.

## Výukové úrovně

| Úroveň | Lekce | Zaměření |
|---|---:|---|
| [Začátečníci – A1–A2](https://czechly-sigma.vercel.app/#beginner) | 50 | Základní slovní zásoba, slovesa, skloňování a každodenní situace. |
| [Pokročilí – B1–B2](https://czechly-sigma.vercel.app/#advanced) | 50 | Souvětí, slovesný vid, pády a přirozená komunikace. |
| [Profi – C1–C2](https://czechly-sigma.vercel.app/#profi) | 50 | Stylistika, argumentace, odborné a formální vyjadřování. |

Lekce obsahují pravidla, příklady, překlady a úlohy s okamžitou zpětnou vazbou. Nové lekce kombinují pět doplňovacích úloh a pět úloh na rozpoznání správné formy.

### Co žák na webu najde

- Výklady a procvičování ve čtyřech jazycích: češtině, ukrajinštině, ruštině a angličtině.
- Interaktivní testy, překladový trénink a dialogové situace.
- Slovník s vyhledáváním českých výrazů a příkladových vět.
- Pracovní listy propojené s lekcemi a knihovnu PDF materiálů; pracovní list lze vytisknout nebo uložit do PDF.
- Studijní profil, přehled výsledků a pokroku po přihlášení.

## Co přináší Czechly 3.3

- Modernizovaný vzhled, světlý a tmavý režim, navigace v češtině, ukrajinštině, ruštině a angličtině.
- Studentský přehled podle úrovně, denního cíle a posledních pokusů. Stávající online výsledky se nadále ukládají do Supabase.
- Osobní slovník s opakováním v časových intervalech, oddělený podle přihlášeného uživatele/hosta v tomto prohlížeči (synchronizace s účtem v Mobile 1.0).
- Skládání vět, překlady, deset textových dialogů, závěrečný cvičný test na každé ze tří úrovní (20 otázek, 80 % pro tisk neověřeného osvědčení).
- Ke všem zobrazeným lekcím přibyl praktický úkol a rozbor vzoru z jejich vlastního obsahu. Počet lekcí a otázek zůstává 150 / 1 500; neproběhla ruční jazyková revize všech 150 lekcí.
- Administrace: kontrola nedokončeného obsahu, stávající plán publikování, export lekcí do JSON, práce s PDF a správa výsledků studentů.
- Sdílení: kopírování textu a odkazu na konkrétní lekci na hlavní doméně Vercel; Instagram se obsluhuje ručně, bez API nebo sledování.
- PWA: veřejné vestavěné lekce po první úspěšné návštěvě, volitelný balíček 12 PDF. Slovník účtu se synchronizuje po připojení; offline výsledky cvičení zůstávají místní.
- Online generativní AI není aktivována; původní asistent vyhledává v učivu.

Hlavní web: https://czechly-sigma.vercel.app/ — GitHub Pages zůstává alternativní adresa.
Podrobnosti: [CZECHLY-3.3](docs/CZECHLY-3.3.md).

## Co přináší Czechly 3.2

Verze 3.2 přidává 90 tematických lekcí (30 na každou úroveň), 900 testových pozic a pracovní listy propojené s jejich publikací. Každý den v **06:00, Europe/Prague** se zveřejní jedna připravená lekce z každé dostupné úrovně. Publikaci určuje čas v databázi, nikoliv zařízení návštěvníka.

| Termín | A1–A2 | B1–B2 | C1–C2 |
|---|---:|---:|---:|
| 27. 12. 2026 až 3. 1. 2027 | 1 denně | 1 denně | 1 denně |
| 4. 1. až 14. 1. 2027 | 1 denně (3.2) | 1 denně (3.2) | 1 denně (3.1) |
| 15. 1. až 2. 2. 2027 | 1 denně | 1 denně | 1 denně (3.2) |
| 3. 2. až 13. 2. 2027 | zásoba vyčerpána | zásoba vyčerpána | 1 denně |

Celkem je předem naplánováno **125 lekcí** při vydání: 38 začátečnických, 38 pokročilých a 49 Profi. Po vyčerpání zásoby systém sám nevytváří další obsah. Správce může přidat novou lekci, změnit termín, publikovat ihned nebo uložit koncept.

Pracovní list a slovník se zobrazují podle dostupných publikovaných lekcí. Databázové RLS zamezuje veřejnému čtení budoucích lekcí před termínem. Obsah ve veřejném GitHub repozitáři a statických zdrojových souborech však není utajený.

## Online provoz a přihlášení

| Služba | Stav |
|---|---|
| GitHub Pages | Alternativní statická adresa |
| Supabase (EU) | **Aktivní** – databáze, Auth, role, pokrok a publikační plán |
| Google OAuth | Podporováno; dostupnost podle konfigurace Auth. Celý přihlašovací tok ověřit autorizovaným testovacím účtem. |
| E-mail a heslo | Podporováno v Supabase Auth |
| Uživatelské jméno | Přihlášení přes Edge Function `czechly-username-login` |
| SMS / Apple | Není aktivní |
| Vercel | **Hobby – nasazení READY, cloudový režim pro ověřenou doménu implementován** |
| Generativní AI | Není připojena; existuje pomocník z výukového obsahu |

Přihlášení, registrace a obnova hesla závisejí na skutečném nastavení Supabase Auth, ověření e-mailu a doručování zpráv. Před veřejným oznámením těchto funkcí je nutné ověřit kompletní uživatelský tok. Správce má přístup k editorské administraci podle přidělené role; nová registrace roli správce automaticky nezískává.

### Hlavní web na Vercelu

Soubor [vercel.json](vercel.json) publikuje `apps/web/public` a funkci `api/coach.js`. **Účet Vercel Hobby a projekt Czechly jsou založeny. První produkční statické nasazení z větve `main` má stav READY. Git nasazování je v konfiguraci povoleno pouze pro větev `main`; jiné větve se automaticky nenasazují.** Nebyla objednána žádná doména ani placená služba.

Přidělená a ověřená adresa je [czechly-sigma.vercel.app](https://czechly-sigma.vercel.app/). Server vrací HTTP 200. Adresa `czechly.vercel.app` nebyla ověřena. Cloudový režim je vyhrazen pouze pro oba přesné HTTPS originy. OAuth návratová adresa se vybírá podle aktuálního originu; Supabase musí povolit obě přesné URL. Uživatelé mají společný účet a uložený pokrok, na každém originu se ale přihlašují zvlášť. Skutečné přihlášení a obnovu hesla musí ještě ověřit oprávněný uživatel.

## Technologie a struktura

- **Frontend:** statické HTML, CSS a JavaScript; doplňkový projekt Next.js.
- **Produkční backend:** Supabase (PostgreSQL, Auth, RLS a Edge Function).
- **Alternativní lokální vývoj:** NestJS, Prisma, PostgreSQL, Node.js 22.
- **Nasazení a kontroly:** GitHub Actions a Vercel.

    apps/web/public/     frontend, lekce, logo a PDF
    apps/api/            lokální NestJS API a Prisma migrace
    supabase/            schéma, doplňkové SQL změny a Edge Functions
    scripts/             generátory a výuková data
    tests/               unit, integrační a prohlížečové testy
    docs/                dokumentace verzí a plán hostingu
    .github/workflows/   CI a ruční statický náhled
    vercel.json          konfigurace Vercel hostingu

Aktuální GitHub Pages se nasazuje z kořene větve `main`. Statické soubory v kořeni a `apps/web/public` musí zůstat synchronizované. Ruční workflow Pages je alternativní náhled, nikoliv samostatný produkční backend.

## Lokální vývoj

### Statický náhled

Z kořene repozitáře:

```bash
python3 -m http.server 8765 --directory apps/web/public
```

Otevři `http://localhost:8765/`. Lokální pokrok a demo editor se ukládají do prohlížeče, nikoliv do produkční databáze. Skutečné cloudové přihlášení na lokálním náhledu není aktivní.

### Alternativní lokální backend

Pro lokální vývoj je připraven samostatný stack Node.js 22, Docker, PostgreSQL, Prisma a NestJS. Nepoužívej produkční databázi k testování.

```bash
docker compose up -d
npm ci
cp apps/api/.env.example apps/api/.env
npm run db -w apps/api
npm run seed -w apps/api
npm run dev -w apps/api
```

V dalším terminálu spusť `npm run dev -w apps/web` a otevři `http://localhost:3000`. Lokální nastavení uprav podle `apps/api/.env.example`. API a Next.js nejsou nutné pro fungování veřejné verze na GitHub Pages.

Existující databázi nikdy bez zálohy neresetuj. Produkční Supabase schéma je již nasazené; při vývoji rozlišuj lokální Prisma migrace a samostatné produkční SQL změny.

## Kontroly kvality

```bash
npm ci
npm run build -w apps/api
npm run build -w apps/web
node --check apps/web/public/app.js
node --check apps/web/public/cloud.js
node --test tests/{cloud-auth,english,features32,features33,mobile10,start40,voice41,studio50,v51}.test.mjs
node scripts/voice-lines.mjs --check
python3 scripts/voice-build.py check
```

GitHub Actions navíc ověřuje migrace a seed v PostgreSQL, API, oprávnění, administraci a základní výuku v Chromium. Mock testy Auth nenahrazují end-to-end ověření skutečného přihlášení.

Verze 3.1: [kontroly sestavení a testů](https://github.com/czechly-cz/czechly/actions/runs/52009467489) a [nasazení GitHub Pages](https://github.com/czechly-cz/czechly/actions/runs/52009466847) úspěšně prošly. Aktuální výsledky dalších commitů ukazuje odznak v záhlaví.

## Bezpečnost a ochrana soukromí

- Ve veřejném frontendovém kódu je pouze Supabase publishable key. Tajné klíče, hesla, přístupové tokeny a service_role klíč do repozitáře nepatří.
- Role a přístup k neveřejným datům se kontrolují v databázi pomocí RLS. Administrace nesmí důvěřovat uživatelsky upravitelným metadatům.
- Přihlašovací a studijní data se ukládají v Supabase; do veřejných zdrojových souborů nepatří osobní údaje.
- Zásady ochrany osobních údajů a podmínky na webu jsou transparentní pracovní návrhy; před definitivním zveřejněním je nutné prověřit identitu provozovatele, retenci, poskytovatele, export a smazání účtu a správu přístupů.
- Pomocník vyhledává v připravených lekcích a dialogových scénářích; neodesílá studentův dotaz externímu generativnímu AI poskytovateli. Případná generativní AI vyžaduje samostatné bezpečnostní a věkové posouzení.

## Czechly 3.2 – historické funkce

- 90 tematických lekcí: každá pět příkladů a deset testových pozic (doplňování a výběr). Každá obsahuje čtyři jazykové verze výkladu a vysvětlení.
- Rozřazovací test: 18 gramatických otázek. Výsledek je orientační doporučení, nikoliv certifikát CEFR ani úplné posouzení dovedností.
- Poslech: místní česká syntéza řeči, pokud ji prohlížeč a zařízení nabízejí. Nejde o nahrávky rodilého mluvčího; zvuk ani mikrofon se neodesílá externě.
- Slovník: 150 tematických frází, postupně dostupných společně s lekcemi. Pracovní listy lze tisknout nebo uložit jako PDF; původních 12 PDF zůstává.
- Administrace: filtry podle úrovně a stavu, vyhledávání a kalendář budoucích publikací. Stávající databázová oprávnění zůstávají.
- Mobilní web: instalovatelná PWA s offline vestavěnými lekcemi a volitelným PDF balíčkem; nejde o aplikaci z obchodu.
- Online generativní AI je záměrně neaktivní. Vercel Gateway nabízí kredity zdarma, ale jejich aktivace vyžaduje platnou platební metodu; žádná nebyla přidána. Dosavadní pomocník používá obsah lekcí.

## Další vývoj

- [x] Konverzace, diktáty, automatická příprava chybějících MP3 pro veřejné zdroje, opakování chyb a odznaky
- [x] Volitelné statistiky návštěv a přehled výsledků pro správce

- [x] 150 lekcí a 1 500 testových položek
- [x] Orientační rozřazovací test, poslech přes dva předem vytvořené české hlasy, kalendář správce a mobilní navigace
- [ ] Generativní online AI (posouzení poskytovatele, bez platební metody nebo placené služby)
- [x] Tři výukové úrovně, čtyři jazykové verze
- [x] Slovník, knihovna materiálů a pracovní listy
- [x] Automatické a ruční publikování lekcí
- [x] Příprava alternativního hostingu
- [x] První statické nasazení Vercel Hobby a ověření HTTP 200
- [x] Konfigurace synchronizace `main` a cloudového režimu na Vercelu
- [ ] Ověření automatického nasazení a přihlášení skutečným účtem
- [ ] Ověření přihlašovacích toků, obnovy hesla a provozní administrace
- [ ] Rozšíření dalších lekcí a pravidelného publikačního plánu
- [ ] Prověření generativního jazykového asistenta

## Dokumentace a kontakt

- [Czechly 3.0 – obsah a původní publikování](docs/CZECHLY-3.0.md)
- [Czechly 3.2 – rozšíření výuky](docs/CZECHLY-3.2.md)
- [Czechly 3.1 – denní publikování a Vercel](docs/CZECHLY-3.1.md)
- [Poznámky k migraci domény](docs/domain.md)
- [GitHub Actions – kontroly](https://github.com/czechly-cz/czechly/actions)

**Projektový kontakt:** [czechly.cz@gmail.com](mailto:czechly.cz@gmail.com)

---

<div align="center">
  <strong>Czechly · Čeština každý den</strong>
</div>

## Czechly Mobile 1.0

- [Mobilní aplikace a offline](https://czechly-sigma.vercel.app/#mobile): iOS Safari → Sdílet → Přidat na plochu; Android Chrome → Instalovat aplikaci / Přidat na plochu.
- Na počítači má menu čtyři přímé odkazy a čtyři rozbalovací skupiny. Otevřená zůstane vždy jen jedna. Na mobilu je dole pět karet. Ostatní odkazy najdeš pod Více, kde lze hledat i bez diakritiky. Administrace se v produkčním menu zobrazuje pouze oprávněným účtům.
- Offline: první úspěšná návštěva uloží veřejné soubory a vestavěný obsah, 20 PDF se stahuje na vyžádání. Soukromé API odpovědi a přihlašovací callbacky nejsou v cache.
- Supabase: migrace `supabase/mobile-10.sql` přidává osobní slovník s RLS a revizemi. Účet vyžaduje ověřenou relaci a potvrzený věk. Změny slovníku čekají na zařízení během výpadku; při offline startu bez ověřené relace se používá host. Výsledky offline cvičení se neodesílají.
- Žádná nová placená služba. Prohlížeč může offline cache odstranit. Pokrok dokončený online nadále ukládá stávající Supabase.
- Testy: `node --test tests/mobile10.test.mjs tests/cloud-auth.test.mjs`, browser smoke `tests/smoke_mobile10.py`.

## Czechly 7.1.0 — Learning and administration
- Six original reference chapters (one for each A1–C2 level), exercises and answer keys in CS/RU/UK/EN; 18 recorded dictation prompts; existing courses remain unchanged.
- Administration grouped into learning, students/support and website operations. Editors manage lessons/materials/games; administrators additionally manage feedback, aggregate lesson statistics, public project contact, optional Instagram URL, four-language announcements and the guest answer limit.
- Guest trial: 30 graded submissions per Prague calendar day by default (0 disables it, 1–150 sets threshold); stored in the browser, not a server-enforced paywall. Public reading, dictionaries and PDFs stay open. Account age minimum remains 15; no fees; return tomorrow if you don't want an account.
- Run database migrations in order: `supabase/czechly-70.sql`, `supabase/czechly-70-cron.sql`, `supabase/czechly-71.sql`. Previously applied migrations must not be rerun. RLS separates staff, students and public settings. Public settings contain no secrets.
- Daily content snapshots: same-database recovery copies of lessons, games and material metadata; no user records, scores, feedback or file bytes. Seven-day retention and 5 MB per snapshot. This is not a full off-site database backup. Initial snapshot is created via `select czechly_private.snapshot_70();` by project owner. Cron runs at 02:19 UTC.
- GitHub Pages continues to publish the existing branch; Vercel remains the principal address. The 7.1 release workflow publishes the tag only when the main-branch CI run succeeds for the current HEAD and version. It does not publish on pull requests.
- Weekly advisory AI code review uses the public Apache-2.0 [Qwen2.5-Coder-1.5B-Instruct GGUF](https://huggingface.co/Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF) and [llama.cpp](https://github.com/ggml-org/llama.cpp) on a standard public GitHub runner. Downloads have pinned SHA-256 checksums. No paid inference API, no student data, no execution of generated code, no automatic merge. This is deliberately limited to a small public code excerpt. Review the report in Actions; model suggestions can be wrong.
- No new third-party subscriptions. Vercel Hobby, GitHub public runners and Supabase Free limits still apply.

## Czechly 7.2.0 — English Study Room
- The independent `/en/` course now shares Czechly's brand, responsive navigation and dark mode, with an English-first learning path.
- 22 lessons (A0–B2 topics), 90 lesson checks, recorded listening rounds, mistake review, a searchable audio phrasebook, PDF library and progress dashboard.
- Original ten lesson IDs and questions are retained for existing students. Shared authentication, practice sync and guest limits stay in place.
- Additional advanced content remains in the main platform; this is not a complete B2 certification course.
