import cairocffi as cairo, math, sys, subprocess

W, H, FPS = 1080, 1920, 30
BG = (0x12/255, 0x17/255, 0x13/255)
TXT = (0xF2/255, 0xF2/255, 0xEC/255)
GR = (0x86/255, 0xD4/255, 0x8C/255)
LI = (0xB9/255, 0xA3/255, 0xF0/255)
CI = (0x1E/255, 0x28/255, 0x20/255)
GREY = (0.62, 0.66, 0.62)
HEAD = "Bricolage Grotesque 96pt ExtraBold"
BODY = "Atkinson Hyperlegible"

WURM = cairo.ImageSurface.create_from_png("wurm-full.png")

# ---------- helpers ----------
def clamp(x, a=0, b=1): return max(a, min(b, x))
def ease(x):
    x = clamp(x); return 1 - (1 - x) ** 3
def seg(t, a, b): return ease((t - a) / (b - a))

def col(c, a=1.0, ctx=None): ctx.set_source_rgba(c[0], c[1], c[2], a)

def text(ctx, s, x, y, size, face=BODY, bold=False, c=TXT, a=1.0, align="c"):
    ctx.select_font_face(face, cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    xadv = ctx.text_extents(s)[4]
    if align == "c": x = x - xadv / 2
    elif align == "r": x = x - xadv
    ctx.move_to(x, y); col(c, a, ctx); ctx.show_text(s); ctx.new_path()
    return xadv

def rrect(ctx, x, y, w, h, r):
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi/2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi/2)
    ctx.arc(x + r, y + h - r, r, math.pi/2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5*math.pi)
    ctx.close_path()

def glow_stroke(ctx, c, a, w):
    for k, al in ((3.2, 0.10), (2.0, 0.18)):
        ctx.set_line_width(w * k); col(c, a * al, ctx); ctx.stroke_preserve()
    ctx.set_line_width(w); col(c, a, ctx); ctx.stroke()

def box(ctx, x, y, w, h, c, a=1.0, fill=CI, r=14, lw=3):
    rrect(ctx, x, y, w, h, r); col(fill, a, ctx); ctx.fill_preserve()
    glow_stroke(ctx, c, a, lw)

def dot(ctx, x, y, r, c, a=1.0):
    ctx.new_path()
    for k, al in ((2.6, 0.12), (1.7, 0.25)):
        ctx.arc(x, y, r * k, 0, 2*math.pi); col(c, a*al, ctx); ctx.fill()
    ctx.arc(x, y, r, 0, 2*math.pi); col(c, a, ctx); ctx.fill()

def ring(ctx, x, y, r, c, a=1.0, lw=4):
    ctx.new_path(); ctx.arc(x, y, r, 0, 2*math.pi); col(CI, a, ctx); ctx.fill_preserve(); glow_stroke(ctx, c, a, lw)

def line(ctx, pts, c, a=1.0, lw=4, dash=None, frac=1.0):
    # draw polyline up to fraction of its length
    L = [0]
    for i in range(1, len(pts)):
        L.append(L[-1] + math.dist(pts[i-1], pts[i]))
    tot = L[-1] * frac
    if tot <= 0: return None
    ctx.move_to(*pts[0]); end = pts[0]
    for i in range(1, len(pts)):
        if L[i] <= tot: ctx.line_to(*pts[i]); end = pts[i]
        else:
            f = (tot - L[i-1]) / (L[i] - L[i-1])
            end = (pts[i-1][0] + f*(pts[i][0]-pts[i-1][0]), pts[i-1][1] + f*(pts[i][1]-pts[i-1][1]))
            ctx.line_to(*end); break
    ctx.set_dash(dash or [])
    ctx.set_line_cap(cairo.LINE_CAP_ROUND)
    glow_stroke(ctx, c, a, lw)
    ctx.set_dash([])
    return end

