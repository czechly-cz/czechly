# Czechly EDU — architektura a implementační plán

## Potvrzená produktová rozhodnutí
- Identity: Supabase Auth zůstává jediným systémem identity; EDU používá stejný účet a session jako hlavní Czechly. EDU má vlastní přihlašovací a registrační rozhraní.
- Registrace: volná registrace bez ručního schvalování.
- Produkt: samostatné digitální nakladatelství a placená digitální knihovna; bezplatné kurzy zůstávají na hlavním Czechly.
- Katalog: jednotlivé knihy a zvýhodněné balíčky. Každý produkt bude mít samostatně nastavitelné ceny v UAH, CZK, EUR a GBP; žádné automatické přepočítávání cen podle kurzu.
- Měna: výchozí UAH pro ukrajinštinu, CZK pro češtinu, GBP pro angličtinu a EUR pro další evropské jazyky; zákazník může měnu změnit.
- Objednávky: v první verzi katalog, cenotvorba a evidence objednávek s ručním potvrzením platby administrátorem. Platební brána ani automatické inkaso zatím nejsou součástí první verze; datový model má umožnit pozdější kartu i bankovní převod.
- Přístup: po potvrzení objednávky trvalý přístup do osobní online knihovny; balíček udělí přístup ke všem zahrnutým knihám.
- Obsah: veřejné ukázky; plné knihy a audio pouze po přihlášení a ověření oprávnění. Bezplatné kurzy zůstávají mimo EDU.
- UX: návštěvník bez přihlášení může prohlížet katalog, ale celý placený obsah zůstává uzamčen.

## Nasazovací realita
Vercel nyní publikuje `apps/web/public` (viz `vercel.json`). Proto veřejné rozhraní Czechly EDU patří do `apps/web/public/edu/`. Citlivé knihy ani jejich zdrojové soubory se do této složky, veřejného repozitáře ani statického buildu nesmějí ukládat.

## Integrační riziko zjištěné při kontrole API\nStávající `apps/api/src/auth.ts` vytváří vlastní Prisma účty a session cookie; neověřuje Supabase JWT. To je v rozporu s potvrzeným rozhodnutím o jediném společném účtu. Před EDU checkoutem, správou objednávek nebo chráněným obsahem je nutné nahradit či rozšířit API autentizaci o serverové ověření Supabase access tokenu a mapování `auth.users.id` na interní uživatele. Nepoužívat paralelní registraci ani samostatné heslo pro EDU.\n\n## Bezpečnostní návrh — před povolením plného obsahu
1. Uchovávat knihy v privátním Supabase Storage bucketu (samostatném od existujícího veřejného `czechly-pdf`).
2. Vytvořit tabulky pro publikace, vydání a granty přístupu. RLS musí vynucovat vlastníka/grant a redakční role; klient nesmí rozhodovat o přístupu jen podle UI.
3. Podepisovat krátkodobé URL až po serverovém ověření identity a oprávnění. Service-role klíč nesmí být v browseru.
4. Evidovat udělení/odebrání přístupu a auditní události. Watermark může odrazovat od sdílení, nenahrazuje autorizaci.
5. Ověřit, že původní veřejný bucket a stávající veřejné PDF neobsahují materiály, které mají být nově neveřejné. Migraci existujících souborů provádět jen po inventuře a schválení; neměnit jejich URL naslepo.
6. Prisma integrace musí ověřovat Supabase JWT na serveru a mapovat stabilní `auth.users.id` na interní uživatele. Nepřijímat roli ani oprávnění z klientem dodaných polí.

## Fáze
- [x] Vytvořit samostatnou větev a první veřejnou stránku katalogu.
- [x] Přidat volbu měny UAH/CZK/EUR/GBP s předvolbou podle jazyka a uložením volby v prohlížeči.\n- [x] Připravit návrh SQL schématu pro katalog, víceměnové ceny, balíčky, objednávky, položky objednávek a přístupové granty v samostatné draft migraci. Migrace zatím nebyla aplikována.\n- [ ] Zrevidovat a otestovat SQL migraci a doplnit serverové transakční funkce pro tvorbu objednávek, potvrzení platby a přidělení přístupu.
- [ ] Implementovat serverový endpoint pro ověření Supabase JWT a vydávání krátkodobých URL.
- [ ] Implementovat čtečku (stránkování, vyhledávání, záložky, poznámky, zvýraznění, audio, režimy zobrazení).
- [ ] Propojit studijní pokrok se stávajícím profilem a ověřit synchronizaci.
- [ ] Přidat samostatnou EDU administraci a auditní přehled.
- [ ] Ověřit CS/RU/UA/EN, přístupové scénáře a regresní testy původního webu.
- [ ] Teprve po review otevřít PR a rozhodnout o nasazení.

## Aktuální stav
První UI je statická katalogová stránka. Přihlašovací odkaz zatím pouze vede na existující web; plné knihy, skutečné granty a čtečka zatím nejsou implementovány. Žádné privátní PDF nebylo přidáno do repozitáře. Nebyla provedena databázová migrace ani deploy.
