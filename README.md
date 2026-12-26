# Czechly 2.0 — MVP

Navazuje na dodané Next.js / NestJS / Prisma zdrojové soubory. Původní icon.webp je beze změny v apps/web/public/logo.webp. Barvy: #0a1a3f, #0047b8, #e30f1e, bílá.

## 1. Rychlý náhled (bez databáze)
- Spusť z kořene: python3 -m http.server 8765 --directory apps/web/public
- Otevři http://localhost:8765.
- K dispozici je 8 lekcí CZ/RU/UK, dvě úrovně, skládání vět, výběr odpovědí, doplňování, výsledky a lokální pokrok.
- Admin → Vyzkoušet lokální editor. Změny jsou pouze v tomto prohlížeči, žádné skutečné přihlášení ani publikování. PDF upload je pouze v serverovém režimu.
- Lokální pomocník vyhledává v připravených lekcích; není generativní AI.

## 2. GitHub Pages (statický náhled)
1. Zálohuj současný repozitář a nahraj obsah této složky do nové větve (včetně skryté složky .github).
2. V Settings → Pages zvol jako způsob nasazení GitHub Actions.
3. Po kontrole CI otevři Actions → Publish Czechly static demo → Run workflow (větev s novým kódem).
4. Na GitHub Pages fungují jen statické lekce, lokální testy a demo editor. Serverový účet, upload a společný obsah zde nejsou možné.
5. Nepřidávej .env ani osobní údaje do repozitáře.

## 3. Serverový režim (lokální vývoj)
Potřebuješ Node.js 22, Docker a PostgreSQL. Příkazy z kořene:

    docker compose up -d
    npm ci
    cp apps/api/.env.example apps/api/.env
    npm run db -w apps/api
    npm run seed -w apps/api
    ADMIN_EMAIL='admin@example.test' ADMIN_PASSWORD='nahraď-silným-heslem' npm run admin -w apps/api
    npm run dev -w apps/api

V druhém terminálu:

    npm run dev -w apps/web

Otevři http://localhost:3000. Admin: přihlas se účtem vytvořeným příkazem; pak otevři /admin nebo Administrace.
Veřejné lekce se načítají z databáze; výsledky přihlášených uživatelů počítá server. Editor umožňuje výuku zařadit, vytvořit texty a příklady, přidat otázky (výběr, skládání, doplňování), uložit koncept nebo publikovat a mazat. PDF do 2 MB se ukládají do DB a stahují jako přílohy. Zatím pouze důvěryhodné materiály od správce; antivirová kontrola a prezentace PPTX nejsou implementovány.

Pro lokální test registrace nastav v .env REGISTRATION_ENABLED=true. Registrace 15+, nejméně 8 znaků, admin nejméně 12. V ostrém provozu registraci zatím neaktivuj. Databáze ukládá hesla jako Argon2 hash, ne otevřený text.
Pokud už máš databázi z původní fáze: **nezahazuj ji ani nepoužívej reset**. Zálohuj ji a porovnej historii migrací; dodané původní soubory neměly adresář migrací, proto jsme vytvořili baseline phase1 a druhou migraci. Pokud již existují jiné migration IDs, je potřeba je sjednotit individuálně.

## 4. Produkční nasazení
GitHub repozitář + CI není hosting běžícího Node serveru. Next a Nest musí běžet na serveru, DB musí být dostupná přes soukromé připojení. Next proxy /api → API_URL; nastav WEB_ORIGIN na veřejný HTTPS origin, NODE_ENV=production, zabezpečený DATABASE_URL. .env.example je pouze vzor. Před publikováním soukromých údajů rozhodni, kdo je provozovatel a bezpečný kontaktní e-mail. Žádné skutečné údaje provozovatele nejsou ve výchozím projektu.

Před produkční registrací doplň ověření e-mailu, reset hesla, admin 2FA, smazání/export účtu, zálohování, ochranu souborů (kontrola malwaru, úložiště), skutečné podmínky, informační texty a retenční pravidla; zkontroluj bezpečnost. Demo nepoužívá reklamní ani analytické cookies, server používá session cookie a prohlížeč localStorage. Právní stránka je transparentní stav vývoje, nikoli závazné právní podmínky.

AI: frontend má režim lokální výuky a backend POST /ai/ask s rolí a omezením počtu požadavků. Neodesílá data žádnému externímu poskytovateli. Pro generativní AI je potřeba samostatně vyřešit serverový adaptér, věkové podmínky poskytovatele, limity, ochranu údajů a pedagogickou kontrolu. Klíče nikdy do frontendového kódu.

