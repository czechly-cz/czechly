"""Expand existing lessons; SQL patches only unchanged texts to preserve admin edits."""
import json
from pathlib import Path
p=Path('apps/web/public/lessons.json')
lessons=json.loads(p.read_text())
# Format: Czech, Russian, Ukrainian.
extra={
'sentence':(
'Pravidlo: začni tím, o čem mluvíš, a pak přidej novou informaci. „Petr pracuje v Brně.“ Když odpovídáš na otázku Kde pracuje Petr?, přirozeně zdůrazníš Brno. Český slovosled není pevný jako anglický.\nTypická chyba: „Já včera pracuji“ míchá časy. Správně je „Včera jsem pracoval/a.“ Zkus z věty Dnes pracuji doma vytvořit otázku a zápor.',
'Правило: сначала назови тему, затем добавь новую информацию: Petr pracuje v Brně. При ответе на вопрос Kde pracuje Petr? акцент падает на Brno. Порядок слов в чешском гибкий.\nЧастая ошибка: Já včera pracuji — времена смешаны. Правильно Včera jsem pracoval/a. Сделай из Dnes pracuji doma вопрос и отрицание.',
'Правило: спочатку назви тему, потім додай нову інформацію: Petr pracuje v Brně. У відповіді на Kde pracuje Petr? наголос падає на Brno. Чеський порядок слів гнучкий.\nТипова помилка: Já včera pracuji — змішані часи. Правильно Včera jsem pracoval/a. Утвори з Dnes pracuji doma запитання й заперечення.'),
'byt':(
'Přítomný čas potřebuje sloveso i tam, kde ruština nebo ukrajinština často používá jen jméno: Jsem student. Ona je doma. Při otázce stačí změnit intonaci: Jsi doma?\nPozor na zápor: nejsem, nejsi, není, nejsme, nejste, nejsou. Neříkáme „neje“. Při představování použij Jsem z Ukrajiny nebo Jsem student/ka.',
'В настоящем времени глагол нужен даже там, где в русском его обычно нет: Jsem student, Ona je doma. Вопрос Jsi doma? произносится с вопросительной интонацией.\nОтрицание: nejsem, nejsi, není, nejsme, nejste, nejsou. Формы neje нет. Представься: Jsem z Ukrajiny, Jsem student/ka.',
'У теперішньому часі дієслово потрібне навіть там, де українською його часто немає: Jsem student, Ona je doma. Запитання Jsi doma? утворюємо інтонацією.\nЗаперечення: nejsem, nejsi, není, nejsme, nejste, nejsou. Форми neje немає. Представся: Jsem z Ukrajiny, Jsem student/ka.'),
'mit':(
'Mít se pojí se čtvrtým pádem: mám sestru, mám telefon, mám auto. Při pocitech je důležitá ustálená vazba: mám hlad, mám žízeň, mám strach. Neříkej „jsem hlad“; lze také říct Jsem hladový/hladová.\nV otázce Máš čas? se ptáme na dostupnost, v odpovědi Nemám čas použijeme záporný tvar. Procvič: dnes mám čas, zítra mám školu.',
'Mít требует винительного: mám sestru, mám telefon, mám auto. Состояния выражаются устойчивыми фразами mám hlad, mám žízeň, mám strach. Не jsem hlad, а mám hlad или Jsem hladový/hladová.\nMáš čas? — Есть время? Nemám čas — нет времени. Потренируй сегодня и завтра.',
'Mít вимагає знахідного: mám sestru, mám telefon, mám auto. Стани виражаємо сталими фразами mám hlad, mám žízeň, mám strach. Не jsem hlad, а mám hlad або Jsem hladový/hladová.\nMáš čas? — Маєш час? Nemám čas — не маю часу. Потренуй сьогодні й завтра.'),
'past':(
'Minulý čas se skládá z příčestí a pomocného slovesa: já jsem přišel/přišla, ty jsi přišel/přišla, my jsme přišli/přišly. Ve třetí osobě řekni on přišel, ona přišla, oni přišli.\nTvar závisí na rodu a čísle. U skupiny s alespoň jedním mužem v životném rodě je přišli. Slovo včera posuň na začátek a pomocné sloveso za něj: Včera jsem četl/a.',
'Прошедшее время: причастие + вспомогательный глагол: já jsem přišel/přišla, ty jsi přišel/přišla, my jsme přišli/přišly. В третьем лице: on přišel, ona přišla, oni přišli.\nОкончание зависит от рода и числа. В смешанной группе с мужчиной употребляется přišli. После Včera ставим jsem: Včera jsem četl/a.',
'Минулий час: дієприкметникова форма + допоміжне дієслово: já jsem přišel/přišla, ty jsi přišel/přišla, my jsme přišli/přišly. У третій особі: on přišel, ona přišla, oni přišli.\nЗакінчення залежить від роду й числа. Для змішаної групи з чоловіком — přišli. Після Včera ставимо jsem: Včera jsem četl/a.'),
'pronouns':(
'Čeština často vypouští podmět, protože osoba je ve slovesné koncovce: Pracuji = já pracuji. Zájmeno přidej pro kontrast: Já pracuji, ale on studuje.\nTy se používá mezi známými; k neznámému dospělému je bezpečnější vy. Řekni Mluvíte česky? místo Mluvíš česky? při formálním oslovení.',
'Подлежащее часто опускается: Pracuji = já pracuji. Местоимение подчёркивает контраст: Já pracuji, ale on studuje.\nTy — близким знакомым; незнакомому взрослому обычно vy. В формальной ситуации Mluvíte česky? вместо Mluvíš česky?',
'Підмет часто опускають: Pracuji = já pracuji. Займенник підкреслює контраст: Já pracuji, ale on studuje.\nTy — знайомим; незнайомій дорослій людині зазвичай vy. У формальній ситуації Mluvíte česky? замість Mluvíš česky?'),
'negation':(
'Ne- píšeme se slovesem dohromady: nerozumím, nepiju, nechodím. U složených tvarů popíráme správnou část: Nepracoval jsem, Nebudu pracovat.\nČeština má vícenásobný zápor: Nikdo nepřišel. Nic nevím. Neříkej Nikdo přišel, pokud chceš říct, že nepřišel nikdo.',
'Ne- пишется слитно: nerozumím, nepiju, nechodím. В составных формах: Nepracoval jsem, Nebudu pracovat.\nВ чешском отрицание согласуется: Nikdo nepřišel, Nic nevím. Nikdo přišel не выражает правильного отрицания.',
'Ne- пишеться разом: nerozumím, nepiju, nechodím. У складених формах: Nepracoval jsem, Nebudu pracovat.\nУ чеській кілька заперечень узгоджуються: Nikdo nepřišel, Nic nevím. Nikdo přišel не є правильним запереченням.'),
'future':(
'U nedokonavého slovesa vyjadřujeme plán či průběh: Zítra budu psát dopis. U dokonavého slovesa vyjadřujeme výsledek: Zítra napíšu dopis. Neříkej budu napíšu.\nSlovesa pohybu mají zvláštní tvary: půjdu pěšky, pojedu autobusem. Zkus říci tři plány na příští den.',
'Несовершенный вид: Zítra budu psát dopis — буду писать. Совершенный: Zítra napíšu dopis — напишу. Не budu napíšu.\nГлаголы движения имеют особые формы: půjdu пешком, pojedu на автобусе. Назови три плана на завтра.',
'Недоконаний вид: Zítra budu psát dopis — буду писати. Доконаний: Zítra napíšu dopis — напишу. Не budu napíšu.\nДієслова руху мають особливі форми: půjdu пішки, pojedu автобусом. Назви три плани на завтра.'),
'modal':(
'Umět popisuje naučenou schopnost (umím plavat), moci možnost nebo dovolení (můžu odejít?), muset povinnost (musím vstát), chtít přání (chci se učit). Druhé sloveso zůstává v infinitivu.\nPozor: Umím mluvit česky je schopnost; Rozumím česky je porozumění. Nemusím jít znamená, že nemusím, nikoli zákaz.',
'Umět — навык (umím plavat), moci — возможность/разрешение (můžu odejít?), muset — обязанность, chtít — желание. Второй глагол в инфинитиве.\nUmím mluvit česky — умею говорить, Rozumím česky — понимаю. Nemusím jít — не обязан идти, а не запрет.',
'Umět — навичка (umím plavat), moci — можливість/дозвіл (můžu odejít?), muset — обов’язок, chtít — бажання. Друге дієслово в інфінітиві.\nUmím mluvit česky — вмію говорити, Rozumím česky — розумію. Nemusím jít — не мушу йти, а не заборона.'),
'accusative':(
'Ptáme se koho/co? Vidím psa, kupuji knihu, mám auto. Mužský životný rod často mění tvar (student → studenta), neživotný často zůstává (telefon → telefon), ženský -a často přejde na -u.\nPřídavné jméno se shoduje: novou knihu, nového studenta, nové auto. Uč se celé dvojice, ne jen koncovky.',
'Вопросы кого/что? Vidím psa, kupuji knihu, mám auto. Мужской одушевлённый часто меняет форму (student → studenta), неодушевлённый часто нет (telefon → telefon), женский -a часто становится -u.\nПрилагательное согласуется: novou knihu, nového studenta, nové auto. Учи словосочетания.',
'Запитання кого/що? Vidím psa, kupuji knihu, mám auto. Чоловічий істотний рід часто змінює форму (student → studenta), неістотний часто ні (telefon → telefon), жіночий -a часто переходить у -u.\nПрикметник узгоджується: novou knihu, nového studenta, nové auto. Вчи словосполучення.'),
'cases':(
'Rozlišuj polohu a směr: do školy (směr, 2. pád) × ve škole (místo, 6. pád); na nádraží může být místo i směr podle slovesa. Odchod vyjádři ze školy nebo z nádraží.\nPředložka k označuje přiblížení k osobě/místu a vyžaduje 3. pád: jdu k lékaři. Neuč se jednu předložku bez pádu; zapisuj celé spojení.',
'Различай положение и направление: do školy (направление, родительный) × ve škole (место, местный); na nádraží определяется глаголом. Откуда: ze školy, z nádraží.\nK — приближение, дательный: jdu k lékaři. Учи предлог вместе с формой существительного.',
'Розрізняй місце й напрямок: do školy (напрямок, родовий) × ve škole (місце, місцевий); na nádraží залежить від дієслова. Звідки: ze školy, z nádraží.\nK — наближення, давальний: jdu k lékaři. Вчи прийменник разом із формою іменника.'),
'clitics':(
'Druhá pozice znamená za prvním větným členem, ne nutně za prvním slovem: Každé ráno se učím. V minulém čase bývá jsem před se: Včera jsem se učil.\nSe je součástí sloves jako učit se, omlouvat se. Si označuje např. činnost pro sebe: Koupím si kávu. Porovnej: Myju se × Myju si ruce.',
'Вторая позиция — после первого члена предложения, не обязательно первого слова: Každé ráno se učím. В прошедшем jsem обычно перед se: Včera jsem se učil.\nSe входит в učit se, omlouvat se. Si может значить «себе»: Koupím si kávu. Сравни Myju se × Myju si ruce.',
'Друга позиція — після першого члена речення, не обов’язково першого слова: Každé ráno se učím. У минулому jsem зазвичай перед se: Včera jsem se učil.\nSe входить до učit se, omlouvat se. Si може означати «собі»: Koupím si kávu. Порівняй Myju se × Myju si ruce.'),
'aspect':(
'Nedokonavý vid odpovídá na otázku co právě dělám nebo co dělám opakovaně: čtu, každý den čtu. Dokonavý vid zdůrazní hranici děje: přečetl jsem knihu.\nPodobné dvojice: dělat/udělat, kupovat/koupit, číst/přečíst. Ve větě Hodinu jsem psal zprávu nevíme, zda je hotová; Napsal jsem zprávu znamená výsledek.',
'Несовершенный вид — процесс или повторение: čtu, každý den čtu. Совершенный — завершение: přečetl jsem knihu.\nПары: dělat/udělat, kupovat/koupit, číst/přečíst. Hodinu jsem psal zprávu не гарантирует завершения; Napsal jsem zprávu сообщает результат.',
'Недоконаний вид — процес або повторення: čtu, každý den čtu. Доконаний — завершення: přečetl jsem knihu.\nПари: dělat/udělat, kupovat/koupit, číst/přečíst. Hodinu jsem psal zprávu не гарантує завершення; Napsal jsem zprávu повідомляє результат.'),
'conditional':(
'Podmiňovací způsob spojuje tvar na -l a částici: chtěl bych, mohla bys, mohli bychom. Ve formální žádosti Mohl byste mi poradit? vyjadřuje byste zdvořilé vy.\nNezaměňuj by jsme za bychom. Kdybych měl čas, přišel bych je podmínka; bez kdyby je Chtěl bych čaj samostatná žádost.',
'Условное наклонение: форма на -l + частица: chtěl bych, mohla bys, mohli bychom. Mohl byste mi poradit? — вежливое обращение на vy.\nНе by jsme, а bychom. Kdybych měl čas, přišel bych — условие; Chtěl bych čaj — самостоятельная просьба.',
'Умовний спосіб: форма на -l + частка: chtěl bych, mohla bys, mohli bychom. Mohl byste mi poradit? — ввічливе звертання на vy.\nНе by jsme, а bychom. Kdybych měl čas, přišel bych — умова; Chtěl bych čaj — самостійне прохання.'),
'dative':(
'3. pád vyjadřuje příjemce: Dám knihu sestře. Často stojí se slovesy pomáhat, rozumět, děkovat a věřit. U mužských životných jmen je časté -ovi/-u, u ženských např. -ě/-i.\nKrátká zájmena: mi, ti, mu, jí, nám, vám, jim. Po předložce použij delší formu: ke mně, k němu. Dnes mu zavolám.',
'Дательный обозначает получателя: Dám knihu sestře. Частые глаголы pomáhat, rozumět, děkovat, věřit. У мужского одуш. часто -ovi/-u, у женского -ě/-i.\nКраткие формы: mi, ti, mu, jí, nám, vám, jim. После предлога: ke mně, k němu. Dnes mu zavolám.',
'Давальний позначає отримувача: Dám knihu sestře. Часті дієслова pomáhat, rozumět, děkovat, věřit. У чоловічого істотного часто -ovi/-u, у жіночого -ě/-i.\nКороткі форми: mi, ti, mu, jí, nám, vám, jim. Після прийменника: ke mně, k němu. Dnes mu zavolám.'),
'instrumental':(
'7. pád po s/se popisuje doprovod: s bratrem, se sestrou. Bez předložky často popisuje prostředek: píšu tužkou, jedu vlakem, platím kartou.\nPozor na rozdíl Jedu s kamarádem × Jedu autobusem. Časté koncovky v jednotném čísle: -em, -ou, -í. Přídavné jméno: s dobrým kamarádem.',
'Творительный после s/se — сопровождение: s bratrem, se sestrou. Без предлога — инструмент: píšu tužkou, jedu vlakem, platím kartou.\nJedu s kamarádem × Jedu autobusem. Частые окончания -em, -ou, -í. Прилагательное: s dobrým kamarádem.',
'Орудний після s/se — супровід: s bratrem, se sestrou. Без прийменника — засіб: píšu tužkou, jedu vlakem, platím kartou.\nJedu s kamarádem × Jedu autobusem. Часті закінчення -em, -ou, -í. Прикметник: s dobrým kamarádem.'),
'comparative':(
'Porovnání tvoříme druhým stupněm a než: Tento byt je menší než tamten. Při třetím stupni přidáme nej-: nejmenší. Nepravidelné tvary: dobrý–lepší–nejlepší, špatný–horší–nejhorší.\nRozlišuj přídavné jméno a příslovce: lepší výsledek, mluvím lépe/líp. Není potřeba „více lepší“. Stejnou míru vyjádří stejně ... jako.',
'Сравнение: второй уровень + než: Tento byt je menší než tamten. Превосходная степень: nejmenší. Неправильные формы dobrý–lepší–nejlepší, špatný–horší–nejhorší.\nПрилагательное lepší výsledek, наречие mluvím lépe/líp. Не více lepší. Равенство: stejně ... jako.',
'Порівняння: вищий ступінь + než: Tento byt je menší než tamten. Найвищий: nejmenší. Неправильні форми dobrý–lepší–nejlepší, špatný–horší–nejhorší.\nПрикметник lepší výsledek, прислівник mluvím lépe/líp. Не více lepší. Рівність: stejně ... jako.'),
'connectors':(
'Spojky určují vztah vět: Zůstanu doma, protože prší (důvod); Prší, ale půjdu ven (protiklad); Až přijdu domů, zavolám (budoucí časová podmínka).\nAby vyjadřuje účel: Učím se, abych lépe mluvil/a. Rozlišuj protože (proč?) a aby (za jakým účelem?). Vedlejší větu odděluj čárkou; před běžným slučovacím a čárka obvykle není.',
'Союзы задают связь: Zůstanu doma, protože prší — причина; Prší, ale půjdu ven — противопоставление; Až přijdu domů, zavolám — будущее время.\nAby — цель: Učím se, abych lépe mluvil/a. Потому что — причина, чтобы — цель. Придаточные отделяются запятой; перед обычным соединительным a обычно нет.',
'Сполучники задають зв’язок: Zůstanu doma, protože prší — причина; Prší, ale půjdu ven — протиставлення; Až přijdu domů, zavolám — майбутній час.\nAby — мета: Učím se, abych lépe mluvil/a. Protože — причина, aby — мета. Підрядні відокремлюють комою; перед звичайним єднальним a зазвичай ні.'),
'relative':(
'Který může být podmět (Muž, který mluví) nebo předmět (Muž, kterého znám). U ženy: žena, která mluví × žena, kterou znám. U věci: kniha, kterou čtu.\nPředložku zachovej před zájmenem: kamarád, se kterým bydlím; město, ve kterém pracuji. Vedlejší větu odděl čárkou.',
'Který может быть подлежащим (Muž, který mluví) или дополнением (Muž, kterého znám). Женский род žena, která mluví × žena, kterou znám. Kniha, kterou čtu.\nПредлог сохраняется: kamarád, se kterým bydlím; město, ve kterém pracuji. Придаточное отделяется запятой.',
'Který може бути підметом (Muž, který mluví) або додатком (Muž, kterého znám). Жіночий рід žena, která mluví × žena, kterou znám. Kniha, kterou čtu.\nПрийменник зберігається: kamarád, se kterým bydlím; město, ve kterém pracuji. Підрядне відокремлюй комою.'),
'questions-daily':(
'Přeměna oznamovací věty: Bydlíte v Brně. → Bydlíte v Brně? → Kde bydlíte? V otázkách na věc použij co, na osobu kdo, na vlastnost jaký/jaká/jaké. Při vykání používej sloveso v množném čísle: Kde pracujete?\nV konverzaci zopakuj důležitou informaci: Odkud jste? Jsem z Ukrajiny. A vy?',
'Утверждение → вопрос: Bydlíte v Brně. → Bydlíte v Brně? → Kde bydlíte? Co — вещь, kdo — человек, jaký/jaká/jaké — признак. При обращении на vy: Kde pracujete?\nВ диалоге продолжи вопросом: Odkud jste? Jsem z Ukrajiny. A vy?',
'Твердження → запитання: Bydlíte v Brně. → Bydlíte v Brně? → Kde bydlíte? Co — річ, kdo — людина, jaký/jaká/jaké — ознака. При звертанні на vy: Kde pracujete?\nУ діалозі продовж запитанням: Odkud jste? Jsem z Ukrajiny. A vy?'),
'shopping':(
'V obchodě se hodí tři kroky: pozdrav, žádost a platba. Dobrý den, prosím dvě housky. Kolik to stojí? Zaplatím kartou. Při žádosti o množství používej kilo jablek, litr mléka, balení mouky.\nPozor: jedno jablko, jedna houska, jeden rohlík. Pokud něco nemají, zeptej se Máte něco podobného?',
'В магазине три шага: приветствие, просьба, оплата. Dobrý den, prosím dvě housky. Kolik to stojí? Zaplatím kartou. Количество: kilo jablek, litr mléka, balení mouky.\nОбрати внимание: jedno jablko, jedna houska, jeden rohlík. Если товара нет: Máte něco podobného?',
'У магазині три кроки: вітання, прохання, оплата. Dobrý den, prosím dvě housky. Kolik to stojí? Zaplatím kartou. Кількість: kilo jablek, litr mléka, balení mouky.\nЗверни увагу: jedno jablko, jedna houska, jeden rohlík. Якщо товару немає: Máte něco podobného?'),
'appointments':(
'Vzor zprávy: Dobrý den, omlouvám se, ve středu nemohu přijít. Hodil by se Vám pátek v deset hodin? Děkuji za pochopení. Ve formální češtině je velké Vám v osobní korespondenci možné.\nRozlišuj čas v deset (okamžik), za deset minut (od nynějška), deset minut (doba trvání). Nepleť „na pátek“ s „v pátek“.',
'Шаблон: Dobrý den, omlouvám se, ve středu nemohu přijít. Hodil by se Vám pátek v deset hodin? Děkuji za pochopení. В личной официальной переписке Vám может быть с прописной.\nРазличай v deset — в десять, za deset minut — через десять минут, deset minut — длительность. Na pátek — назначение, v pátek — время.',
'Зразок: Dobrý den, omlouvám se, ve středu nemohu přijít. Hodil by se Vám pátek v deset hodin? Děkuji za pochopení. В особистому офіційному листуванні Vám можна писати з великої.\nV deset — о десятій, za deset minut — через десять хвилин, deset minut — тривалість. Na pátek — призначення, v pátek — час.'),
'false-friends':(
'Další zrádná slova: české úroda = sklizeň, nikoli nepěkný vzhled; české čichat = vnímat nosem, nikoli kýchat. V kontextu si ověř, zda známé slovo opravdu vyjadřuje stejnou věc.\nPraktická strategie: říkej si české slovo spolu s větou. Když nerozumíš, zeptej se Co to znamená? nebo Můžete to říct jinak?',
'Другие ловушки: úroda — урожай, čichat — нюхать, а не чихать. По контексту проверь, действительно ли знакомое слово означает то же самое.\nСтратегия: запоминай слово вместе с фразой. Если не понял, спроси Co to znamená? или Můžete to říct jinak?',
'Інші пастки: úroda — урожай, čichat — нюхати, а не чхати. За контекстом перевір, чи знайоме слово справді означає те саме.\nСтратегія: запам’ятовуй слово разом із реченням. Якщо не зрозумів, запитай Co to znamená? або Můžete to říct jinak?')
}
sql=['-- Append new explanations only to original, unchanged lesson texts.']
def lit(x): return "'"+x.replace("'","''")+"'"
for l in lessons:
 if l['id'] not in extra: continue
 fields=['textCs','textRu','textUk']; old={k:l[k] for k in fields}
 new={k:old[k]+'\n\n'+t for k,t in zip(fields,extra[l['id']])}
 if all(l[k].endswith(t) for k,t in zip(fields,extra[l['id']])): continue
 l.update(new)
 sql.append('update public.czechly_lessons set payload=payload || '+lit(json.dumps(new,ensure_ascii=False))+'::jsonb where id='+lit(l['id'])+' and '+' and '.join('payload->>'+lit(k)+'='+lit(v) for k,v in old.items())+';')
p.write_text(json.dumps(lessons,ensure_ascii=False,indent=2)+'\n')
Path('supabase/explanations-24.sql').write_text('\n'.join(sql)+'\n')
print('Expanded',len(sql)-1,'lessons')
