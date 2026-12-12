
# ================= Vorlagen fuer Grafiken =================
import random

def ki_chip(ctx, x, y, a, s=1.0):
    if a <= 0: return
    w, h = 78*s, 46*s
    rrect(ctx, x - w/2, y - h/2, w, h, h/2); col(LI, a*0.22, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, a, 3)
    text(ctx, "KI", x, y + 12*s, 32*s, bold=True, c=LI, a=a)

def ki_ring(ctx, x, y, a, r=72):
    ring(ctx, x, y, r, LI, a, 4); text(ctx, "KI", x, y + 16, 46, face=HEAD, c=LI, a=a)

def cap(ctx, s, y, A, t, t0=0.8):
    if s: text(ctx, s, 0, y, 34, c=GREY, a=A*seg(t, t0, t0 + 0.12), maxw=880)

def T_chain(labels, ki=(), stau=None, caption=None, scan=False):
    def f(ctx, t, A):
        n = len(labels); gap = 40; bw = (880 - gap*(n-1))/n; x0 = -440
        cs = []
        for i, l in enumerate(labels):
            p = seg(t, i*0.08, i*0.08 + 0.2)
            x = x0 + i*(bw + gap); cs.append(x + bw/2)
            c = GR if (i == n-1 and stau is None) else LI
            box(ctx, x, -60, bw, 120, c, A*p)
            text(ctx, l, x + bw/2, 12, 30, bold=True, a=A*p, maxw=bw - 16)
            if i in ki: ki_chip(ctx, x + bw/2, -110, A*seg(t, 0.45, 0.6))
            if i < n - 1: line(ctx, [(x + bw + 4, 0), (x + bw + gap - 4, 0)], GREY, A*p*0.7, 3)
        if stau is not None:
            q = seg(t, 0.4, 0.6)
            x = cs[stau] - bw/2 - gap/2
            for k in range(5):
                rrect(ctx, x - 16 + (k % 2)*8, 80 + k*30, 32, 24, 5); col(LI, A*q*0.7, ctx); ctx.fill()
            text(ctx, "hier staut's", x, 290, 32, bold=True, c=LI, a=A*q)
            if scan:
                r = seg(t, 0.6, 0.8)
                ctx.new_path(); ctx.arc(x, 150, 90, 0, 2*math.pi); glow_stroke(ctx, GR, A*r, 4)
                ki_chip(ctx, x + 110, 70, A*r)
        else:
            fl = seg(t, 0.5, 0.9)
            if 0 < fl < 1: dot(ctx, x0 + 880*fl, 100, 13, GR, A)
        cap(ctx, caption, 380 if stau is not None else 230, A, t)
    return f

