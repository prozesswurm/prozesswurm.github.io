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

def text(ctx, s, x, y, size, face=BODY, bold=False, c=TXT, a=1.0, align="c", maxw=None):
    ctx.select_font_face(face, cairo.FONT_SLANT_NORMAL,
                         cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
    ctx.set_font_size(size)
    xadv = ctx.text_extents(s)[4]
    if maxw and xadv > maxw:
        size = size*maxw/xadv; ctx.set_font_size(size); xadv = ctx.text_extents(s)[4]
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

def person(ctx, x, y, s, c, a):
    ctx.new_path(); ctx.arc(x, y - s*0.55, s*0.32, 0, 2*math.pi); glow_stroke(ctx, c, a, 4)
    ctx.new_path(); ctx.arc(x, y + s*0.45, s*0.55, math.pi, 2*math.pi); glow_stroke(ctx, c, a, 4)

