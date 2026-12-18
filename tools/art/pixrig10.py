"""Chunk 9 art: the road to Glargon. The skull's eyes lit, Cee'El Thar waiting in the square, the flight through the
storm and out above the clouds, the summit and Glargon's castle, and Cressida taking off her helmet."""
import math, random
from pixrig import G, P, GROUND, bg_base
import pixrig2 as Q
import pixrig3 as Z
import pixrig8 as C
import pixrig9 as SAC

SUMMIT_FIRE_X = 36          # the bonfire on the summit (area 35)
CASTLE_DOOR_X = 132         # Glargon's door (area 35)
ALTAR_X = 104               # his altar, the book floating over it (area 36)
GLARGON_X = 126
LETTER_X = 92               # Glargon's letter, by the dragon's head in the square (area 32)

# ---------------------------------------------------------------- the altar, lit: the talisman in its jaws, eyes ice-blue
def bg_altar_lit():
    g = SAC.bg_altar()
    ax = SAC.ARENA_ALTAR_X
    sk = GROUND - 30
    for (dx, dy) in ((-5, 5), (-4, 5), (-3, 5), (-4, 4), (-5, 6), (-4, 6), (-3, 6)):
        g.p[sk + dy][ax + dx] = '1'
    for (dx, dy) in ((-6, 5), (-2, 5), (-4, 3), (-4, 7), (-6, 4), (-2, 6)):
        g.p[sk + dy][ax + dx] = '9'
    # the talisman, set in the jaws
    for (dx, dy, c) in ((-17, 9, '9'), (-16, 9, '8'), (-15, 9, '9'), (-16, 10, '9'), (-17, 8, 'd'), (-15, 8, 'd')):
        g.p[sk + dy][ax + dx] = c
    return g

# ---------------------------------------------------------------- Cee'El Thar, by the bonfire: only his front quarter fits
def frost_dragon_head(g, x0, y0, s=1.0, eye=True):
    """a great frost dragon's head and neck, facing right, jaw at (x0, y0)"""
    def P2(x, y): return (x0 + x * s, y0 + y * s)
    scale, dark, light = '9', '6', '1'
    # the neck, curving up and back out of the top-left
    for k in range(0, 70):
        t = k / 70
        cx, cy = P2(-28 - t * 40, -10 - t * 60 + 10 * math.sin(t * 3))
        w = (9 + 3 * t) * s
        for d in range(-int(w), int(w) + 1):
            x, y = int(cx + d * 0.4), int(cy + d)
            if 0 <= x < 160 and 0 <= y < 120:
                g.p[y][x] = light if d < -w + 2 else (dark if d > w * 0.4 else scale)
        if k % 6 == 0:
            for d in range(3):
                x, y = int(cx - 1 - d), int(cy - w - d)
                if 0 <= x < 160 and 0 <= y < 120: g.p[y][x] = 'd'        # spines down the neck
    # the head: long, wedge-shaped, a heavy brow, jaw resting on the snow
    pts = [P2(-30, -18), P2(-6, -20), P2(18, -12), P2(34, -6), P2(36, 0), P2(-30, 2)]
    ys = [p[1] for p in pts]
    for y in range(int(min(ys)), int(max(ys)) + 1):
        xs = []
        for i in range(len(pts)):
            (xa, ya), (xb, yb) = pts[i], pts[(i + 1) % len(pts)]
            if (ya <= y < yb) or (yb <= y < ya):
                xs.append(xa + (y - ya) * (xb - xa) / (yb - ya))
        xs.sort()
        for i in range(0, len(xs) - 1, 2):
            for x in range(int(xs[i]), int(xs[i + 1]) + 1):
                if 0 <= x < 160 and 0 <= y < 120:
                    g.p[y][x] = scale if (x + y) % 5 else dark
    for x in range(int(P2(-26, 0)[0]), int(P2(34, 0)[0])):
        y = int(P2(0, -3)[1])
        if 0 <= x < 160: g.p[y][x] = dark                                  # the line of the mouth
    for x in range(int(P2(0, 0)[0]), int(P2(30, 0)[0]), 3):
        y = int(P2(0, -2)[1])
        if 0 <= x < 160: g.p[y][x] = light                                 # teeth
    # brow ridge and the eye: ice-blue, glowing
    for x in range(int(P2(-14, 0)[0]), int(P2(6, 0)[0])):
        y = int(P2(0, -19)[1])
        if 0 <= x < 160: g.p[y][x] = light
    ex, ey = P2(-4, -15)
    if eye:
        for (dx, dy, c) in ((0, 0, '1'), (1, 0, '9'), (-1, 0, '9'), (0, -1, '6'), (2, 0, '6')):
            g.p[int(ey + dy)][int(ex + dx)] = c
    # horns sweeping back off the skull
    for k in range(int(26 * s)):
        for (bx, c) in ((P2(-20, -18), 'd'), (P2(-26, -14), '1')):
            x, y = int(bx[0] - k), int(bx[1] - k * 0.45)
            if 0 <= x < 160 and 0 <= y < 120: g.p[y][x] = c
    # a nostril
    nx, ny = P2(30, -6)
    g.p[int(ny)][int(nx)] = 'f'

