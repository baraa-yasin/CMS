"""Build the capstone PDF from docs/DOCUMENTATION.md. Requires reportlab."""
from pathlib import Path
from html import escape
from io import BytesIO
import re
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, LongTable, Table, TableStyle, Flowable, Image
from PIL import Image as PillowImage

ROOT = Path(__file__).resolve().parents[1]
BLUE = colors.HexColor('#173B58')
TEAL = colors.HexColor('#087E83')
INK = colors.HexColor('#243748')
PALE = colors.HexColor('#EAF2F4')
styles = getSampleStyleSheet()
styles.add(ParagraphStyle('BodyCap', fontName='Helvetica', fontSize=9.5, leading=14, textColor=INK, spaceAfter=7))
styles.add(ParagraphStyle('HeadCap', fontName='Helvetica-Bold', fontSize=16, leading=20, textColor=BLUE, spaceBefore=14, spaceAfter=8, keepWithNext=True))
styles.add(ParagraphStyle('SubCap', fontName='Helvetica-Bold', fontSize=11, leading=15, textColor=TEAL, spaceBefore=9, spaceAfter=5, keepWithNext=True))
styles.add(ParagraphStyle('CellCap', fontName='Helvetica', fontSize=8, leading=11, textColor=INK))
styles.add(ParagraphStyle('CodeCap', fontName='Courier', fontSize=7.5, leading=10, textColor=INK, backColor=PALE, spaceAfter=8))

def inline(s):
    s = escape(s.strip())
    s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
    s = re.sub(r'`([^`]+)`', r'<font name="Courier">\1</font>', s)
    s = re.sub(r'(?<!\*)\*([^*]+)\*(?!\*)', r'<i>\1</i>', s)
    return s

class Diagram(Flowable):
    def __init__(self, kind):
        super().__init__()
        self.kind, self.width, self.height = kind, 470, 150

    def draw(self):
        c = self.canv
        if self.kind == 'architecture':
            labels = ['Browser', 'Next.js', 'Laravel API', 'MySQL / MariaDB']
            for i, label in enumerate(labels):
                x = 4 + i * 118
                c.setFillColor(PALE); c.roundRect(x, 62, 105, 42, 6, fill=1, stroke=0)
                c.setFillColor(BLUE); c.setFont('Helvetica-Bold', 9); c.drawCentredString(x+52, 79, label)
                if i < 3:
                    c.setStrokeColor(TEAL); c.line(x+105, 83, x+117, 83)
            c.setFillColor(TEAL); c.drawString(241, 32, 'Laravel also calls the AI provider')
        elif self.kind == 'erd':
            rows = [('Users', 'Courses, Posts, Media', 'ownership'),
                    ('Categories', 'Courses, Posts', 'classification'),
                    ('Media', 'Courses, Posts', 'cover images'),
                    ('Courses', 'Inquiries', 'course enquiries')]
            for r, (left, right, label) in enumerate(rows):
                y = 120-r*33
                for x, w, name in [(8, 125, left), (285, 177, right)]:
                    c.setFillColor(PALE); c.roundRect(x, y, w, 25, 4, fill=1, stroke=0)
                    c.setFillColor(BLUE); c.setFont('Helvetica-Bold', 9); c.drawCentredString(x+w/2, y+8, name)
                c.setStrokeColor(TEAL); c.line(133, y+12, 285, y+12)
                c.setFillColor(TEAL); c.setFont('Helvetica', 8); c.drawCentredString(209, y+16, '1 : many')
        else:
            for i, label in enumerate(['Editor request', 'Laravel + AI', 'Preview / edit', 'Approve / save']):
                x = 4+i*118
                c.setFillColor(PALE); c.roundRect(x, 62, 105, 42, 6, fill=1, stroke=0)
                c.setFillColor(BLUE); c.setFont('Helvetica-Bold', 9); c.drawCentredString(x+52, 79, label)

