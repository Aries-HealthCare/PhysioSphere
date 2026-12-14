import os
import re
import zipfile
from xml.sax.saxutils import escape
from PIL import Image

FE_DOCS = "/Volumes/Personal/PhysioSphere-AHCI/PhysioSphere/docs"
OUT_DOCX_DIR = os.path.join(FE_DOCS, "exports/docx")
LOGO_PATH = os.path.join(FE_DOCS, "assets/physiosphere-logo.png")
os.makedirs(OUT_DOCX_DIR, exist_ok=True)

VOLUMES = [
    ("01", "01-platform-overview", "Volume-01-Platform-Overview", "Volume 01 — PhysioSphere Platform Overview"),
    ("02", "02-admin-handbook", "Volume-02-Admin-Dashboard-Handbook", "Volume 02 — Super Admin & Admin Dashboard Handbook"),
    ("03", "03-student-handbook", "Volume-03-Student-Portal-Handbook", "Volume 03 — Student Portal User Handbook"),
    ("04", "04-services-and-packages", "Volume-04-Services-Packages-Pricing", "Volume 04 — Services, Packages, Pricing & Promotions"),
    ("05", "05-mock-tests-and-exams", "Volume-05-Mock-Tests-Examinations", "Volume 05 — Mock Tests, Examination & Learning Management"),
    ("06", "06-leads-and-crm", "Volume-06-Leads-CRM-Pathways", "Volume 06 — Lead Management, Student CRM & Pathways"),
    ("07", "07-finance", "Volume-07-Finance-Payments-Refunds", "Volume 07 — Finance, Payments, Invoices & Refunds"),
    ("08", "08-professors-and-mentorship", "Volume-08-Professors-Mentorship-Consultations", "Volume 08 — Professors, Mentorship & Consultations"),
    ("09", "09-technical-architecture", "Volume-09-Technical-Architecture-Security", "Volume 09 — Technical Architecture, Security & Integrations"),
    ("10", "10-sop-and-troubleshooting", "Volume-10-SOPs-Troubleshooting-FAQ", "Volume 10 — Standard Operating Procedures & Troubleshooting"),
    ("11", "11-testing-and-verification", "Volume-11-Testing-Verification-Report", "Volume 11 — System Testing & Functional Verification Report"),
    ("12", "12-quick-start", "Volume-12-Quick-Start-Guide", "Volume 12 — PhysioSphere 5-Minute Quick Start Guide"),
]

W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"
R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
WP_NS = "http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"
PIC_NS = "http://schemas.openxmlformats.org/drawingml/2006/picture"


def strip_md_inline(s: str) -> str:
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1", s)
    s = re.sub(r"`([^`]+)`", r"\1", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"\1", s)
    s = re.sub(r"\*([^*]+)\*", r"\1", s)
    return s.strip()


def make_run(text: str, bold=False, italic=False, color="182638", size_half_pt=20, font="Calibri"):
    b = "<w:b/>" if bold else ""
    i = "<w:i/>" if italic else ""
    c = f'<w:color w:val="{color}"/>' if color else ""
    sz = f'<w:sz w:val="{size_half_pt}"/><w:szCs w:val="{size_half_pt}"/>'
    return (
        f'<w:r><w:rPr><w:rFonts w:ascii="{font}" w:hAnsi="{font}"/>{b}{i}{c}{sz}</w:rPr>'
        f'<w:t xml:space="preserve">{escape(text)}</w:t></w:r>'
    )


