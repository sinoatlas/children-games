"""Build the optional one-page Chinese parent guide from its editable Markdown."""
from argparse import ArgumentParser
from html import escape
from pathlib import Path
import re

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


GAME = Path(__file__).resolve().parents[1]
BLUE = colors.HexColor('#265876')
INK = colors.HexColor('#274455')
MUTED = colors.HexColor('#607987')
PALE = colors.HexColor('#edf7fb')
LILAC = colors.HexColor('#f3f0fa')


def inline(text):
    value = escape(text)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', value)


def build(font, output):
    if not font.is_file():
        raise SystemExit('Chinese font not found; use --font PATH: ' + str(font))
    pdfmetrics.registerFont(TTFont('Guide', str(font)))
    pdfmetrics.registerFontFamily('Guide', normal='Guide', bold='Guide', italic='Guide', boldItalic='Guide')
    styles = {
        'title': ParagraphStyle('title', fontName='Guide', fontSize=25, leading=32, textColor=BLUE, spaceAfter=8),
        'meta': ParagraphStyle('meta', fontName='Guide', fontSize=11, leading=17, textColor=MUTED, spaceAfter=7),
        'url': ParagraphStyle('url', fontName='Guide', fontSize=12, leading=18, textColor=BLUE, spaceAfter=8),
        'quote': ParagraphStyle('quote', fontName='Guide', fontSize=10, leading=16, textColor=MUTED, spaceAfter=10, wordWrap='CJK'),
        'heading': ParagraphStyle('heading', fontName='Guide', fontSize=13, leading=19, textColor=BLUE, spaceBefore=11, spaceAfter=7),
        'body': ParagraphStyle('body', fontName='Guide', fontSize=11, leading=17, textColor=INK, spaceAfter=6, wordWrap='CJK'),
        'card': ParagraphStyle('card', fontName='Guide', fontSize=10.5, leading=16, textColor=INK, wordWrap='CJK'),
    }
    source = (GAME / 'editable/操作说明.md').read_text(encoding='utf-8')
    story = []
    cards = []
    footer = ''
    column_width = (A4[0] - 82 - 10) / 2

    def flush_cards():
        if not cards:
            return
        for offset in range(0, len(cards), 2):
            row = cards[offset:offset + 2]
            row += [''] * (2 - len(row))
            table = Table([[row[0], '', row[1]]], colWidths=[column_width, 10, column_width])
            table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (0, 0), PALE), ('BACKGROUND', (2, 0), (2, 0), LILAC),
                ('VALIGN', (0, 0), (-1, -1), 'TOP'),
                ('LEFTPADDING', (0, 0), (-1, -1), 10), ('RIGHTPADDING', (0, 0), (-1, -1), 10),
                ('TOPPADDING', (0, 0), (-1, -1), 9), ('BOTTOMPADDING', (0, 0), (-1, -1), 9),
            ]))
            story.extend([table, Spacer(1, 7)])
        cards.clear()

    for raw in source.splitlines():
        line = raw.strip()
        if not line:
            continue
        if not line.startswith('- '):
            flush_cards()
        if line.startswith('# '):
            story.append(Paragraph(inline(line[2:]), styles['title']))
        elif line.startswith('> '):
            story.append(Paragraph(inline(line[2:]), styles['meta']))
        elif line.startswith('网址：'):
            url = line.split('：', 1)[1]
            story.append(Paragraph('打开衣橱：<link href="' + escape(url) + '">' + escape(url) + '</link>', styles['url']))
        elif line.startswith('开场字幕：'):
            story.append(Paragraph(inline(line), styles['quote']))
        elif line.startswith('## '):
            story.append(Paragraph(inline(line[3:]), styles['heading']))
        elif line.startswith('- '):
            title, body = line[2:].split('：', 1)
            cards.append(Paragraph(inline(title) + '<br/>' + inline(body), styles['card']))
        elif line.startswith('版本'):
            footer = line
        else:
            story.append(Paragraph(inline(line), styles['body']))
    flush_cards()

    def decorate(page, document):
        page.saveState()
        page.setFillColor(colors.HexColor('#8ac9df'))
        page.roundRect(41, A4[1] - 30, 52, 4, 2, fill=1, stroke=0)
        page.setStrokeColor(colors.HexColor('#d5e8ef'))
        page.line(41, 47, A4[0] - 41, 47)
        page.setFont('Guide', 8)
        page.setFillColor(MUTED)
        page.drawString(41, 33, footer)
        page.drawRightString(A4[0] - 41, 33, '1 / 1')
        page.restoreState()

    output.parent.mkdir(parents=True, exist_ok=True)
    document = SimpleDocTemplate(str(output), pagesize=A4, leftMargin=41, rightMargin=41,
                                 topMargin=42, bottomMargin=62,
                                 title='艾莎的冰雪衣橱 - 家长操作说明', author='儿童游戏资料库')
    document.build(story, onFirstPage=decorate, onLaterPages=decorate)
    from pypdf import PdfReader
    pages = PdfReader(output).pages
    if len(pages) != 1:
        raise SystemExit(f'Parent guide must remain one page; got {len(pages)}')
    print('Built one-page parent guide: ' + str(output))


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--font', type=Path, default=Path('C:/Windows/Fonts/simhei.ttf'))
    parser.add_argument('--output', type=Path, default=GAME / 'printable/家长操作说明.pdf')
    args = parser.parse_args()
    build(args.font, args.output)
