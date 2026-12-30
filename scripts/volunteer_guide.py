"""Build the volunteer handbook and its cover. See README for development dependencies."""

import contextlib
import functools
import io
import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

import pikepdf as Q
import pymupdf
from fontTools.ttLib import TTFont as TrueFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
DATA_FILE = ROOT / "src/data/roles.js"
FILE = PUBLIC / "aram-roles-2026-2027.pdf"
LOGO = str(PUBLIC / "field/logo.webp")
PHOTO = str(PUBLIC / "field/cohort.webp")
WHITE = "#FFFFFF"
LIGHT, MED, BOLD = "410", "550", "700"

# Use the same variable font, original brand artwork and photograph as the site.
for wt in (LIGHT, MED, BOLD):
    f = TrueFont(PUBLIC / "fonts/dm-sans.woff2", recalcTimestamp=False)
    f.flavor = None
    instantiateVariableFont(f, {"wght": int(wt)}, inplace=True)
    for record in f["name"].names:
        if record.nameID == 6:
            record.string = ("DMSans-" + wt).encode(record.getEncoding())
    b = io.BytesIO()
    f.save(b)
    b.seek(0)
    pdfmetrics.registerFont(TTFont(wt, b))
CHARSET = set(pdfmetrics.getFont(LIGHT).face.charWidths.keys())
URL = "https://www.aram.org.uk/join"
MAIL = "mailto:hello@aram.org.uk"
TITLE = "Volunteer roles 2026–27"
IDENTITY = "The Aram Initiative"
DECK = "Plan a workshop, edit a film or manage a budget. Join Tamil diaspora volunteers working with communities in Sri Lanka."
SHEET_W, SHEET_H = A4
PAPER = "#FCFBF9"
INK = "#21152F"
PLUM = "#32164F"
MUTED = "#62596A"
PURPLE = "#664298"
LILAC = "#EAE2F8"
SUN = "#FFC34D"
RULE = "#D6CED9"
LIGHT_RULE = "#DFDAE5"
COLOUR_LILAC = "#F2EDF9"
M = 38
RIGHT = SHEET_W - M
W = RIGHT - M
LEFTCOL = 271.5
GUTTER = 24
RX = M + LEFTCOL + GUTTER
RW = RIGHT - RX


# Keep the exact published copy, including typographic dashes and apostrophes.
def verbatim(t):
    t = str(t)
    assert t == " ".join(t.split()) and all(ord(c) in CHARSET for c in t), repr(t)
    return t


def extent(t, s, w=LIGHT):
    return pdfmetrics.stringWidth(t, w, s)


@functools.lru_cache(maxsize=8192)
def lines(t, width, size, weight=LIGHT):
    t = verbatim(t)
    if not t:
        return []
    chunks = t.split()
    ws = extent(" ", size, weight)
    rows = []
    text = ""
    total = 0
    for bit in chunks:
        bw = extent(bit, size, weight)
        if total + bw + (ws if text else 0) > width and text:
            rows.append(text)
            text = ""
            total = 0
        if bw > width + 0.02:
            if "-" not in bit:
                raise ValueError("Word %s too wide for %.1f column at %.1f" % (bit, width, size))
            for part in re.findall("[^-]+-?", bit):
                if total + extent(part, size, weight) > width and text:
                    rows.append(text)
                    text = ""
                    total = 0
                text += part
                total += extent(part, size, weight)
            if extent(text, size, weight) > width:
                raise ValueError("Break failed " + bit)
        else:
            if text:
                total += ws
            text = (text + " " + bit).lstrip()
            total += bw
    if text:
        rows.append(text)
    if len(rows) >= 2 and len(rows[-1]) <= 10:
        top = rows[-2].rsplit(" ", 1)
        if len(top) == 2 and len(top[0]) > 10 and extent(top[1] + " " + rows[-1], size, weight) < width:
            rows[-2] = top[0]
            rows[-1] = top[1] + " " + rows[-1]
    return rows