def make_paragraph(text: str, style=None, space_before=80, space_after=100, border_bottom=None, shading=None):
    ppr = [f'<w:spacing w:before="{space_before}" w:after="{space_after}"/>']
    if style:
        ppr.append(f'<w:pStyle w:val="{style}"/>')
    if border_bottom:
        ppr.append(f'<w:pBdr><w:bottom w:val="single" w:sz="8" w:space="4" w:color="{border_bottom}"/></w:pBdr>')
    if shading:
        ppr.append(f'<w:shd w:val="clear" w:color="auto" w:fill="{shading}"/>')
    bold = style in ("Heading1", "Heading2", "Heading3", "Title")
    color = "142D4C" if style in ("Heading1", "Title") else ("1E406D" if style == "Heading2" else ("2E4057" if style == "Heading3" else "182638"))
    size = 36 if style == "Title" else (28 if style == "Heading1" else (24 if style == "Heading2" else (22 if style == "Heading3" else 20)))
    return f'<w:p><w:pPr>{"".join(ppr)}</w:pPr>{make_run(text, bold=bold, color=color, size_half_pt=size)}</w:p>'


def make_table(rows):
    if not rows:
        return ""
    ncols = max(len(r) for r in rows)
    col_w = max(1400, int(9200 / max(1, ncols)))
    grid = "".join(f'<w:gridCol w:w="{col_w}"/>' for _ in range(ncols))
    trs = []
    for ridx, row in enumerate(rows):
        if all(re.fullmatch(r"[:\-\s]+", c) for c in row):
            continue
        is_hdr = ridx == 0
        tcs = []
        for cidx in range(ncols):
            val = strip_md_inline(row[cidx]) if cidx < len(row) else ""
            fill = "142D4C" if is_hdr else ("F4F6FA" if ridx % 2 == 0 else "FFFFFF")
            txt_color = "FFFFFF" if is_hdr else "182638"
            tcs.append(
                f'<w:tc><w:tcPr><w:tcW w:w="{col_w}" w:type="dxa"/>'
                f'<w:shd w:val="clear" w:color="auto" w:fill="{fill}"/></w:tcPr>'
                f'<w:p><w:pPr><w:spacing w:before="40" w:after="40"/></w:pPr>'
                f'{make_run(val, bold=is_hdr, color=txt_color, size_half_pt=17)}</w:p></w:tc>'
            )
        trs.append(f'<w:tr>{"".join(tcs)}</w:tr>')
    return (
        f'<w:tbl><w:tblPr><w:tblW w:w="9200" w:type="dxa"/>'
        f'<w:tblBorders><w:top w:val="single" w:sz="4" w:color="CBD5E1"/>'
        f'<w:left w:val="single" w:sz="4" w:color="CBD5E1"/>'
        f'<w:bottom w:val="single" w:sz="4" w:color="CBD5E1"/>'
        f'<w:right w:val="single" w:sz="4" w:color="CBD5E1"/>'
        f'<w:insideH w:val="single" w:sz="4" w:color="E2E8F0"/>'
        f'<w:insideV w:val="single" w:sz="4" w:color="E2E8F0"/></w:tblBorders>'
        f'</w:tblPr><w:tblGrid>{grid}</w:tblGrid>{"".join(trs)}</w:tbl>'
    )


def make_image_paragraph(rid: str, doc_id: int, img_w_px: int, img_h_px: int, caption: str, max_w_emu=5700000):
    ratio = img_h_px / max(1, img_w_px)
    cx = min(max_w_emu, img_w_px * 9525)
    cy = int(cx * ratio)
    max_h_emu = 6800000
    if cy > max_h_emu:
        cy = max_h_emu
        cx = int(cy / max(0.01, ratio))
    xml = (
        f'<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="120" w:after="60"/></w:pPr>'
        f'<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">'
        f'<wp:extent cx="{cx}" cy="{cy}"/>'
        f'<wp:docPr id="{doc_id}" name="Picture {doc_id}"/>'
        f'<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr>'
        f'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
        f'<pic:pic><pic:nvPicPr><pic:cNvPr id="0" name="img{doc_id}.png"/><pic:cNvPicPr/></pic:nvPicPr>'
        f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
        f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
        f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
        f'</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>'
    )
    if caption:
        xml += (
            f'<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="20" w:after="140"/></w:pPr>'
            f'{make_run(caption, italic=True, color="66758A", size_half_pt=17)}</w:p>'
        )
    return xml


