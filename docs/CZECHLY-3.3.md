# Czechly 3.3 – vývoj a provoz

Nasazení: czechly-cz/czechly, main → Vercel Hobby, czechly-sigma.vercel.app. GitHub Pages zůstává alternativou. Originální logo a barvy zachovány. Supabase účty, role, pokrok a plán publikování zůstaly beze změny.

## Studijní funkce
- #profile: výsledek, denní cíl, odhad série z posledních pokusů, pokrok v každém kurzu.
- #saved: lokální osobní slovník, odložení dalšího opakování na 10 minut až 30 dnů. Ukládá se v prohlížeči odděleně podle uživatele, nikoli do Supabase.
- #games: překlad a skládání vět; #conversation: 10 textových situací.
- #exam: až 20 náhodných otázek z publikovaných lekcí ve zvoleném kurzu, bez oficiální vazby na certifikaci CEFR. Od 16/20 lze vytisknout neověřené osvědčení o výsledku; není to doklad identity nebo certifikát úrovně.
- #share: ruční kopírování textu a přímého odkazu. Bez napojení na Meta API.
- #admin: export obsahu a přehled chybějících otázek/překladů, stávající role a RLS.
- 150 lekcí / 1500 otázek; společná praktická pomůcka a rozbor existujícího vzoru v každé lekci. Kurikulum nebylo celé znovu ručně recenzováno.

## Offline
Service worker ukládá explicitní seznam veřejných statických souborů. Síť zůstává preferována; při nedostupnosti je k dispozici statický katalog (nikoli aktuální Supabase obsah). Nezahrnuje cache API, osobních dat ani OAuth callbacku. Změny hostovského pokroku za offline režimu nejsou synchronizované. Po první návštěvě musí instalace cache proběhnout úspěšně; podpora závisí na prohlížeči. Nejde o nativní aplikaci.

## AI a poslech
Poslech byl na výslovné přání vypnut. Žádná nová služba nebo placený tarif nebyly aktivovány. AI Gateway Vercel vyžaduje platný platební prostředek i pro bezplatné kredity; Cloudflare Workers AI má bezplatný příděl, ale nové externí napojení potřebuje ověření účtu, podmínek pro cílovou věkovou skupinu a zpracování dat. Zatím zůstává ne-generativní asistent z publikovaných lekcí.

## Kontroly
`node --test tests/cloud-auth.test.mjs tests/english.test.mjs tests/features32.test.mjs tests/features33.test.mjs`
CI provádí rovněž build API, webu, migrace, seed a prohlížečové smoke testy. Jde o vývojové kontroly, nikoli komplexní bezpečnostní audit.
