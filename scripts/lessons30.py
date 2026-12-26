"""Append 38 original grammar and communication lessons; five worked examples, ten exercises."""
import json, pathlib, datetime, zoneinfo, re
p=pathlib.Path('apps/web/public/lessons.json')
data=[l for l in json.loads(p.read_text()) if not l['id'].startswith('v3-')]
source=pathlib.Path('scripts/curriculum30.txt').read_text().strip().split('\n\n')
for i,block in enumerate(source):
 lines=block.splitlines()
 track,id,cs,ru,uk,en=lines[0].split('|')
 rules=lines[1].split('|')
 assert len(rules)==4,(id,rules)
 examples=[]; questions=[]; fills=[]
 for line in lines[2:]:
  phrase,ru1,uk1,en1,wrong=line.split('|')
  answer=re.search(r'\[(.*?)\]',phrase).group(1)
  full=phrase.replace('[','').replace(']','')
  examples.append([full,ru1,uk1,en1])
  gap=re.sub(r'\[.*?\]','___',phrase)
  exp=dict(zip(['explanationCs','explanationRu','explanationUk','explanationEn'],[answer+' — '+r for r in rules]))
  fills.append(dict(type='fill',prompt=gap,promptEn=gap,hintEn=en1,options=[],answers=[answer],**exp))
  options=[answer,*wrong.split('/')]
  assert len(set(options))==len(options),(id,options)
  options=options[i%len(options):]+options[:i%len(options)]
  questions.append(dict(type='choice',prompt=gap,promptEn=gap,hintEn=en1,options=options,answers=[answer],**exp))
 assert len(examples)==5,id
 # Two distinct passes: free recall first, contrast with common errors second.
 labels=[
  'Pravidlo: '+rules[0]+'\n\nPřečti si pět vět a všimni si zvýrazněného gramatického jevu. Potom je zkus říct bez nápovědy. V testu nejdřív doplň tvar, pak jej porovnej s podobnými chybnými tvary. Nakonec změň osobu, čas nebo situaci a řekni dvě vlastní věty.',
  'Правило: '+rules[1]+'\n\nПрочитай пять примеров, обрати внимание на грамматическую форму. Сначала произнеси их без подсказки, затем дополни пропуски и сравни верную форму с похожими ошибочными. Измени лицо, время или ситуацию и составь две свои фразы.',
  'Правило: '+rules[2]+'\n\nПрочитай п’ять прикладів, зверни увагу на граматичну форму. Спочатку вимов їх без підказки, потім заповни пропуски й порівняй правильну форму з подібними помилковими. Зміни особу, час або ситуацію та склади два власні речення.',
  'Rule: '+rules[3]+'\n\nRead the five examples and notice the grammatical pattern. Say them without looking, complete the gaps and compare the correct form with similar incorrect forms. Change the person, time or situation and make two sentences of your own.'
 ]
 l=dict(id='v3-'+id,track=track,title=cs,titleRu=ru,titleUk=uk,titleEn=en,textCs=labels[0],textRu=labels[1],textUk=labels[2],textEn=labels[3],examples=examples,questions=fills+questions,published=True)
 data.append(l)
assert len(data)==60,len(data)
# Immediately release one new lesson in each track; then release one per remaining track each day.
tracks=['beginner','advanced','profi']
queues=[[l for l in data if l['id'].startswith('v3-') and l['track']==t] for t in tracks]
for q in queues:q.pop(0)
day=datetime.date(2026,12,27)
while any(queues):
 for q in queues:
  if q:
   l=q.pop(0)
   l['publishAt']=datetime.datetime.combine(day,datetime.time(6),zoneinfo.ZoneInfo('Europe/Prague')).isoformat()
 day+=datetime.timedelta(days=1)
assert all(sum(l['track']==t for l in data)==20 for t in tracks)
p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
