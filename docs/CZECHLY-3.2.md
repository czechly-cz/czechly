# Czechly 3.2 – Smart Learning

- 90 tematických lekcí, 900 testových pozic, 150 tematických frází. Publikace navazuje na existující plán: A1–A2 a B1–B2 od 4. 1. do 2. 2. 2027, C1–C2 od 15. 1. do 13. 2. 2027, vždy v 06:00 Europe/Prague. Stávající záznamy se nemění.
- Rozřazovací test s 18 gramatickými otázkami: není certifikace ani kompletní posouzení dovedností. Poslech používá místní české hlasy prohlížeče; neodesílá zvuk ani mikrofon.
- Kalendář publikování, vyhledávání a filtry správy, mobilní menu a manifest pro webovou aplikaci. Offline režim není součástí.
- Stávající pomocník je založen na obsahu lekcí. Generativní online AI nebyla aktivována: [Vercel Gateway Getting Started](https://vercel.com/docs/ai-gateway/getting-started) uvádí požadavek na platnou platební metodu i pro bezplatné kredity. Žádné klíče, platby ani nové externí služby nebyly založeny. Před případnou aktivací ověřit věkové podmínky, zpracování dat, bezpečnost a striktní bezplatné limity.
- Testy: `node --test tests/cloud-auth.test.mjs tests/english.test.mjs tests/features32.test.mjs`.
