exec(open("lib_head.py").read())
exec(open("lib_body.py").read().split("# ================= Ablauf eines Reels")[0])

KUD = cairo.ImageSurface.create_from_png("kuddel-full.png")
LIGHT = (0.96, 0.95, 0.92)

def img(ctx, s, cx, cy, width, a):
    sc = width / s.get_width()
    ctx.save(); ctx.translate(cx - width/2, cy - s.get_height()*sc/2); ctx.scale(sc, sc)
    ctx.set_source_surface(s, 0, 0); ctx.paint_with_alpha(a); ctx.restore()

def wrap(ctx, s, size, maxw, face=BODY, bold=False):
    ctx.select_font_face(face, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    out, cur = [], ""
    for w in s.split():
        t = (cur + " " + w).strip()
        if ctx.text_extents(t)[4] > maxw and cur: out.append(cur); cur = w
        else: cur = t
    if cur: out.append(cur)
    return out

def para(ctx, s, x, y, size, maxw, lh=1.22, **kw):
    lines = wrap(ctx, s, size, maxw, kw.get("face", BODY), kw.get("bold", False))
    for i, l in enumerate(lines): text(ctx, l, x, y + i*size*lh, size, **kw)
    return len(lines)*size*lh

def kudbox(ctx, cx, cy, w, h, a, dy=0):
    rrect(ctx, cx - w/2, cy - h/2 + dy, w, h, 26); col(LIGHT, a, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, a, 4)
    img(ctx, KUD, cx, cy + dy, min(w*0.86, h*0.86*480/589), a)

def wurmbox(ctx, cx, cy, w, h, a, dy=0):
    rrect(ctx, cx - w/2, cy - h/2 + dy, w, h, 26); col(CI, a, ctx); ctx.fill_preserve(); glow_stroke(ctx, GR, a, 4)
    img(ctx, WURM, cx, cy + dy, w*0.86, a)

def bubble(ctx, s, x, y, w, c, a, tail="up", size=48):
    ctx.save()
    lines = wrap(ctx, s, size, w - 80, BODY, True)
    h = len(lines)*size*1.25 + 60
    rrect(ctx, x - w/2, y, w, h, 34); col(CI, a, ctx); ctx.fill_preserve(); glow_stroke(ctx, c, a, 4)
    if tail == "up":
        ctx.new_path(); ctx.move_to(x - 40, y + 2); ctx.line_to(x, y - 44); ctx.line_to(x + 40, y + 2); col(CI, a, ctx); ctx.fill()
        ctx.move_to(x - 40, y); ctx.line_to(x, y - 44); ctx.line_to(x + 40, y); glow_stroke(ctx, c, a, 4)
    for i, l in enumerate(lines): text(ctx, l, x, y + 30 + size*0.95 + i*size*1.25, size, bold=True, a=a)
    ctx.restore()
    return h

def chrome(ctx, num=None, tot=3):
    text(ctx, "@prozesswurm", 60, 110, 34, bold=True, c=TXT, a=0.85, align="l")
    text(ctx, "Mit KI erstellt", W - 40, H - 40, 26, c=TXT, a=0.45, align="r")
    if num is not None:
        text(ctx, f"{num} / {tot}", W/2, 200, 32, bold=True, c=GREY)
        ctx.move_to(W/2 - 160, 228); ctx.line_to(W/2 + 160, 228); ctx.set_line_width(3); col(GREY, 0.3, ctx); ctx.stroke()
        ctx.move_to(W/2 - 160, 228); ctx.line_to(W/2 - 160 + 320*num/tot, 228); glow_stroke(ctx, GR, 1, 3)

# ---------------- Szenen ----------------
def s_title(F):
    def f(ctx, lt, d, A):
        p = seg(lt, 0, 0.5)
        rrect(ctx, W/2 - 110, 250, 220, 60, 30); col(GR, A*p*0.15, ctx); ctx.fill_preserve(); glow_stroke(ctx, GR, A*p, 3)
        text(ctx, "Lernfilm", W/2, 291, 32, bold=True, c=GR, a=A*p)
        lines = wrap(ctx, F["title"], 96, 960, HEAD)
        y = 430
        for l in lines: text(ctx, l, W/2, y + (1-p)*20, 96, face=HEAD, c=TXT, a=A*p, maxw=980); y += 104
        q = seg(lt, 0.4, 0.9)
        kudbox(ctx, 300, y + 330, 380, 470, A*q, (1-q)*30)
        wurmbox(ctx, 780, y + 330, 380, 470, A*seg(lt, 0.6, 1.1), (1-seg(lt, 0.6, 1.1))*30)
        r = seg(lt, 1.1, 1.6)
        text(ctx, "Doktor Kuddelmuddel", 300, y + 620, 34, bold=True, c=LI, a=A*r)
        text(ctx, "Prozesswurm", 780, y + 620, 34, bold=True, c=GR, a=A*r)
        text(ctx, "Chaos trifft Ordnung.", W/2, y + 740, 46, face=HEAD, c=TXT, a=A*r)
        chrome(ctx)
    return f

def s_kud(F):
    def f(ctx, lt, d, A):
        p = seg(lt, 0, 0.45)
        kudbox(ctx, W/2, 640, 520, 640, A*p, (1-p)*30)
        text(ctx, "Doktor Kuddelmuddel", W/2, 1010, 36, bold=True, c=LI, a=A*p)
        q = seg(lt, 0.5, 0.9)
        bubble(ctx, F["kud"], W/2, 1110 + (1-q)*20, 900, LI, A*q)
        chrome(ctx)
    return f

def s_wurm(F):
    def f(ctx, lt, d, A):
        p = seg(lt, 0, 0.45)
        wurmbox(ctx, W/2, 620, 560, 560, A*p, (1-p)*30)
        text(ctx, "Prozesswurm", W/2, 960, 36, bold=True, c=GR, a=A*p)
        q = seg(lt, 0.5, 0.9)
        bubble(ctx, F["wurm"], W/2, 1060 + (1-q)*20, 900, GR, A*q)
        chrome(ctx)
    return f

def s_point(F, i):
    title, sub, fn = F["points"][i]
    def f(ctx, lt, d, A):
        p = seg(lt, 0.05, 0.45)
        text(ctx, F["short"], W/2, 330, 42, c=GREY, a=A*p, maxw=980)
        text(ctx, title, W/2, 460 + (1-p)*20, 100, face=HEAD, c=GR, a=A*p, maxw=980)
        q = seg(lt, 0.25, 0.6)
        para(ctx, sub, W/2, 545, 42, 940, c=TXT, a=A*q*0.9)
        ctx.save(); ctx.translate(W/2, 1120); ctx.scale(1.15, 1.15)
        fn(ctx, clamp((lt - 0.4) / (d - 0.9)), A)
        ctx.restore()
        chrome(ctx, i + 1, len(F["points"]))
    return f

def s_team(F):
    def f(ctx, lt, d, A):
        p = seg(lt, 0, 0.4)
        text(ctx, "Zusammen", W/2, 330, 46, c=GREY, a=A*p)
        text(ctx, "Die Mischung macht's", W/2, 440, 88, face=HEAD, c=TXT, a=A*p, maxw=980)
        q = seg(lt, 0.3, 0.7)
        kudbox(ctx, 290, 790, 400, 470, A*q, (1-q)*30)
        wurmbox(ctx, 790, 790, 400, 470, A*q, (1-q)*30)
        # Verbindung
        r = seg(lt, 0.7, 1.0)
        ctx.new_path(); ctx.move_to(490, 790); ctx.line_to(490 + 100*r, 790); glow_stroke(ctx, TXT, A*r*0.6, 4)
        heart_like = seg(lt, 0.9, 1.1)
        if heart_like > 0:
            ring(ctx, W/2, 790, 34, TXT, A*heart_like, 3); text(ctx, "+", W/2, 806, 48, face=HEAD, c=TXT, a=A*heart_like)
        for k, (x, c, items) in enumerate(((290, LI, F["team"][0]), (790, GR, F["team"][1]))):
            for j, it in enumerate(items):
                s2 = seg(lt, 1.0 + k*0.3 + j*0.15, 1.3 + k*0.3 + j*0.15)
                y = 1090 + j*110
                rrect(ctx, x - 230, y - 45, 460, 90, 45); col(c, A*s2*0.15, ctx); ctx.fill_preserve(); glow_stroke(ctx, c, A*s2, 3)
                text(ctx, it, x, y + 12, 34, bold=True, a=A*s2, maxw=420)
        u = seg(lt, 2.0, 2.5)
        para(ctx, F["line"], W/2, 1380, 50, 960, face=HEAD, c=GR, a=A*u)
        chrome(ctx)
    return f

def s_merk(F):
    def f(ctx, lt, d, A):
        p = seg(lt, 0, 0.4)
        img(ctx, WURM, W/2 - 180, 560, 300, A*p)
        rrect(ctx, W/2 + 40, 420, 230, 280, 20); col(LIGHT, A*p, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, A*p, 3)
        img(ctx, KUD, W/2 + 155, 560, 200, A*p)
        text(ctx, "Zum Merken", W/2, 820, 46, bold=True, c=GR, a=A*p)
        q = seg(lt, 0.3, 0.8)
        para(ctx, F["merk"], W/2, 940 + (1-q)*20, 76, 960, face=HEAD, c=TXT, a=A*q)
        r = seg(lt, 1.0, 1.4)
        text(ctx, "Jetzt die Lektion durchgehen.", W/2, 1440, 40, c=GREY, a=A*r)
        chrome(ctx)
    return f

def make(F):
    sc = [(s_title(F), 3.2), (s_kud(F), 3.8), (s_wurm(F), 3.8)]
    sc += [(s_point(F, i), 3.6) for i in range(len(F["points"]))]
    sc += [(s_team(F), 4.8), (s_merk(F), 3.8)]
    return sc

def bg():
    bgs = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); b = cairo.Context(bgs)
    b.set_source_rgb(*BG); b.paint()
    g = cairo.RadialGradient(W/2, 900, 50, W/2, 900, 900)
    g.add_color_stop_rgba(0, CI[0], CI[1], CI[2], 1); g.add_color_stop_rgba(1, BG[0], BG[1], BG[2], 1)
    b.set_source(g); b.paint()
    r = random.Random(7)
    for _ in range(90):
        b.arc(r.uniform(0, W), r.uniform(0, H), r.uniform(1, 2.4), 0, 2*math.pi)
        b.set_source_rgba(TXT[0], TXT[1], TXT[2], r.uniform(0.04, 0.14)); b.fill()
    return bgs