def dragon_head_big():
    """Cee'El Thar's head and neck, resting on the snow, facing right. Origin = jaw tip on the ground."""
    g = G(140, 110, 100, 106)
    scale, dark, light = '9', '6', '1'
    # the neck, rising steeply out of the back of the head and up out of frame
    for k in range(80):
        t = k / 80
        cx, cy = -60 - t * 24 - 6 * math.sin(t * 3), -22 - t * 86
        w = 12 + 3 * t
        for d in range(-int(w), int(w) + 1):
            g.set(cx + d, cy + d * 0.25, light if d < -w + 2 else (dark if d > w * 0.4 else scale))
        if k % 6 == 0:
            for q in range(3): g.set(cx - w - q, cy - w * 0.25 - q, 'd')
        if k % 4 == 2:
            g.set(cx + 2, cy, dark)
    # the head: a long wedge, heavy brow, jaw on the snow
    g.poly([(-70, -36), (-48, -42), (-30, -38), (-4, -18), (0, -10), (0, 0), (-70, 0)], scale)
    g.poly([(-70, -8), (0, -8), (0, 0), (-70, 0)], dark)                       # the lower jaw, in shadow
    for y in range(-40, -10):                                                 # scale texture over the head
        for x in range(-68, -2):
            if g.get(int(g.ox + x), int(g.oy + y)) == scale and (x * 2 + y * 3) % 7 == 0:
                g.set(x, y, dark)
    g.line((-40, -22), (-14, -12), dark)                                      # the cheek's ridge
    g.line((-70, -9), (0, -9), 'c')                                           # the mouth
    for x in range(-58, -2, 4):
        g.set(x, -10, light); g.set(x + 1, -11, light)                        # teeth
    g.line((-68, -36), (-48, -42), light); g.line((-48, -42), (-30, -38), light)
    g.line((-30, -38), (-4, -18), light)
    for k in range(6):                                                        # scales along the snout
        g.set(-26 + k * 4, -30 + k * 2, dark)
    # the brow and the eye, ice-blue and glowing
    g.line((-52, -33), (-36, -31), 'c')
    g.rect(-47, -30, -41, -26, 'f'); g.rect(-46, -29, -42, -27, '9'); g.set(-44, -28, '1'); g.set(-45, -28, '1')
    # nostril, steaming
    g.set(-6, -16, 'c'); g.set(-5, -16, 'c')
    # horns sweeping back
    g.thick((-56, -40), (-86, -60), 'd', 3); g.line((-56, -41), (-86, -61), '1')
    g.thick((-62, -36), (-92, -50), 'd', 2)
    g.outline('c')
    return g

def bg_square_dragon():
    g = SAC.bg_square_open()
    # his wing, folded along the top-left like a frozen sail
    for y in range(0, 30):
        for x in range(0, 64 - y * 2):
            if (x + 2 * y) % 9 == 0 or y < 2:
                g.p[y][x] = 'd'
            elif (x * 3 + y) % 4:
                g.p[y][x] = '6' if (x + y) % 3 else '8'
    head = dragon_head_big()
    ox, oy = 88, GROUND + 1           # where the head's origin (jaw tip) sits on screen
    for y in range(head.h):
        for x in range(head.w):
            c = head.p[y][x]
            X, Y = x - head.ox + ox, y - head.oy + oy
            if c != '.' and 0 <= X < 160 and 0 <= Y < 120:
                g.p[Y][X] = c
    return g

# ---------------------------------------------------------------- the flight
def bg_storm():
    """inside the cloud: grey on grey, rushing"""
    g = bg_base(lambda y: 'b')
    r = random.Random(901)
    bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
    for y in range(120):
        for x in range(160):
            f = 0.5 + 0.35 * math.sin(y / 9 + math.sin(x / 23) * 1.4)
            g.p[y][x] = 'd' if bayer[y % 4][x % 4] / 16 < f * 0.6 else ('b' if bayer[y % 4][x % 4] / 16 < f else 'c')
    return g