class Wireframes(Flowable):
    def __init__(self):
        super().__init__(); self.width, self.height = 470, 236
    def draw(self):
        c = self.canv
        for i, title in enumerate(['Public home', 'Course catalogue', 'CMS editor']):
            x = i*156+3
            c.setStrokeColor(BLUE); c.roundRect(x, 20, 147, 199, 5, fill=0, stroke=1)
            c.setFillColor(PALE); c.rect(x+5, 192, 137, 20, fill=1, stroke=0)
            c.setFillColor(BLUE); c.setFont('Helvetica-Bold', 8); c.drawString(x+10, 199, 'Navigation')
            blocks = [[('Hero + CTA', 56), ('Featured courses', 45), ('Latest articles', 42)],
                      [('Search / filters', 27), ('Course results', 62), ('Pagination', 24)],
                      [('Title / fields', 46), ('AI suggestion', 49), ('Save / publish', 25)]][i]
            y = 184
            for label, h in blocks:
                y -= h
                c.setFillColor(PALE); c.rect(x+8, y, 131, h-5, fill=1, stroke=0)
                c.setFillColor(TEAL); c.drawString(x+13, y+max(7, h//2-3), label)
            c.setFillColor(BLUE); c.drawCentredString(x+73, 5, title)

def footer(c, doc):
    c.setStrokeColor(PALE); c.line(18*mm, 15*mm, 192*mm, 15*mm)
    c.setFont('Helvetica', 8); c.setFillColor(BLUE)
    c.drawString(18*mm, 10*mm, 'Horizon Academy CMS | Capstone documentation')
    c.drawRightString(192*mm, 10*mm, str(doc.page))

def main():
    out = ROOT / 'docs' / 'Horizon-Academy-Capstone.pdf'
    doc = SimpleDocTemplate(str(out), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=19*mm, bottomMargin=23*mm)
    story = [Spacer(1, 45*mm), Paragraph('Horizon Academy CMS', styles['Title']),
             Paragraph('Full Stack Web Development | Final Capstone', styles['SubCap']),
             Spacer(1, 8*mm), Paragraph('Project documentation and local demonstration guide', styles['BodyCap']), PageBreak()]
    lines = (ROOT / 'docs' / 'DOCUMENTATION.md').read_text(encoding='utf-8-sig').splitlines()
    i = 0
    while i < len(lines):
        line = lines[i].strip(); i += 1
        if not line: continue
        if line.startswith('```'):
            block = []
            while i < len(lines) and not lines[i].strip().startswith('```'):
                block.append(lines[i]); i += 1
            i += 1
            if line == '```mermaid':
                content = '\n'.join(block)
                kind = 'erd' if 'erDiagram' in content else 'architecture' if 'flowchart' in content else 'ai'
                story.append(Diagram(kind))
            else:
                story.append(Paragraph('<br/>'.join(escape(v).replace(' ', '&nbsp;') for v in block), styles['CodeCap']))
        elif line.startswith('|'):
            rows = [line]
            while i < len(lines) and lines[i].strip().startswith('|'):
                rows.append(lines[i].strip()); i += 1
            data = []
            for row in rows:
                cells = re.split(r'(?<!\\)\|', row.strip('|'))
                if all(re.fullmatch(r'[\s:\-]+', x) for x in cells): continue
                data.append([Paragraph(inline(x.replace('\\|', '|')), styles['CellCap']) for x in cells])
            if data:
                n = max(map(len, data)); width = 490 / n
                for row in data:
                    row.extend([Paragraph('', styles['CellCap'])] * (n-len(row)))
                table = LongTable(data, colWidths=[width]*n, repeatRows=1, hAlign='LEFT')
                table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),PALE), ('VALIGN',(0,0),(-1,-1),'TOP'),
                    ('GRID',(0,0),(-1,-1),0.35,colors.HexColor('#C8D7DB')), ('LEFTPADDING',(0,0),(-1,-1),6),
                    ('RIGHTPADDING',(0,0),(-1,-1),6), ('TOPPADDING',(0,0),(-1,-1),5), ('BOTTOMPADDING',(0,0),(-1,-1),5)]))
                story.extend([table, Spacer(1, 8)])
        elif line.startswith('#'):
            story.append(Paragraph(inline(line.lstrip('# ')), styles['HeadCap' if line.startswith('## ') else 'SubCap']))
        elif line == '---': continue
        else:
            bullet = line.startswith(('- ', '* '))
            story.append(Paragraph(('&#8226; ' if bullet else '') + inline(line[2:] if bullet else line), styles['BodyCap']))
    story.extend([PageBreak(), Paragraph('Interface wireframes', styles['HeadCap']),
                  Paragraph('Conceptual layouts for the public site and content editor.', styles['BodyCap']), Wireframes()])
    screenshots = ROOT / 'docs' / 'screenshots'
    def preview(name, max_width=470, max_height=280):
        with PillowImage.open(screenshots / name) as source:
            crop = source.crop((0, 0, source.width, min(source.height, 900)))
            buf = BytesIO(); crop.save(buf, format='PNG'); buf.seek(0)
            scale = min(max_width/crop.width, max_height/crop.height)
            return Image(buf, width=crop.width*scale, height=crop.height*scale)
    if (screenshots / 'home-1280.png').exists():
        story.extend([PageBreak(), Paragraph('Local demonstration screenshots', styles['HeadCap']),
                      Paragraph('Public home, desktop', styles['SubCap']), preview('home-1280.png'),
                      Paragraph('Administration dashboard', styles['SubCap']), preview('dashboard-1280.png')])
        story.extend([PageBreak(), Paragraph('Responsive layouts', styles['HeadCap']),
                      Table([[Paragraph('Home at 360 px', styles['SubCap']), Paragraph('Home at 768 px', styles['SubCap'])],
                             [preview('home-360.png', 180, 480), preview('home-768.png', 260, 480)]],
                            colWidths=[200, 285], style=[('VALIGN', (0,0), (-1,-1), 'TOP')])])
    doc.build(story, onFirstPage=footer, onLaterPages=footer)
    print(out)

if __name__ == '__main__': main()