## 5. Kontroly
- npm run build -w apps/api
- npm run build -w apps/web
- node --check apps/web/public/app.js
Workflow CI navíc zkouší migrace v PostgreSQL, role, registraci, CRUD a testy v Chromium. Workflow Pages se spouští ručně. Výsledek lokálních kontrol je v TEST-REPORT.md.

## Czechly 2.1 – GitHub Pages + Supabase
Veřejná verze je nasazená z kořene main (Pages branch deployment). Statické soubory v apps/web/public a kořeni repozitáře musí být synchronizované. Supabase projekt v EU: xpvwhxebkznkfanfzjpw. Schéma: supabase/schema.sql (aplikováno v projektu). Veřejný publishable klíč je v cloud.js, není to tajný klíč. Všechny role jsou oddělené pomocí RLS; nikdy nepřidávej service_role klíč do webu.

18 lekcí, 180 úloh, 4 PDF sešity (72 stran celkem), simulace 4 dialogů, XP a dva odznaky. Výsledky jsou neformální sebeprocvičování, ne ověřená zkouška, odpovědi jsou veřejné. Cíl 100 lekcí zůstává další etapou.

### Admin onboarding (pozvánka)
1. Supabase Dashboard > Authentication > Users > Invite user (projektový e-mail czechly.cz@gmail.com). Nejprve nastav Site URL a redirect URL na https://czechly-cz.github.io/czechly/ a dokonči bezpečnou konfiguraci přihlášení/obnovy hesla. Pozvánku a nastavení vlastního hesla musí dokončit majitel e-mailu, nepublikovat hesla.
2. Po ověření e-mailu správce přidá autorizovaným SQL příkazem roli do tabulky czechly_roles výhradně pro ověřené user_id; nikdy nepřiděluj oprávnění podle uživatelsky upravitelných metadat.
3. Přihlášení e-mailem a heslem využívá Supabase Auth. Veřejná registrace na webu není otevřená; před otevřením je třeba doplnit zásady, správu účtu a poskytovatele e-mailu, rate limiting, MFA správce a prověřit nastavení Supabase Auth (včetně zákazu veřejného signupu do té doby). UI Google/SMS je vypnuté do konfigurace OAuth a SMS poskytovatele; SMS mohou stát peníze. Uživatelské jméno funguje jako profil, přihlášení jménem není implementované.
4. Správa: lekce, testy, texty, PDF do 2 MB, seznam profilů. Pokročilá správa uživatelů (role, deaktivace, výmaz), statistiky, denní série a generativní AI nejsou dokončené. Čtyři konverzační scénáře mají předem připravené odpovědi. Nezpracovávají dotaz u AI poskytovatele.
5. Veřejný kontakt: czechly.cz@gmail.com. Nepoužívej osobní e-maily správce v repozitáři.

Testy: databázové čtení jako anon (18 lekcí), počet 180 úloh, Supabase security advisors bez nálezů, API TypeScript build prošel. Lokální Chromium v tomto prostředí chybí; CI má samostatný browser test. Před veřejnou registrací otestuj skutečný přihlašovací tok, obnovu hesla a RLS s testovacím studentským a administrátorským účtem.

## Czechly 2.2 – přihlašovací toky
- Přihlášení e-mail/heslo, registrace s potvrzením 15+, obnova hesla, vlastní uživatelské jméno (3–30 znaků, písmena/číslice/podtržítko), Google OAuth s PKCE, a připravený SMS OTP tok. Google a registrace se nabízejí podle veřejného nastavení Auth; SMS zůstává deaktivováno v cloud.js do schválení poskytovatele a nákladů.
- Username login využívá nasazenou Edge Function czechly-username-login. Funkce hledá pouze potvrzené přihlašovací identifikátory a ověřuje heslo prostřednictvím Supabase Auth; nezveřejňuje identifikátor či tajné klíče, limituje pokusy. V prohlížeči je jen publishable key. Zdroje v supabase/functions/czechly-username-login/index.ts.
- SQL změny v supabase/auth-22.sql: unikátní canonical username, uzamčené tabulky pokusů, aktivace prvního prověřeného **pozvaného** vlastníka. Obyčejná registrace roli admin nepřiděluje. Po registraci vlastníka bez pozvánky musí oprávněný správce ručně ověřit email a přidělit roli.
- V Dashboardu je nutné nastavit Site URL a Redirect URLs na https://czechly-cz.github.io/czechly/; ponechat potvrzení e-mailu, nastavit SMTP pro zprávy mimo tým, ověřit reset hesla, CAPTCHA/rate limits. Google vyžaduje OAuth Client ID/Secret a callback podle dashboardu. SMS vyžaduje poskytovatele; nic placeného zatím nepovoleno. Před veřejným oznámením registrace ověř funkčnost doručování a doplň plné zásady/retenci, smazání účtu a MFA pro admina.
- Testy cloud auth: node --test tests/cloud-auth.test.mjs (mock HTTP; není to end-to-end ověření skutečného přihlášení).

