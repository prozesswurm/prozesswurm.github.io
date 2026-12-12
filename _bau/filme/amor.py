exec(open("lib_head.py").read())
exec(open("lib_body.py").read().split("# ================= Ablauf eines Reels")[0])

KUD = cairo.ImageSurface.create_from_png("kuddel-full.png")

def img(ctx, surfc, cx, cy, width, a):
    s = width / surfc.get_width()
    ctx.save(); ctx.translate(cx - width/2, cy - surfc.get_height()*s/2); ctx.scale(s, s)
    ctx.set_source_surface(surfc, 0, 0); ctx.paint_with_alpha(a); ctx.restore()

def heart(ctx, x, y, s, c, a, fill=True):
    ctx.new_path()
    ctx.move_to(x, y + s*0.35)
    ctx.curve_to(x - s*1.1, y - s*0.35, x - s*0.45, y - s*1.05, x, y - s*0.45)
    ctx.curve_to(x + s*0.45, y - s*1.05, x + s*1.1, y - s*0.35, x, y + s*0.35)
    ctx.close_path()
    if fill: col(c, a*0.9, ctx); ctx.fill_preserve()
    glow_stroke(ctx, c, a, 4)

AX, BX, PY, PR = 270, 810, 1000, 150

def proc(ctx, x, y, name, lt, A, spin=1.0, c=GR):
    ctx.new_path(); ctx.arc(x, y, PR, 0, 2*math.pi); col(CI, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, c, A, 4)
    a = -math.pi/2 + lt*spin*2.2
    dot(ctx, x + math.cos(a)*PR, y + math.sin(a)*PR, 13, c, A)
    text(ctx, "Prozess", x, y - 6, 38, face=HEAD, c=TXT, a=A)
    text(ctx, name, x, y + 48, 60, face=HEAD, c=c, a=A)

def bridge(ctx, A, frac=1.0, c=GR, lw=6):
    line(ctx, [(AX + PR, PY), (BX - PR, PY)], c, A, lw, frac=frac)

def header(ctx, small, big, A, lt, bigc=GR):
    p = seg(lt, 0.05, 0.45)
    text(ctx, small, W/2, 330, 46, c=TXT, a=A*p, maxw=980)
    text(ctx, big, W/2, 460 + (1-p)*20, 104, face=HEAD, c=bigc, a=A*p, maxw=980)

def chrome(ctx, num=None):
    text(ctx, "@prozesswurm", 60, 110, 34, bold=True, c=TXT, a=0.85, align="l")
    text(ctx, "Mit KI erstellt", W - 40, H - 40, 26, c=TXT, a=0.45, align="r")
    if num is not None:
        text(ctx, f"{num} / 4", W/2, 200, 32, bold=True, c=GREY)
        ctx.move_to(W/2 - 160, 228); ctx.line_to(W/2 + 160, 228); ctx.set_line_width(3); col(GREY, 0.3, ctx); ctx.stroke()
        ctx.move_to(W/2 - 160, 228); ctx.line_to(W/2 - 160 + 320*num/4, 228); glow_stroke(ctx, GR, 1, 3)

def s_hook(ctx, lt, d, A):
    img(ctx, WURM, W/2 - 60, 640, 560, A*seg(lt, 0, 0.4))
    # Herzen fliegen
    for i, (dx, dy, s) in enumerate(((300, -230, 46), (360, -60, 30), (250, 60, 22))):
        p = seg(lt, 0.3 + i*0.2, 0.7 + i*0.2)
        heart(ctx, W/2 + dx, 640 + dy - p*40 + 6*math.sin(lt*4 + i), s, GR if i == 0 else LI, A*p)
    p = seg(lt, 0.5, 1.0)
    text(ctx, "Der Prozess", W/2, 1130 + (1-p)*30, 110, face=HEAD, c=TXT, a=A*p)
    text(ctx, "hat ein Date.", W/2, 1240 + (1-p)*30, 110, face=HEAD, c=TXT, a=A*p)
    q = seg(lt, 1.2, 1.7)
    text(ctx, "Und ich bin der Amor.", W/2, 1380, 62, face=HEAD, c=GR, a=A*q)
    chrome(ctx)