class Press:
    """Layout primitives. Text is measured in points from the top left of the page."""

    def page(self, title, level=0, bg=WHITE):
        if self.p:
            self.finish()
        self.p += 1
        self.titles.append(title)
        self.tags.append([])
        self.stack = [self.tags[-1]]
        self.count = 0
        self.c.bookmarkPage("page%d" % self.p)
        self.c.addOutlineEntry(
            verbatim(title), "page%d" % self.p, level=min(level, self.prevlevel + 1), closed=False
        )
        self.prevlevel = level
        self.c.addLiteral("/Artifact BMC")
        self.rect(0, 0, self.w, self.h, bg)

    def finish(self):
        assert len(self.stack) == 1
        self.c.addLiteral("EMC")
        self.counts.append(self.count)
        self.c.showPage()

    @contextlib.contextmanager
    def group(self, tag):
        entry = {"tag": tag, "children": []}
        self.stack[-1].append(entry)
        self.stack.append(entry["children"])
        try:
            yield
        finally:
            self.stack.pop()

    @contextlib.contextmanager
    def mark(self, tag="P", alt=None, actual=None):
        if not tag:
            yield
            return
        entry = {"tag": tag, "id": self.count}
        if alt:
            entry["alt"] = alt
        if actual:
            entry["actual"] = actual
        self.stack[-1].append(entry)
        self.c.addLiteral("EMC\n/%s <</MCID %d>> BDC" % (tag, self.count))
        self.count += 1
        try:
            yield
        finally:
            self.c.addLiteral("EMC\n/Artifact BMC")

    def rect(self, x, y, w, h, color):
        self.c.setFillColor(HexColor(color))
        self.c.rect(x, self.h - y - h, w, h, stroke=0, fill=1)

    def line(self, x1, y1, x2, y2, color=RULE, thick=0.75):
        self.c.setStrokeColor(HexColor(color))
        self.c.setLineWidth(thick)
        self.c.line(x1, self.h - y1, x2, self.h - y2)

    def dot(self, x, y, r, color=PURPLE):
        self.c.setFillColor(HexColor(color))
        self.c.circle(x, self.h - y, r, stroke=0, fill=1)

    def image(self, key, x, y, w, h, mode="contain", alt=None):
        path = LOGO if key == "logo" else key
        if path not in self.readers:
            if path == PHOTO:
                data = io.BytesIO()
                with Image.open(path) as photo:
                    photo.convert("RGB").save(data, format="JPEG", quality=89, optimize=True)
                data.seek(0)
                self.readers[path] = ImageReader(data)
            else:
                self.readers[path] = ImageReader(path)
        im = self.readers[path]
        iw, ih = im.getSize()
        fit = (min if mode == "contain" else max)(w / iw, h / ih)
        dx, dy = (w - iw * fit) / 2, (h - ih * fit) / 2

        with self.mark("Figure" if alt else None, alt=alt):
            self.c.saveState()
            clip = self.c.beginPath()
            clip.rect(x, self.h - y - h, w, h)
            self.c.clipPath(clip, stroke=0, fill=0)
            self.c.drawImage(
                im, x + dx, self.h - y - dy - ih * fit, width=iw * fit, height=ih * fit, mask="auto"
            )
            self.c.restoreState()

    def printLine(self, t, x, y, s, w=LIGHT, color=INK, align="left"):
        self.c.setFillColor(HexColor(color))
        self.c.setFont(w, s)
        left = x - (
            extent(t, s, w) if align == "right" else extent(t, s, w) / 2 if align == "center" else 0
        )
        if left < -0.4 or left + extent(t, s, w) > self.w + 0.4 or y + s > self.h + 1:
            raise ValueError("Out of page " + repr((self.n, self.p, t, x, y, s, w)))
        self.c.drawString(left, self.h - y - 0.82 * s, t)

    def labelAt(self, t, x, y, s=12, w=BOLD, color=PURPLE, tag=None, align="left", limit=None):
        t = verbatim(t)
        if limit:
            while extent(t, s, w) > limit and s > 7:
                s -= 0.1
            if extent(t, s, w) > limit:
                raise ValueError((self.p, t, s, limit))
        with self.mark(tag):
            self.printLine(t, x, y, s, w, color, align)
        return y + s

    def para(
        self,
        t,
        x,
        y,
        width,
        size,
        weight=LIGHT,
        color=INK,
        tag="P",
        leading=1.3,
        align="left",
        maxh=None,
    ):
        t = verbatim(t)
        while True:
            try:
                rows = lines(t, width, size, weight)
            except ValueError:
                if maxh and size > 8:
                    size -= 0.15
                    continue
                raise
            if not maxh or len(rows) * size * leading <= maxh + 0.02:
                break
            if size <= 8:
                raise ValueError("height " + str((t[:55], self.p, y, width, size, maxh)))
            size -= 0.15
        if not rows:
            return y
        tx = x + (width if align == "right" else width / 2 if align == "center" else 0)
        with self.mark(tag):
            for row in rows:
                self.printLine(row, tx, y, size, weight, color, align)
                y += size * leading
        return y


