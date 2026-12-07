"""Build the editable software paper from the same HTML and figures as the PDF.

    python -m pip install ".[docs]"
    python scripts/render-methods-docx.py
"""
from __future__ import annotations

from io import BytesIO
from pathlib import Path
from urllib.parse import urljoin

import pypdfium2 as pdfium
from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.opc.part import Part
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from lxml import etree, html
from reportlab.graphics import renderPDF
from svglib.svglib import svg2rlg

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs/paper/index.html"
OUTPUT = ROOT / "docs/preprints/TopicLLM_Software_Paper_2026-11-23.docx"
URL = "https://topicllm.dev/paper/"


def add_inline(p, node, *, bold=False, italic=False, code=False, sub=False):
    """Keep manuscript text, inline emphasis, subscripts and links editable."""
    def write(s):
        if s:
            r = p.add_run(s)
            if bold:
                r.bold = True
            if italic:
                r.italic = True
            if code:
                r.font.name, r.font.size = "Consolas", Pt(9)
            if sub:
                r.font.subscript = True

    write(node.text)
    for child in node:
        tag = child.tag
        if tag == "a":
            link = OxmlElement("w:hyperlink")
            link.set(qn("r:id"), p.part.relate_to(urljoin(URL, child.get("href")), RT.HYPERLINK, is_external=True))
            run = p.add_run(child.text_content())
            run.font.underline = True
            link.append(run._r)
            p._p.append(link)
        elif tag in {"i", "em", "b", "strong", "code", "sub"}:
            add_inline(p, child, bold=bold or tag in {"b", "strong"}, italic=italic or tag in {"i", "em"},
                       code=code or tag == "code", sub=sub or tag == "sub")
        else:
            raise ValueError(f"Unsupported manuscript inline tag: {tag}")
        write(child.tail)


def styles(document):
    specs = [
        ("Normal", "Times New Roman", 11, 0, 5),
        ("Title", "Arial", 21, 0, 7),
        ("Heading 1", "Arial", 14, 11, 4),
        ("Heading 2", "Arial", 11.5, 8, 3),
        ("Caption", "Arial", 9, 3, 7),
        ("Edition", "Arial", 9, 0, 5),
        ("Byline", "Arial", 10.5, 0, 11),
        ("Keywords", "Arial", 9, 3, 5),
        ("Manuscript reference", "Times New Roman", 10.5, 0, 4),
        ("Table entry", "Arial", 9, 2, 2),
    ]
    for name, font, size, before, after in specs:
        style = (document.styles[name] if name in document.styles else
                 document.styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH))
        style.base_style = document.styles["Normal"] if name != "Normal" else None
        style.font.name, style.font.size = font, Pt(size)
        style.font.bold, style.font.italic = name in {"Title", "Heading 1", "Heading 2"}, False
        style.font.color.rgb = RGBColor.from_string("182127" if name != "Edition" else "46545D")
        fmt = style.paragraph_format
        fmt.space_before, fmt.space_after = Pt(before), Pt(after)
        fmt.line_spacing = 1.12 if name == "Normal" else 1.05
        border = style.element.find("w:pPr/w:pBdr", style.element.nsmap)
        if border is not None:
            border.getparent().remove(border)
        if name == "Manuscript reference":
            fmt.left_indent, fmt.first_line_indent = Inches(.22), Inches(-.22)


def add_table(doc, el):
    caption = doc.add_paragraph(style="Caption")
    add_inline(caption, el.find("caption"))
    caption.paragraph_format.keep_with_next = True
    rows = el.xpath(".//tr")
    widths = ([2.50, 2.60, .65, .85] if rows[0][0].text_content().startswith("Theme kept")
              else [3.35, 1.15, 1.0, 1.1])
    table = doc.add_table(rows=0, cols=len(widths))
    table.autofit = False
    for col, size in zip(table.columns, widths, strict=True):
        col.width = Inches(size)
    for index, row in enumerate(rows):
        r = table.add_row()
        r._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
        if index == 0:
            r._tr.get_or_add_trPr().append(OxmlElement("w:tblHeader"))
        for node, cell, width in zip(row, r.cells, widths, strict=True):
            cell.width = Inches(width)
            p = cell.paragraphs[0]
            p.style = "Table entry"
            if "n" in (node.get("class") or "").split():
                p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            add_inline(p, node, bold=index == 0)
            if index == 0:
                shade = OxmlElement("w:shd")
                shade.set(qn("w:fill"), "E9EEF0")
                cell._tc.get_or_add_tcPr().append(shade)