def s_allein(ctx, lt, d, A):
    header(ctx, "Ohne Beziehung", "dreht sich jeder", A, lt, bigc=LI)
    text(ctx, "nur im Kreis.", W/2, 560, 70, face=HEAD, c=LI, a=A*seg(lt, 0.2, 0.6))
    proc(ctx, AX, 830, "A", lt*2.5, A, c=LI); proc(ctx, BX, 830, "B", -lt*2.5, A, c=LI)
    # Kuddelmuddel im hellen Kasten
    q = seg(lt, 0.9, 1.4)
    if q > 0:
        bx, by, bw, bh = 120, 1110, 330, 420
        rrect(ctx, bx, by + (1-q)*30, bw, bh, 24); col(TXT, A*q, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, A*q, 4)
        img(ctx, KUD, bx + bw/2, by + bh/2 + (1-q)*30, 300, A*q)
        r = seg(lt, 1.4, 1.9)
        rrect(ctx, 490, 1180, 480, 260, 30); col(CI, A*r, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, A*r, 3)
        ctx.new_path(); ctx.move_to(490, 1300); ctx.line_to(450, 1330); ctx.line_to(490, 1340); ctx.close_path(); col(CI, A*r, ctx); ctx.fill()
        for k, l in enumerate(["Beziehung?", "Zwischen Prozessen?", "So ein Schmarrn!"]):
            text(ctx, l, 730, 1255 + k*65, 40, bold=True, c=LI if k == 2 else TXT, a=A*r, maxw=440)
    chrome(ctx)

def s_bund(ctx, lt, d, A, idx):
    titles = [("Übergabe", "Was wandert von A nach B?"), ("Takt", "Wann darf B loslegen?"),
              ("Verantwortung", "Wer übernimmt an der Grenze?"), ("Rückmeldung", "Was lernt A vom Ergebnis?")]
    small = ["Was eine gute Beziehung braucht"]*4
    big, sub = titles[idx]
    header(ctx, small[idx], big, A, lt)
    text(ctx, sub, W/2, 560, 44, c=TXT, a=A*seg(lt, 0.25, 0.6)*0.9, maxw=980)
    proc(ctx, AX, PY, "A", lt, A); proc(ctx, BX, PY, "B", lt, A)
    bridge(ctx, A*0.35, c=GREY, lw=3)
    t = clamp((lt - 0.4) / (d - 0.9))
    if idx == 0:
        bridge(ctx, A, frac=1.0, c=GR, lw=4)
        for k, l in enumerate(["Daten", "Freigabe", "Info"]):
            p = seg(t, k*0.22, k*0.22 + 0.45)
            if 0 < p < 1:
                x = AX + PR + (BX - AX - 2*PR)*p
                rrect(ctx, x - 50, PY - 110, 100, 64, 10); col(GR, A, ctx); ctx.fill()
                text(ctx, l, x, PY - 68, 24, bold=True, c=BG, a=A, maxw=90)
        text(ctx, "Daten, Freigaben, Infos", W/2, PY + 260, 40, c=GREY, a=A*seg(t, 0.5, 0.7))
    elif idx == 1:
        # Ampel in der Mitte
        cx = W/2
        rrect(ctx, cx - 50, PY - 230, 100, 190, 30); col(CI, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, GREY, A*0.7, 3)
        go = t > 0.5
        dot(ctx, cx, PY - 180, 26, LI if not go else GREY, A*(1 if not go else 0.25))
        dot(ctx, cx, PY - 92, 26, GR if go else GREY, A*(1 if go else 0.25))
        bridge(ctx, A, frac=seg(t, 0.5, 0.8), c=GR, lw=5)
        text(ctx, "warten" if not go else "jetzt!", cx, PY + 90, 46, face=HEAD, c=LI if not go else GR, a=A)
        text(ctx, "B startet erst, wenn A so weit ist", W/2, PY + 260, 40, c=GREY, a=A*seg(t, 0.6, 0.8))
    elif idx == 2:
        cx = W/2
        ctx.move_to(cx, PY - 300); ctx.line_to(cx, PY + 200); ctx.set_dash([10, 12]); glow_stroke(ctx, LI, A*0.8, 3); ctx.set_dash([])
        text(ctx, "Abteilungsgrenze", cx, PY - 320, 30, c=LI, a=A)
        bridge(ctx, A, c=GR, lw=4)
        p = seg(t, 0.15, 0.45)
        if p > 0:
            person(ctx, cx, PY - 110 + (1-p)*40, 100, GR, A*p)
            heart(ctx, cx + 80, PY - 190, 22, GR, A*seg(t, 0.4, 0.55))
        text(ctx, "eine Person kümmert sich", W/2, PY + 260, 40, c=GREY, a=A*seg(t, 0.5, 0.7))
    else:
        bridge(ctx, A, c=GR, lw=4)
        pts = [(BX, PY + PR + 10)]
        for k in range(1, 21):
            u = k/20; x = BX + (AX - BX)*u; y = PY + PR + 10 + 140*math.sin(u*math.pi)
            pts.append((x, y))
        end = line(ctx, pts, LI, A, 5, frac=seg(t, 0.1, 0.7))
        if end and seg(t, 0.1, 0.7) < 1: dot(ctx, end[0], end[1], 14, LI, A)
        text(ctx, "aus Fehlern wird's beim nächsten Mal besser", W/2, PY + 360, 38, c=GREY, a=A*seg(t, 0.6, 0.8), maxw=960)
    chrome(ctx, idx + 1)