def check(ctx, x, y, s, c, a=1.0):
    ctx.move_to(x - s*0.5, y); ctx.line_to(x - s*0.12, y + s*0.38); ctx.line_to(x + s*0.55, y - s*0.4)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); glow_stroke(ctx, c, a, 6)

def cross(ctx, x, y, s, c, a=1.0, lw=6):
    ctx.move_to(x - s, y - s); ctx.line_to(x + s, y + s); ctx.move_to(x + s, y - s); ctx.line_to(x - s, y + s)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); glow_stroke(ctx, c, a, lw)

# ---------- diagrams (Prozessmanagement) ----------
def person(ctx, x, y, s, c, a):
    ctx.new_path(); ctx.arc(x, y - s*0.55, s*0.32, 0, 2*math.pi); glow_stroke(ctx, c, a, 4)
    ctx.new_path(); ctx.arc(x, y + s*0.45, s*0.55, math.pi, 2*math.pi); glow_stroke(ctx, c, a, 4)

def d_prozess(ctx, t, A):
    box(ctx, -420, -60, 180, 120, LI, A); text(ctx, "Auslöser", -330, 12, 32, bold=True, a=A)
    xs = [-120, 0, 120]
    for i, x in enumerate(xs):
        p = seg(t, 0.1 + i*0.1, 0.25 + i*0.1)
        ring(ctx, x, 0, 34, GR, A*p, 3); text(ctx, str(i+1), x, 12, 32, bold=True, a=A*p)
    q = seg(t, 0.4, 0.55)
    box(ctx, 240, -60, 180, 120, GR, A*q); text(ctx, "Ergebnis", 330, 12, 32, bold=True, c=GR, a=A*q)
    line(ctx, [(-240, 0), (-154, 0)], GREY, A*0.6, 3); line(ctx, [(-86, 0), (-34, 0)], GREY, A*0.6, 3)
    line(ctx, [(34, 0), (86, 0)], GREY, A*0.6, 3); line(ctx, [(154, 0), (240, 0)], GREY, A*0.6*q, 3)
    f = seg(t, 0.55, 0.95)
    if 0 < f < 1: dot(ctx, -240 + 480*f, -100, 14, GR, A)
    text(ctx, "Schritte, die immer gleich ablaufen", 0, 200, 34, c=GREY, a=A*seg(t, 0.6, 0.8))

def d_kunde(ctx, t, A):
    box(ctx, -420, -70, 240, 140, LI, A); text(ctx, "dein Prozess", -300, 12, 32, bold=True, a=A)
    for i, (y, lab, sub) in enumerate([(-150, "Kundin", "draußen"), (150, "Kollege", "im Haus")]):
        p = seg(t, 0.2 + i*0.25, 0.45 + i*0.25)
        line(ctx, [(-180, 0), (40, 0), (40, y), (170, y)], GR, A, 3, frac=p)
        if p > 0.9:
            person(ctx, 250, y, 80, GR, A)
            text(ctx, lab, 340, y - 5, 38, bold=True, a=A, align="l")
            text(ctx, sub, 340, y + 38, 30, c=GREY, a=A, align="l")
    text(ctx, "Für wen ist das Ergebnis?", 0, 330, 34, c=GREY, a=A*seg(t, 0.8, 0.95))

def d_eigner(ctx, t, A):
    for i in range(4):
        x = -330 + i*220
        p = seg(t, i*0.08, i*0.08 + 0.2)
        box(ctx, x - 85, 60, 170, 110, LI, A*p); text(ctx, f"Schritt {i+1}", x, 128, 30, bold=True, a=A*p)
    q = seg(t, 0.4, 0.7)
    line(ctx, [(-415, 20), (-415, -20), (415, -20), (415, 20)], GR, A, 4, frac=q)
    r = seg(t, 0.65, 0.85)
    if r > 0:
        line(ctx, [(0, -20), (0, -80)], GR, A*r, 4)
        person(ctx, 0, -170, 90, GR, A*r)
        text(ctx, "eine Person", 0, 280, 36, bold=True, c=GR, a=A*r)
        text(ctx, "hat den ganzen Ablauf im Blick", 0, 330, 32, c=GREY, a=A*r)

