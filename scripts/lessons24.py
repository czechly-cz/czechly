"""Append Czechly 2.4 lessons without replacing existing IDs."""
import json
from pathlib import Path
p=Path('apps/web/public/lessons.json')
lessons=json.loads(p.read_text())
new=[]
def lesson(id,track,t,ru,uk,cs,rt,ut,examples,rows):
    qs=[]
    for prompt,answer,ce,re,ue in rows:
        qs.append(dict(type='fill',prompt=prompt,options=[],answers=answer.split('|'),explanationCs=ce,explanationRu=re,explanationUk=ue))
    new.append(dict(id=id,track=track,title=t,titleRu=ru,titleUk=uk,textCs=cs,textRu=rt,textUk=ut,examples=examples,questions=qs,published=True))
lesson('questions-daily','beginner','Otázky v běžném životě','Вопросы в быту','Запитання в побуті',
'České otázky tvoříme pomocí tázacích slov: kde (místo), kam (směr), odkud (původ), kdy (čas), kolik (počet/cena), jak (způsob). U otázky ano/ne stačí změnit intonaci. Zdvořilost vyjádříte prosím a vykáním.',
'В чешском языке где (kde) указывает место, куда (kam) — направление, откуда (odkud) — происхождение, когда (kdy) — время, kolik — количество или цену, jak — способ. В вопросе да/нет достаточно интонации. Для вежливости используйте prosím и форму на vy.',
'У чеській мові kde означає місце, kam — напрямок, odkud — походження, kdy — час, kolik — кількість або ціну, jak — спосіб. У запитанні так/ні достатньо інтонації. Для ввічливості вживайте prosím і форму vy.',
[['Kde bydlíte?','Где вы живёте?','Де ви живете?'],['Kam jedete?','Куда вы едете?','Куди ви їдете?'],['Kolik to stojí?','Сколько это стоит?','Скільки це коштує?']],[
('___ bydlíš? (где / де)','Kde','Kde = místo.','Kde — место.','Kde — місце.'),
('___ jdeš? (куда / куди)','Kam','Kam = směr pohybu.','Kam — направление.','Kam — напрямок.'),
('___ jsi? (откуда / звідки)','Odkud','Odkud = původ.','Odkud — происхождение.','Odkud — походження.'),
('___ začíná lekce? (когда / коли)','Kdy','Kdy = čas.','Kdy — время.','Kdy — час.'),
('___ to stojí? (сколько / скільки)','Kolik','Kolik se ptá na cenu.','Kolik — цена.','Kolik — ціна.'),
('___ se máš? (как / як)','Jak','Jak se ptá na stav.','Jak — состояние.','Jak — стан.'),
('___ je to? (что / що)','Co','Co se ptá na věc.','Co — предмет.','Co — предмет.'),
('___ je tam? (кто / хто)','Kdo','Kdo se ptá na osobu.','Kdo — человек.','Kdo — людина.'),
('___ se učíš česky? (почему / чому)','Proč','Proč = důvod.','Proč — причина.','Proč — причина.'),
('___, pomůžete mi? (пожалуйста / будь ласка)','Prosím','Prosím vyjadřuje zdvořilost.','Prosím — вежливая просьба.','Prosím — ввічливе прохання.')])
lesson('shopping','beginner','V obchodě a na trzích','В магазине и на рынке','У магазині та на ринку',
'Při nákupu používej prosím, chtěl bych / chtěla bych a mám zájem o. Po slovese chtít často následuje podstatné jméno ve 4. pádě. Po čísle dva se tvary liší podle rodu (dva rohlíky, dvě housky), po pěti je často 2. pád množného čísla (pět rohlíků).',
'При покупке говорите prosím, chtěl bych / chtěla bych. После chtít часто нужен винительный падеж. Число dva зависит от рода (dva rohlíky, dvě housky), после пяти часто употребляется родительный падеж множественного числа (pět rohlíků).',
'Під час покупок кажіть prosím, chtěl bych / chtěla bych. Після chtít часто потрібен знахідний відмінок. Число dva залежить від роду (dva rohlíky, dvě housky), після п’яти часто вживається родовий відмінок множини (pět rohlíků).',
[['Chtěla bych jednu housku.','Я хотела бы одну булочку.','Я хотіла б одну булочку.'],['Máte čerstvý chléb?','У вас есть свежий хлеб?','У вас є свіжий хліб?'],['Zaplatím kartou.','Оплачу картой.','Оплачу карткою.']],[
('Chtěl bych jednu ___. (houska)','housku','Ženský rod: -a → -u.','Женский род: -a → -u.','Жіночий рід: -a → -u.'),
('Prosím dva ___. (rohlík)','rohlíky','Po dva: rohlíky.','После dva: rohlíky.','Після dva: rohlíky.'),
('Prosím dvě ___. (houska)','housky','Dvě + ženský rod.','Dvě + женский род.','Dvě + жіночий рід.'),
('Chci pět ___. (rohlík)','rohlíků','Po pěti: 2. pád množného čísla.','После пяти — родительный мн. ч.','Після п’яти — родовий множини.'),
('Zaplatím ___. (karta)','kartou','Způsob platby: 7. pád.','Способ оплаты — творительный.','Спосіб оплати — орудний.'),
('___ to stojí? (сколько / скільки)','Kolik','Kolik = otázka na cenu.','Вопрос о цене.','Запитання про ціну.'),
('Máte čerstvé ___? (mléko)','mléko','Střední rod: tvar zůstává.','Средний род: форма не меняется.','Середній рід: форма не змінюється.'),
('Dám si černou ___. (káva)','kávu','Ženský rod ve 4. pádě.','Винительный женского рода.','Знахідний жіночого роду.'),
('Potřebuji jednu ___. (taška)','tašku','Jednu tašku: 4. pád.','Jednu tašku — винительный.','Jednu tašku — знахідний.'),
('Máte ___? (чек / чек)','účtenku','Účtenka dokládá nákup.','Účtenka — кассовый чек.','Účtenka — касовий чек.')])
lesson('appointments','advanced','Domlouvání termínu','Запись и договорённость о времени','Запис і домовленість про час',
'Při domlouvání termínu pomáhají podmiňovací způsob a předložky: mohl/a bych, hodilo by se mi; v pondělí, ve středu, od dvou do tří, příští týden. Předložka na s termínem vyjadřuje sjednané datum (na pátek). Omluv se stručně a nabídni náhradní termín.',
'При записи используются условные формы mohl/a bych, hodilo by se mi. В понедельник — v pondělí, в среду — ve středu, с двух до трёх — od dvou do tří. Na pátek означает договорённость на пятницу. Кратко извинись и предложи другое время.',
'Для запису використовуй умовні форми mohl/a bych, hodilo by se mi. У понеділок — v pondělí, у середу — ve středu, з другої до третьої — od dvou do tří. Na pátek означає домовленість на п’ятницю. Коротко перепроси й запропонуй інший час.',
[['Mohl bych přijít ve středu?','Мог бы я прийти в среду?','Міг би я прийти в середу?'],['Hodilo by se mi to v pátek.','Мне было бы удобно в пятницу.','Мені було б зручно в п’ятницю.'],['Můžeme termín přesunout?','Можем перенести встречу?','Можемо перенести зустріч?']],[
('Mohl ___ přijít zítra? (já)','bych','Já → bych.','Для já — bych.','Для já — bych.'),
('Mohli ___ přijít později? (my)','bychom','My → bychom.','Для my — bychom.','Для my — bychom.'),
('Hodilo by ___ to? (já)','mi','Hodit se komu? 3. pád.','Подходит кому? Дательный.','Підходить кому? Давальний.'),
('Přijdu ___ středu. (v/ve)','ve','Ve středu se vyslovuje snáze.','Перед středu — ve.','Перед středu — ve.'),
('Mám čas od dvou do ___. (tři)','tří','Do + 2. pád.','Do + родительный.','Do + родовий.'),
('Přesuneme schůzku ___ pátek. (na/o)','na','Na vyjadřuje nový termín.','Na — новое время встречи.','Na — новий час зустрічі.'),
('Omlouvám ___, dnes nemohu.','se','Omlouvat se je zvratné.','Omlouvat se — возвратный глагол.','Omlouvat se — зворотне дієслово.'),
('Děkuji ___ pochopení.','za','Děkovat za něco.','Благодарить за что-то.','Дякувати за щось.'),
('Budu ___ ozývat zítra.','se','Zvratné ozývat se.','Возвратное ozývat se.','Зворотне ozývat se.'),
('Domluvili jsme se ___ termínu. (na/o)','na','Domluvit se na něčem.','Договориться о чём-то: na.','Домовитися про щось: na.')])
lesson('false-friends','advanced','Zrádná podobná slova','Ложные друзья переводчика','Підступні схожі слова',
'Podobný zvuk neznamená stejný význam. Český čerstvý znamená nový nebo svěží, pozor je upozornění, sklep je podzemní místnost, zápach je nepříjemná vůně. Slovo ovoce je souhrnné a počítáme jednotlivé plody. Uč se slova ve větách, ne izolovaně.',
'Похожее звучание не гарантирует одинаковое значение. Čerstvý — свежий, pozor — внимание, sklep — подвал, zápach — неприятный запах. Учите слова в контексте. Ovoce — фрукты как общее понятие.',
'Схоже звучання не гарантує однакового значення. Čerstvý — свіжий, pozor — увага, sklep — підвал, zápach — неприємний запах. Вивчайте слова в контексті. Ovoce — фрукти як загальне поняття.',
[['Koupil jsem čerstvý chléb.','Я купил свежий хлеб.','Я купив свіжий хліб.'],['Pozor, jede auto!','Внимание, едет машина!','Увага, їде машина!'],['Kolo je ve sklepě.','Велосипед в подвале.','Велосипед у підвалі.']],[
('___, schod! (внимание / увага)','Pozor','Pozor je varování.','Pozor — предупреждение.','Pozor — попередження.'),
('Koupil jsem ___ chléb. (свежий / свіжий)','čerstvý','Čerstvý = svěží, nový.','Čerstvý — свежий.','Čerstvý — свіжий.'),
('Uložil jsem kolo do ___. (подвал / підвал)','sklepa','Sklep je podzemní místnost.','Sklep — подвал.','Sklep — підвал.'),
('V místnosti je nepříjemný ___. (запах / запах)','zápach','Zápach bývá nepříjemný.','Zápach — неприятный запах.','Zápach — неприємний запах.'),
('Na večeři máme ___. (фрукты / фрукти)','ovoce','Ovoce je souhrnné slovo.','Ovoce — фрукты.','Ovoce — фрукти.'),
('Přišel jsem ___, promiň. (поздно / пізно)','pozdě','Pozdě = po očekávaném čase.','Pozdě — поздно.','Pozdě — пізно.'),
('Měl jsem ___ při zkoušce. (успех / успіх)','úspěch','Úspěch = dobrý výsledek.','Úspěch — успех.','Úspěch — успіх.'),
('Je to ___ úkol. (трудный / важкий)','těžký','Těžký může být obtížný.','Těžký — трудный.','Těžký — важкий.'),
('Vezmu si ___ oblečení. (удобную / зручну)','pohodlné','Pohodlný = komfortní.','Pohodlný — удобный.','Pohodlný — зручний.'),
('___, nerozumím. (извините / перепрошую)','Promiňte|Omlouvám se','Zdvořilá omluva.','Вежливое извинение.','Ввічливе вибачення.')])
existing={l['id'] for l in lessons}
p.write_text(json.dumps(lessons+[l for l in new if l['id'] not in existing],ensure_ascii=False,indent=2)+'\n')
Path('supabase/seed-24.sql').write_text('''-- New 2.4 lessons; never overwrite existing administrator changes.\ninsert into public.czechly_lessons(id,payload,published) values\n'''+',\n'.join("('"+l['id']+"',"+ "'"+json.dumps(l,ensure_ascii=False).replace("'","''")+"'::jsonb,true)" for l in new)+'\non conflict(id) do nothing;\n')
print(len(lessons),'+',len(new))