def s_fazit(ctx, lt, d, A):
    p = seg(lt, 0.05, 0.45)
    text(ctx, "Mein Fazit vom Prozesswurm-Bau:", W/2, 330, 44, c=TXT, a=A*p, maxw=980)
    text(ctx, "Der Stau entsteht", W/2, 450, 84, face=HEAD, c=TXT, a=A*p)
    text(ctx, "meistens dazwischen.", W/2, 545, 84, face=HEAD, c=GR, a=A*p, maxw=980)
    proc(ctx, AX, PY, "A", lt, A); proc(ctx, BX, PY, "B", lt*0.3, A)
    bridge(ctx, A*0.6, c=LI, lw=4)
    q = seg(lt, 0.6, 1.4)
    for k in range(int(q*9)):
        x = W/2 - 80 + (k % 3)*55; y = PY - 40 - (k // 3)*55
        rrect(ctx, x - 22, y - 22, 44, 44, 6); col(LI, A*0.8, ctx); ctx.fill()
    r = seg(lt, 1.5, 2.0)
    text(ctx, "nicht im Prozess selbst", W/2, PY + 260, 44, bold=True, c=GREY, a=A*r)
    chrome(ctx)

def s_frage(ctx, lt, d, A):
    img(ctx, WURM, W/2, 560, 460, A*seg(lt, 0, 0.4))
    p = seg(lt, 0.3, 0.8)
    text(ctx, "Wie läuft's zwischen", W/2, 900, 64, face=HEAD, c=TXT, a=A*p)
    text(ctx, "euren Prozessen?", W/2, 975, 64, face=HEAD, c=TXT, a=A*p)
    for k, (l, c, y) in enumerate((("Traum-Ehe", GR, 1120), ("Es ist kompliziert", LI, 1260))):
        q = seg(lt, 0.7 + k*0.3, 1.0 + k*0.3)
        rrect(ctx, 170, y - 55 + (1-q)*20, 740, 110, 55); col(c, A*q*0.15, ctx); ctx.fill_preserve(); glow_stroke(ctx, c, A*q, 4)
        heart(ctx, 250, y + 8 + (1-q)*20, 26, c, A*q, fill=(k == 0))
        text(ctx, l, 560, y + 18 + (1-q)*20, 50, face=HEAD, c=c, a=A*q)
    r = seg(lt, 1.5, 2.0)
    text(ctx, "Schreib's in die Kommentare.", W/2, 1430, 42, c=GREY, a=A*r)
    text(ctx, "SALVE", W/2, 1530, 52, face=HEAD, c=GR, a=A*r)
    chrome(ctx)

SC = [(s_hook, 3.4), (s_allein, 3.6)] + [((lambda i: (lambda c, l, d, a: s_bund(c, l, d, a, i)))(i), 3.0) for i in range(4)] + [(s_fazit, 3.4), (s_frage, 4.0)]
TOT = sum(d for _, d in SC)

bgs = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); b = cairo.Context(bgs)
b.set_source_rgb(*BG); b.paint()
g = cairo.RadialGradient(W/2, 900, 50, W/2, 900, 900)
g.add_color_stop_rgba(0, CI[0], CI[1], CI[2], 1); g.add_color_stop_rgba(1, BG[0], BG[1], BG[2], 1)
b.set_source(g); b.paint()
r = random.Random(7)
for _ in range(90):
    b.arc(r.uniform(0, W), r.uniform(0, H), r.uniform(1, 2.4), 0, 2*math.pi)
    b.set_source_rgba(TXT[0], TXT[1], TXT[2], r.uniform(0.04, 0.14)); b.fill()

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

if sys.argv[1] == "stills":
    acc = 0
    for i, (fn, d) in enumerate(SC):
        render(acc + d - 0.3, hold=True); surf.write_to_png(f"Amor_{i+1:02d}.png"); acc += d
    print("total", TOT)
else:
    out = "Prozess_hat_ein_Date.mp4"; n = int(round(TOT*FPS))
    ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-shortest",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-profile:v", "high", "-pix_fmt", "yuv420p",
                           "-c:a", "aac", "-b:a", "64k", "-movflags", "+faststart", out + ".tmp.mp4"], stdin=subprocess.PIPE)
    for i in range(n):
        render(i / FPS); ff.stdin.write(bytes(surf.get_data()))
    ff.stdin.close(); rc = ff.wait()
    if rc == 0:
        import os; os.rename(out + ".tmp.mp4", out)
    print("done", rc, n, TOT)
