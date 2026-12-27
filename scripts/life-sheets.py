"""Generate eight A4 worksheets from the published conversations. Run at repository root."""
import json, subprocess
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit
from PIL import Image

public=Path("apps/web/public")
topics,scenes=json.loads(subprocess.check_output(['node','-e',"require('./scenes.js'); console.log(JSON.stringify([Life51,Scenes51]))"]))
rows={s[0]:s[3] for s in scenes}
font=Path('/usr/share/fonts/truetype/dejavu')
for name,f in [('book','DejaVuSans'),('bold','DejaVuSans-Bold')]:
    fm.registerFont(TTFont(name,str(font/(f+'.ttf'))))
logo=ImageReader(Image.open(public/'icon-192.png'))
ink='#0B2149'
blue='#064CBE'
gray='#445A79'
pale='#F0F5FE'
width,height=A4
def box(x,y,w,h,color,r=0):
    c.setFillColor(HexColor(color))
    c.roundRect(x,height-y-h,w,h,r,fill=1,stroke=0)
def text(x,y,s,size=11,weight='book',color=ink,maxw=None):
    if maxw is None: maxw=width-35-x
    while fm.stringWidth(s,weight,size)>maxw: size-=0.2
    assert size>=8.4,(s,size)
    c.setFillColor(HexColor(color))
    c.setFont(weight,size)
    c.drawString(x,height-y,s)
for index,topic in enumerate(topics,1):
    out=public/'pdf'/('czechly-life-'+topic['key']+'.pdf')
    c=canvas.Canvas(str(out),pagesize=A4,invariant=1)
    c.setTitle('Czechly · '+topic['name'][0])
    c.setAuthor("Czechly")
    box(0,0,width,111,ink)
    box(0,108,width,3,'#ec2341')
    text(36,31,'CZECHLY     /     ŽIVOT V ČESKU      •      %02d / 08'%index,10,'bold','#c9deff')
    text(36,68,topic['name'][0],25,'bold','#ffffff',417)
    text(36,90,'   ·   '.join(topic['name'][j] for j in [2,1,3]),10,'book','#ffffff',410)
    c.drawImage(logo,width-112,height-89,69,69,mask='auto')
    text(36,142,'01    Slovíčka',15,'bold')
    for x,label in zip([46,158,301,438],['ČESKY','УКРАЇНСЬКОЮ','ПО-РУССКИ','ENGLISH']):
        text(x,169,label,9,'bold',blue)
    for i,w in enumerate(topic['words']):
        y=177+29*i
        if i%2==0: box(36,y,width-72,29,pale,5)
        for j,(x,m) in enumerate([(46,106),(158,137),(301,131),(438,113)]):
            text(x,y+19,w[[0,2,1,3][j]],10,'book' if j else 'bold',ink,m)
    box(36,278,width-72,78,pale,10)
    box(36,284,3,66,blue,1)
    for j in [0,3]:
        lines=simpleSplit(topic['note'][j],'book',10,490)
        assert len(lines)<=2
        for line_no,s in enumerate(lines):
            text(48,296+(j==3)*34+line_no*13,s,10,'book',ink if not j else gray)
    text(36,389,'02    Doplň slova',15,'bold')
    items=[rows[x][0] for x in topic['ids'][:5]] if len(topic['ids'])>=5 else rows[topic['ids'][0]]
    answers=[r[2][0] for r in items]
    text(36,412,'Fill in the gaps   /   Встав пропущені слова   /   Вставь пропущенные слова',10,'book',gray)
    text(36,435,'     •     '.join(sorted(answers)),11,'bold',blue)
    for i,(prompt,model,*_) in enumerate(items):
        y=463+40*i
        text(36,y,str(i+1).zfill(2),10,'bold',blue)
        text(63,y,prompt,10,'bold')
        text(63,y+15,model.replace(answers[i],'________________'),11)
    text(36,681,'03    Napiš svou odpověď',15,'bold')
    text(36,703,rows[topic['ids'][0]][1][0]+'    /    Answer in your own words.',11)
    for y in [730,752]:box(36,y,width-72,0.65,'#9EB4D0')
    text(36,779,'Řešení    '+'    ·    '.join(str(i+1)+'. '+a for i,a in enumerate(answers)),9,'bold',gray)
    box(36,794,width-72,1,'#D6E4F6')
    text(36,816,'Czechly     /     czechly-sigma.vercel.app',9,'bold',blue)
    text(452,816,'Otevřít cvičení ↗',10,'bold',blue)
    c.linkURL('https://czechly-sigma.vercel.app/?lang=cs#life/'+topic['key'],(448,15,565,45))
    c.showPage()
    c.save()