def d_schnitt(ctx, t, A):
    box(ctx, -420, -80, 260, 160, LI, A); text(ctx, "Team A", -290, 12, 36, bold=True, a=A)
    box(ctx, 160, -80, 260, 160, LI, A); text(ctx, "Team B", 290, 12, 36, bold=True, a=A)
    ctx.new_path(); ctx.arc(0, 0, 70, 0, 2*math.pi); ctx.set_dash([6, 10]); glow_stroke(ctx, LI, A*0.8, 3); ctx.set_dash([])
    text(ctx, "Übergabe", 0, -110, 32, c=LI, a=A)
    # erster Versuch: Zettel fällt durch
    p = seg(t, 0.05, 0.35)
    if p < 1:
        x = -160 + 160*seg(t, 0.05, 0.2); y = 0 + 260*seg(t, 0.2, 0.35)
        rrect(ctx, x - 25, y - 32, 50, 64, 6); col(TXT, A*(1 - seg(t, 0.3, 0.38)), ctx); ctx.fill()
    q = seg(t, 0.33, 0.42)
    if q > 0: cross(ctx, 0, 250, 22, LI, A*q*(1 - seg(t, 0.5, 0.6))); text(ctx, "geht verloren", 0, 320, 32, c=LI, a=A*q*(1 - seg(t, 0.5, 0.6)))
    # zweiter Versuch: klare Übergabe
    r = seg(t, 0.55, 0.85)
    if r > 0:
        x = -160 + 320*r
        rrect(ctx, x - 25, -32, 50, 64, 6); col(GR, A, ctx); ctx.fill()
        ctx.new_path(); ctx.arc(0, 0, 70, 0, 2*math.pi); glow_stroke(ctx, GR, A*r, 4)
    s2 = seg(t, 0.85, 0.95)
    if s2 > 0: check(ctx, 0, 230, 50, GR, A*s2); text(ctx, "klar geregelt", 0, 320, 32, c=GR, a=A*s2)

def chevron_band(ctx, y, h, x0, x1, c, a, fill_a):
    ctx.new_path(); ctx.move_to(x0, y - h/2); ctx.line_to(x1 - h/2, y - h/2); ctx.line_to(x1, y); ctx.line_to(x1 - h/2, y + h/2); ctx.line_to(x0, y + h/2); ctx.line_to(x0 + h/3, y); ctx.close_path()
    col(c, a*fill_a, ctx); ctx.fill_preserve(); glow_stroke(ctx, c, a, 3)

def d_landkarte(ctx, t, A):
    rows = [(-190, "Führen", LI, 80), (0, "Kerngeschäft", GR, 150), (190, "Unterstützen", LI, 80)]
    order = [1, 0, 2]
    for k, i in enumerate(order):
        y, lab, c, h = rows[i]
        p = seg(t, k*0.18, k*0.18 + 0.3)
        if p <= 0: continue
        chevron_band(ctx, y, h, -420, -420 + 840*p, c, A, 0.18 if c == GR else 0.12)
        text(ctx, lab, -360, y + 13, 40 if i == 1 else 34, bold=True, c=TXT, a=A*seg(t, k*0.18 + 0.2, k*0.18 + 0.35), align="l")
    text(ctx, "alles auf einen Blick", 0, 340, 34, c=GREY, a=A*seg(t, 0.75, 0.9))

