# Czechly EDU — technický stav a plán dokončení

## Produktová rozhodnutí

- Czechly EDU je digitální nakladatelství a placená online knihovna, nikoli jazykový kurz.
- Prodávají se jednotlivé knihy a zvýhodněné balíčky.
- Nákup poskytuje trvalý přístup do osobní online knihovny; přístup neexpiruje, může být ručně odebrán administrátorem.
- Návštěvník bez oprávnění vidí pouze veřejné ukázky. Kompletní knihy a audio jsou v privátním úložišti a doručují se až po ověření oprávnění.
- Knihy se čtou online. Produkt není založený na veřejném stahování celých PDF.
- Podporované jazyky: CS, RU, UA, EN.
- Samostatné ceny se spravují v UAH, CZK, EUR a GBP; žádný automatický kurzový přepočet.
- Platby zahrnují bankovní převod s ručním potvrzením administrátorem a připravenou integraci Stripe Checkout pro karty. Stripe je vhodný jako jediný karetní provider pro CZK, EUR, GBP i UAH; Comgate podporuje CZK/EUR/GBP, ale ne UAH. Stripe účet a jeho aktivace jsou odpovědností provozovatele.

### Platební provider
Pro karetní platby je zvolen Stripe Checkout. Stripe uvádí Českou republiku mezi podporovanými zeměmi a ve svém seznamu karetních měn uvádí CZK, EUR, GBP i UAH. Comgate podporuje CZK, EUR, GBP a další měny, ale UAH v aktuálním seznamu nemá, proto by vyžadoval výjimku nebo druhého providera.
- [Stripe – dostupnost zemí](https://stripe.com/en-cz/global)
- [Stripe – podporované měny](https://docs.stripe.com/currencies)
- [Comgate – měny platební brány](https://help.comgate.eu/docs/en/currencies-and-languages)

## Identita a skutečný provoz hlavního Czechly

Produkční statický web používá Supabase Auth přes `apps/web/public/cloud.js` a stejný Supabase projekt pro přihlášení, profily a role. EDU proto musí používat stejný Supabase Auth projekt a stejný `auth.uid()`; nesmí zakládat druhé účty ani vlastní hesla.

V repozitáři současně existuje alternativní NestJS/Prisma backend v `apps/api`, jehož `auth.ts` implementuje vlastní Prisma účty a session cookie. Tento backend je určen pro alternativní/lokální vývojový stack a není autentizačním tokem statického produkčního webu. Nesmí se zaměnit za produkční identitu Czechly ani se na něj EDU nesmí napojit jako na druhý login.

Role produkčního Supabase jsou v `public.czechly_roles`; role pro správu obsahu jsou `admin` a `editor`. Kritické finanční operace, potvrzení plateb a přidělování oprávnění musí být prováděny pouze serverovou/SQL funkcí s explicitní kontrolou role. Nikdy nepřebírat role ani cenu od klienta.

## Nasazovací realita

- `vercel.json` publikuje `apps/web/public`; statická stránka EDU je v `apps/web/public/edu/index.html`.
- `vercel.json` v této pracovní větvi povoluje Preview nasazení vývojových větví (`**: true`) a zachovává `main` jako produkční větev. Nastavení projektu Vercel může mít vlastní override; je nutné ověřit, že Preview deployments nejsou v dashboardu zakázané.
- Statická katalogová stránka není sama o sobě backendem. Její volič měny aktuálně pouze ukládá preferenci do prohlížeče; neexistují skutečné ceny načítané z databáze, košík ani checkout.
- Do `apps/web/public`, veřejného Git repozitáře ani statického buildu nikdy neukládat celé knihy nebo privátní audio.

## Datový model — návrh, ne produkční migrace

Návrh používá Supabase PostgreSQL a `auth.users` pro vlastníka objednávky a přístupového oprávnění. Obsahuje:
- katalog produktů (kniha/balíček) a vícejazyčné metadata,
- samostatné ceny v UAH/CZK/EUR/GBP,
- vazby knih v balíčku,
- objednávky a cenové snapshoty položek,
- trvalé přístupové granty bez data expirace,
- oddělené privátní cesty k souborům,
- auditní události,
- privátní Storage bucket.

Draft migrace `supabase/migrations/20261230_czechly_edu_commerce_draft.sql` není aplikovaná na produkční databázi. Před nasazením ji musí nezávisle zkontrolovat a spustit v disposable Supabase projektu; otestovat RLS pro anon/student/editor/admin, SQL funkce, transakce, storage a rollback. Název `draft` neznamená, že ji lze bezpečně spustit v produkci.

## Bezpečnostní model

1. Veřejný katalog obsahuje pouze metadata a ukázky; privátní cesty k plným knihám/audio jsou oddělené v `czechly_edu_private_assets`.
2. Privátní bucket `czechly-edu-private` není veřejný. Přímé čtení objektů zákazníky není povoleno.
3. Čtečka musí volat důvěryhodnou Edge Function/API, která ověří Supabase JWT, aktivní grant ke knize a teprve poté vydá krátkodobou signed URL nebo bezpečný stream.
4. Service-role klíč smí být pouze v serverových secrets, nikdy v browseru ani GitHubu.
5. Ceny se načítají ze serverové databáze. Prohlížeč nesmí určovat cenu, vlastníka objednávky, stav platby ani přístupové oprávnění.
6. Granty jsou trvalé, dokud nejsou výslovně odvolány. Jedinečný index brání duplicitním aktivním grantům pro stejnou knihu a uživatele.
7. RLS rozlišuje veřejný katalog, vlastní objednávky/granty a staff role. Pouze `admin` může potvrdit bankovní převod a ručně přidělit/odebrat přístup; `editor` spravuje obsah.
8. Ověřit existující veřejný bucket `czechly-pdf` a současné PDF. Přesun souborů je samostatná inventarizovaná a schválená operace; neměnit stávající URL bez kontroly.

## Implementační stav

### Hotovo v repozitáři
- [x] Samostatná větev a statická úvodní stránka katalogu.
- [x] Základní responzivní vzhled katalogu.
- [x] Volič měny UAH/CZK/EUR/GBP s předvolbou podle jazyka a uložením preference.
- [x] Návrh databázových tabulek pro katalog, ceny, balíčky, objednávky a trvalé granty.
- [x] Zpevněný draft datového modelu: privátní cesty odděleny od veřejného katalogu, RLS kontroluje konkrétní role, privátní bucket a návrh transakčního bankovního převodu.
- [x] SQL funkce v draftu pro vytvoření objednávky bankovním převodem/kartou, administrátorské potvrzení, Stripe webhook fulfillment, ruční grant a odvolání grantu.
- [x] Edge Function pro Stripe Checkout a samostatný podpisově ověřený webhook.
- [x] Základní administrační UI pro produkty, ceny, privátní PDF/audio, balíčky, bankovní údaje, objednávky a ruční granty.
- [x] PDF.js online čtečka s uloženou pozicí čtení, záložkami a poznámkami; knihovna nabízí i chráněné audio přehrávání.

### Stále chybí — blokuje produkční spuštění
- [ ] Nezávislá SQL revize, testy na čistém Supabase projektu a potvrzení kompatibility s existujícím `czechly_roles`.
- [ ] Produkční katalog napojený na databázi včetně skutečných cen a jazykových variant.
- [ ] Košík/checkout a stránka s platebními instrukcemi pro bankovní převod.
- [ ] Edge Function/API pro ověření oprávnění a bezpečné doručení knih/audio přes krátkodobé signed URL.
- [ ] Nastavit Stripe účet, secrets `STRIPE_SECRET_KEY` a `STRIPE_WEBHOOK_SECRET`, nasadit Edge Functions a ověřit testovací i ostrou transakci.
- [ ] Otestovat plné refundace a navazující odebrání přístupu; spory/chargebacky a účetní export zůstávají na provozní doplnění.
- [ ] Automatické a transakční přidělení grantů po ověřené platbě.
- [ ] Osobní knihovna, stav objednávek a historie nákupů.
- [ ] Pokročilé funkce čtečky: vyhledávání v knize, zvýrazňování textu, anotace v textu, přístupnost a ověřené chování na mobilních prohlížečích. Základní čtečka, pozice, záložky a poznámky už jsou připravené.
- [ ] EDU administrace: publikace, překlady, ceny, balíčky, soubory, objednávky, platby, granty a audit.
- [ ] Kompletní CS/RU/UA/EN UI a obsahové fallbacky.
- [ ] Testy RLS, checkoutu, plateb, storage, přístupových scénářů a regresní testy hlavního webu.
- [ ] Vercel Preview workflow a ověřené produkční nasazení po schválení.

## Platební tok — cílové chování

### Bankovní převod
1. Přihlášený zákazník vybere produkt a měnu.
2. Server vytvoří objednávku z aktuální databázové ceny a uloží cenový snapshot.
3. Zákazník dostane instrukce k převodu a jedinečný variabilní symbol/reference.
4. Objednávka zůstane `pending_payment` nebo `payment_review`.
5. Administrátor ověří příchozí platbu a potvrdí ji.
6. Jedna databázová transakce označí objednávku jako zaplacenou a udělí grant ke knize nebo všem knihám v balíčku.
7. Opakované potvrzení nesmí vytvořit duplicitní grant.

### Platba kartou
V repozitáři je připraven Stripe Checkout Edge Function a samostatný webhook. Checkout vytváří objednávku na serveru podle databázové ceny, používá idempotency key a přesměruje zákazníka na Stripe. Webhook ověřuje podpis a pouze při `payment_status=paid` volá idempotentní SQL funkci, která označí objednávku jako zaplacenou a udělí granty. Návratová URL prohlížeče není důkaz platby.

Provozní aktivace stále vyžaduje Stripe účet, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, nasazení funkcí a konfiguraci webhook endpointu. Webhook zpracovává plné refundace a odvolá přístup, pokud uživatel nemá jinou zaplacenou objednávku na stejnou knihu. Částečné refundace přístup neruší. Disputes/chargeback proces a daňové nastavení nejsou dokončené.

## Pořadí dalších prací

1. SQL revize a izolované testovací prostředí.
2. Supabase Edge Functions: create order, order status, admin payment confirmation, signed content access.
3. Frontend katalog napojený na DB, košík a bankovní převod.
4. Osobní knihovna a zabezpečená čtečka.
5. Administrace a audit.
6. Aktivace Stripe secrets/webhooku, refundace a sporové události.
7. Lokalizace, accessibility, mobilní testy a bezpečnostní testy.
8. Vercel Preview, UAT, záloha a až poté produkční nasazení.

## Pravidla nasazení

- Pracovat ve feature větvích; neměnit přímo `main`.
- Žádné produkční SQL migrace, přesuny souborů ani změny stávajících auth toků bez zálohy a výslovného schválení.
- Necommitovat žádné secrets.
- Před PR musí projít CI a bezpečnostní testy; PR musí jasně uvádět, co je stále mimo rozsah.
- Ostré platby zapnout až po konfiguraci obchodního účtu, webhook secrets, obchodních podmínek a ověřovacím nákupu.