## Czechly 2.3 – OAuth a spolehlivost výuky
- Google je aktivní podle veřejného nastavení Auth (ověřeno 26. 12. 2026); iniciační požadavek s PKCE vrací přesměrování na Google s callbackem Supabase. Úplné přihlášení je třeba ověřit autorizovaným testovacím účtem, ne sdílením hesla ani klíče.
- Zpracování zrušeného, vypršeného i úspěšného OAuth návratu; jednorázová výměna kódu a lokalizované chybové hlášky. Po návratu lze dokončit profil.
- Oprava prázdných úspěšných odpovědí PostgREST při uložení profilu, administraci lekcí a dalších zápisech; aktualizace čísla a zadání otázky při postupu testem.
- Veřejné Google přihlášení závisí na publikaci aplikace Google; testovací režim vyžaduje povolené testovací účty. SMS zůstává deaktivováno. SMTP pro běžné e-maily je stále potřeba ověřit/konfigurovat.

## Czechly 2.4
- SMS je odstraněno z veřejné přihlašovací obrazovky (backend zůstává deaktivovaný). Google OAuth zůstává podporovaný, Apple zatím není aktivní.
- Nový překladový trénink v Procvičování: deset náhodných kol s okamžitou zpětnou vazbou, bez ukládání výsledků hry do databáze.
- Čtyři nové lekce (otázky, nákup, termíny, zrádná slova), 40 úloh, dvě osmistránkové PDF brožury RU/UK v sekci Materiály. Skript scripts/lessons24.py přidává obsah a generuje seed; supabase/seed-24.sql nevyměňuje existující lekce.
- Administrátor může vyhledat dokončené profily, procházet je po 25 a zobrazit nejvýše 100 nejnovějších výsledků konkrétního studenta; editor ani běžný student nemá přístup. Záměrně bez e-mailů, telefonů a změn rolí či mazání uživatelů. Kopírování lekce otevírá nepublikovaný koncept.
- PDF: CZECHLY_PDF24=1 python scripts/pdf.py. Apple a SMTP zůstávají samostatné konfigurační úkoly; žádné nové placené služby.
- Rozšířený výklad ve všech 22 lekcích: pravidla, praktické příklady a typické chyby ve třech jazycích. SQL supabase/explanations-24.sql mění jen texty odpovídající původní verzi, aby nepřepisoval úpravy administrátora. PDF pracovní listy zůstávají stručným doprovodem.

## Czechly 2.5 – English
- English is a fourth public interface language alongside Czech, Russian and Ukrainian. Direct entry: https://czechly-cz.github.io/czechly/?lang=en. The existing default is unchanged.
- 22 English lesson explanations, Czech examples with English translations, 220 exercises with English hints and feedback. Answers remain in Czech. The translation game supports English.
- Three English PDF workbooks: A1–A2 (18 pages), B1–B2 (18 pages) and practical situations (8 pages). Generate using CZECHLY_PDF_EN=1 CZECHLY_PDF24=1 python scripts/pdf.py.
- English fields in the Supabase lesson payload require no schema change. SQL updates only matching previous content; conflicting custom lesson edits require review. The live accusative lesson was updated separately to preserve its edited examples and choices.
- The admin editor supports English content fields in cloud/static mode. The legacy self-hosted API still uses its existing three-language profile enum; the hosted Supabase public site supports all four interface languages.
- The local curriculum assistant is not a generative AI service. No new paid service was added.
- English UI/lesson integrity checks: node --test tests/english.test.mjs.

## Czechly 2.6
- Prisma migration adds optional English lesson fields and the English language enum to the legacy API, fixing the prior seed failure in CI; English hints and feedback are preserved through the API. Legacy content validation accepts 3- or 4-language examples.
- Public legal pages `#privacy` and `#terms` have four language versions; footer and login links. Drafts explicitly flag pending controller identity, retention and provider checks. Review and complete these before treating them as finalized policies.
- Study assistant has chat history in memory, curriculum-topic lookup, follow-up examples, links to lessons and reset. No generative model or external question transmission in the public web UI.
- Domain migration notes: docs/domain.md. No DNS or OAuth setting was changed.
