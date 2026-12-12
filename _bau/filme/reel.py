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

# ---------- diagrams: each draws in a 900x700 box centred at (0,0), t in 0..1 ----------
def d_verschwendung(ctx, t, A):
    labels = ["Transport", "Lager", "Laufwege", "Warten", "Zu viel", "Zu genau", "Fehler"]
    pos = [(-300, -200), (0, -200), (300, -200), (-300, 0), (0, 0), (300, 0), (0, 200)]
    for i, (l, (x, y)) in enumerate(zip(labels, pos)):
        p = seg(t, i*0.07, i*0.07 + 0.2)
        if p <= 0: continue
        box(ctx, x - 130, y - 60, 260, 120, LI, A*p)
        text(ctx, l, x, y + 12, 36, bold=True, a=A*p)
        q = seg(t, 0.62 + i*0.04, 0.72 + i*0.04)
        if q > 0:
            ctx.move_to(x - 110, y); ctx.line_to(x - 110 + 220*q, y)
            ctx.set_line_cap(cairo.LINE_CAP_ROUND); glow_stroke(ctx, GR, A, 5)

def d_genchi(ctx, t, A):
    # Schreibtisch links, Ort rechts, Punkt wandert
    box(ctx, -400, 30, 220, 140, LI, A); text(ctx, "Schreibtisch", -290, 215, 32, c=GREY, a=A)
    for k in range(3):
        ctx.move_to(-370, 70 + k*30); ctx.line_to(-230 - k*20, 70 + k*30); ctx.set_line_width(5); col(LI, A*0.6, ctx); ctx.stroke()
    ring(ctx, 300, 100, 110, GR, A*seg(t, 0.0, 0.2))
    text(ctx, "Da, wo's passiert", 300, 260, 32, c=GREY, a=A*seg(t, 0, 0.2))
    path = [(-170, 100), (-60, -120), (80, -120), (190, 100)]
    end = line(ctx, path, GR, A, 4, dash=[2, 14], frac=seg(t, 0.15, 0.6))
    if end: dot(ctx, end[0], end[1], 14, GR, A)
    q = seg(t, 0.6, 0.8)
    if q > 0:
        # Lupe
        ctx.arc(285, 85, 45, 0, 2*math.pi); glow_stroke(ctx, TXT, A*q, 6)
        ctx.move_to(317, 117); ctx.line_to(355, 155); ctx.set_line_cap(cairo.LINE_CAP_ROUND); glow_stroke(ctx, TXT, A*q, 8)

def d_5why(ctx, t, A):
    for i in range(5):
        p = seg(t, i*0.12, i*0.12 + 0.15)
        if p <= 0: continue
        y = -280 + i*120; x = -260 + i*60
        last = i == 4
        box(ctx, x - 150, y - 42 + (1-p)*20, 300, 84, GR if last else LI, A*p)
        text(ctx, "Ursache!" if last else "Warum?", x, y + 14 + (1-p)*20, 38, bold=True, c=GR if last else TXT, a=A*p)
        if i > 0:
            line(ctx, [(x - 60 - 150 + 60, y - 120 + 42), (x - 60 - 150 + 60, y), (x - 150, y)], GREY, A*p*0.8, 3)

def d_pdca(ctx, t, A):
    R = 230
    labels = [("Planen", -90), ("Tun", 0), ("Prüfen", 90), ("Verbessern", 180)]
    ctx.arc(0, 0, R, 0, 2*math.pi); ctx.set_line_width(4); col(GREY, A*0.35, ctx); ctx.stroke()
    ang = -math.pi/2 + 2*math.pi*seg(t, 0.1, 0.9)
    ctx.new_path(); ctx.arc(0, 0, R, -math.pi/2, ang); ctx.set_line_cap(cairo.LINE_CAP_ROUND); glow_stroke(ctx, GR, A, 6)
    for i, (l, deg) in enumerate(labels):
        a = math.radians(deg)
        x, y = math.cos(a)*R, math.sin(a)*R
        on = (ang + math.pi/2) >= (a + math.pi/2) % (2*math.pi) - 0.01 or i == 0
        ring(ctx, x, y, 26, GR if on else LI, A)
        lx, ly = math.cos(a)*(R + 45), math.sin(a)*(R + 80)
        al = "c"
        if deg == 0: ly, al = 0, "l"
        if deg == 180: ly, al = 0, "r"
        if deg in (0, 180): ly = 0
        else: lx = 0
        text(ctx, l, lx, ly + 12, 36, bold=True, c=TXT if on else GREY, a=A, align=al)
    dot(ctx, math.cos(ang)*R, math.sin(ang)*R, 14, GR, A)
    text(ctx, "und wieder", 0, -6, 32, c=GREY, a=A*seg(t, 0.85, 1))
    text(ctx, "von vorn", 0, 34, 32, c=GREY, a=A*seg(t, 0.85, 1))

