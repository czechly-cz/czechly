# Czechly EDU — architektura a implementační plán

## Potvrzená produktová rozhodnutí
- Identity: hybridní model. Supabase Auth zůstává primárním přihlašováním pro existující web; Prisma/PostgreSQL backend se propojí přes ověřenou identitu (nikoli paralelní účty).
- UX: hybrid digitálního nakladatelství a vzdělávací aplikace.
- Access: mixed. Veřejné ukázky; plné redakční vydání Dílu I po přihlášení; explicitní individuální granty pro další materiály. Nezavádět platby ani předplatné.

## Nasazovací realita
Vercel nyní publikuje `apps/web/public` (viz `vercel.json`). Proto veřejné rozhraní Czechly EDU patří do `apps/web/public/edu/`. Citlivé knihy ani jejich zdrojové soubory se do této složky, veřejného repozitáře ani statického buildu nesmějí ukládat.

## Bezpečnostní návrh — před povolením plného obsahu
1. Uchovávat knihy v privátním Supabase Storage bucketu (samostatném od existujícího veřejného `czechly-pdf`).
2. Vytvořit tabulky pro publikace, vydání a granty přístupu. RLS musí vynucovat vlastníka/grant a redakční role; klient nesmí rozhodovat o přístupu jen podle UI.
3. Podepisovat krátkodobé URL až po serverovém ověření identity a oprávnění. Service-role klíč nesmí být v browseru.
4. Evidovat udělení/odebrání přístupu a auditní události. Watermark může odrazovat od sdílení, nenahrazuje autorizaci.
5. Ověřit, že původní veřejný bucket a stávající veřejné PDF neobsahují materiály, které mají být nově neveřejné. Migraci existujících souborů provádět jen po inventuře a schválení; neměnit jejich URL naslepo.
6. Prisma integrace musí ověřovat Supabase JWT na serveru a mapovat stabilní `auth.users.id` na interní uživatele. Nepřijímat roli ani oprávnění z klientem dodaných polí.

## Fáze
- [x] Vytvořit samostatnou větev a první veřejnou stránku katalogu.
- [ ] Navrhnout a zrevidovat SQL migraci (privátní bucket, katalog, granty, RLS).
- [ ] Implementovat serverový endpoint pro ověření Supabase JWT a vydávání krátkodobých URL.
- [ ] Implementovat čtečku (stránkování, vyhledávání, záložky, poznámky, zvýraznění, audio, režimy zobrazení).
- [ ] Propojit studijní pokrok se stávajícím profilem a ověřit synchronizaci.
- [ ] Přidat samostatnou EDU administraci a auditní přehled.
- [ ] Ověřit CS/RU/UA/EN, přístupové scénáře a regresní testy původního webu.
- [ ] Teprve po review otevřít PR a rozhodnout o nasazení.

## Aktuální stav
První UI je statická katalogová stránka. Přihlašovací odkaz zatím pouze vede na existující web; plné knihy, skutečné granty a čtečka zatím nejsou implementovány. Žádné privátní PDF nebylo přidáno do repozitáře. Nebyla provedena databázová migrace ani deploy.