def bg_above():
    """above the clouds: sunshine, a sea of cloud, and the same peaks you saw from the still lake"""
    g = bg_base(lambda y: '9')
    bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
    for y in range(0, 80):
        f = y / 80
        for x in range(160):
            g.p[y][x] = '1' if bayer[y % 4][x % 4] / 16 < f * 0.7 else ('9' if y > 12 or bayer[y % 4][x % 4] / 16 < f * 4 else '6')
    # the sun, low and warm on the left, rays fanning out
    sx, sy = 30, 22
    for a in range(0, 360, 15):
        for k in range(10, 26, 2):
            x, y = int(sx + math.cos(math.radians(a)) * k), int(sy + math.sin(math.radians(a)) * k)
            if 0 <= x < 160 and 0 <= y < 80 and a % 30 == 0: g.p[y][x] = '5' if k < 18 else '1'
    for y in range(sy - 7, sy + 8):
        for x in range(sx - 7, sx + 8):
            d = (x - sx) ** 2 + (y - sy) ** 2
            if d < 50: g.p[y][x] = '5' if d < 30 else '4'
    # the peaks (the lake's layout, risen above the cloud): the tall one on the right is Glargon's
    peaks = [(20, 62, 26), (60, 56, 30), (128, 20, 40), (100, 50, 24), (150, 58, 20)]
    for x in range(160):
        top, face = 90, 'b'
        for px_, py_, w in peaks:
            if abs(x - px_) < w:
                t = py_ + abs(x - px_) * (90 - py_) / w
                if t < top:
                    top, face = t, ('d' if x < px_ else 'b')
        for y in range(int(top), 90):
            g.p[y][x] = '1' if (y - top) < 4 else face
    # a castle on the highest summit, a warm light in it
    for y in range(12, 21):
        for x in range(124, 133): g.p[y][x] = 'c' if (x + y) % 4 else 'b'
    for x in (124, 126, 130, 132): g.p[11][x] = 'c'
    g.p[9][128] = 'c'; g.p[10][128] = 'c'; g.p[8][128] = 'a'
    g.p[16][127] = '5'; g.p[16][128] = '4'
    # the sea of cloud, rolling, the sun catching its tops
    r = random.Random(902)
    for x in range(160):
        top = 84 + int(4 * math.sin(x / 9) + 3 * math.sin(x / 4.3 + 1))
        for y in range(top, 120):
            g.p[y][x] = '1' if y - top < 2 else ('d' if (x + y) % 5 == 0 or y - top > 14 and r.random() < .3 else '1')
    return g