def get_roles():
    js = 'import {roles} from "' + DATA_FILE.as_uri() + '"; console.log(JSON.stringify(roles));'
    data = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", js]))
    assert len(data) == 12 and sum(len(r["questions"]) for r in data) == 21
    assert [
        sum(r["tier"] == tier for r in data) for tier in ["Core Leadership", "Sector Lead", "Team Lead"]
    ] == [3, 6, 3]
    assert all(r["term"] == "2026-2027 cycle" for r in data) and len({r["id"] for r in data}) == 12
    assert all(
        not any("goals for 2026" in x and "2026–27" not in x for x in r["responsibilities"])
        for r in data
    )
    return data


class Guide(Press):
    def __init__(self, output):
        self.n = "roles"
        self.title = TITLE
        self.path = output
        self.w, self.h = A4
        self.buffer = io.BytesIO()
        self.c = canvas.Canvas(
            self.buffer,
            pagesize=A4,
            pageCompression=1,
            pdfVersion=(1, 7),
            invariant=1,
            initialFontName=LIGHT,
            lang="en-GB",
        )
        self.c.setTitle(TITLE)
        self.c.setAuthor(IDENTITY)
        self.c.setCreator(IDENTITY)
        self.c.setSubject(
            "Volunteer roles, weekly commitments and optional application questions for the 2026–27 cycle."
        )
        self.p = 0
        self.tags = []
        self.counts = []
        self.stack = []
        self.count = 0
        self.readers = {}
        self.titles = []
        self.prevlevel = 0
        self.links = []

    def page(self, title, level=0, bg=WHITE):
        super().page(title, level, bg)
        self.links.append([])

    def display(self, t, x, y, size, colour=INK, tag="H2", tracking=-0.027):
        verbatim(t)
        line_width = extent(t, size, BOLD) + (len(t) - 1) * tracking * size
        assert x + line_width <= RIGHT + 0.1, (t, line_width, W)
        with self.mark(tag):
            tx = self.c.beginText(x, self.h - y - 0.82 * size)
            tx.setFillColor(HexColor(colour))
            tx.setFont(BOLD, size)
            tx.setCharSpace(tracking * size)
            tx.textOut(t)
            tx.setCharSpace(0)
            self.c.drawText(tx)

    def arrow(self, x, y, direction="right", colour=PURPLE, size=12):
        self.c.saveState()
        self.c.translate(x, self.h - y)
        self.c.rotate({"right": 0, "up": 45, "back": 180}[direction])
        self.c.setLineWidth(size * 0.107)
        self.c.setLineCap(1)
        self.c.setLineJoin(1)
        self.c.setStrokeColor(HexColor(colour))
        self.c.line(-size * 0.5, 0, size * 0.48, 0)
        path = self.c.beginPath()
        path.moveTo(0, size * 0.45)
        path.lineTo(size * 0.49, 0)
        path.lineTo(0, -size * 0.45)
        self.c.drawPath(path, stroke=1, fill=0)
        self.c.restoreState()

    @contextlib.contextmanager
    def link(self, desc, dest, x, y, w, h):
        assert x >= 0 and y >= 0 and x + w <= self.w + 0.01 and y + h <= self.h + 0.01
        rect = (x, self.h - y - h, x + w, self.h - y)
        link_index = len(self.links[-1])
        self.links[-1].append([desc, dest])
        if isinstance(dest, int):
            self.c.linkRect(desc, "page%d" % dest, rect, relative=0, thickness=0, Border="[0 0 0]")
        else:
            assert dest in (URL, MAIL)
            self.c.linkURL(dest, rect, relative=0, thickness=0)
        with self.mark("Link"):
            self.stack[-1][-1]["linkIndex"] = link_index
            yield

    def footer(self, cover=False, contents=False):
        y = self.h - 34
        if cover:
            self.rect(0, self.h - 62.5, self.w, 62.5, PLUM)
        elif contents:
            self.line(M, self.h - 58, RIGHT, self.h - 58, RULE)
        color = WHITE if cover else PURPLE
        if not contents:
            left = "Find your role" if cover else "All roles"
            ls = 14.2 if cover else 12.0
            tab = extent(left, ls, BOLD)
            if cover:
                self.arrow(M + tab + 17, y + ls * 0.45, "right", SUN, 13)
            else:
                self.arrow(M + 6, y + ls * 0.46, "back", PURPLE, 11)
            with self.link(
                "Find your role in the contents" if cover else "Back to all roles",
                2,
                M - 5,
                y - 10,
                tab + 33,
                33,
            ):
                self.printLine(left, M if cover else M + 19, y, ls, BOLD, color)
        else:
            left = "hello@aram.org.uk"
            with self.link(
                "Email the Aram volunteer team", MAIL, M - 5, y - 10, extent(left, 12, MED) + 12, 33
            ):
                self.printLine(left, M, y, 12, MED, PURPLE)
        text = "Apply at www.aram.org.uk/join"
        fs = 13.3 if cover else 11.8
        label = extent(text, fs, MED)
        x = RIGHT - 21 - label if cover else 232
        self.arrow(x + label + 13, y + fs * 0.47, "up", SUN if cover else PURPLE, 12 if cover else 10.5)
        with self.link("Apply to volunteer at www.aram.org.uk/join", URL, x - 5, y - 10, label + 29, 33):
            self.printLine(text, x, y, fs, MED, color)
        if not cover:
            self.labelAt("%02d / 14" % self.p, RIGHT, y, 11.5, BOLD, INK, align="right")

    def save(self):
        self.finish()
        self.c.showOutline()
        self.c.save()
        self.buffer.seek(0)
        assert self.p == 14
        pdf = Q.open(self.buffer)
        pdf.docinfo["/Creator"] = IDENTITY
        pdf.docinfo["/Producer"] = IDENTITY
        for k in ["/CreationDate", "/ModDate"]:
            if k in pdf.docinfo:
                del pdf.docinfo[k]
        pdf.Root.Lang = "en-GB"
        pdf.Root.ViewerPreferences = Q.Dictionary(DisplayDocTitle=True)
        pdf.Root.MarkInfo = Q.Dictionary(Marked=True)
        root = pdf.make_indirect(Q.Dictionary(Type=Q.Name.StructTreeRoot))
        pdf.Root.StructTreeRoot = root
        doc = pdf.make_indirect(
            Q.Dictionary(Type=Q.Name.StructElem, S=Q.Name.Document, P=root, T=self.title, K=Q.Array())
        )
        root.K = Q.Array([doc])
        nums = Q.Array()
        linkParents = Q.Array()
        for idx, (page, groups, links) in enumerate(zip(pdf.pages, self.tags, self.links)):
            parentTree = Q.Array()
            annotations = page.obj.Annots
            assert len(annotations) == len(links)
            page.obj.StructParents = idx
            page.obj.Tabs = Q.Name.S
            sect = pdf.make_indirect(
                Q.Dictionary(
                    Type=Q.Name.StructElem,
                    S=Q.Name.Sect,
                    P=doc,
                    Pg=page.obj,
                    T=self.titles[idx],
                    K=Q.Array(),
                )
            )
            doc.K.append(sect)

            def visit(data, parent):
                for x in data:
                    e = pdf.make_indirect(
                        Q.Dictionary(
                            Type=Q.Name.StructElem, S=Q.Name("/" + x["tag"]), P=parent, Pg=page.obj
                        )
                    )
                    if "alt" in x:
                        e.Alt = x["alt"]
                    parent.K.append(e)
                    if "id" in x:
                        assert x["id"] == len(parentTree)
                        parentTree.append(e)
                        e.K = x["id"]
                        if "linkIndex" in x:
                            ann = annotations[x["linkIndex"]]
                            desc, dest = links[x["linkIndex"]]
                            key = self.p + len(linkParents) // 2
                            ann.Contents = desc
                            ann.StructParent = key
                            ann.P = page.obj
                            ann.F = 4
                            ann.Border = Q.Array([0, 0, 0])
                            ann.H = Q.Name.I
                            if isinstance(dest, int):
                                assert ann.Dest[0].objgen == pdf.pages[dest - 1].obj.objgen
                            else:
                                assert str(ann.A.URI) == dest
                            e.Alt = desc
                            e.K = Q.Array(
                                [x["id"], Q.Dictionary(Type=Q.Name.OBJR, Obj=ann, Pg=page.obj)]
                            )
                            linkParents.append(key)
                            linkParents.append(e)
                    else:
                        e.K = Q.Array()
                        visit(x["children"], e)

            visit(groups, sect)
            assert len(parentTree) == self.counts[idx]
            nums.append(idx)
            nums.append(parentTree)
        for item in linkParents:
            nums.append(item)
        root.ParentTree = pdf.make_indirect(Q.Dictionary(Nums=nums))
        root.ParentTreeNextKey = len(nums) // 2
        pdf.save(
            self.path,
            object_stream_mode=Q.ObjectStreamMode.generate,
            compress_streams=True,
            recompress_flate=True,
            deterministic_id=True,
            linearize=True,
        )


