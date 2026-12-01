"""Chunk 7 art: Folkewood, part two - the dragon cult's street (casters on a rooftop, a warrior below),
the talisman, the bonfire square with the sealed door, the cultists themselves and their ice balls."""
import math, random
from pixrig import G, P, slash_arc, GROUND, bg_base
import pixrig2 as Q
import pixrig4 as W
import pixrig5 as V
import pixrig7 as F
import textart as T

ROOF = (20, 138, 40)        # the flat roof the casters stand on (area 31): x1, x2, height
LADDER_X = 130              # the ladder up to it
TALISMAN_X = 28             # at the far end of the roof
FIRE_X = 40                 # the bonfire in the square (area 32)
FRIEND_X = 104
DOOR_X = 146                # the sealed door to the boss

def frozen_ground(g, seed):
    r = random.Random(seed)
    for y in range(GROUND, 120):
        for x in range(160):
            g.p[y][x] = '1' if r.random() < .7 else ('9' if r.random() < .6 else 'd')
    for x in range(160):
        g.p[GROUND][x] = '1'

def frozen_sky(g, seed):
    W.dither(g, 0, 40, 'b', '9')
    r = random.Random(seed)
    for _ in range(40):
        g.p[r.randint(0, 100)][r.randint(0, 159)] = '1'

