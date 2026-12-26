import json,pathlib,os
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from PIL import Image
p=pathlib.Path('apps/web/public')
lessons=json.loads((p/'lessons.json').read_text())
pdfmetrics.registerFont(TTFont('D','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DB','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
logo=ImageReader(Image.open(p/'logo.webp').convert('RGB'))
W,H=A4
for lang in (['en'] if os.getenv('CZECHLY_PDF_EN') else ['ru','uk']):
 for track in (['practice24'] if os.getenv('CZECHLY_PDF24') else ['beginner','advanced']):
  suffix=lang.capitalize()
  file=p/'pdf'/f'czechly-{track}-{lang}.pdf'
  c=canvas.Canvas(str(file),pagesize=A4)
  c.setTitle('Czechly — '+track+' '+lang)
  page=0
  def header(title,sub):
   global page
   page+=1
   c.setFillColor(HexColor('#0a1a3f')); c.rect(0,H-90,W,90,fill=1,stroke=0)
   c.drawImage(logo,38,H-76,58,58,mask='auto')
   c.setFillColor(HexColor('#ffffff'));c.setFont('DB',20);c.drawString(112,H-38,'Czechly')
   c.setFont('D',11);c.drawString(112,H-57,sub)
   c.setFillColor(HexColor('#e30f1e'));c.rect(0,H-94,W,4,fill=1,stroke=0)
   c.setFillColor(HexColor('#0a1a3f'));c.setFont('DB',16);c.drawString(40,H-122,title)
   c.setFont('D',9);c.drawString(40,25,'Czechly  •  Čeština každý den');c.drawRightString(W-40,25,str(page))
  def lines(txt,y,size=10,font='D',leading=15):
   c.setFont(font,size);c.setFillColor(HexColor('#0a1a3f'))
   for paragraph in txt.split('\n'):
    line=''
    for word in paragraph.split():
     if pdfmetrics.stringWidth((line+' '+word).strip(),font,size)>W-80:
      c.drawString(40,y,line);y-=leading;line=word
     else:line=(line+' '+word).strip()
    if line:c.drawString(40,y,line);y-=leading
   return y
  for l in [x for x in lessons if (x['id'] in ['questions-daily','shopping','appointments','false-friends'] if track=='practice24' else x['track']==track and x['id'] not in ['questions-daily','shopping','appointments','false-friends'])]:
   header(l['title'+suffix], {'ru':'Рабочий лист','uk':'Робочий аркуш','en':'Worksheet'}[lang])
   y=lines(l['text'+suffix].split('\n\n')[0],H-151)
   y-=8
   for ex in l['examples']: y=lines(ex[0]+'  /  '+ex[{'ru':1,'uk':2,'en':3}[lang]],y,10);y-=3
   y-=10
   for i,q in enumerate(l['questions']):
    y=lines(f"{i+1}. {q.get('promptEn',q['prompt']) if lang=='en' else q['prompt']}",y,10,'DB',14)
    if lang=='en': y=lines(q['hintEn'],y,9,leading=12)
    if q['options']: y=lines('  /  '.join(q['options']),y,9,leading=13)
    c.setStrokeColor(HexColor('#b5c5dd'));c.line(40,y-5,W-40,y-5);y-=22
   assert y>38,(l['id'],y)
   c.showPage()
   header(l['title'+suffix], {'ru':'Ответы и объяснения','uk':'Відповіді та пояснення','en':'Answers and explanations'}[lang])
   y=H-151
   for i,q in enumerate(l['questions']):
    y=lines(f"{i+1}. "+' / '.join(q['answers']),y,11,'DB')
    y=lines(q['explanation'+suffix],y,9,leading=12)-9
   assert y>38,(l['id'],y)
   c.showPage()
  c.save()
  print(file,page)