def d_ablauf(ctx, t, A):
    p = [seg(t, i*0.12, i*0.12 + 0.15) for i in range(6)]
    rrect(ctx, -120, -330, 240, 80, 40); col(CI, A*p[0], ctx); ctx.fill_preserve(); glow_stroke(ctx, GR, A*p[0], 3)
    text(ctx, "Start", 0, -278, 34, bold=True, a=A*p[0])
    line(ctx, [(0, -250), (0, -200)], GREY, A*p[1], 3)
    box(ctx, -160, -200, 320, 90, LI, A*p[1]); text(ctx, "Antrag prüfen", 0, -143, 32, bold=True, a=A*p[1])
    line(ctx, [(0, -110), (0, -60)], GREY, A*p[2], 3)
    ctx.new_path(); ctx.move_to(0, -60); ctx.line_to(110, 20); ctx.line_to(0, 100); ctx.line_to(-110, 20); ctx.close_path()
    col(CI, A*p[2], ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, A*p[2], 3)
    text(ctx, "alles da?", 0, 32, 30, bold=True, a=A*p[2])
    line(ctx, [(0, 100), (0, 160)], GR, A*p[3], 3); text(ctx, "ja", 30, 145, 28, c=GR, a=A*p[3], align="l")
    rrect(ctx, -120, 160, 240, 80, 40); col(CI, A*p[3], ctx); ctx.fill_preserve(); glow_stroke(ctx, GR, A*p[3], 3)
    text(ctx, "Fertig", 0, 212, 34, bold=True, a=A*p[3])
    line(ctx, [(-110, 20), (-300, 20), (-300, -155), (-160, -155)], LI, A*p[4], 3, frac=p[4])
    text(ctx, "nein: nachfordern", -300, 70, 28, c=LI, a=A*p[4])

def d_istsoll(ctx, t, A):
    text(ctx, "Ist", -220, -230, 44, face=HEAD, c=LI, a=A)
    text(ctx, "Soll", 220, -230, 44, face=HEAD, c=GR, a=A*seg(t, 0.45, 0.6))
    zig = [(-400, -150), (-200, -120), (-370, -60), (-120, -20), (-330, 40), (-150, 80), (-380, 130), (-60, 200)]
    line(ctx, zig, LI, A, 4, frac=seg(t, 0.05, 0.45))
    line(ctx, [(60, -150), (380, 200)], GR, A, 5, frac=seg(t, 0.5, 0.8))
    for x, y, c, q in ((-400, -150, LI, 1), (-60, 200, LI, seg(t, 0.4, 0.45)), (60, -150, GR, seg(t, 0.5, 0.55)), (380, 200, GR, seg(t, 0.78, 0.82))):
        if q > 0: dot(ctx, x, y, 12, c, A*q)
    ctx.move_to(0, -200); ctx.line_to(0, 240); ctx.set_line_width(2); col(GREY, A*0.3, ctx); ctx.stroke()
    text(ctx, "heute", -220, 300, 32, c=GREY, a=A); text(ctx, "Ziel", 220, 300, 32, c=GREY, a=A*seg(t, 0.5, 0.6))

def d_kennzahl(ctx, t, A):
    vals = [0.35, 0.5, 0.42, 0.62, 0.7, 0.85]
    ctx.move_to(-400, 220); ctx.line_to(400, 220); ctx.set_line_width(3); col(GREY, A*0.5, ctx); ctx.stroke()
    goal = 220 - 0.75*420
    ctx.move_to(-400, goal); ctx.line_to(400, goal); ctx.set_dash([10, 10]); glow_stroke(ctx, LI, A*0.8, 3); ctx.set_dash([])
    text(ctx, "Ziel", -400, goal - 18, 30, c=LI, a=A, align="l")
    for i, v in enumerate(vals):
        p = seg(t, 0.05 + i*0.1, 0.2 + i*0.1)
        if p <= 0: continue
        x = -360 + i*135; h = 420*v*p
        c = GR if v >= 0.75 else LI
        rrect(ctx, x, 220 - h, 90, h, 10); col(c, A*(0.85 if c == GR else 0.4), ctx); ctx.fill()
    text(ctx, "grün heißt: Ziel geschafft", 0, 300, 34, c=GREY, a=A*seg(t, 0.75, 0.9))

