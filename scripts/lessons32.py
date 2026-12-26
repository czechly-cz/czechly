"""Generate 90 contextual pattern-practice lessons, without changing any 3.1 IDs."""
import datetime as dt, json, pathlib as P, re
from zoneinfo import ZoneInfo
BASE=P.Path("apps/web/public")
old=json.loads((BASE/"lessons.json").read_text())
# Czech sentence with target [..]; natural parallel phrases; mistake options; localised explanation.
patterns={
"beginner":[
("Já [chci] {v}.","Я хочу {v}.","Я хочу {v}.","I want to {v}.","chceš/chceme","Já + chci; za modálním slovesem následuje infinitiv.","Я + chci; после глагола желания ставим инфинитив.","Я + chci; після дієслова бажання ставимо інфінітив.","Já + chci expresses wanting; use an infinitive next."),
("Ty [můžeš] {v}.","Ты можешь {v}.","Ти можеш {v}.","You can {v}.","můžu/můžeme","Ty + můžeš vyjadřuje možnost. Infinitiv neměníme.","Ty + můžeš выражает возможность. Инфинитив не меняется.","Ty + můžeš виражає можливість. Інфінітив не змінюємо.","Ty + můžeš expresses possibility. Keep the infinitive."),
("My [musíme] {v}.","Мы должны {v}.","Ми мусимо {v}.","We must {v}.","musím/musíš","My + musíme vyjadřuje povinnost, ne přání.","My + musíme выражает необходимость, а не желание.","My + musíme виражає обов'язок, а не бажання.","My + musíme expresses an obligation, not a wish."),
("Ona [umí] {v}.","Она умеет {v}.","Вона вміє {v}.","She knows how to {v}.","umím/umíš","Ona + umí označuje schopnost nebo naučenou dovednost.","Ona + umí обозначает умение или навык.","Ona + umí позначає вміння або навичку.","Ona + umí describes a learned skill or ability."),
("Vy [máte] {v}.","Вам следует {v}.","Вам слід {v}.","You are supposed to {v}.","mám/máš","Vy + máte s infinitivem vyjadřuje zadání; vykání i množné číslo.","Vy + máte с инфинитивом выражает указание; вежливая или множественная форма.","Vy + máte з інфінітивом виражає доручення; ввічлива або множинна форма.","Vy + máte with an infinitive expresses an instruction; formal or plural you."),
("Oni [chtějí] {v}.","Они хотят {v}.","Вони хочуть {v}.","They want to {v}.","chci/chceš","Oni + chtějí je třetí osoba množného čísla.","Oni + chtějí — третье лицо множественного числа.","Oni + chtějí — третя особа множини.","Oni + chtějí is the third-person plural."),
("Já [potřebuji] {v}.","Мне нужно {v}.","Мені потрібно {v}.","I need to {v}.","potřebuješ/potřebujeme","Potřebuji označuje potřebu; podmět já můžeme vynechat.","Potřebuji выражает необходимость; местоимение já можно опустить.","Potřebuji виражає потребу; займенник já можна опустити.","Potřebuji expresses a need; the subject já can be omitted."),
("On [chce] {v}.","Он хочет {v}.","Він хоче {v}.","He wants to {v}.","chci/chtějí","On + chce je třetí osoba jednotného čísla.","On + chce — третье лицо единственного числа.","On + chce — третя особа однини.","On + chce is the third-person singular."),
],
"advanced":[
("Kdybych měl čas, [mohl] bych {v}.","Если бы у меня было время, я мог бы {v}.","Якби в мене був час, я міг би {v}.","If I had time, I could {v}.","mohu/moci","Hypotetická podmínka kdybych a tvar mohl bych (mužský rod); ženský tvar je mohla bych.","Гипотетическое условие kdybych и mohl bych (мужской род); женский — mohla bych.","Гіпотетична умова kdybych і mohl bych (чоловічий рід); жіночий — mohla bych.","Hypothetical condition kdybych plus mohl bych (masculine); feminine: mohla bych."),
("Bylo by dobré, [kdybys] zkusil {v}.","Было бы хорошо, если бы ты попробовал {v}.","Було б добре, якби ти спробував {v}.","It would be good if you tried to {v}.","kdybych/kdyby","Kdybys odpovídá druhé osobě jednotného čísla; zkusila je ženský tvar.","Kdybys соответствует второму лицу единственного числа; zkusila — женский род.","Kdybys відповідає другій особі однини; zkusila — жіночий рід.","Kdybys is second-person singular; zkusila is the feminine form."),
("Nevím, [zda] budu moci {v}.","Не знаю, смогу ли я {v}.","Не знаю, чи зможу я {v}.","I do not know whether I will be able to {v}.","protože/přestože","Zda uvádí nepřímou otázku ano/ne; hovorově také jestli.","Zda вводит косвенный вопрос да/нет; также разговорное jestli.","Zda вводить непряме питання так/ні; також розмовне jestli.","Zda introduces an indirect yes/no question; jestli is another option."),
("Přišel jsem dřív, [abych] mohl {v}.","Я пришёл раньше, чтобы смог {v}.","Я прийшов раніше, щоб зміг {v}.","I came earlier so that I could {v}.","abys/aby","Abych vyjadřuje účel pro mluvčího já; v českém vedlejším souvětí je čárka.","Abych выражает цель для говорящего já; придаточное отделяем запятой.","Abych виражає мету для мовця já; підрядну частину відокремлюємо комою.","Abych expresses purpose for the speaker já; separate the clause with a comma."),
("Přemýšlím [o tom], jak co nejlépe {v}.","Я думаю о том, как лучше всего {v}.","Я думаю про те, як найкраще {v}.","I am thinking about how best to {v}.","o toho/o tím","Sloveso přemýšlet o vyžaduje šestý pád: o tom, nikoli o toho.","Přemýšlet o требует предложного падежа: o tom, не o toho.","Přemýšlet o вимагає місцевого відмінка: o tom, а не o toho.","Přemýšlet o takes the locative: o tom, not o toho."),
("Místo [toho], abych čekal, se pokusím {v}.","Вместо того чтобы ждать, я попытаюсь {v}.","Замість того, щоб чекати, я спробую {v}.","Instead of waiting, I will try to {v}.","tom/tím","Místo vyžaduje druhý pád; místo toho, abych vyjadřuje alternativu.","Místo требует родительного падежа; конструкция с abych выражает альтернативу.","Místo вимагає родового відмінка; místo toho, abych виражає альтернативу.","Místo takes the genitive; místo toho, abych introduces an alternative action."),
("Včera jsem [musel] {v}.","Вчера мне пришлось {v}.","Учора мені довелося {v}.","Yesterday I had to {v}.","musím/muset","V minulém čase použij jsem + příčestí musel (muž) nebo musela (žena).","В прошедшем времени jsem + musel (муж.) или musela (жен.).","У минулому часі jsem + musel (чол.) або musela (жін.).","Past tense uses jsem + musel (masculine) or musela (feminine)."),
("Ještě než odejdu, [potřebuji] {v}.","Прежде чем я уйду, мне нужно {v}.","Перш ніж я піду, мені потрібно {v}.","Before I leave, I need to {v}.","potřebuješ/potřebují","Ještě než uvádí časový vztah. Potřebuji odpovídá já v hlavní větě.","Ještě než выражает время. Potřebuji соответствует já в главной части.","Ještě než виражає час. Potřebuji відповідає já в головній частині.","Ještě než introduces a time relation. Potřebuji agrees with já in the main clause.")
],
"profi":[
("Z [hlediska] účelnosti je vhodné {v}.","С точки зрения целесообразности рекомендуется {v}.","З погляду доцільності варто {v}.","From the standpoint of practicality, it is advisable to {v}.","hledisko/hlediskem","Z hlediska + druhý pád vymezuje perspektivu; jde o formální vazbu, nikoliv prosté tvrzení.","Z hlediska + родительный задаёт перспективу; формальная связка, а не категоричное утверждение.","Z hlediska + родовий визначає перспективу; формальний зворот, а не категоричне твердження.","Z hlediska + genitive specifies a perspective instead of asserting an absolute conclusion."),
("S ohledem [na] okolnosti doporučujeme {v}.","С учётом обстоятельств рекомендуем {v}.","З огляду на обставини рекомендуємо {v}.","Given the circumstances, we recommend taking action: {v}.","u/od","S ohledem na + čtvrtý pád zdůvodňuje doporučení okolnostmi; nezaměňuj s vzhledem k + třetí pád.","S ohledem na + винительный обосновывает рекомендацию; vzhledem k требует дательного.","S ohledem na + знахідний обґрунтовує рекомендацію; vzhledem k потребує давального.","S ohledem na + accusative grounds a recommendation; vzhledem k takes the dative."),
("Je [žádoucí] nejprve {v}.","Желательно сначала {v}.","Бажано спочатку {v}.","Ideally, the first step is to {v}.","žádoucího/žádoucím","Neosobní vazba je žádoucí + infinitiv vyjadřuje doporučení bez hovorového hodnocení.","Безличная конструкция je žádoucí + инфинитив выражает рекомендацию в официальном стиле.","Безособова конструкція je žádoucí + інфінітив виражає рекомендацію у формальному стилі.","The impersonal je žádoucí + infinitive expresses a formal recommendation."),
("Nelze [vyloučit], že bude nutné {v}.","Нельзя исключать, что придётся {v}.","Не можна виключити, що буде потрібно {v}.","We cannot rule out the possibility that it will be necessary to {v}.","vylučuji/vyloučený","Nelze + infinitiv vyjadřuje omezenou jistotu. Formulace nepředstírá, že nutnost již nastala.","Nelze + инфинитив ограничивает уверенность, не утверждая, что необходимость уже возникла.","Nelze + інфінітив обмежує певність, не стверджуючи, що необхідність уже виникла.","Nelze + infinitive limits certainty rather than claiming the necessity has already arisen."),
("Za [předpokladu], že je dostatek času, lze {v}.","При условии, что времени достаточно, можно {v}.","За умови, що часу достатньо, можна {v}.","Provided there is enough time, it is possible to {v}.","předpoklad/předpokladem","Za předpokladu, že uvádí explicitní podmínku; odděluj vedlejší větu čárkami.","Za předpokladu, že вводит явное условие; отделяй придаточное запятыми.","Za předpokladu, že вводить явну умову; відокремлюй підрядну частину комами.","Za předpokladu, že makes a condition explicit; use commas around the subordinate clause."),
("V [návaznosti] na předchozí domluvu je třeba {v}.","В продолжение предыдущей договорённости следует {v}.","На виконання попередньої домовленості слід {v}.","Following the previous agreement, it is necessary to {v}.","návaznost/návazností","V návaznosti na + čtvrtý pád propojuje další krok s předchozím sdělením.","V návaznosti na + винительный связывает следующий шаг с предыдущим сообщением.","V návaznosti na + знахідний пов'язує наступний крок із попереднім повідомленням.","V návaznosti na + accusative ties the next step to earlier communication."),
("Namísto [unáhleného] rozhodnutí navrhujeme nejprve {v}.","Вместо поспешного решения предлагаем сначала {v}.","Замість поспішного рішення пропонуємо спочатку {v}.","Instead of a hasty decision, we propose first taking this step: {v}.","unáhlené/unáhleným","Namísto + druhý pád uvozuje alternativu; shoda přídavného jména s rozhodnutí ve druhém pádě.","Namísto + родительный вводит альтернативу; прилагательное согласуется с rozhodnutí.","Namísto + родовий вводить альтернативу; прикметник узгоджується з rozhodnutí.","Namísto + genitive introduces an alternative; the adjective agrees with rozhodnutí."),
("Za účelem [zlepšení] výsledku doporučujeme {v}.","Чтобы улучшить результат, рекомендуем {v}.","З метою поліпшення результату рекомендуємо {v}.","To improve the result, we recommend taking this step: {v}.","zlepšeních/zlepšením","Za účelem + druhý pád je formální účelová vazba; jednodušší alternativa je abychom zlepšili výsledek.","Za účelem + родительный — формальная целевая конструкция; проще abychom zlepšili výsledek.","Za účelem + родовий — формальний зворот мети; простіше abychom zlepšili výsledek.","Za účelem + genitive is a formal purpose construction; a plainer alternative is abychom zlepšili výsledek.")
]}
suffix={
"beginner":("slovesa a každodenní věty","глаголы и повседневные фразы","дієслова й повсякденні речення","verbs and everyday sentences"),
"advanced":("souvětí a vyjadřování záměru","сложные предложения и намерения","складні речення й наміри","clauses and intentions"),
"profi":("přesnost a formální styl","точность и формальный стиль","точність і формальний стиль","precision and formal register")}
intro=("Pět různých konstrukcí v jednom praktickém tématu. Nejprve si přečti české věty a porovnej tvar s osobou, významem a pádem. V jednotlivých cvičeních doplň právě procvičovaný tvar (jiné přirozené formulace mohou existovat).",
"Пять конструкций в одной практической теме. Прочитай чешские фразы и сравни форму с лицом, значением и падежом. В упражнениях вставь именно изучаемую форму (возможны и другие естественные варианты).",
"П'ять конструкцій в одній практичній темі. Прочитай чеські речення й зістав форму з особою, значенням і відмінком. У вправах встав саме форму, яку тренуєш (можливі й інші природні варіанти).",
"Five constructions in one practical context. Read the Czech sentences and compare each form with the person, meaning and case. Enter the specific form being practised; other natural formulations may exist.")
outro=("Na závěr vyměň jedno sloveso za jiné a vytvoř dvě vlastní věty. Zkus je říct nahlas a potom zapsat.",
"В конце замени один глагол другим и составь две свои фразы. Произнеси их вслух и затем запиши.",
"Наприкінці заміни одне дієслово іншим і склади два власні речення. Вимов їх уголос, а потім запиши.",
"Finally, replace a verb with another one and make two sentences of your own. Say them aloud, then write them down.")
blocks=P.Path("scripts/curriculum32.txt").read_text().strip().split("\n\n")
assert len(blocks)==30,len(blocks)
new=[]
for track,pt in patterns.items():
 existing=[dt.datetime.fromisoformat(x["publishAt"]).date() for x in old if x["track"]==track and x.get("publishAt")]
 start=max(existing)+dt.timedelta(days=1)
 for i,block in enumerate(blocks):
  lines=block.splitlines();names=lines[0].split("|");phrases=[x.split("|") for x in lines[1:]]
  assert len(names)==4 and len(phrases)==5 and all(len(x)==4 for x in phrases)
  examples=[];fills=[];choices=[];rules=[[] for j in range(4)]
  vocab=[]
  for j,words in enumerate(phrases):
   pattern=pt[(i+j)%len(pt)]
   cs,ru,uk,en,wrong,*explanations=pattern
   cs=cs.format(v=words[0]); answer=re.search(r"\[(.*?)\]",cs).group(1)
   full=cs.replace("[","").replace("]","")
   trans=[ru.format(v=words[1]),uk.format(v=words[2]),en.format(v=words[3])]
   examples.append([full,*trans]);vocab.append(words)
   gap=re.sub(r"\[.*?\]","___",cs)
   options=[answer,*wrong.split("/")];assert len(set(options))==3
   exp=dict(zip(["explanationCs","explanationRu","explanationUk","explanationEn"],explanations))
   for k,x in enumerate(explanations):rules[k].append(f"{j+1}. {x}")
   common=dict(prompt=gap,promptEn=gap,hintEn=trans[2],answers=[answer],**exp)
   fills.append(dict(type="fill",options=[],**common)); shift=(i+j)%3
   choices.append(dict(type="choice",options=options[shift:]+options[:shift],**common))
  texts=[intro[k]+"\n\n"+"\n".join(rules[k])+"\n\n"+outro[k] for k in range(4)]
  titles=[n+": "+s for n,s in zip(names,suffix[track])]
  new.append(dict(id=f"v32-{track}-{i+1:02d}",track=track,**dict(zip(["title","titleRu","titleUk","titleEn"],titles)),**dict(zip(["textCs","textRu","textUk","textEn"],texts)),examples=examples,vocabulary=vocab,questions=fills+choices,published=True,publishAt=dt.datetime.combine(start+dt.timedelta(days=i),dt.time(6),ZoneInfo("Europe/Prague")).isoformat()))
assert len(new)==90 and len({l["id"] for l in new})==90
for track in patterns:
 (BASE/f"lessons32-{track}.json").write_text(json.dumps([l for l in new if l["track"]==track],ensure_ascii=False,separators=(",",":"))+"\n")
print(len(new),"lessons;",sum(len(l["questions"]) for l in new),"questions")