def build_docx_from_sections(out_path: str, doc_title: str, doc_id: str, sections: list):
    media_files = []  # (zip_name, abs_path, rid)
    media_by_path = {}
    rid_counter = 2  # rId1 reserved for styles, rId2+ for header/footer/images -> start images at rId3

    def register_img(abs_path):
        nonlocal rid_counter
        if not os.path.exists(abs_path):
            return None
        if abs_path in media_by_path:
            return media_by_path[abs_path]
        rid_counter += 1
        rid = f"rId{rid_counter}"
        idx = len(media_files) + 1
        zname = f"word/media/image{idx}.png"
        with Image.open(abs_path) as im:
            w, h = im.size
        media_files.append((zname, abs_path, rid, w, h))
        media_by_path[abs_path] = (rid, w, h)
        return (rid, w, h)

    # Cover Page
    body_xml = []
    logo_info = register_img(LOGO_PATH)
    if logo_info:
        body_xml.append(make_image_paragraph(logo_info[0], 1, logo_info[1], logo_info[2], "", max_w_emu=2800000))
    body_xml.append(make_paragraph("PHYSIOSPHERE · INTERNATIONAL PHYSIOTHERAPY CAREER PLATFORM", space_before=160, space_after=80))
    body_xml.append(make_paragraph(doc_title, style="Title", space_before=100, space_after=140, border_bottom="B89A58"))
    body_xml.append(make_paragraph("Complete Operational Handbook, User Reference & Technical Verification Documentation", space_before=40, space_after=240))
    body_xml.append(make_table([
        ["Document Property", "Verified Value"],
        ["Document Identifier", f"{doc_id} (Editable Word Version)"],
        ["Version & Date", "v1.0.0 · 2026-12-14"],
        ["Frontend Baseline", "PhysioSphere @ 105566fa073fa931919ba21d99d3a0704ce036bb"],
        ["Backend Baseline", "PhysioSphere-Backend @ cb4875dca78dca5d3f52012429249aaa6c56be73"],
        ["Certification Status", "66/66 Vitest Suites Passed (173/173 Tests) + Live Chromium Audit"],
        ["Classification", "Confidential — Internal Operational & Stakeholder Reference"],
    ]))
    body_xml.append('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')

    doc_pr_id = 10
    for sec_title, md_text, base_dir in sections:
        if len(sections) > 1:
            body_xml.append(make_paragraph(sec_title, style="Heading1", border_bottom="B89A58", shading="F4F6FA"))
        lines = md_text.splitlines()
        in_code = False
        code_buf = []
        in_table = False
        table_rows = []
        for line in lines:
            if line.startswith("```"):
                if not in_code:
                    if in_table:
                        body_xml.append(make_table(table_rows))
                        in_table, table_rows = False, []
                    in_code, code_buf = True, []
                else:
                    body_xml.append(make_paragraph("\n".join(code_buf), shading="EEF2F7", space_before=60, space_after=100))
                    in_code = False
                continue
            if in_code:
                code_buf.append(line)
                continue

            img_m = re.match(r"^\s*!\[([^\]]*)\]\(([^)]+)\)\s*$", line)
            if img_m:
                if in_table:
                    body_xml.append(make_table(table_rows))
                    in_table, table_rows = False, []
                abs_img = os.path.normpath(os.path.join(base_dir, img_m.group(2)))
                info = register_img(abs_img)
                if info:
                    doc_pr_id += 1
                    body_xml.append(make_image_paragraph(info[0], doc_pr_id, info[1], info[2], img_m.group(1)))
                continue

            if line.strip().startswith("|") and line.strip().endswith("|"):
                in_table = True
                table_rows.append([c.strip() for c in line.strip()[1:-1].split("|")])
                continue
            elif in_table:
                body_xml.append(make_table(table_rows))
                in_table, table_rows = False, []

            hm = re.match(r"^(#{1,4})\s+(.+)$", line)
            if hm:
                lvl = min(3, len(hm.group(1)))
                body_xml.append(make_paragraph(strip_md_inline(hm.group(2)), style=f"Heading{lvl}"))
                continue

            if line.strip() == "---":
                continue

            if not line.strip():
                continue

            clean = strip_md_inline(line)
            if line.lstrip().startswith(("- ", "* ")):
                body_xml.append(make_paragraph("• " + clean.lstrip("-* ").strip(), space_before=30, space_after=40))
            else:
                body_xml.append(make_paragraph(clean, space_before=40, space_after=80))

        if in_table:
            body_xml.append(make_table(table_rows))
        if len(sections) > 1:
            body_xml.append('<w:p><w:r><w:br w:type="page"/></w:r></w:p>')

    document_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<w:document xmlns:w="{W_NS}" xmlns:r="{R_NS}" xmlns:wp="{WP_NS}" xmlns:a="{A_NS}" xmlns:pic="{PIC_NS}">'
        f'<w:body>{"".join(body_xml)}'
        '<w:sectPr><w:headerReference w:type="default" r:id="rId2"/>'
        '<w:pgSz w:w="11906" w:h="16838"/>'
        '<w:pgMar w:top="1080" w:right="960" w:bottom="1080" w:left="960" w:header="500" w:footer="500" w:gutter="0"/>'
        '</w:sectPr></w:body></w:document>'
    )

    header_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<w:hdr xmlns:w="{W_NS}"><w:p><w:pPr><w:jc w:val="right"/></w:pPr>'
        f'{make_run(f"PHYSIOSPHERE · {doc_id} · Version 1.0.0", color="66758A", size_half_pt=16)}</w:p></w:hdr>'
    )

    styles_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        f'<w:styles xmlns:w="{W_NS}">'
        '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>'
        '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/></w:style>'
        '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/></w:style>'
        '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/></w:style>'
        '<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/></w:style>'
        '</w:styles>'
    )

    rels = [
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>',
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>',
    ]
    for zname, _, rid, _, _ in media_files:
        target = zname.replace("word/", "")
        rels.append(f'<Relationship Id="{rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="{target}"/>')

    doc_rels_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'{"".join(rels)}</Relationships>'
    )

    root_rels_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
        '</Relationships>'
    )

    content_types_xml = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Default Extension="png" ContentType="image/png"/>'
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
        '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>'
        '</Types>'
    )

    with zipfile.ZipFile(out_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("[Content_Types].xml", content_types_xml)
        zf.writestr("_rels/.rels", root_rels_xml)
        zf.writestr("word/_rels/document.xml.rels", doc_rels_xml)
        zf.writestr("word/styles.xml", styles_xml)
        zf.writestr("word/header1.xml", header_xml)
        zf.writestr("word/document.xml", document_xml)
        for zname, abs_path, _, _, _ in media_files:
            zf.write(abs_path, zname)


master_sections = []
for num, folder, slug, title in VOLUMES:
    bdir = os.path.join(FE_DOCS, folder)
    with open(os.path.join(bdir, "README.md"), encoding="utf-8") as f:
        md = f.read()
    out_file = os.path.join(OUT_DOCX_DIR, f"{slug}.docx")
    build_docx_from_sections(out_file, title, f"PS-HB-VOL{num}", [(title, md, bdir)])
    master_sections.append((title, md, bdir))
    print(f"DOCX OK: {slug}.docx ({round(os.path.getsize(out_file)/1024)} KB)")

master_out = os.path.join(OUT_DOCX_DIR, "PhysioSphere-Master-Operational-Handbook-v1.0.docx")
build_docx_from_sections(master_out, "PHYSIOSPHERE — Complete Master Operational Handbook", "PS-HB-MASTER-v1.0", master_sections)
print(f"MASTER DOCX OK: {round(os.path.getsize(master_out)/1024)} KB")