def cult_banner(g, x, top, h=22):
    """a long pale banner with the dragon cult's sigil: a horned skull"""
    for y in range(top, top + h):
        for xx in range(x, x + 9):
            g.p[y][xx] = '9' if (xx + y) % 7 else '6'
    for xx in range(x, x + 9): g.p[top][xx] = 'e'
    for k in range(4): g.p[top + h + k // 2][x + 2 * k + 1] = '9'
    cx, cy = x + 4, top + 9
    for (dx, dy, c) in ((-1, 0, '8'), (0, 0, '8'), (1, 0, '8'), (-1, 1, '8'), (1, 1, '8'), (0, 2, '8'),
                        (-3, -3, '8'), (-2, -2, '8'), (3, -3, '8'), (2, -2, '8'), (-3, -4, '8'), (3, -4, '8')):
        g.p[cy + dy][cx + dx] = c

def bg_cult_street():
    g = bg_base(lambda y: '9' if y < 30 else ('1' if y < 60 else 'd'))
    frozen_sky(g, 311)
    r = random.Random(312)
    for bx in range(-8, 168, 24):   # far frozen roofs
        top = r.randint(40, 52)
        for y in range(top, GROUND - 20):
            for x in range(bx, bx + 20):
                if 0 <= x < 160: g.p[y][x] = 'd' if (x + y) % 5 else '1'
    frozen_ground(g, 313)
    # the cult's building: a stone hall with a flat roof, banners hung down its front
    x1, x2, h = ROOF
    top = GROUND - h
    for y in range(top + 4, GROUND):
        for x in range(x1 + 2, x2 - 1):
            row = (y - top) // 5
            joint = (y - top) % 5 == 0 or (x + (5 if row % 2 else 0)) % 10 == 0
            g.p[y][x] = 'c' if joint else 'b'
    for x in range(x1, x2 + 1):   # the roof edge, heavy with snow
        g.p[top][x] = '1'; g.p[top + 1][x] = '1'; g.p[top + 2][x] = 'd'; g.p[top + 3][x] = 'c'
    for x in range(x1 + 1, x2, 3):
        for d in range(r.randint(1, 5)): g.p[top + 4 + d][x] = '9'
    for y in range(GROUND - 22, GROUND):          # a dark doorway, sealed with ice
        for x in range(64, 78): g.p[y][x] = '9' if (x + y) % 3 else '6'
    cult_banner(g, 34, top + 6); cult_banner(g, 98, top + 6)
    # the ladder up the side
    from pixrig2 import draw_ladder
    draw_ladder(g, LADDER_X, top + 1, GROUND - 1)
    return g

def bg_cult_square():
    g = bg_base(lambda y: '9' if y < 30 else ('1' if y < 60 else 'd'))
    frozen_sky(g, 321)
    r = random.Random(322)
    F.folke_house(g, 60, 92, 323, True, tall=30)
    frozen_ground(g, 324)
    # a frozen well in the middle of the square
    for y in range(GROUND - 9, GROUND):
        for x in range(14, 26): g.p[y][x] = 'b' if (x + y) % 4 else 'c'
    for x in range(13, 27): g.p[GROUND - 10][x] = '1'
    # the sealed door to the cult's master: a great slab of ice in a stone arch, the sigil glowing behind it
    for y in range(GROUND - 52, GROUND):
        for x in range(DOOR_X - 16, 160):
            d = abs(x - DOOR_X)
            arch = y > GROUND - 52 + max(0, (d - 8)) // 1
            if d > 12 and arch: g.p[y][x] = 'c' if (x + y) % 6 else 'f'
            elif arch: g.p[y][x] = '6' if (x * 3 + y) % 5 else '9'
    cx, cy = DOOR_X, GROUND - 28
    for (dx, dy) in ((-1, 0), (0, 0), (1, 0), (-1, 1), (1, 1), (0, 2), (-3, -3), (-2, -2), (3, -3), (2, -2), (-3, -4), (3, -4),
                     (-4, -5), (4, -5)):
        g.p[cy + dy][cx + dx] = '8'
    return g

# ---------------------------------------------------------------- dragon cultists (30x26, feet at 15,25)
def cultist(lean=0, legs=((2, 0), (-2, 0)), arm=-40, back_arm=-120, crouch=0, orb=False, fx=None, eyes=True,
            big=False, weapon=None, wangle=0):
    """robed and hooded in pale blue, a helmet made from a dragon's horns, ice-blue eyes"""
    s = 1.25 if big else 1.0
    g = G(36 if big else 30, 32 if big else 26, 18 if big else 15, 31 if big else 25)
    hy = int((-9 + crouch) * s)
    sx = lean
    robe, robe_d, trim = '9', '6', '8'
    if big:
        robe, robe_d, trim = 'b', 'c', '9'      # the warrior: grey mail under the robe
    # legs
    g.line((-1, hy), (legs[1][0], legs[1][1]), 'c'); g.line((1, hy), (legs[0][0], legs[0][1]), 'c' if big else 'b')
    # long robe flaring to the knees
    g.poly([(sx - 3, hy - int(7 * s)), (sx + 3, hy - int(7 * s)), (sx + 5, hy + int(5 * s)), (sx - 6, hy + int(5 * s))], robe)
    g.line((sx - 6, hy + int(5 * s)), (sx + 5, hy + int(5 * s)), trim)
    g.line((sx, hy - int(6 * s)), (sx, hy + int(4 * s)), robe_d)
    # back arm
    g.line((sx - 1, hy - int(6 * s)), P((sx - 1, hy - int(6 * s)), back_arm, int(5 * s)), robe_d)
    # head: a hood under a helmet of dragon horns curving up and back
    hx, hyy = sx + 1, hy - int(9 * s)
    g.rect(hx - 2, hyy - 3, hx + 2, hyy + 1, robe_d)
    g.rect(hx, hyy - 2, hx + 2, hyy, 'f')
    if eyes:
        g.set(hx + 1, hyy - 1, '9'); g.set(hx + 2, hyy - 1, '9')
    for side, d in ((-1, 0), (1, 1)):
        g.line((hx - 1 + d, hyy - 3), (hx - 3 + d, hyy - 7 - d), 'd')
        g.line((hx - 3 + d, hyy - 7 - d), (hx - 6 + d, hyy - 8 - d), 'd')
    g.set(hx - 6, hyy - 8, '1')
    # front arm
    sh = (sx + 1, hy - int(6 * s))
    hand = P(sh, arm, int(5 * s))
    g.line(sh, hand, robe_d)
    if orb:
        # a ball of ice forming in the hand
        g.rect(hand[0] - 1, hand[1] - 3, hand[0] + 1, hand[1] - 1, '9'); g.set(hand[0], hand[1] - 2, '1')
        g.set(hand[0] - 2, hand[1] - 2, '6'); g.set(hand[0] + 2, hand[1] - 2, '6')
    if weapon == 'axe':
        # a great ice axe: a long haft and a crescent blade of ice
        end = P(hand, wangle, 14)
        g.line(P(hand, wangle, -4), end, 'e')
        for k in range(-3, 4):
            c = P(end, wangle + 90, k)
            g.set(*c, '9'); g.set(*P(c, wangle + 180, 1 + abs(k) // 2), '1' if abs(k) < 2 else '6')
    if fx: fx(g)
    g.outline()
    return g

def caster_frames():
    f = {}
    f['idle'] = cultist(arm=-60, back_arm=-120)
    f['wind'] = cultist(lean=-1, arm=120, back_arm=-60, orb=True, crouch=1)
    f['throw'] = cultist(lean=2, arm=-20, back_arm=-160, legs=((4, 0), (-3, 0)))
    f['hurt'] = cultist(lean=-2, arm=-150, back_arm=160)
    f['dead'] = cultist(lean=-4, crouch=6, arm=-170, back_arm=-160, eyes=False, legs=((4, 0), (-6, 0)))
    return f

def warrior_frames():
    f = {}
    k = lambda **kw: cultist(big=True, weapon='axe', **kw)
    f['idle'] = k(arm=-50, wangle=-110)
    f['walk1'] = k(arm=-50, wangle=-110, legs=((5, 0), (-4, 0)), lean=1)
    f['walk2'] = k(arm=-50, wangle=-110, legs=((0, 0), (1, 0)), lean=1)
    f['windup1'] = k(arm=-150, wangle=-160, lean=-2, legs=((4, 0), (-5, 0)))
    f['strike1'] = k(arm=10, wangle=40, lean=3, legs=((6, 0), (-4, 0)), fx=slash_arc(4, -18, 15, -60, 70, '9'))
    f['windup2'] = k(arm=140, wangle=170, lean=1, legs=((5, 0), (-4, 0)))
    f['strike2'] = k(arm=-30, wangle=-20, lean=4, crouch=2, legs=((7, 0), (-5, 0)), fx=slash_arc(4, -18, 15, 120, -40, '9'))
    f['hurt'] = k(arm=-150, wangle=-170, lean=-3, legs=((3, 0), (-5, 0)))
    f['dead'] = k(arm=-170, wangle=-175, lean=-5, crouch=7, eyes=False, legs=((5, 0), (-7, 0)))
    return f

def iceball_frames():
    out = []
    for k in range(2):
        g = G(7, 7, 3, 3)
        for (x, y) in ((-1, -1), (0, -1), (1, -1), (-1, 0), (0, 0), (1, 0), (-1, 1), (0, 1), (1, 1), (0, -2), (0, 2), (-2, 0), (2, 0)):
            g.set(x, y, '9')
        g.set(0, 0, '1'); g.set(-1 + k, -1, '1')
        g.set(*((-3, 0) if k else (0, -3)), '6'); g.set(*((3, 0) if k else (0, 3)), '6')
        out.append(g)
    return out

def talisman_pickup():
    g = G(10, 12, 5, 11)
    for a in range(200, 341, 20): g.set(*P((0, -7), a, 4), 'd')
    g.rect(-2, -5, 2, -1, '9'); g.set(0, -3, '8'); g.set(-1, -4, '8'); g.set(1, -4, '8'); g.set(-2, -6, 'd'); g.set(2, -6, 'd')
    g.outline()
    return g

# ---------------------------------------------------------------- the Focus Amulet's dash (v0.11.2)
# not a roll: low and flat out, weapon trailing, speed lines behind. One frame per weapon; it follows Q.SAMURAI.
def dash_frame(weapon):
    def streaks(g):
        for y in (-15, -11, -7, -3):
            g.line((-14, y), (-7, y), '9')
    kw = dict(lean=5, crouch=3, arm=-170, sword=-175, back_arm=-160, legs=((7, 0), (-7, 0)), fx=streaks)
    if weapon == 'katana':
        return Q.knight('katana', sheathed=True, **kw)
    return Q.knight(weapon, **kw)
DASH_WEAPONS = ('sword', 'shield', 'bow', 'katana', 'dagger', 'glaive')

# ---------------------------------------------------------------- inside the cult hall: the warded room (area 33)
HALL_DOOR_X = 71            # the hall's doorway in the street (area 31)
HEARTH_X = 90               # her little fire
WOMAN_X = 106

def bg_hall_inside():
    g = bg_base(lambda y: 'c')
    r = random.Random(331)
    # stone walls, frost creeping in from the edges
    for y in range(0, GROUND):
        for x in range(160):
            row = y // 6
            joint = y % 6 == 0 or (x + (6 if row % 2 else 0)) % 12 == 0
            g.p[y][x] = 'f' if joint else ('c' if (x * 7 + y * 3) % 11 else 'b')
            edge = min(x, 159 - x, y)
            if edge < 7 and r.random() < (7 - edge) / 16:
                g.p[y][x] = '9' if r.random() < .6 else '1'
    # the dragon cult's banners hang in here too
    cult_banner(g, 36, 14, 30); cult_banner(g, 136, 14, 30)
    # the way out, back to the street (left)
    for y in range(GROUND - 24, GROUND):
        for x in range(2, 16): g.p[y][x] = 'f' if x > 3 else 'b'
    # a stone floor
    for y in range(GROUND, 120):
        for x in range(160):
            g.p[y][x] = 'b' if (x // 8 + y // 4) % 2 else 'c'
    for x in range(160): g.p[GROUND][x] = 'd'
    # her warding circle, faint runes on the floor round the fire
    for a in range(0, 360, 12):
        x = int(HEARTH_X + 8 + 34 * math.cos(math.radians(a)))
        y = int(GROUND + 7 + 5 * math.sin(math.radians(a)))
        if 0 <= x < 160 and GROUND < y < 120: g.p[y][x] = 'a'
    for k in range(-26, 44, 9):
        x = HEARTH_X + 8 + k
        if 0 <= x < 160: g.p[GROUND + 7][x] = 'a'
    return g

def hearth_frames():
    out = []
    for k in range(3):
        g = G(16, 14, 8, 13)
        g.line((-6, 0), (5, -1), 'e'); g.line((-5, -1), (6, 0), 'e')      # crossed logs
        r = random.Random(40 + k)
        for y in range(-11, -1):
            w = max(0, int((y + 12) * 0.5)) + r.randint(-1, 1)
            for x in range(-w, w + 1):
                g.set(x + r.randint(-1, 1) * (y < -6), y, '5' if abs(x) < w - 1 and y > -6 else ('4' if abs(x) < w else '2'))
        g.outline()
        out.append(g)
    return out

def woman_frames():
    """huddled on the floor by her fire, a heavy hooded cloak, hands out to the warmth. Faces left (the fire)."""
    out = []
    for k in range(2):
        g = G(24, 22, 12, 21)
        s = k     # a shiver
        # the cloak, pooled round her
        g.poly([(-7, 0), (8, 0), (6, -9 + s), (-3, -10 + s)], 'a')
        g.line((-7, 0), (8, 0), 'c')
        g.line((1, -9 + s), (3, 0), 'c')
        # knees drawn up under it
        g.poly([(-6, -1), (-2, -7 + s), (1, -5 + s), (-1, -1)], 'b')
        # hood, face in profile turned to the fire
        hx, hy = -2, -13 + s
        g.rect(hx - 1, hy - 3, hx + 4, hy + 2, 'a')
        g.rect(hx - 1, hy - 1, hx + 1, hy + 1, 'd')      # face
        g.set(hx - 1, hy - 1, 'f')                        # eye
        g.set(hx - 2, hy + 1, 'd')                        # nose/lip
        g.line((hx + 1, hy - 3), (hx + 4, hy - 1), 'c')
        g.line((hx + 2, hy + 2), (hx + 5, hy + 4), '4')   # a strand of red hair from the hood
        # hands held out to the fire
        g.line((-1, -7 + s), (-6, -8 + s), 'a')
        g.set(-7, -8 + s, 'd'); g.set(-7, -9 + s, 'd')
        g.outline()
        out.append(g)
    return out

def breath_frames():
    out = []
    for k in range(3):
        g = G(8, 6, 4, 3)
        for (x, y) in [((-1, 0), (0, 0), (1, 0), (0, -1)), ((-2, 0), (-1, -1), (1, -1), (2, 0), (0, 0)), ((-2, -1), (2, -1), (0, -2), (-1, 1), (1, 1))][k]:
            g.set(x, y, '1' if k < 2 else '9')
        out.append(g)
    return out