def d_standard(ctx, t, A):
    box(ctx, -260, -300, 520, 560, LI, A, r=18)
    text(ctx, "So machen wir das", 0, -220, 38, face=HEAD, c=TXT, a=A)
    for i, l in enumerate(["Auftrag anlegen", "Termin eintragen", "Bestätigung schicken"]):
        p = seg(t, 0.15 + i*0.18, 0.3 + i*0.18)
        y = -110 + i*120
        rrect(ctx, -210, y - 30, 60, 60, 10); col(CI, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, GR if p > 0 else GREY, A, 3)
        if p > 0: check(ctx, -180, y, 36, GR, A*p)
        text(ctx, l, -125, y + 12, 34, bold=True, a=A, align="l")
    q = seg(t, 0.75, 0.9)
    text(ctx, "bis wir's besser wissen", 0, 330, 34, c=GREY, a=A*q)

def d_verbessern(ctx, t, A):
    steps = 5
    pts = [(-400, 230)]
    for i in range(steps):
        x0 = -400 + i*160; y0 = 230 - i*90
        pts += [(x0 + 160, y0), (x0 + 160, y0 - 90)]
    line(ctx, pts, GR, A, 5, frac=seg(t, 0.05, 0.75))
    # Punkt klettert
    f = seg(t, 0.05, 0.75)
    k = min(steps - 1, int(f*steps))
    x = -400 + 160*(f*steps) ; y = 230 - 90*k - 30
    if f < 1: dot(ctx, min(x, 400), y - 10, 14, GR, A)
    text(ctx, "klein anfangen", -300, 300, 32, c=GREY, a=A, align="l")
    text(ctx, "immer weiter", 400, -260, 32, c=GR, a=A*seg(t, 0.7, 0.85), align="r")

CHAPTERS = [("Verstehen", 4), ("Sichtbar machen", 3), ("Steuern", 3)]
CONCEPTS = [
    ("Verstehen", "Prozess", "vom Auslöser bis zum fertigen Ergebnis", d_prozess, "Prozess"),
    ("Verstehen", "Kunde", "wer am Ende etwas von deiner Arbeit hat", d_kunde, "Kunde"),
    ("Verstehen", "Prozesseigner", "eine Person kümmert sich, dass es läuft", d_eigner, "Prozesseigner"),
    ("Verstehen", "Schnittstelle", "die Übergabe, an der gern was verloren geht", d_schnitt, "Schnittstelle"),
    ("Sichtbar machen", "Prozesslandkarte", "alle Abläufe der Firma auf einem Blatt", d_landkarte, "Landkarte"),
    ("Sichtbar machen", "Ablaufplan", "jeder Schritt und jede Entscheidung als Bild", d_ablauf, "Ablaufplan"),
    ("Sichtbar machen", "Ist und Soll", "wie es heute läuft und wie es laufen soll", d_istsoll, "Ist und Soll"),
    ("Steuern", "Kennzahl", "eine Zahl, die dir sagt, ob es läuft", d_kennzahl, "Kennzahl"),
    ("Steuern", "Standard", "der beste bekannte Weg, für alle gleich", d_standard, "Standard"),
    ("Steuern", "Verbesserung", "kleine Schritte, immer wieder", d_verbessern, "Verbesserung"),
]

# ---------- timeline ----------
SCENES = []  # (kind, dur, data)
SCENES.append(("intro", 3.4, None))
ci = 0
for ch, n in CHAPTERS:
    SCENES.append(("chapter", 1.3, (ch, n)))
    for _ in range(n):
        SCENES.append(("concept", 3.4, ci)); ci += 1
SCENES.append(("overview", 4.2, None))
SCENES.append(("outro", 3.6, None))
TOTAL = sum(d for _, d, _ in SCENES)