def d_5s(ctx, t, A):
    import random
    rnd = random.Random(3)
    items = []
    for i in range(9):
        sx, sy, sr = rnd.uniform(-380, 300), rnd.uniform(-260, 200), rnd.uniform(-0.7, 0.7)
        gx, gy = -230 + (i % 3)*190, -200 + (i // 3)*150
        items.append((sx, sy, sr, gx, gy))
    p = seg(t, 0.25, 0.75)
    for i, (sx, sy, sr, gx, gy) in enumerate(items):
        x = sx + (gx - sx)*p; y = sy + (gy - sy)*p; r = sr*(1 - p)
        ctx.save(); ctx.translate(x + 60, y + 45); ctx.rotate(r)
        c = GR if p > 0.95 else LI
        box(ctx, -60, -45, 120, 90, c, A, r=12)
        ctx.restore()
    q = seg(t, 0.8, 0.95)
    if q > 0:
        rrect(ctx, -270, -240, 600, 470, 24); ctx.set_dash([10, 12]); glow_stroke(ctx, GR, A*q*0.7, 3); ctx.set_dash([])
        text(ctx, "Jedes Ding hat seinen Platz", 30, 300, 34, c=GREY, a=A*q)

def d_pokayoke(ctx, t, A):
    def tri(cx, cy, s):
        ctx.move_to(cx, cy - s); ctx.line_to(cx + s*1.1, cy + s*0.8); ctx.line_to(cx - s*1.1, cy + s*0.8); ctx.close_path()
    # Steckplatte unten mit dreieckigem Loch
    rrect(ctx, -380, 120, 760, 180, 20); col(CI, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, A, 3)
    tri(0, 210, 60); col(BG, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, A, 3)
    # falsches Teil (Quadrat) links, prallt ab
    p1 = seg(t, 0.05, 0.35)
    bx, by = -260, -230 + 230*p1 - 60*seg(t, 0.35, 0.5)
    rrect(ctx, bx - 55, by - 55, 110, 110, 8); col(CI, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, A, 4)
    q = seg(t, 0.35, 0.45)
    if q > 0: cross(ctx, bx + 110, by - 50, 24, LI, A*q)
    # richtiges Teil (Dreieck) rechts, gleitet hinein
    p2 = seg(t, 0.45, 0.8)
    x2 = 260 - 260*seg(t, 0.45, 0.6); y2 = -230 + 440*seg(t, 0.6, 0.8)
    tri(x2, y2, 60); col(GR, A*0.25, ctx); ctx.fill_preserve(); glow_stroke(ctx, GR, A, 4)
    q2 = seg(t, 0.82, 0.92)
    if q2 > 0: check(ctx, 200, 210, 60, GR, A*q2); text(ctx, "passt nur richtig herum", 0, 380, 34, c=GREY, a=A*q2)

def d_blatt(ctx, t, A):
    p = seg(t, 0, 0.25)
    box(ctx, -210, -300 + (1-p)*30, 420, 580, LI, A*p, r=18)
    q = seg(t, 0.25, 0.45)
    if q > 0:
        rrect(ctx, -160, -250, 320, 220, 12); col(GR, A*q*0.15, ctx); ctx.fill_preserve(); glow_stroke(ctx, GR, A*q, 3)
        ctx.move_to(-130, -60); ctx.line_to(-50, -150); ctx.line_to(10, -90); ctx.line_to(60, -130); ctx.line_to(130, -60)
        glow_stroke(ctx, GR, A*q, 4)
        dot(ctx, 90, -200, 16, GR, A*q)
    for i in range(3):
        r = seg(t, 0.45 + i*0.1, 0.6 + i*0.1)
        if r <= 0: continue
        y = 30 + i*70
        ring(ctx, -140, y, 20, GR, A*r, 3); text(ctx, str(i+1), -140, y + 10, 26, bold=True, a=A*r)
        ctx.move_to(-95, y); ctx.line_to(-95 + 240*r, y); ctx.set_line_width(10); ctx.set_line_cap(cairo.LINE_CAP_ROUND); col(TXT, A*0.5, ctx); ctx.stroke()
    s = seg(t, 0.8, 0.95)
    if s > 0: text(ctx, "1 Handgriff, 1 Blatt", 0, 360, 34, c=GREY, a=A*s)

def d_kanban(ctx, t, A):
    # Regal mit 6 Packungen, werden weniger
    ctx.move_to(-380, 150); ctx.line_to(380, 150); ctx.set_line_width(6); col(GREY, A*0.6, ctx); ctx.stroke()
    n = 6 - int(clamp(t/0.6)*4.999)
    for i in range(6):
        x = -330 + i*115
        if i < n:
            box(ctx, x, 20, 90, 125, LI, A, r=10)
        else:
            rrect(ctx, x, 20, 90, 125, 10); ctx.set_dash([6, 10]); ctx.set_line_width(2); col(GREY, A*0.4, ctx); ctx.stroke(); ctx.set_dash([])
    # Mindestbestand-Linie nach Packung 2
    ctx.move_to(-330 + 2*115 - 12, -20); ctx.line_to(-330 + 2*115 - 12, 190); ctx.set_dash([8, 8]); glow_stroke(ctx, GR, A*0.8, 3); ctx.set_dash([])
    text(ctx, "Mindestbestand", -330 + 2*115 - 12, 240, 30, c=GR, a=A)
    q = seg(t, 0.62, 0.8)
    if q > 0:
        ctx.save(); ctx.translate(0, -230 + (1-q)*40); ctx.rotate(-0.06)
        box(ctx, -190, -60, 380, 120, GR, A*q, r=16)
        text(ctx, "Nachkaufen", 0, 14, 44, face=HEAD, c=GR, a=A*q)
        ctx.restore()

def d_pull(ctx, t, A):
    xs = [-300, 0, 300]; names = ["Vorne", "Mitte", "Kundin"]
    for x, nm in zip(xs, names):
        box(ctx, x - 100, -70, 200, 140, LI, A); text(ctx, nm, x, 12, 34, bold=True, a=A)
    # Signal von rechts nach links (oben)
    p = seg(t, 0.05, 0.45)
    line(ctx, [(300, -150), (-300, -150)], GR, A*0.35, 3, dash=[4, 12])
    if 0 < p < 1: dot(ctx, 300 - 600*p, -150, 14, GR, A)
    text(ctx, "Bedarf", 0, -190, 32, c=GR, a=A*seg(t, 0.05, 0.2))
    # Lieferung von links nach rechts (unten)
    q = seg(t, 0.5, 0.9)
    line(ctx, [(-300, 150), (300, 150)], LI, A*0.35, 3, dash=[4, 12])
    if q > 0:
        x = -300 + 600*q
        rrect(ctx, x - 28, 122, 56, 56, 8); col(LI, A, ctx); ctx.fill()
    text(ctx, "Lieferung", 0, 230, 32, c=LI, a=A*seg(t, 0.5, 0.65))

def d_durchlauf(ctx, t, A):
    segs = [("w", 0.18), ("a", 0.05), ("w", 0.25), ("a", 0.04), ("w", 0.3), ("a", 0.06), ("w", 0.12)]
    x0, Wd, y = -400, 800, -40
    p = seg(t, 0.05, 0.7)
    acc = 0
    for k, f in segs:
        a0 = acc; acc += f
        vis = clamp((p - a0) / f)
        if vis <= 0: continue
        w = Wd*f*vis
        c = GR if k == "a" else LI
        rrect(ctx, x0 + Wd*a0 + 3, y - 50, max(w - 6, 2), 100, 10)
        col(c, A*(0.9 if k == "a" else 0.35), ctx); ctx.fill()
    ctx.move_to(x0, 110); ctx.line_to(x0 + Wd*p, 110); ctx.set_line_width(3); col(GREY, A*0.6, ctx); ctx.stroke()
    text(ctx, "Start", x0, 160, 30, c=GREY, a=A, align="l")
    text(ctx, "fertig", x0 + Wd, 160, 30, c=GREY, a=A*seg(t, 0.65, 0.75), align="r")
    q = seg(t, 0.75, 0.9)
    if q > 0:
        rrect(ctx, -330, 240, 40, 40, 8); col(GR, A*q*0.9, ctx); ctx.fill(); text(ctx, "Arbeit", -270, 272, 34, bold=True, a=A*q, align="l")
        rrect(ctx, 40, 240, 40, 40, 8); col(LI, A*q*0.35, ctx); ctx.fill(); text(ctx, "Warten", 100, 272, 34, bold=True, a=A*q, align="l")

CHAPTERS = [("Erkennen", 4), ("Aufräumen", 3), ("Im Fluss", 3)]
CONCEPTS = [
    ("Erkennen", "Verschwendung", "alles, was Zeit frisst und keinem was bringt", d_verschwendung, "Verschwendung"),
    ("Erkennen", "Hingehen", "schau dir das Problem dort an, wo es passiert", d_genchi, "Hingehen"),
    ("Erkennen", "5x Warum", "so lange fragen, bis die echte Ursache auftaucht", d_5why, "5x Warum"),
    ("Erkennen", "PDCA", "planen, tun, prüfen, verbessern", d_pdca, "PDCA"),
    ("Aufräumen", "5S", "aussortieren, ordnen, sauber halten", d_5s, "5S"),
    ("Aufräumen", "Poka Yoke", "mach den Fehler unmöglich, statt ihn zu verbieten", d_pokayoke, "Poka Yoke"),
    ("Aufräumen", "Ein-Blatt-Anleitung", "ein Handgriff, ein Blatt, mit Bild", d_blatt, "Ein Blatt"),
    ("Im Fluss", "Nachkauf-Karte", "Vorrat unten? Karte liegt da. Nachkaufen.", d_kanban, "Nachkauf-Karte"),
    ("Im Fluss", "Ziehen statt Schieben", "erst liefern, wenn jemand etwas braucht", d_pull, "Ziehen"),
    ("Im Fluss", "Durchlaufzeit", "der Auftrag liegt meist rum, die Arbeit geht schnell", d_durchlauf, "Durchlaufzeit"),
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
        text(ctx, "Lean", W/2, 1250 + (1-p)*30, 190, face=HEAD, c=GR, a=A*p)
        text(ctx, "in 10 Handgriffen", W/2, 1350 + (1-p)*30, 64, face=HEAD, c=TXT, a=A*p)
        q = seg(lt, 1.4, 1.9)
        text(ctx, "Für alle, die plötzlich", W/2, 1480, 40, c=GREY, a=A*q)
        text(ctx, "Prozesse am Hals haben.", W/2, 1530, 40, c=GREY, a=A*q)
        for i in range(10):
            x = W/2 - 225 + i*50
            ctx.move_to(x, 1640); ctx.line_to(x + 34, 1640); ctx.set_line_width(6); ctx.set_line_cap(cairo.LINE_CAP_ROUND)
            col(GR if i < 1 else GREY, A*(1 if i < 1 else 0.3), ctx); ctx.stroke()
        chrome(ctx)
    elif kind == "chapter":
        ch, n = data
        p = seg(lt, 0, 0.5)
        text(ctx, ch, W/2, 940 + (1-p)*30, 150 if len(ch) < 10 else 130, face=HEAD, c=LI, a=A*p)
        text(ctx, f"{n} Handgriffe", W/2, 1040, 48, c=GREY, a=A*seg(lt, 0.3, 0.7))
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
        wurm(ctx, W/2, 700, 560, A*seg(lt, 0, 0.5))
        p = seg(lt, 0.3, 0.8)
        text(ctx, "Welcher Handgriff", W/2, 1130, 76, face=HEAD, c=TXT, a=A*p)
        text(ctx, "fehlt dir noch?", W/2, 1220, 76, face=HEAD, c=GR, a=A*p)
        q = seg(lt, 0.9, 1.4)
        text(ctx, "Schreib's in die Kommentare.", W/2, 1340, 42, c=GREY, a=A*q)
        text(ctx, "Alle 10 zum Ausprobieren:", W/2, 1500, 40, c=TXT, a=A*q)
        text(ctx, "Lernwerkstatt auf prozesswurm.de", W/2, 1560, 44, bold=True, c=LI, a=A*q)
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
