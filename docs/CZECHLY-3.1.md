# Czechly 3.1 — denní souběžné publikování
- Zachováno 60 lekcí, 20 pro každou úroveň, a 600 testových položek.
- Od 27. prosince 2026 v 06:00 Europe/Prague se každý den zveřejní jedna nová lekce z každé dostupné úrovně. Na 27. 12.–3. 1. jsou připravené tři nové lekce denně; od 4. 1. do 14. 1. zbývá jedna Profi lekce denně. Po vyčerpání zásoby se další lekce samy nevytvářejí.
- Publikaci vynucuje databázový čas a RLS. Již publikované lekce se nemění. Správce může termín změnit nebo lekci ponechat jako koncept.
- Vercel: ověřený statický web `https://czechly-sigma.vercel.app/`, Hobby. Git nasazování je povoleno pouze z `main`. Žádná placená služba ani doména nebyla objednána.
- Cloudový režim, návratové URL OAuth a CORS uživatelského jména byly upraveny pro přesné originy GitHub Pages a Vercel. Stávající účty a pokrok zůstávají v Supabase; na každém originu se student přihlašuje samostatně. Úplný tok přihlášení, obnovy hesel a administrace vyžaduje ověření skutečným účtem. Žádné wildcardy pro cizí Vercel domény.
- GitHub Pages zůstává hlavním funkčním webem. Zdroj není soukromý; statická data obsahují naplánované lekce, které jsou skryté v aplikaci, nikoliv utajené.