def cover(p):
    p.page(TITLE, bg=PAPER)
    p.image("logo", M, 33, 89, 73, alt="The Aram Initiative")
    p.labelAt("THE ARAM INITIATIVE", RIGHT, 52, 11.3, BOLD, PURPLE, "P", align="right")
    p.labelAt("Sri Lanka and the Tamil diaspora", RIGHT, 73, 12.8, MED, MUTED, "P", align="right")
    with p.group("H1"):
        p.display("Volunteer roles", M, 144, 69.8, INK, "Span", -0.041)
        p.display("2026–27", M, 213, 69.8, PURPLE, "Span", -0.041)
    p.para(DECK, M, 316, 500, 20.3, LIGHT, INK, "P", 1.29)
    picH = p.w * 9 / 16
    p.image(
        PHOTO,
        0,
        p.h - 62.5 - picH,
        p.w,
        picH,
        mode="contain",
        alt="Aram volunteers gather on a rooftop in the evening sun.",
    )
    p.footer(cover=True)


def contents(p, roles):
    p.page("Contents")
    p.labelAt("VOLUNTEER ROLES / 2026–27", M, 31, 10.8, BOLD, PURPLE, "P")
    p.display("Find your role", M, 53, 40.5)
    p.image("logo", RIGHT - 72, 28, 72, 59)
    p.para(
        "We’re especially looking for directors and sector leads. Select a role to see the work, weekly hours and optional application questions.",
        M,
        110,
        W,
        13.1,
        LIGHT,
        INK,
        "P",
        1.32,
    )
    y = 160
    for tier, heading in [
        ("Core Leadership", "Core leadership"),
        ("Sector Lead", "Sector leads"),
        ("Team Lead", "Team leads"),
    ]:
        p.labelAt(heading, M, y, 17.2, BOLD, PLUM, "H3")
        p.labelAt("HOURS", RIGHT - 180, y + 4, 10.5, MED, MUTED)
        p.labelAt("PAGE", RIGHT - 60, y + 4, 10.5, MED, MUTED)
        y += 25
        p.line(M, y, RIGHT, y, PURPLE, 1.1)
        with p.group("TOC"):
            for j, r in enumerate(roles):
                if r["tier"] != tier:
                    continue
                hh = 31.8
                with p.group("TOCI"):
                    with p.link(
                        "%s, %s, page %d" % (r["title"], r["commitment"], j + 3),
                        j + 3,
                        M - 4,
                        y,
                        W + 8,
                        hh,
                    ):
                        p.printLine(r["title"], M, y + 9, 13.6, MED, INK)
                        p.printLine(r["commitment"], RIGHT - 180, y + 9.3, 12.5, LIGHT, MUTED)
                        p.printLine(str(j + 3).zfill(2), RIGHT - 60, y + 9.3, 12.6, BOLD, PURPLE)
                    p.arrow(RIGHT - 7, y + hh / 2, "right", PURPLE, 11)
                y += hh
                p.line(M, y, RIGHT, y, LIGHT_RULE, 0.72)
        y += 19.5
    p.labelAt("How to apply", M, y + 2, 17.2, BOLD, PLUM, "H3")
    y = p.para(
        "You can choose more than one role on one form. Tell us why Aram interests you, what experience you bring and how much time you can give. You don’t need to have been on an Aram trip.",
        M,
        y + 28,
        W,
        12.8,
        LIGHT,
        INK,
        "P",
        1.31,
    )
    assert y < p.h - 60, (y, p.h)
    p.footer(contents=True)


