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


## Stávající GitHub Pages
Hlavní větev obsahuje také kopii statického náhledu přímo v kořeni (`index.html`, `app.js`, `style.css`, `lessons.json`, `logo.webp`). Při publikování z main / (root) se tedy web zobrazí bez změny zdroje nasazení. Změny v `apps/web/public` je nutné synchronizovat do kořene, nebo lze přepnout na připravený workflow Pages. Původní složka `czechly-faze1` je zachována jako archiv.