def _panel(ctx, kind, x, y, A, p):
    if p <= 0: return
    box(ctx, x - 130, y - 160, 260, 320, GR if kind in ("tidy", "flow", "list", "sheet") else LI, A*p, r=16)
    if kind == "messy":
        r = random.Random(5)
        for _ in range(9):
            cx, cy, ang = x + r.uniform(-80, 80), y + r.uniform(-110, 110), r.uniform(-1.2, 1.2)
            ctx.move_to(cx - 40*math.cos(ang), cy - 40*math.sin(ang)); ctx.line_to(cx + 40*math.cos(ang), cy + 40*math.sin(ang))
            ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(7); col(LI, A*p*0.7, ctx); ctx.stroke()
    elif kind == "text":
        for k in range(7):
            ctx.move_to(x - 95, y - 110 + k*36); ctx.line_to(x + 95 - (k % 3)*30, y - 110 + k*36)
            ctx.set_line_width(8); ctx.set_line_cap(cairo.LINE_CAP_ROUND); col(TXT, A*p*0.45, ctx); ctx.stroke()
    elif kind == "tidy":
        for k in range(9):
            rrect(ctx, x - 90 + (k % 3)*65, y - 100 + (k // 3)*70, 50, 50, 8); col(GR, A*p*0.8, ctx); ctx.fill()
    elif kind == "flow":
        for k in range(3):
            box(ctx, x - 70, y - 120 + k*90, 140, 56, GR, A*p, r=10, lw=2)
            if k < 2: line(ctx, [(x, y - 64 + k*90), (x, y - 30 + k*90)], GR, A*p, 3)
    elif kind == "list":
        for k in range(4):
            yy = y - 100 + k*65
            rrect(ctx, x - 95, yy - 18, 36, 36, 6); col(CI, A*p, ctx); ctx.fill_preserve(); glow_stroke(ctx, GR, A*p, 2)
            check(ctx, x - 77, yy, 22, GR, A*p)
            ctx.move_to(x - 40, yy); ctx.line_to(x + 90, yy); ctx.set_line_width(8); col(TXT, A*p*0.5, ctx); ctx.stroke()
    elif kind == "sheet":
        rrect(ctx, x - 95, y - 125, 190, 120, 10); col(GR, A*p*0.15, ctx); ctx.fill_preserve(); glow_stroke(ctx, GR, A*p, 2)
        ctx.move_to(x - 80, y - 25); ctx.line_to(x - 25, y - 85); ctx.line_to(x + 15, y - 50); ctx.line_to(x + 80, y - 25); glow_stroke(ctx, GR, A*p, 3)
        for k in range(3):
            ctx.move_to(x - 90, y + 30 + k*40); ctx.line_to(x + 90, y + 30 + k*40); ctx.set_line_width(8); col(TXT, A*p*0.5, ctx); ctx.stroke()

def T_transform(lkind, llabel, rkind, rlabel, caption=None, mid="KI"):
    def f(ctx, t, A):
        p1 = seg(t, 0.0, 0.2); p2 = seg(t, 0.25, 0.45); p3 = seg(t, 0.5, 0.7)
        _panel(ctx, lkind, -310, -20, A, p1); text(ctx, llabel, -310, 200, 32, bold=True, a=A*p1, maxw=300)
        line(ctx, [(-175, -20), (-80, -20)], GREY, A*0.7, 3, frac=p2)
        if mid == "KI": ki_ring(ctx, 0, -20, A*p2)
        else:
            ring(ctx, 0, -20, 72, GR, A*p2, 4); text(ctx, mid, 0, -8, 30, bold=True, c=GR, a=A*p2, maxw=120)
        line(ctx, [(80, -20), (175, -20)], GREY, A*0.7, 3, frac=p3)
        _panel(ctx, rkind, 310, -20, A, p3); text(ctx, rlabel, 310, 200, 32, bold=True, c=GR, a=A*p3, maxw=300)
        if 0 < seg(t, 0.25, 0.7) < 1:
            fx = -175 + 350*seg(t, 0.25, 0.7); dot(ctx, fx, -20, 12, GR, A)
        cap(ctx, caption, 320, A, t)
    return f

def T_split(lt, litems, rt, ritems, caption=None, lc=LI, rc=GR):
    def f(ctx, t, A):
        text(ctx, lt, -230, -260, 50, face=HEAD, c=lc, a=A)
        text(ctx, rt, 230, -260, 50, face=HEAD, c=rc, a=A*seg(t, 0.05, 0.2))
        ctx.move_to(0, -300); ctx.line_to(0, 230); ctx.set_line_width(2); col(GREY, A*0.3, ctx); ctx.stroke()
        n = max(len(litems), len(ritems)); k = 0
        for i in range(n):
            for side, items, c in ((-1, litems, lc), (1, ritems, rc)):
                if i < len(items):
                    p = seg(t, 0.1 + k*0.08, 0.25 + k*0.08); k += 1
                    x = side*230; y = -150 + i*120
                    rrect(ctx, x - 200, y - 42 + (1-p)*15, 400, 84, 42); col(c, A*p*0.15, ctx); ctx.fill_preserve(); glow_stroke(ctx, c, A*p, 3)
                    text(ctx, items[i], x, y + 11 + (1-p)*15, 32, bold=True, a=A*p, maxw=360)
        cap(ctx, caption, 330, A, t)
    return f

def T_branch(top, left, right, caption=None, ki_top=False):
    def f(ctx, t, A):
        p = seg(t, 0, 0.2)
        box(ctx, -210, -300, 420, 110, LI, A*p); text(ctx, top, 0, -233, 34, bold=True, a=A*p, maxw=390)
        if ki_top: ki_chip(ctx, 210, -300, A*p)
        for side, (lab, sub), c, i in ((-1, left, LI, 0), (1, right, GR, 1)):
            q = seg(t, 0.25 + i*0.25, 0.45 + i*0.25)
            line(ctx, [(0, -190), (0, -120), (side*250, -120), (side*250, -40)], c, A, 3, frac=q)
            r = seg(t, 0.4 + i*0.25, 0.55 + i*0.25)
            if r > 0:
                box(ctx, side*250 - 190, -40, 380, 130, c, A*r)
                text(ctx, lab, side*250, 15, 32, bold=True, a=A*r, maxw=350)
                text(ctx, sub, side*250, 60, 28, c=GREY, a=A*r, maxw=350)
                if c == GR: check(ctx, side*250, 170, 50, GR, A*r)
                else: cross(ctx, side*250, 170, 24, LI, A*r)
        cap(ctx, caption, 320, A, t)
    return f

def T_check(title, items, caption=None, ki=False, mark="ok"):
    def f(ctx, t, A):
        h = 160 + len(items)*110
        box(ctx, -270, -h/2 - 40, 540, h, LI, A, r=18)
        text(ctx, title, 0, -h/2 + 30, 38, face=HEAD, a=A, maxw=480)
        if ki: ki_chip(ctx, 270, -h/2 - 40, A*seg(t, 0.1, 0.25))
        for i, l in enumerate(items):
            p = seg(t, 0.15 + i*0.15, 0.3 + i*0.15)
            y = -h/2 + 120 + i*110
            mc = GR if mark == "ok" else LI
            rrect(ctx, -220, y - 30, 60, 60, 10); col(CI, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, mc if p > 0 else GREY, A, 3)
            if p > 0:
                if mark == "ok": check(ctx, -190, y, 36, GR, A*p)
                else: cross(ctx, -190, y, 14, LI, A*p, 5)
            text(ctx, l, -135, y + 12, 34, bold=True, a=A, align="l", maxw=380)
        cap(ctx, caption, h/2 + 40, A, t)
    return f

def T_cycle(labels, ki=(), mid=("und wieder", "von vorn"), caption=None):
    def f(ctx, t, A):
        R = 220; n = len(labels)
        ctx.new_path(); ctx.arc(0, 0, R, 0, 2*math.pi); ctx.set_line_width(4); col(GREY, A*0.35, ctx); ctx.stroke()
        prog = seg(t, 0.1, 0.85); ang = -math.pi/2 + 2*math.pi*prog
        ctx.new_path(); ctx.arc(0, 0, R, -math.pi/2, ang); ctx.set_line_cap(cairo.LINE_CAP_ROUND); glow_stroke(ctx, GR, A, 6)
        for i, l in enumerate(labels):
            a = -math.pi/2 + 2*math.pi*i/n
            on = prog >= i/n - 0.001
            x, y = math.cos(a)*R, math.sin(a)*R
            ring(ctx, x, y, 26, GR if on else LI, A)
            ca = math.cos(a)
            if abs(ca) < 0.3:
                lx, ly, al = 0, y + (70 if y > 0 else -50), "c"
            else:
                lx, ly, al = x + (50 if ca > 0 else -50), y + 12, ("l" if ca > 0 else "r")
            text(ctx, l, lx, ly, 34, bold=True, c=TXT if on else GREY, a=A, align=al, maxw=260)
            if i in ki:
                kx = x*0.68; ky = y*0.68
                ki_chip(ctx, kx, ky, A*seg(t, 0.5, 0.65), 0.85)
        if prog < 1: dot(ctx, math.cos(ang)*R, math.sin(ang)*R, 14, GR, A)
        if mid:
            q = seg(t, 0.85, 1)
            text(ctx, mid[0], 0, -6, 30, c=GREY, a=A*q); text(ctx, mid[1], 0, 32, 30, c=GREY, a=A*q)
        cap(ctx, caption, 390, A, t, 0.85)
    return f

def T_stairs(lo, hi, caption=None, ki_at=None):
    def f(ctx, t, A):
        steps = 5; pts = [(-400, 230)]
        for i in range(steps):
            x0 = -400 + i*160; y0 = 230 - i*90
            pts += [(x0 + 160, y0), (x0 + 160, y0 - 90)]
        fr = seg(t, 0.05, 0.75)
        line(ctx, pts, GR, A, 5, frac=fr)
        k = min(steps - 1, int(fr*steps)); x = -400 + 160*(fr*steps); y = 230 - 90*k - 30
        if fr < 1: dot(ctx, min(x, 400), y - 10, 14, GR, A)
        if ki_at is not None: ki_chip(ctx, -400 + ki_at*160 + 80, 230 - ki_at*90 + 50, A*seg(t, 0.4, 0.55))
        text(ctx, lo, -400, 300, 32, c=GREY, a=A, align="l")
        text(ctx, hi, 400, -260, 32, c=GR, a=A*seg(t, 0.7, 0.85), align="r")
        cap(ctx, caption, 380, A, t)
    return f

def T_warn(q, ans, caption=None):
    def f(ctx, t, A):
        p = seg(t, 0, 0.2)
        rrect(ctx, -330, -320, 660, 90, 45); col(CI, A*p, ctx); ctx.fill_preserve(); glow_stroke(ctx, TXT, A*p*0.7, 3)
        text(ctx, q, 0, -262, 32, bold=True, a=A*p, maxw=600)
        line(ctx, [(0, -230), (0, -180)], GREY, A*0.6, 3, frac=seg(t, 0.15, 0.25))
        ki_ring(ctx, 0, -110, A*seg(t, 0.2, 0.35), 66)
        line(ctx, [(0, -44), (0, 0)], GREY, A*0.6, 3, frac=seg(t, 0.35, 0.45))
        r = seg(t, 0.4, 0.55)
        box(ctx, -330, 0, 660, 150, LI, A*r)
        text(ctx, ans, 0, 65, 32, bold=True, a=A*r, maxw=600)
        text(ctx, "klingt sicher", 0, 115, 28, c=GREY, a=A*r)
        s2 = seg(t, 0.6, 0.75)
        if s2 > 0:
            ctx.new_path(); ctx.arc(250, 75, 60, 0, 2*math.pi); glow_stroke(ctx, LI, A*s2, 5)
            text(ctx, "?", 250, 98, 70, face=HEAD, c=LI, a=A*s2)
        u = seg(t, 0.75, 0.9)
        if u > 0:
            person(ctx, -60, 260, 80, GR, A*u); check(ctx, 60, 250, 50, GR, A*u)
        cap(ctx, caption, 390, A, t, 0.82)
    return f

def T_hub(center, spokes, caption=None, persons=True):
    def f(ctx, t, A):
        p = seg(t, 0, 0.2)
        ring(ctx, 0, -20, 110, GR, A*p, 4); text(ctx, center, 0, -8, 34, bold=True, c=GR, a=A*p, maxw=190)
        n = len(spokes); R = 300
        for i, l in enumerate(spokes):
            a = -math.pi/2 + 2*math.pi*i/n
            q = seg(t, 0.2 + i*0.08, 0.35 + i*0.08)
            x, y = math.cos(a)*R, math.sin(a)*R*0.85 - 20
            line(ctx, [(math.cos(a)*115, math.sin(a)*115*0.85 - 20), (x - math.cos(a)*55, y - math.sin(a)*55)], GR, A*q*0.7, 3, frac=q)
            if q > 0:
                if persons: person(ctx, x, y - 10, 70, LI, A*q)
                else: ring(ctx, x, y, 45, LI, A*q, 3)
                if l: text(ctx, l, x, y + 85, 30, bold=True, a=A*q, maxw=260)
        cap(ctx, caption, 400, A, t, 0.82)
    return f

def T_curve(labels, caption=None):
    def f(ctx, t, A):
        def yv(x):
            u = (x + 420)/840
            return -120 + 330*math.sin(min(u, 0.55)/0.55*math.pi/2)**1.2 * (1 if u < 0.55 else 1) - (0 if u < 0.55 else 460*(u - 0.55)/0.45)
        pts = [(x, yv(x)) for x in range(-420, 421, 12)]
        fr = seg(t, 0.05, 0.75)
        end = line(ctx, pts, GR, A, 5, frac=fr)
        if end and fr < 1: dot(ctx, end[0], end[1], 13, GR, A)
        xs = [-330, -200, 50, 300]
        for i, (l, x) in enumerate(zip(labels, xs)):
            q = seg(t, 0.1 + i*0.17, 0.25 + i*0.17)
            y = yv(x); up = i in (1, 2)
            if i == 3: text(ctx, l, x - 30, y + 10, 30, bold=True, c=TXT, a=A*q, align="r", maxw=230)
            else: text(ctx, l, x, y + (75 if up else -35), 30, bold=True, c=LI if up else TXT, a=A*q, maxw=230)
        cap(ctx, caption, 400, A, t, 0.82)
    return f

def T_bars(vals, goal=0.75, caption=None, ki_at=None, glabel="Ziel", labels=None, cols=None):
    def f(ctx, t, A):
        ctx.move_to(-400, 220); ctx.line_to(400, 220); ctx.set_line_width(3); col(GREY, A*0.5, ctx); ctx.stroke()
        gy = 220 - goal*420
        ctx.move_to(-400, gy); ctx.line_to(400, gy); ctx.set_dash([10, 10]); glow_stroke(ctx, LI, A*0.8, 3); ctx.set_dash([])
        text(ctx, glabel, -400, gy - 18, 30, c=LI, a=A, align="l")
        bw = 800/len(vals)
        for i, v in enumerate(vals):
            p = seg(t, 0.05 + i*0.1, 0.2 + i*0.1)
            if p <= 0: continue
            x = -400 + i*bw + bw*0.15; h = 420*v*p
            c = cols[i] if cols else (GR if v >= goal else LI)
            rrect(ctx, x, 220 - h, bw*0.7, h, 10); col(c, A*(0.85 if c == GR else 0.55), ctx); ctx.fill()
            if labels: text(ctx, labels[i], x + bw*0.35, 265, 34, bold=True, a=A*p)
            if ki_at is not None and i == ki_at: ki_chip(ctx, x + bw*0.35, 220 - h - 40, A*p)
        cap(ctx, caption, 330 if labels else 300, A, t)
    return f

def T_timeline(labels, caption=None, flag=True, pill=None):
    def f(ctx, t, A):
        n = len(labels); x0, x1 = (-400, 330) if flag else (-400, 400)
        fr = seg(t, 0.05, 0.75)
        ctx.move_to(x0, 0); ctx.line_to(x1, 0); ctx.set_line_width(4); col(GREY, A*0.35, ctx); ctx.stroke()
        line(ctx, [(x0, 0), (x1, 0)], GR, A, 5, frac=fr)
        for i, l in enumerate(labels):
            x = x0 + (x1 - x0)*i/(n - 1)
            on = fr >= i/(n - 1) - 0.001
            ring(ctx, x, 0, 22, GR if on else LI, A, 3)
            up = i % 2 == 0
            text(ctx, l, x, -50 if up else 75, 30, bold=True, c=TXT if on else GREY, a=A, maxw=220)
            if pill and on:
                rrect(ctx, x - 55, (40 if up else -90), 110, 46, 23); col(LI, A*0.2, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, A, 2)
                text(ctx, pill, x, (40 if up else -90) + 32, 26, bold=True, c=LI, a=A)
        if flag:
            q = seg(t, 0.72, 0.82)
            if q > 0:
                ctx.move_to(x1 + 10, 0); ctx.line_to(x1 + 10, -150); ctx.set_line_width(5); col(TXT, A*q, ctx); ctx.stroke()
                ctx.move_to(x1 + 10, -150); ctx.line_to(x1 + 90, -125); ctx.line_to(x1 + 10, -100); ctx.close_path(); col(GR, A*q, ctx); ctx.fill()
        cap(ctx, caption, 260, A, t)
    return f

def T_board(caption=None, ki=False):
    def f(ctx, t, A):
        cols = ["Offen", "In Arbeit", "Fertig"]
        for i, c in enumerate(cols):
            x = -420 + i*290
            rrect(ctx, x, -300, 260, 560, 18); col(CI, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, GR if i == 2 else LI, A*0.6, 2)
            text(ctx, c, x + 130, -245, 34, bold=True, c=GR if i == 2 else TXT, a=A)
        cards = [(0, 0, 2, 0.15), (0, 1, 1, 0.45), (0, 2, 0, 9)]
        for k, (c0, row, c1, tm) in enumerate(cards):
            p1 = seg(t, tm, tm + 0.2); p2 = seg(t, tm + 0.25, tm + 0.45) if c1 == 2 else 0
            cfrom = -420 + c0*290; cto = -420 + (1 if c1 >= 1 else 0)*290
            x = cfrom + (cto - cfrom)*p1
            if c1 == 2: x = x + 290*p2
            y = -190 + row*120
            c = GR if (c1 == 2 and p2 > 0.95) else LI
            box(ctx, x + 20, y, 220, 90, c, A, r=12, lw=2)
            ctx.move_to(x + 45, y + 35); ctx.line_to(x + 200, y + 35); ctx.set_line_width(8); ctx.set_line_cap(cairo.LINE_CAP_ROUND); col(TXT, A*0.5, ctx); ctx.stroke()
            ctx.move_to(x + 45, y + 62); ctx.line_to(x + 150, y + 62); ctx.stroke()
        if ki: ki_chip(ctx, -290, 200, A*seg(t, 0.2, 0.35))
        cap(ctx, caption, 340, A, t)
    return f

def T_bubbles(lines_, caption=None):
    def f(ctx, t, A):
        for i, l in enumerate(lines_):
            p = seg(t, i*0.18, i*0.18 + 0.15)
            if p <= 0: continue
            left = i % 2 == 0
            y = -300 + i*150 + (1-p)*20
            w = 560
            x = -420 if left else 420 - w
            c = LI if left else GR
            rrect(ctx, x, y, w, 110, 30); col(c, A*p*0.15, ctx); ctx.fill_preserve(); glow_stroke(ctx, c, A*p, 3)
            text(ctx, l, x + w/2, y + 66, 32, bold=True, a=A*p, maxw=w - 50)
        cap(ctx, caption, 360, A, t, 0.85)
    return f

def T_target(caption=None):
    def f(ctx, t, A):
        for i, r in enumerate((240, 170, 100, 35)):
            ctx.new_path(); ctx.arc(0, 0, r, 0, 2*math.pi)
            if i == 3: col(GR, A, ctx); ctx.fill()
            else: glow_stroke(ctx, GR if i == 2 else LI, A*(0.5 + i*0.2), 3)
        p = seg(t, 0.25, 0.6)
        x = -460 + 460*p; y = -300 + 300*p
        ctx.move_to(x - 120, y - 80); ctx.line_to(x, y); ctx.set_line_width(7); ctx.set_line_cap(cairo.LINE_CAP_ROUND); col(TXT, A, ctx); ctx.stroke()
        ctx.move_to(x, y); ctx.line_to(x - 40, y - 8); ctx.line_to(x - 22, y - 38); ctx.close_path(); col(TXT, A, ctx); ctx.fill()
        cap(ctx, caption, 340, A, t, 0.7)
    return f

def T_projproc(caption=None):
    def f(ctx, t, A):
        text(ctx, "Projekt: einmal", -420, -240, 38, face=HEAD, c=LI, a=A, align="l")
        line(ctx, [(-420, -150), (300, -150)], LI, A, 5, frac=seg(t, 0.05, 0.4))
        q = seg(t, 0.35, 0.45)
        if q > 0:
            ctx.move_to(320, -150); ctx.line_to(320, -280); ctx.set_line_width(5); col(TXT, A*q, ctx); ctx.stroke()
            ctx.move_to(320, -280); ctx.line_to(400, -255); ctx.line_to(320, -230); ctx.close_path(); col(LI, A*q, ctx); ctx.fill()
        r = seg(t, 0.45, 0.55)
        text(ctx, "Prozess: immer wieder", -420, 30, 38, face=HEAD, c=GR, a=A*r, align="l")
        prog = seg(t, 0.5, 1.0)
        ctx.new_path(); ctx.arc(0, 190, 110, 0, 2*math.pi); ctx.set_line_width(4); col(GREY, A*r*0.35, ctx); ctx.stroke()
        a2 = -math.pi/2 + 4*math.pi*prog
        ctx.new_path(); ctx.arc(0, 190, 110, -math.pi/2, -math.pi/2 + min(2*math.pi, 4*math.pi*prog)); glow_stroke(ctx, GR, A*r, 5)
        dot(ctx, math.cos(a2)*110, 190 + math.sin(a2)*110, 13, GR, A*r)
        cap(ctx, caption, 400, A, t, 0.85)
    return f

def T_handover(caption=None):
    def f(ctx, t, A):
        text(ctx, "Projekt", -300, -160, 40, face=HEAD, c=LI, a=A)
        line(ctx, [(-440, -60), (-120, -60)], LI, A, 5, frac=seg(t, 0.05, 0.35))
        q = seg(t, 0.3, 0.45)
        box(ctx, -120, -110, 160, 100, GR, A*q); text(ctx, "fertig", -40, -48, 32, bold=True, c=GR, a=A*q)
        r = seg(t, 0.45, 0.55)
        line(ctx, [(40, -60), (130, -60)], GREY, A*r, 3)
        text(ctx, "läuft als Prozess", 280, -230, 34, bold=True, c=GR, a=A*r)
        prog = seg(t, 0.5, 1.0)
        ctx.new_path(); ctx.arc(280, -60, 130, 0, 2*math.pi); ctx.set_line_width(4); col(GREY, A*r*0.35, ctx); ctx.stroke()
        a2 = -math.pi/2 + 4*math.pi*prog
        ctx.new_path(); ctx.arc(280, -60, 130, -math.pi/2, -math.pi/2 + min(2*math.pi, 4*math.pi*prog)); glow_stroke(ctx, GR, A*r, 5)
        dot(ctx, 280 + math.cos(a2)*130, -60 + math.sin(a2)*130, 13, GR, A*r)
        text(ctx, "Prozesseigner", 280, 140, 30, c=GREY, a=A*seg(t, 0.7, 0.8))
        person(ctx, 280, -60, 70, GR, A*seg(t, 0.7, 0.8))
        cap(ctx, caption, 300, A, t, 0.85)
    return f

def T_eigner(caption=None):
    def f(ctx, t, A):
        for i in range(4):
            x = -330 + i*220; p = seg(t, i*0.08, i*0.08 + 0.2)
            box(ctx, x - 85, 60, 170, 110, LI, A*p); text(ctx, f"Schritt {i+1}", x, 128, 30, bold=True, a=A*p)
            if i in (1, 3): ki_chip(ctx, x, 210, A*seg(t, 0.35, 0.5), 0.85)
        line(ctx, [(-415, 20), (-415, -20), (415, -20), (415, 20)], GR, A, 4, frac=seg(t, 0.45, 0.7))
        r = seg(t, 0.65, 0.85)
        if r > 0:
            line(ctx, [(0, -20), (0, -80)], GR, A*r, 4); person(ctx, 0, -170, 90, GR, A*r)
        cap(ctx, caption, 330, A, t, 0.82)
    return f

def T_5why(caption=None):
    def f(ctx, t, A):
        for i in range(5):
            p = seg(t, i*0.12, i*0.12 + 0.15)
            if p <= 0: continue
            y = -280 + i*120; x = -260 + i*60; last = i == 4
            box(ctx, x - 150, y - 42, 300, 84, GR if last else LI, A*p)
            text(ctx, "Ursache!" if last else "Warum?", x, y + 14, 38, bold=True, c=GR if last else TXT, a=A*p)
            if not last: ki_chip(ctx, x + 210, y, A*p, 0.8)
            else: person(ctx, x + 215, y + 10, 64, GR, A*p)
            if i > 0: line(ctx, [(x - 150, y - 78), (x - 150, y)], GREY, A*p*0.6, 3)
        cap(ctx, caption, 380, A, t, 0.82)
    return f

def T_5s(caption=None, ki=True):
    def f(ctx, t, A):
        rnd = random.Random(3); p = seg(t, 0.3, 0.75)
        for i in range(9):
            sx, sy, sr = rnd.uniform(-380, 300), rnd.uniform(-260, 200), rnd.uniform(-0.7, 0.7)
            gx, gy = -230 + (i % 3)*190, -200 + (i // 3)*150
            x = sx + (gx - sx)*p; y = sy + (gy - sy)*p
            ctx.save(); ctx.translate(x + 60, y + 45); ctx.rotate(sr*(1 - p))
            c = GR if p > 0.95 else LI
            # Ordner-Symbol
            ctx.new_path(); ctx.move_to(-60, -30); ctx.line_to(-20, -30); ctx.line_to(-8, -45); ctx.line_to(60, -45); ctx.line_to(60, 45); ctx.line_to(-60, 45); ctx.close_path()
            col(CI, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, c, A, 3)
            ctx.restore()
        if ki: ki_chip(ctx, 380, -260, A*seg(t, 0.15, 0.3))
        cap(ctx, caption, 320, A, t, 0.82)
    return f

def T_form(caption=None):
    def f(ctx, t, A):
        box(ctx, -300, -300, 600, 520, LI, A, r=18)
        fields = [("Name", "Anna Berg", True), ("Datum", "12.03.", True), ("PLZ", "749", False)]
        for i, (lab, val, ok) in enumerate(fields):
            p = seg(t, 0.1 + i*0.2, 0.3 + i*0.2); y = -230 + i*140
            text(ctx, lab, -250, y, 28, c=GREY, a=A, align="l")
            rrect(ctx, -250, y + 15, 430, 70, 12); col(BG, A, ctx); ctx.fill_preserve()
            glow_stroke(ctx, (GR if ok else LI) if p > 0.9 else GREY, A, 3)
            text(ctx, val[:max(0, int(len(val)*p + 0.5))], -225, y + 62, 32, bold=True, a=A, align="l")
            if p > 0.9:
                if ok: check(ctx, 225, y + 50, 40, GR, A)
                else: cross(ctx, 225, y + 50, 18, LI, A)
        q = seg(t, 0.75, 0.85)
        text(ctx, "Bitte 5 Ziffern", -250, 250, 30, bold=True, c=LI, a=A*q, align="l")
        cap(ctx, caption, 340, A, t, 0.85)
    return f

def T_shelf(card="Bestellvorschlag", caption=None):
    def f(ctx, t, A):
        ctx.move_to(-380, 150); ctx.line_to(380, 150); ctx.set_line_width(6); col(GREY, A*0.6, ctx); ctx.stroke()
        n = 6 - int(clamp(t/0.5)*4.999)
        for i in range(6):
            x = -330 + i*115
            if i < n: box(ctx, x, 20, 90, 125, LI, A, r=10)
            else:
                rrect(ctx, x, 20, 90, 125, 10); ctx.set_dash([6, 10]); ctx.set_line_width(2); col(GREY, A*0.4, ctx); ctx.stroke(); ctx.set_dash([])
        ctx.move_to(-330 + 2*115 - 12, -20); ctx.line_to(-330 + 2*115 - 12, 190); ctx.set_dash([8, 8]); glow_stroke(ctx, GR, A*0.8, 3); ctx.set_dash([])
        text(ctx, "Mindestbestand", -330 + 2*115 - 12, 240, 30, c=GR, a=A)
        q = seg(t, 0.55, 0.7)
        if q > 0:
            ctx.save(); ctx.translate(0, -230 + (1-q)*40); ctx.rotate(-0.04)
            box(ctx, -230, -60, 460, 120, GR, A*q, r=16); text(ctx, card, 0, 14, 40, face=HEAD, c=GR, a=A*q, maxw=420)
            ctx.restore(); ki_chip(ctx, 250, -300, A*q)
        r = seg(t, 0.75, 0.88)
        if r > 0: person(ctx, -330, -230, 70, GR, A*r); check(ctx, -250, -240, 40, GR, A*r)
        cap(ctx, caption, 320, A, t, 0.85)
    return f

def T_wait2(caption=None):
    def f(ctx, t, A):
        rows = [("ohne", [("w", .2), ("a", .05), ("w", .3), ("a", .04), ("w", .3), ("a", .06)], -120, 1.0),
                ("mit KI", [("w", .05), ("a", .05), ("w", .04), ("a", .04), ("w", .06), ("a", .06)], 120, 0.0)]
        for j, (lab, segs, y, _) in enumerate(rows):
            p = seg(t, 0.05 + j*0.4, 0.4 + j*0.4); acc = 0
            text(ctx, lab, -420, y - 75, 32, bold=True, c=LI if j == 0 else GR, a=A*(1 if j == 0 else seg(t, 0.4, 0.5)), align="l")
            for k, fr in segs:
                a0 = acc; acc += fr
                vis = clamp((p*sum(s[1] for s in rows[0][1]) - a0)/fr)
                if vis <= 0: continue
                c = GR if k == "a" else LI
                rrect(ctx, -420 + 840*a0 + 3, y - 45, max(840*fr*vis - 6, 2), 90, 10); col(c, A*(0.9 if k == "a" else 0.35), ctx); ctx.fill()
            if j == 1 and p > 0.98: ki_chip(ctx, -420 + 840*acc + 60, y, A)
        cap(ctx, caption, 300, A, t, 0.85)
    return f

# ================= Ablauf eines Reels =================
ORBIT = {"Lean": 210, "Change": 330, "Projekt": 90}

def emblem(ctx, lt, A, focus, cy=960, scale=1.0):
    ctx.save(); ctx.translate(W/2, cy); ctx.scale(scale, scale)
    R = 330
    ctx.new_path(); ctx.arc(0, 0, R, 0, 2*math.pi); ctx.set_dash([4, 16], -lt*40); glow_stroke(ctx, LI, A*0.9, 4); ctx.set_dash([])
    rrect(ctx, -60, -R - 32, 120, 64, 32); col(BG, A, ctx); ctx.fill_preserve(); glow_stroke(ctx, LI, A, 3)
    text(ctx, "KI", 0, -R + 15, 40, face=HEAD, c=LI, a=A)
    for name, deg in ORBIT.items():
        a = math.radians(deg); x, y = math.cos(a)*R, math.sin(a)*R
        on = name == focus
        p = seg(lt, 0.6, 1.0) if on else 0
        if on: line(ctx, [(x*0.62, y*0.62), (x*0.5, y*0.5)], GR, A, 4, frac=1)
        if on: line(ctx, [(x, y), (x*0.5, y*0.5)], GR, A*p, 5, frac=p)
        ring(ctx, x, y, 100, GR if on else LI, A, 5 if on else 3)
        text(ctx, name, x, y + 12, 36, bold=True, c=GR if on else TXT, a=A)
    pulse = 1 + (0.04*math.sin(lt*6) if focus == "Prozess" else 0)
    ctx.save(); ctx.scale(pulse, pulse)
    ring(ctx, 0, 0, 160, GR, A, 6)
    text(ctx, "Prozess-", 0, -8, 40, face=HEAD, c=GR, a=A, maxw=250)
    text(ctx, "management", 0, 40, 40, face=HEAD, c=GR, a=A, maxw=250)
    ctx.restore()
    ctx.restore()

def build(cfg):
    CH, CO = cfg["chapters"], cfg["concepts"]
    SC = [("intro", 3.4, None), ("kreis", 3.2, None)]
    ci = 0
    for ch, n in CH:
        SC.append(("chapter", 1.3, (ch, n)))
        for _ in range(n): SC.append(("concept", 3.4, ci)); ci += 1
    SC += [("overview", 4.2, None), ("outro", 3.8, None)]
    TOT = sum(d for _, d, _ in SC)

    bgs = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); b = cairo.Context(bgs)
    b.set_source_rgb(*BG); b.paint()
    g = cairo.RadialGradient(W/2, 900, 50, W/2, 900, 900)
    g.add_color_stop_rgba(0, CI[0], CI[1], CI[2], 1); g.add_color_stop_rgba(1, BG[0], BG[1], BG[2], 1)
    b.set_source(g); b.paint()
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

    def scene(ctx, kind, dur, data, lt):
        A = clamp(lt / 0.25) * clamp((dur - lt) / 0.25)
        if kind == "intro":
            wurm(ctx, W/2, 600, 580, A*seg(lt, 0, 0.5))
            text(ctx, "SALVE", W/2, 1020, 44, bold=True, c=GR, a=A*seg(lt, 0.3, 0.7))
            p = seg(lt, 0.6, 1.2); y = 1190
            for ln in cfg["title"]:
                text(ctx, ln, W/2, y + (1-p)*30, cfg.get("tsize", 130), face=HEAD, c=GR, a=A*p, maxw=980); y += cfg.get("tsize", 130)*0.92
            text(ctx, cfg["sub"], W/2, y - 20 + (1-p)*30, 60, face=HEAD, c=TXT, a=A*p, maxw=980)
            q = seg(lt, 1.4, 1.9)
            text(ctx, "Für alle, die plötzlich", W/2, y + 90, 40, c=GREY, a=A*q)
            text(ctx, "Prozesse am Hals haben.", W/2, y + 140, 40, c=GREY, a=A*q)
            chrome(ctx)
        elif kind == "kreis":
            p = seg(lt, 0, 0.4)
            text(ctx, "In der Mitte steht", W/2, 380, 52, face=HEAD, c=TXT, a=A*p)
            text(ctx, "immer der Prozess.", W/2, 450, 52, face=HEAD, c=TXT, a=A*p)
            emblem(ctx, lt, A*seg(lt, 0.1, 0.5), cfg["focus"])
            q = seg(lt, 0.9, 1.3)
            text(ctx, cfg["kreis"], W/2, 1450, 44, bold=True, c=GR, a=A*q, maxw=960)
            text(ctx, "KI hilft drumherum.", W/2, 1520, 44, bold=True, c=LI, a=A*q)
            chrome(ctx)
        elif kind == "chapter":
            ch, n = data; p = seg(lt, 0, 0.5)
            text(ctx, ch, W/2, 940 + (1-p)*30, 150, face=HEAD, c=LI, a=A*p, maxw=960)
            text(ctx, f"{n} {cfg['unit']}", W/2, 1040, 48, c=GREY, a=A*seg(lt, 0.3, 0.7))
            chrome(ctx)
        elif kind == "concept":
            ch, title, sub, fn, _ = CO[data]
            p = seg(lt, 0.05, 0.45)
            text(ctx, ch, W/2, 340, 46, c=TXT, a=A*p)
            text(ctx, title, W/2, 470 + (1-p)*20, 112, face=HEAD, c=GR, a=A*p, maxw=980)
            text(ctx, sub, W/2, 560, 40, c=TXT, a=A*seg(lt, 0.25, 0.6)*0.85, maxw=980)
            ctx.save(); ctx.translate(W/2, 1060); ctx.scale(1.1, 1.1)
            fn(ctx, clamp((lt - 0.35) / (dur - 0.9)), A)
            ctx.restore()
            chrome(ctx, data + 1)
        elif kind == "overview":
            y = 330; k = 0
            for ch, n in CH:
                text(ctx, ch.upper(), W/2, y, 34, bold=True, c=LI, a=A); y += 30
                tw, gap = (232, 18) if n == 4 else (300, 24)
                x0 = W/2 - (n*tw + (n-1)*gap)/2
                for j in range(n):
                    p = seg(lt, 0.1 + k*0.08, 0.35 + k*0.08); x = x0 + j*(tw + gap)
                    box(ctx, x, y, tw, 300, LI, A*p*0.8, r=16, lw=2)
                    ctx.save(); rrect(ctx, x + 4, y + 4, tw - 8, 230, 14); ctx.clip()
                    ctx.translate(x + tw/2, y + 125); sc = 0.22 if n == 4 else 0.28; ctx.scale(sc, sc)
                    CO[k][3](ctx, 1.0, A*p); ctx.restore()
                    text(ctx, CO[k][4], x + tw/2, y + 270, 28 if n == 4 else 30, bold=True, a=A*p, maxw=tw - 16)
                    k += 1
                y += 390
            chrome(ctx)
        elif kind == "outro":
            wurm(ctx, W/2, 620, 500, A*seg(lt, 0, 0.5))
            p = seg(lt, 0.3, 0.8)
            text(ctx, cfg["out"][0], W/2, 1020, 56, face=HEAD, c=TXT, a=A*p, maxw=980)
            text(ctx, cfg["out"][1], W/2, 1095, 56, face=HEAD, c=GR, a=A*p, maxw=980)
            q = seg(lt, 0.9, 1.4)
            text(ctx, cfg["question"], W/2, 1240, 44, bold=True, c=TXT, a=A*q, maxw=980)
            text(ctx, "Schreib's in die Kommentare.", W/2, 1300, 40, c=GREY, a=A*q)
            text(ctx, "Mehr davon, einfach erklärt:", W/2, 1470, 40, c=TXT, a=A*q)
            text(ctx, "Lernwerkstatt auf prozesswurm.de", W/2, 1530, 44, bold=True, c=LI, a=A*q)
            chrome(ctx)

    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); ctx = cairo.Context(surf)
    def render(t):
        ctx.set_source_surface(bgs, 0, 0); ctx.paint()
        acc = 0
        for kind, dur, data in SC:
            if t < acc + dur: scene(ctx, kind, dur, data, t - acc); break
            acc += dur
        surf.flush()

    starts = []; acc = 0
    for kind, dur, data in SC: starts.append((kind, acc, dur)); acc += dur
    if sys.argv[1] == "stills":
        # Endzustand jeder Szene
        out = []
        for i, (kind, s0, d) in enumerate(starts):
            tt = s0 + d - 0.5; render(tt); fn = f"{cfg['name']}_s{i:02d}.png"; surf.write_to_png(fn); out.append(fn)
        print("total", TOT); return out
    else:
        out = cfg["name"] + ".mp4"; n = int(round(TOT*FPS))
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