def groups_for(r):
    team = [
        ("Work with", ", ".join(r["worksWith"])),
        ("Report to", ", ".join(r["relationships"]["reportsTo"])),
    ]
    if r["relationships"]["manages"]:
        team.append(("Manage", ", ".join(r["relationships"]["manages"])))
    left = [
        ("About the role", "text", r["aboutRole"]),
        ("Responsibilities", "bullets", r["responsibilities"]),
        ("Why it matters", "text", [r["impact"]]),
    ]
    right = [
        ("Your team", "team", team),
        ("Skills you’ll use", "bullets", r["skills"]),
        ("What you’ll gain", "bullets", r["whatYoullGain"]),
    ]
    return left, right


class Column:
    def __init__(self, x, width, items, start=178, stop=634):
        self.x = x
        self.width = width
        self.items = items
        self.start = start
        self.stop = stop

    def run(self, p, size, lead, gap, bgap, draw=False):
        y = self.start
        x = self.x
        w = self.width
        for idx, (title, kind, blocks) in enumerate(self.items):
            if idx:
                y += gap
            if draw:
                p.labelAt(title, x, y, 16.9, BOLD, PLUM, "H3")
            y += 24
            if draw and kind != "text":
                g = p.group("L")
                g.__enter__()
            for jj, b in enumerate(blocks):
                if jj:
                    y += bgap if kind == "bullets" else bgap + 2.6
                if draw and kind != "text":
                    li = p.group("LI")
                    li.__enter__()
                if kind == "team":
                    label, b = b
                    if draw:
                        p.labelAt(label, x, y, 11.6, BOLD, PURPLE, "Lbl")
                    y += 15
                indent = 12.5 if kind == "bullets" else 0
                if draw:
                    if indent:
                        p.dot(x + 2.6, y + size * 0.49, 1.92, PURPLE)
                    y = p.para(
                        b,
                        x + indent,
                        y,
                        w - indent,
                        size,
                        LIGHT,
                        INK,
                        "P" if kind == "text" else "LBody",
                        lead,
                    )
                else:
                    y += len(lines(b, w - indent, size, LIGHT)) * size * lead
                if draw and kind != "text":
                    li.__exit__(None, None, None)
            if draw and kind != "text":
                g.__exit__(None, None, None)
        return y

    def fit(self, p, size):
        # Keep a single font size across all profiles. Expand line and section spacing before changing text size.
        for q in range(130, -1, -2):
            a = q / 100
            lead = 1.231 + 0.099 * a
            gap = 13.5 + 9.7 * a
            bgap = 3.15 + 2.4 * a
            total = self.run(p, size, lead, gap, bgap)
            if total <= self.stop + 0.001:
                return (size, lead, gap, bgap)
        return None


