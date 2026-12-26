"""Generate multilingual starter worksheets only for currently available new lessons."""
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Image
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.pagesizes import A4
from xml.sax.saxutils import escape
import json,pathlib
from PIL import Image as PILImage
from io import BytesIO
root=pathlib.Path('apps/web/public')
pdfmetrics.registerFont(TTFont('Czechly','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('CzechlyBold','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
style=ParagraphStyle('normal',fontName='Czechly',fontSize=9.4,leading=13,textColor=HexColor('#14284e'),spaceAfter=5)
heading=ParagraphStyle('heading',parent=style,fontName='CzechlyBold',fontSize=18,leading=23,spaceAfter=10)
sub=ParagraphStyle('sub',parent=style,fontName='CzechlyBold',fontSize=11,leading=15,textColor=HexColor('#bd223f'),spaceBefore=6)
def par(s,sty=style):return Paragraph(escape(s).replace('\n','<br/>'),sty)
def footer(c,d):
 c.setFillColor(HexColor('#10264f'));c.rect(0,0,A4[0],26,fill=1,stroke=0)
 c.setFillColor(HexColor('#ffffff'));c.setFont('Czechly',9);c.drawString(35,9,'Czechly · czechly-cz.github.io/czechly/');c.drawRightString(A4[0]-35,9,str(d.page))
for l in json.loads((root/'lessons.json').read_text()):
 if not l['id'].startswith('v3-') or l.get('publishAt'):continue
 out=root/'pdf'/('czechly-'+l['id']+'.pdf')
 doc=SimpleDocTemplate(str(out),pagesize=A4,leftMargin=40,rightMargin=40,topMargin=30,bottomMargin=40)
 story=[]
 for n,(code,suffix,index,key) in enumerate([('CZ','Cs',0,'Řešení'),('RU','Ru',1,'Ответы'),('UK','Uk',2,'Відповіді'),('EN','En',3,'Answer key')]):
  logo=BytesIO();im=PILImage.open(root/'logo.webp').convert('RGB');im.thumbnail((180,180));im.save(logo,'PNG');logo.seek(0)
  story.extend([Image(logo,width=60,height=60,hAlign='LEFT'),par('Czechly · '+code+' · '+{'beginner':'A1–A2','advanced':'B1–B2','profi':'C1–C2'}[l['track']],sub),par(l.get('title'+suffix,l['title']),heading),par(l['text'+suffix]),par({'CZ':'Příklady','RU':'Примеры','UK':'Приклади','EN':'Examples'}[code],sub)])
  for ex in l['examples']:story.append(par(ex[0]+(' — '+ex[index] if index else '')))
  story.append(PageBreak())
  story.append(par(l.get('title'+suffix,l['title'])+' · '+{'CZ':'Cvičení','RU':'Задания','UK':'Завдання','EN':'Exercises'}[code],heading))
  for i,q in enumerate(l['questions']):
   story.append(par(str(i+1)+'. '+q['prompt']+('  ['+' / '.join(q['options'])+']' if q['options'] else '')))
   story.append(Spacer(1,5))
  story.extend([par(key,sub),par('  ·  '.join(str(i+1)+'. '+q['answers'][0] for i,q in enumerate(l['questions'])))])
  if n<3:story.append(PageBreak())
 doc.build(story,onFirstPage=footer,onLaterPages=footer)
 print(out)