def run(F, mode):
    SC = make(F); TOT = sum(d for _, d in SC)
    bgs = bg()
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); ctx = cairo.Context(surf)
    def render(t, hold=False):
        ctx.set_source_surface(bgs, 0, 0); ctx.paint()
        acc = 0
        for fn, d in SC:
            if t < acc + d:
                lt = t - acc
                A = 1.0 if hold else clamp(lt / 0.25) * clamp((d - lt) / 0.25)
                fn(ctx, lt, d, A); break
            acc += d
        surf.flush()
    import os
    os.makedirs("filme", exist_ok=True)
    if mode == "stills":
        acc = 0
        for i, (fn, d) in enumerate(SC):
            render(acc + d - 0.3, hold=True); surf.write_to_png(f"filme/{F['id']}_s{i:02d}.png"); acc += d
        return TOT
    if mode == "poster":
        render(SC[0][1] - 0.3, hold=True)
        surf.write_to_png(f"filme/{F['id']}_poster.png"); return TOT
    out = f"filme/{F['id']}.mp4"; n = int(round(TOT*FPS))
    ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-vf", "scale=720:1280", "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-profile:v", "high", "-pix_fmt", "yuv420p",
                           "-an", "-movflags", "+faststart", out + ".tmp.mp4"], stdin=subprocess.PIPE)
    for i in range(n):
        render(i / FPS); ff.stdin.write(bytes(surf.get_data()))
    ff.stdin.close(); rc = ff.wait()
    if rc == 0: os.rename(out + ".tmp.mp4", out)
    return (rc, TOT)