def ride_dragon(beat=0):
    """Cee'El Thar side-on, flying right, wings at three points of the beat. 150 wide."""
    g = G(150, 70, 75, 45)
    scale, dark, light = '9', '6', '1'
    # far wing, behind
    wy = [-34, -10, 14][beat]
    g.poly([(-6, -6), (14, -8), (4 + 10, wy + 4), (-20, wy - 2)], '8')
    # tail, sweeping back and down
    for k in range(60):
        t = k / 60
        cx, cy = -18 - k, 2 + 8 * math.sin(t * 3) + t * 6
        w = 6 * (1 - t) + 1
        for d in range(-int(w), int(w) + 1):
            g.set(cx, cy + d, light if d == -int(w) else (dark if d > w / 2 else scale))
    g.line((-77, 14), (-72, 10), '1'); g.line((-77, 14), (-72, 17), '1')
    # body
    for x in range(-22, 26):
        w = 10 - abs(x - 2) * 0.18
        for d in range(-int(w), int(w) + 1):
            g.set(x, d, light if d < -w + 2 else (dark if d > w * 0.5 else scale))
    # legs tucked under
    g.thick((-12, 8), (-18, 16), dark, 3); g.thick((14, 8), (10, 16), dark, 3)
    # neck and head, reaching forward
    for k in range(30):
        cx, cy = 26 + k, -6 - k * 0.3 + 2 * math.sin(k / 6)
        w = 6 - k * 0.08
        for d in range(-int(w), int(w) + 1):
            g.set(cx, cy + d, light if d < -w + 1.5 else (dark if d > w * 0.4 else scale))
    hx, hy = 58, -13
    g.poly([(hx - 4, hy - 5), (hx + 8, hy - 4), (hx + 18, hy), (hx + 16, hy + 3), (hx - 4, hy + 4)], scale)
    g.line((hx, hy + 1), (hx + 16, hy + 1), dark)
    g.set(hx + 3, hy - 2, '1'); g.set(hx + 4, hy - 2, '9')
    g.line((hx - 3, hy - 5), (hx - 16, hy - 11), 'd'); g.line((hx - 2, hy - 4), (hx - 14, hy - 8), '1')
    # spines along the back
    for x in range(-20, 40, 5):
        g.set(x, -11 + (0 if x < 24 else -(x - 24) // 3), 'd'); g.set(x + 1, -12 + (0 if x < 24 else -(x - 24) // 3), 'd')
    # near wing, in front
    tip = [(-30, -40), (-34, -8), (-26, 22)][beat]
    mid = [(-8, -34), (-10, -16), (-8, 14)][beat]
    g.poly([(-4, -6), (16, -6), mid, tip], '6')
    g.thick((16, -6), mid, 'd', 2); g.line(mid, tip, 'd')
    for k in range(1, 4):
        g.line(mid, (tip[0] + k * 9, tip[1] + (0 - tip[1] - 6) * k / 5), 'd')
    g.outline()
    return g

def small_dragon(beat=0):
    """the same, far off: a little pale shape gliding over the clouds"""
    g = G(30, 14, 15, 7)
    for x in range(-10, 10): g.set(x, 0, '1'); g.set(x, 1, '9')
    for k in range(5): g.set(-10 - k, 1 + k // 2, '9')
    g.set(10, -1, '1'); g.set(11, -1, '1'); g.set(12, -1, '9')
    wy = [-6, -1, 4][beat]
    g.line((-2, 0), (-6, wy), '6'); g.line((2, 0), (-2, wy), '6'); g.line((-6, wy), (-2, wy), '6')
    g.set(2, -1, '2')     # you, on his back
    g.outline()
    return g

def cloud_wisp(n):
    g = G(40, 6, 0, 3)
    r = random.Random(950 + n)
    for x in range(0, 38):
        h = int(2 * math.sin(math.pi * x / 38))
        for y in range(-h, h + 1):
            if r.random() < .75: g.set(x, y, 'd' if n % 2 else '1')
    return g

# ---------------------------------------------------------------- the summit (area 35): the bonfire, Glargon's gate
def bg_summit():
    g = bg_above()
    # standing on the summit now: the cloud sea far below, snow underfoot, the castle wall on the right
    for y in range(GROUND - 18, 120):
        for x in range(160):
            if y >= GROUND or (y > GROUND - 18 + abs(x - 70) // 12 and x < 112):
                g.p[y][x] = '1' if (x * 7 + y * 3) % 11 else 'd'
    for x in range(160): g.p[GROUND][x] = '1'
    # the castle: pale stone, tall, crystal-capped towers
    for y in range(0, GROUND):
        for x in range(112, 160):
            row = y // 6
            joint = y % 6 == 0 or (x + (6 if row % 2 else 0)) % 12 == 0
            g.p[y][x] = 'b' if joint else 'd'
    for x in range(112, 160, 8):
        for y in range(0, 4): g.p[y][x] = 'c'
    # the gate: an arch, warm light inside
    for y in range(GROUND - 30, GROUND):
        for x in range(CASTLE_DOOR_X - 10, CASTLE_DOOR_X + 11):
            d = abs(x - CASTLE_DOOR_X)
            if y > GROUND - 30 + max(0, d - 4) * 1.4:
                g.p[y][x] = '4' if d < 6 and y > GROUND - 22 else ('5' if d < 8 else 'e')
    # crystals growing from the wall
    for (cx, cy) in ((118, 40), (150, 26), (142, 60), (120, 74)):
        for k in range(7):
            g.p[cy - k][cx] = 'a' if k < 5 else '9'
            g.p[cy - k + 2][cx - 1] = 'a'; g.p[cy - k + 3][cx + 1] = '9'
    # a little stone ledge by the bonfire
    for x in range(14, 60): g.p[GROUND - 1][x] = 'd'
    return g

# ---------------------------------------------------------------- inside Glargon's castle (area 36)
def bg_castle_inside():
    g = bg_base(lambda y: 'd')
    r = random.Random(361)
    for y in range(0, GROUND):
        for x in range(160):
            row = y // 8
            joint = y % 8 == 0 or (x + (8 if row % 2 else 0)) % 16 == 0
            g.p[y][x] = 'b' if joint else ('1' if (x * 3 + y * 7) % 13 == 0 else 'd')
    # tall windows full of bright sky and cloud
    for wx in (20, 60):
        for y in range(12, 60):
            for x in range(wx, wx + 16):
                d = (x - (wx + 7.5)) / 8
                if y > 20 or (y - 20) ** 2 / 64 + d * d < 1:
                    g.p[y][x] = '9' if y < 44 else '1'
        for y in range(12, 60): g.p[y][wx + 8] = 'b'
        for x in range(wx, wx + 16): g.p[36][x] = 'b'
    # crystals everywhere: clusters on the floor and in the walls
    def cluster(cx, base, h, cols):
        for k, (dx, hh) in enumerate(((0, h), (-3, h * 0.6), (3, h * 0.7), (-5, h * 0.35), (5, h * 0.4))):
            for y in range(int(hh)):
                c = cols[0] if y < hh - 2 else cols[1]
                for w in (0, 1):
                    x = cx + dx + w
                    if 0 <= x < 160: g.p[base - y][x] = c if w == 0 else cols[2]
    cluster(8, GROUND - 1, 16, ('a', '9', 'c'))
    cluster(44, GROUND - 1, 10, ('6', '9', '8'))
    cluster(152, GROUND - 1, 18, ('a', '9', 'c'))
    cluster(86, 30, 8, ('9', '1', '6'))
    cluster(146, 46, 10, ('a', '9', 'c'))
    # a pristine floor of pale, polished stone
    for y in range(GROUND, 120):
        for x in range(160):
            g.p[y][x] = '1' if (x // 10 + (y - GROUND) // 5) % 2 else 'd'
    for x in range(160): g.p[GROUND][x] = 'b'
    # the altar: a pale stone pedestal with gold edging
    for y in range(GROUND - 14, GROUND):
        w = 6 if y > GROUND - 4 or y < GROUND - 11 else 4
        for x in range(ALTAR_X - w, ALTAR_X + w + 1):
            g.p[y][x] = '5' if y in (GROUND - 14, GROUND - 11) else ('1' if x < ALTAR_X else 'd')
    return g

def book_frames():
    """the spellbook, floating open over the altar, a little glow beneath"""
    out = []
    for k in range(4):
        g = G(16, 14, 8, 13)
        off = [0, -1, -2, -1][k]
        g.rect(-6, -9 + off, -1, -5 + off, '1'); g.rect(1, -9 + off, 6, -5 + off, '1')
        g.line((0, -9 + off), (0, -4 + off), '2')
        g.line((-6, -4 + off), (6, -4 + off), '2')
        for y in (-8, -6):
            g.line((-5, y + off), (-2, y + off), 'b'); g.line((2, y + off), (5, y + off), 'b')
        for (x, y) in ((-7, -11), (7, -10), (0, -12), (-4, -1), (4, -2))[k:k + 2]:
            g.set(x, y + off, '5')
        g.outline()
        g.set(-2, 0, '9'); g.set(0, 0, '1'); g.set(2, 0, '9')
        out.append(g)
    return out

# ---------------------------------------------------------------- Cressida takes off her helmet
def unhelm_frames():
    """1: hands up to the helmet. 2: lifting it away, the hair spilling out (HAIR look). 3: helmet in hand, at her side."""
    out = []
    Q.HAIR = False
    out.append(Q.knight('none', arm=120, back_arm=100))
    Q.HAIR = True
    g = Q.knight('none', arm=110, back_arm=95)
    # the helmet, held up above her head
    for (x, y, c) in ((0, -21, '1'), (1, -21, '1'), (2, -21, '1'), (-1, -20, '1'), (0, -20, '1'), (1, -20, 'f'), (2, -20, 'f'), (-1, -21, 'b'), (0, -22, '4'), (-1, -23, '4')):
        g.set(x, y, c)
    out.append(g)
    g = Q.knight('none', arm=-80, back_arm=-100)
    for (x, y, c) in ((4, -4, '1'), (5, -4, '1'), (4, -3, '1'), (5, -3, 'f'), (3, -4, 'b')):
        g.set(x, y, c)
    out.append(g)
    Q.HAIR = False
    # the "it won't come off" frame: the samurai, hands up to the kabuto, straining
    Q.SAMURAI = True
    out.append(Q.knight('none', arm=125, back_arm=105, crouch=1))
    Q.SAMURAI = False
    return out