# ---------- static background ----------
bgs = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
b = cairo.Context(bgs)
b.set_source_rgb(*BG); b.paint()
g = cairo.RadialGradient(W/2, 900, 50, W/2, 900, 900)
g.add_color_stop_rgba(0, CI[0], CI[1], CI[2], 1); g.add_color_stop_rgba(1, BG[0], BG[1], BG[2], 1)
b.set_source(g); b.paint()
import random
r = random.Random(7)
for _ in range(90):
    b.arc(r.uniform(0, W), r.uniform(0, H), r.uniform(1, 2.4), 0, 2*math.pi)
    b.set_source_rgba(TXT[0], TXT[1], TXT[2], r.uniform(0.04, 0.14)); b.fill()

def wurm(ctx, cx, cy, width, a):
    s = width / WURM.get_width()
    ctx.save(); ctx.translate(cx - width/2, cy - WURM.get_height()*s/2); ctx.scale(s, s)
    ctx.set_source_surface(WURM, 0, 0); ctx.paint_with_alpha(a); ctx.restore()

def chrome(ctx, num=None):
    text(ctx, "@prozesswurm", 60, 110, 34, bold=True, c=TXT, a=0.85, align="l")
    text(ctx, "Mit KI erstellt", W - 40, H - 40, 26, c=TXT, a=0.45, align="r")
    if num is not None:
        text(ctx, f"{num:02d} / 10", W/2, 200, 32, bold=True, c=GREY)
        ctx.move_to(W/2 - 160, 228); ctx.line_to(W/2 + 160, 228); ctx.set_line_width(3); col(GREY, 0.3, ctx); ctx.stroke()
        ctx.move_to(W/2 - 160, 228); ctx.line_to(W/2 - 160 + 320*num/10, 228); glow_stroke(ctx, GR, 1, 3)