def profile(p, r, index, size):
    p.page(r["title"])
    tier = r["tier"].upper()
    p.labelAt(tier, M, 30, 11.3, BOLD, PURPLE, "P")
    if r["priority"]:
        sx = M + extent(tier, 11.3, BOLD)
        p.dot(sx + 11.5, 35.5, 2.15, PURPLE)
        p.labelAt("Priority role", sx + 22, 30, 11.5, MED, PURPLE, "P")
    term, commit = r["term"], r["commitment"]
    tv = extent(term, 11.6, MED)
    p.labelAt(commit, RIGHT - tv - 24, 30, 11.6, BOLD, INK, "P", align="right")
    p.dot(RIGHT - tv - 12, 35.4, 1.55, MUTED)
    p.labelAt(term, RIGHT, 30, 11.6, MED, INK, "P", align="right")
    p.display(r["title"], M, 56, 37.1, INK, "H2", -0.033)
    deck = p.para(r["shortDesc"], M, 104, W - 2, 16.8, MED, PURPLE, "P", 1.25)
    assert deck < 148, (r["title"], deck)
    p.line(M, 156, RIGHT, 156, RULE, 0.95)
    cols = [Column(x, w, gr) for x, w, gr in zip((M, RX), (LEFTCOL, RW), groups_for(r))]
    heights = []
    for col in cols:
        pars = col.fit(p, size)
        assert pars, ("could not fit", r["title"], col.x, col.run(p, size, 1.231, 13.5, 3.15))
        end = col.run(p, *pars, draw=True)
        assert end <= col.stop + 0.01, (r["title"], end)
        heights.append([round(end, 2), round(pars[1], 3)])
    # Full-width question band is confined to the same page as its profile.
    y = 656
    p.rect(0, y, p.w, p.h - 57 - y, COLOUR_LILAC)
    items = r["questions"]
    h = "Application questions" if len(items) > 1 else "Application question"
    hsz = 17.6
    qs = y + (18 if len(items) == 2 else 29)
    p.labelAt(h, M, qs, hsz, BOLD, PLUM, "H3")
    p.labelAt("Optional", RIGHT, qs + 3, 11.9, MED, PURPLE, "P", align="right")
    yy = qs + 30
    with p.group("L"):
        for j, q in enumerate(items):
            with p.group("LI"):
                p.labelAt("%02d" % (j + 1), M, yy + 0.5, 11.7, BOLD, PURPLE, "Lbl")
                yy = p.para(q["label"], M + 28, yy, W - 28, 12.65, MED, INK, "LBody", 1.32)
                yy += 6.6
    assert yy < p.h - 63, (r["title"], yy)
    p.footer()


def make(output):
    roles = get_roles()
    p = Guide(output)
    cover(p)
    contents(p, roles)
    cols = [Column(x, w, gr) for r in roles for x, w, gr in zip((M, RX), (LEFTCOL, RW), groups_for(r))]
    for size in [12.5, 12.4, 12.3, 12.2, 12.1, 12.0]:
        if all(c.fit(p, size) for c in cols):
            break
    for i, r in enumerate(roles):
        profile(p, r, i, size)
    p.save()


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        output = Path(folder) / FILE.name
        make(output)
        with pymupdf.open(output) as document:
            assert len(document) == 14 and len(document.get_toc()) == 14
            assert all(len(p.get_text()) > 100 for p in document)
            page = document[0]
            scale = 875 / page.rect.height
            cover_pixmap = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale))
            artwork = Image.frombytes(
                "RGB", (cover_pixmap.width, cover_pixmap.height), cover_pixmap.samples
            )
            artwork.save(PUBLIC / "field/roles.webp", quality=91)
        FILE.write_bytes(output.read_bytes())
        print(f"{FILE.name} — 14 pages, {FILE.stat().st_size:,} bytes")