def add_figure(doc, el):
    source = SOURCE.parent / el.find("img").get("src")
    drawing = svg2rlg(str(source))
    bitmap = BytesIO()
    with pdfium.PdfDocument(renderPDF.drawToString(drawing)) as pdf:
        pdf[0].render(scale=2.8).to_pil().save(bitmap, "PNG")
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next = True
    p.paragraph_format.space_after = Pt(0)
    width = min(6.6, 5.45 * drawing.width / drawing.height)
    image = p.add_run().add_picture(bitmap, width=Inches(width))
    image._inline.docPr.set("descr", etree.parse(str(source)).getroot().findtext("{*}desc"))
    # Office uses the source SVG. Other readers can display its print-resolution PNG.
    part = p.part
    svg = Part(part.package.next_partname("/word/media/figure%d.svg"), "image/svg+xml",
               source.read_bytes(), part.package)
    ext = OxmlElement("a:ext")
    ext.set("uri", "{96DAC541-7B7A-43D3-8B79-37D633B846F1}")
    vector = etree.SubElement(ext, "{http://schemas.microsoft.com/office/drawing/2016/SVG/main}svgBlip")
    vector.set(qn("r:embed"), part.relate_to(svg, RT.IMAGE))
    extensions = OxmlElement("a:extLst")
    extensions.append(ext)
    image._inline.graphic.graphicData.pic.blipFill.blip.append(extensions)
    add_inline(doc.add_paragraph(style="Caption"), el.find("figcaption"))


def main():
    src = html.fromstring(SOURCE.read_text(encoding="utf-8"))
    header = src.xpath('//header[@class="ph"]')[0]
    doc = Document()
    styles(doc)
    s = doc.sections[0]
    s.page_width, s.page_height = Inches(8.5), Inches(11)
    s.left_margin = s.right_margin = Inches(.95)
    s.top_margin = s.bottom_margin = Inches(.8)
    s.footer_distance = Inches(.38)
    footer = s.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    page = OxmlElement("w:fldSimple")
    page.set(qn("w:instr"), "PAGE")
    footer._p.append(page)
    doc.core_properties.title = header.find("h1").text_content()
    doc.core_properties.author = header.find('p[@class="byline"]').text.split("·")[0].strip()
    doc.core_properties.subject = "TopicLLM software paper"
    doc.core_properties.comments = ""
    # The bundled template carries 2013 timestamps unrelated to this manuscript.
    props = doc.core_properties._element
    for key in ("dcterms:created", "dcterms:modified"):
        timestamp = props.find(qn(key))
        if timestamp is not None:
            props.remove(timestamp)
    for style, el in [("Edition", header.find('p[@class="edition"]')), ("Title", header.find("h1")),
                      ("Byline", header.find('p[@class="byline"]'))]:
        add_inline(doc.add_paragraph(style=style), el)
    article = src.xpath("//article")[0]
    for el in article.xpath("./section/* | ./*[not(self::section)]"):
        if el.tag in {"h2", "h3", "p"}:
            style = {"h2": "Heading 1", "h3": "Heading 2"}.get(el.tag, "Normal")
            if el.get("class") == "small":
                style = "Keywords"
            add_inline(doc.add_paragraph(style=style), el)
        elif el.tag == "figure":
            add_figure(doc, el)
        elif el.tag == "table":
            add_table(doc, el)
        elif el.tag == "ol" and el.get("class") == "refs":
            for item in el.findall("li"):
                add_inline(doc.add_paragraph(style="Manuscript reference"), item)
        else:
            raise ValueError(f"Unsupported manuscript block: {el.tag}")
    doc.save(OUTPUT)
    print(f"Wrote {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