def draw_scene(ctx, kind, dur, data, lt):
    fade = clamp(lt / 0.25) * clamp((dur - lt) / 0.25)
    A = fade
    if kind == "intro":
        wurm(ctx, W/2, 640, 620, A*seg(lt, 0, 0.5))
        text(ctx, "SALVE", W/2, 1080, 44, bold=True, c=GR, a=A*seg(lt, 0.3, 0.7))
        p = seg(lt, 0.6, 1.2)
        text(ctx, "Prozess-", W/2, 1210 + (1-p)*30, 130, face=HEAD, c=GR, a=A*p)
        text(ctx, "management", W/2, 1330 + (1-p)*30, 130, face=HEAD, c=GR, a=A*p)
        text(ctx, "in 10 Begriffen", W/2, 1420 + (1-p)*30, 60, face=HEAD, c=TXT, a=A*p)
        q = seg(lt, 1.4, 1.9)
        text(ctx, "Für alle, die plötzlich", W/2, 1510, 40, c=GREY, a=A*q)
        text(ctx, "Prozesse am Hals haben.", W/2, 1560, 40, c=GREY, a=A*q)
        for i in range(10):
            x = W/2 - 225 + i*50
            ctx.move_to(x, 1660); ctx.line_to(x + 34, 1660); ctx.set_line_width(6); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
            col(GR if i < 1 else GREY, A*(1 if i < 1 else 0.3), ctx); ctx.stroke()
        chrome(ctx)
    elif kind == "chapter":
        ch, n = data
        p = seg(lt, 0, 0.5)
        text(ctx, ch, W/2, 940 + (1-p)*30, 150 if len(ch) < 10 else 100, face=HEAD, c=LI, a=A*p)
        text(ctx, f"{n} Begriffe", W/2, 1040, 48, c=GREY, a=A*seg(lt, 0.3, 0.7))
        chrome(ctx)
    elif kind == "concept":
        ch, title, sub, fn, _ = CONCEPTS[data]
        p = seg(lt, 0.05, 0.45)
        text(ctx, ch, W/2, 340, 46, c=TXT, a=A*p)
        size = 112 if len(title) < 14 else 84
        text(ctx, title, W/2, 470 + (1-p)*20, size, face=HEAD, c=GR, a=A*p)
        q = seg(lt, 0.25, 0.6)
        text(ctx, sub, W/2, 560, 40, c=TXT, a=A*q*0.85)
        ctx.save(); ctx.translate(W/2, 1060); ctx.scale(1.1, 1.1)
        fn(ctx, clamp((lt - 0.35) / (dur - 0.9)), A)
        ctx.restore()
        chrome(ctx, data + 1)
    elif kind == "overview":
        y = 330; k = 0
        for ch, n in CHAPTERS:
            text(ctx, ch.upper(), W/2, y, 34, bold=True, c=LI, a=A)
            y += 30
            tw, gap = (232, 18) if n == 4 else (300, 24)
            x0 = W/2 - (n*tw + (n-1)*gap)/2
            for j in range(n):
                p = seg(lt, 0.1 + k*0.08, 0.35 + k*0.08)
                x = x0 + j*(tw + gap)
                box(ctx, x, y, tw, 300, LI, A*p*0.8, r=16, lw=2)
                ctx.save(); ctx.translate(x + tw/2, y + 125); sc = 0.22 if n == 4 else 0.28; ctx.scale(sc, sc)
                CONCEPTS[k][3](ctx, 1.0, A*p)
                ctx.restore()
                text(ctx, CONCEPTS[k][4], x + tw/2, y + 270, 28 if n == 4 else 30, bold=True, a=A*p)
                k += 1
            y += 300 + 90
        chrome(ctx)
    elif kind == "outro":
        wurm(ctx, W/2, 640, 520, A*seg(lt, 0, 0.5))
        p = seg(lt, 0.3, 0.8)
        text(ctx, "Der Prozesswurm kriecht noch.", W/2, 1040, 52, face=HEAD, c=TXT, a=A*p)
        text(ctx, "Perfekt ist erst der Schmetterling.", W/2, 1110, 52, face=HEAD, c=GR, a=A*p)
        q = seg(lt, 0.9, 1.4)
        text(ctx, "Welcher Begriff war neu für dich?", W/2, 1250, 44, bold=True, c=TXT, a=A*q)
        text(ctx, "Schreib's in die Kommentare.", W/2, 1310, 40, c=GREY, a=A*q)
        text(ctx, "Alle 10 einfach erklärt:", W/2, 1480, 40, c=TXT, a=A*q)
        text(ctx, "Lernwerkstatt auf prozesswurm.de", W/2, 1540, 44, bold=True, c=LI, a=A*q)
        chrome(ctx)

def frame_at(t):
    acc = 0
    for kind, dur, data in SCENES:
        if t < acc + dur: return kind, dur, data, t - acc
        acc += dur
    kind, dur, data = SCENES[-1]; return kind, dur, data, dur - 0.001

surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
ctx = cairo.Context(surf)

def render(t):
    ctx.set_source_surface(bgs, 0, 0); ctx.paint()
    kind, dur, data, lt = frame_at(t)
    draw_scene(ctx, kind, dur, data, lt)
    surf.flush()

if __name__ == "__main__":
    if sys.argv[1] == "stills":
        for t in map(float, sys.argv[2:]):
            render(t); surf.write_to_png(f"still_{t:.1f}.png")
        print("total", TOTAL)
    else:
        out = sys.argv[2]
        n = int(round(TOTAL*FPS))
        ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                               "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest",
                               "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-profile:v", "high", "-pix_fmt", "yuv420p",
                               "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", out + ".tmp.mp4"], stdin=subprocess.PIPE)
        for i in range(n):
            render(i / FPS); ff.stdin.write(bytes(surf.get_data()))
        ff.stdin.close(); rc = ff.wait()
        if rc == 0:
            import os; os.rename(out + ".tmp.mp4", out)
        print("done", rc, n)
