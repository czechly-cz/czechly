# Ověření Czechly 2.0

Datum: 26. 12. 2026.

- PASS: instalace npm závislostí a vytvoření package-lock.json.
- PASS: npm run build -w apps/api (Prisma Client + TypeScript).
- PASS: npm run build -w apps/web (Next.js produkční sestavení).
- PASS: node --check apps/web/public/app.js.
- PASS: Chromium smoke test: desktop 1440 px, mobil 390 px, CZ/RU/UK, řazení slov, doplnění, skóre a trvalý lokální pokrok, lokální vysvětlovač, editace lekce a přidání otázky. Bez zachycených JS chyb a horizontálního přesahu na testovaném mobilním rozměru.
- PASS: samostatný offline HTML náhled: otevření v Chromium, logo, přepnutí jazyka.
- PASS: API spuštěno; /health 200, anonymní /admin/lessons a /me 401.
- PASS: dočasná PostgreSQL 19 (embedded testovací build): obě migrace, interní seed 8 lekcí, vytvoření admina, registrace studenta 15+, ochrana rolí, dostupnost publikované lekce, skrytý koncept, vytvoření/publikování/smazání lekce, výpočet výsledku a jeho uložení, odmítnutí nepodporovaného souboru, nahrání a stažení testovací PDF přílohy a smazání, učební vysvětlovač, odhlášení.
- NOT RUN: GitHub Actions na skutečném repozitáři, produkční nasazení, testy proti PostgreSQL 16 (konfigurace CI), plný end-to-end test prohlížeč → Next proxy → API na produkčním hostingu, penetrační test, skutečná generativní AI.

Změny nebyly odeslány do uživatelova repozitáře. Před nasazením veřejné registrace dokonči body z README. Původní zdroje nebyly přepsány v Library.
