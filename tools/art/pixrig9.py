"""Chunk 8 art: The Sacrifice - a high priest of the Frost Dragon's cult, kneeling at an ice altar to be given to the
dragon, until you walked in. Three forms: robed with a dragon-skull helm; winged with a greater skull; stripped to a
pale-blue, panting man. Also: his arena, the square's door broken open, his frost cone and breath, the Glaive."""
import math, random
from pixrig import G, P, slash_arc, GROUND, bg_base
import pixrig8 as C

ARENA_ALTAR_X = 140        # the altar and its great dragon skull, right of the arena
KNEEL_X = 112              # where he kneels, facing it
GLAIVE_COLOURS = ('e', '9', '1', '6')

def guandao_blade(g, base, ang, length, width, side=-1, glow=False):
    """a broad blade like a guandao's: the back runs straight on from the haft, the edge bulges out wide and the tip
    sweeps forward, away from the haft. `side` picks which side the edge is on (-1 = forward when held upright)."""
    g.line(P(base, ang + 90, -2), P(base, ang + 90, 2), '5')                 # a small gold collar
    for k in range(1, length + 1):
        t = k / length
        spine = P(base, ang, k)
        w = max(1, round(width * math.sin(math.pi * min(1, t * 1.15)) ** 0.6))
        bend = round(side * (t ** 2) * width * 0.9)                           # the tip sweeps out to the edge side
        for d in range(0, w + 1):
            c = P(spine, ang - 90 * side, d + bend)
            g.set(*c, '1' if d == w else ('9' if d > 0 else '6'))
        if glow and k % 2 == 0:
            g.set(*P(spine, ang - 90 * side, w + bend + 1), '9')
    # a little spike on the back near the base, as a guandao has
    g.set(*P(P(base, ang, 2), ang + 90 * side, 1), '6')
    g.set(*P(P(base, ang, 3), ang + 90 * side, 2), '9')

def glaive(g, hand, ang, length=26, glow=False):
    """the Dragon Tail Glaive: a long dark haft and a broad, forward-curving blade (a guandao), frost-pale"""
    butt = P(hand, ang, -9)
    end = P(hand, ang, length - 14)
    g.line(butt, end, 'e')
    g.set(*butt, 'c')
    guandao_blade(g, end, ang, 15, 4, glow=glow)

def skull_helm(g, hx, hy, big=False, glow=True):
    """a dragon's skull worn as a helm: long snout forward, horns sweeping back"""
    s = 2 if big else 1
    # the cranium
    g.rect(hx - 4, hy - 5, hx + 3, hy + 2, 'd')
    g.rect(hx - 3, hy - 4, hx + 2, hy - 3, '1')
    # snout, jutting forward past the face
    g.rect(hx + 2, hy - 1, hx + 5 + 3 * s, hy + 2, 'd')
    g.line((hx + 3, hy - 1), (hx + 5 + 3 * s, hy - 1), '1')
    for t in range(hx + 4, hx + 5 + 3 * s, 2):
        g.set(t, hy + 3, '1')                                   # teeth
    if big:
        g.rect(hx + 3, hy + 3, hx + 9, hy + 5, 'd')             # the lower jaw, hanging open
        for t in range(hx + 4, hx + 10, 2): g.set(t, hy + 2, '1')
    # the eye socket, glowing ice-blue
    g.rect(hx, hy - 2, hx + 1, hy - 1, 'f')
    if glow:
        g.set(hx + 1, hy - 2, '9'); g.set(hx, hy - 1, '6')
    # horns, sweeping back and up
    for side, dy in ((0, 0), (1, 1)):
        a = (hx - 3, hy - 4 + dy)
        b = (hx - 7 - 3 * s, hy - 7 - 2 * s + dy)
        c = (hx - 10 - 5 * s, hy - 5 - 3 * s + dy)
        g.line(a, b, 'd' if side else '1'); g.line(b, c, 'd' if side else '1')
    if big:
        for k in range(3):
            g.set(hx - 4 - 3 * k, hy + 3 - k, '1')               # spines down the back of the skull

def wings(g, sh, spread=1.0, beat=0):
    """great wings of bone and frost-blue membrane, behind him"""
    for side in (-1, 1):
        root = (sh[0] - 2, sh[1] + 1)
        wrist = (root[0] - 10 * spread, root[1] - 16 - beat * 2 + side * 2)
        tips = [(wrist[0] - 14 * spread, wrist[1] + 10 + side * 2), (wrist[0] - 8 * spread, wrist[1] + 20), (wrist[0] - 1 * spread, wrist[1] + 26)]
        pts = [root, wrist] + tips[::-1]
        if side == 1:
            # the far wing, offset forward and darker
            pts = [(x + 12 * spread, y + 2) for (x, y) in pts]
        g.poly(pts, '8' if side == 1 else '6')
        g.thick(pts[0], pts[1], 'd', 2)
        for t in tips:
            tt = (t[0] + (12 * spread if side == 1 else 0), t[1] + (2 if side == 1 else 0))
            g.line(pts[1], tt, 'd')

def sacrifice(form=1, lean=0, crouch=0, legs=((6, 0), (-6, 0)), arm=-40, gl=-60, back_arm=-120, kneel=False,
              fx=None, glow=False, spread=1.0, beat=0, mouth=False, eyes=True, glaive_on=True):
    g = G(72, 60, 34, 59)
    hip = (lean * 0.5, -20 + crouch)
    sh = (lean, -35 + crouch)
    pale = form == 3
    robe, robe_d, trim = ('9', '6', '8') if not pale else ('c', 'f', 'b')
    skin, skin_d = ('9', '6') if pale else ('d', 'b')
    if form == 2:
        wings(g, sh, spread, beat)
    # back leg
    if kneel:
        g.thick((hip[0] - 1, hip[1] + 4), (hip[0] - 9, 0), robe_d, 4)
        g.rect(hip[0] - 14, -2, hip[0] - 8, 0, robe_d)
    else:
        bk = ((hip[0] + legs[1][0]) / 2 - 1, hip[1] + 10)
        g.thick((hip[0] - 1, hip[1]), bk, skin_d if pale else robe_d, 4); g.thick(bk, legs[1], skin_d if pale else robe_d, 4)
        g.rect(legs[1][0] - 3, -1, legs[1][0] + 2, 0, 'f' if not pale else skin_d)
    # back arm
    bsh = (sh[0] - 2, sh[1] + 2)
    g.thick(bsh, P(bsh, back_arm, 12), skin_d if pale else robe_d, 3)
    if pale:
        # stripped to the waist: a gaunt, pale-blue torso, ribs showing
        g.poly([(sh[0] - 5, sh[1]), (sh[0] + 5, sh[1]), (hip[0] + 4, hip[1]), (hip[0] - 4, hip[1])], skin)
        for k in range(4):
            y = sh[1] + 4 + k * 3
            g.line((sh[0] - 3 + k * lean / 30, y), (sh[0] + 2 + k * lean / 30, y + 1), skin_d)
        g.rect(hip[0] - 5, hip[1] - 1, hip[0] + 5, hip[1] + 5, 'c')                # torn breeches
        g.line((hip[0] - 5, hip[1] - 1), (hip[0] + 5, hip[1] - 1), 'b')
    else:
        # the long frosted robe of a high priest, flaring to the ground
        bottom = 0 if not kneel else -1
        g.poly([(sh[0] - 6, sh[1]), (sh[0] + 6, sh[1]), (hip[0] + 9 + (4 if kneel else 0), bottom), (hip[0] - 10, bottom)], robe)
        g.line((sh[0], sh[1] + 2), (hip[0] + 1, bottom), robe_d)
        g.line((hip[0] - 10, bottom), (hip[0] + 9 + (4 if kneel else 0), bottom), trim)
        r = random.Random(form * 7 + int(lean) + crouch)
        for _ in range(12):
            y = r.randint(int(sh[1]) + 4, -2)
            g.set(r.randint(int(hip[0]) - 6, int(hip[0]) + 6), y, '1')         # frost on the cloth
        # a mantle of white fur at the shoulders, a dragon sigil on the chest
        g.rect(sh[0] - 7, sh[1] - 1, sh[0] + 7, sh[1] + 2, '1')
        g.set(sh[0] + 1, sh[1] + 6, '8'); g.set(sh[0], sh[1] + 7, '8'); g.set(sh[0] + 2, sh[1] + 7, '8'); g.set(sh[0] + 1, sh[1] + 8, '8')
    # front leg (under the robe, only the boot shows - unless he's stripped)
    if not kneel:
        if pale:
            fk = ((hip[0] + legs[0][0]) / 2 + 1, hip[1] + 10)
            g.thick((hip[0] + 1, hip[1] + 4), fk, skin, 4); g.thick(fk, legs[0], skin, 4)
            g.rect(legs[0][0] - 2, -1, legs[0][0] + 3, 0, skin_d)
        else:
            g.rect(legs[0][0] - 2, -2, legs[0][0] + 3, 0, 'f')
    # the head
    hx, hy = int(sh[0] + 2), int(sh[1] - 6)
    if pale:
        g.rect(hx - 3, hy - 4, hx + 3, hy + 2, skin)                 # bald, bare-faced, mouth open, gasping
        g.set(hx + 2, hy - 2, 'f' if eyes else skin_d)
        g.line((hx - 3, hy - 4), (hx + 2, hy - 4), skin_d)
        g.rect(hx + 2, hy, hx + 3, hy + 1, 'f')
        g.set(hx - 2, hy + 3, skin_d)
    else:
        skull_helm(g, hx, hy, big=(form == 2), glow=eyes)
        if mouth:
            # breath pouring from the skull's jaws
            for k in range(6):
                g.set(hx + 7 + k + (3 if form == 2 else 0), hy + 1 + (k % 2), '1' if k < 3 else '9')
    # front arm and the Glaive
    fsh = (sh[0] + 2, sh[1] + 2)
    hand = P(fsh, arm, 12)
    g.thick(fsh, hand, skin if pale else robe_d, 3)
    g.rect(hand[0] - 1, hand[1] - 1, hand[0] + 1, hand[1] + 1, skin if pale else 'd')
    if glaive_on:
        glaive(g, hand, gl, glow=glow)
    if fx:
        fx(g)
    g.outline(skip=('6', '8') if form == 2 else ())
    return g

def forms():
    """every frame of every form"""
    f = {}
    for form in (1, 2, 3):
        k = lambda **kw: sacrifice(form=form, **kw)
        p = 'f%d_' % form
        f[p + 'idle1'] = k(arm=-40, gl=-70)
        f[p + 'idle2'] = k(arm=-38, gl=-68, crouch=1, beat=1)
        f[p + 'walk1'] = k(arm=-40, gl=-70, legs=((9, 0), (-6, 0)), lean=1)
        f[p + 'walk2'] = k(arm=-40, gl=-70, legs=((3, 0), (-1, 0)), lean=1, crouch=1, beat=1)
        # the combo: two great cleaves and a thrust (the moves your Glaive will have)
        f[p + 'windup1'] = k(arm=-150, gl=-170, lean=-3, legs=((6, 0), (-8, 0)), back_arm=-60, glow=True, spread=1.2)
        f[p + 'cleave1'] = k(arm=20, gl=40, lean=4, legs=((10, 0), (-7, 0)), back_arm=-160,
                             fx=slash_arc(6, -30, 26, -70, 70, '9'))
        f[p + 'windup2'] = k(arm=150, gl=170, lean=1, legs=((8, 0), (-7, 0)), back_arm=-120, glow=True)
        f[p + 'cleave2'] = k(arm=-20, gl=-30, lean=5, crouch=2, legs=((11, 0), (-8, 0)), back_arm=-160,
                             fx=slash_arc(6, -28, 26, 120, -50, '9'))
        f[p + 'windup3'] = k(arm=180, gl=0, lean=-4, crouch=2, legs=((7, 0), (-9, 0)), back_arm=-60, glow=True)
        f[p + 'thrust'] = k(arm=0, gl=0, lean=8, crouch=3, legs=((13, 0), (-9, 0)), back_arm=-170,
                            fx=lambda g: [g.set(x, -27 + (x % 3 == 0), '1') for x in range(30, 36)])
        f[p + 'hurt'] = k(arm=-150, gl=-160, lean=-5, legs=((5, 0), (-9, 0)), back_arm=150, eyes=False)
    # form 1 only: kneeling at the altar, rising, the frost cone
    f['kneel'] = sacrifice(form=1, kneel=True, crouch=8, arm=-80, gl=-95, back_arm=-80, lean=2)
    f['rise'] = sacrifice(form=1, crouch=5, arm=-60, gl=-80, legs=((4, 0), (-5, 0)), lean=-1)
    f['coneUp'] = sacrifice(form=1, arm=-100, gl=-120, back_arm=-20, lean=-2, glow=True,
                            fx=lambda g: [g.set(*P((4, -38), a, 6), '9') for a in range(0, 360, 45)])
    f['cone'] = sacrifice(form=1, arm=-10, gl=-20, back_arm=-10, lean=4, legs=((9, 0), (-7, 0)), mouth=True)
    # form 2: the breath charge, the volley, the change
    f['breathUp'] = sacrifice(form=2, arm=-120, gl=-150, back_arm=-160, lean=-4, crouch=2, spread=1.3, glow=True)
    f['breath1'] = sacrifice(form=2, arm=-30, gl=-40, lean=5, legs=((9, 0), (-6, 0)), mouth=True, spread=1.1)
    f['breath2'] = sacrifice(form=2, arm=-30, gl=-40, lean=5, legs=((3, 0), (-1, 0)), crouch=1, mouth=True, spread=1.1, beat=1)
    f['volley'] = sacrifice(form=2, arm=-100, gl=-95, back_arm=-80, lean=-1, spread=1.4, beat=-1, glow=True)
    f['burst'] = sacrifice(form=1, arm=-150, gl=-170, back_arm=-30, lean=-3, crouch=3, glow=True,
                           fx=lambda g: [g.set(*P((0, -36), a, r), '1' if r % 2 else '9') for a in range(0, 360, 30) for r in (14, 18)])
    # form 3: panting; and dead
    f['pant'] = sacrifice(form=3, arm=-30, gl=-60, crouch=3, lean=3)
    f['shed'] = sacrifice(form=3, arm=-150, gl=-170, back_arm=-30, crouch=2,
                          fx=lambda g: [g.set(x, y, 'd' if (x + y) % 3 else '9') for (x, y) in ((-14, -4), (-12, -1), (12, -3), (15, -1), (-9, -2), (9, -1), (17, -2), (-17, -1))])
    f['dead'] = sacrifice(form=3, kneel=True, crouch=12, arm=-150, gl=-175, back_arm=-160, lean=6, eyes=False)
    return f

# ---------------------------------------------------------------- frost: his cone of ice, and the dragon's breath through him
def cone_frames():
    out = []
    for k in range(3):
        g = G(64, 30, 0, 15)
        r = random.Random(90 + k)
        for x in range(0, 62):
            h = int(2 + x * 0.22)
            for y in range(-h, h + 1):
                if r.random() < 0.55 + 0.1 * k - x / 160:
                    g.set(x, y, '1' if r.random() < .35 else ('9' if r.random() < .7 else '6'))
        out.append(g)
    return out

def breath_frames():
    out = []
    for k in range(2):
        g = G(44, 20, 0, 10)
        r = random.Random(70 + k)
        for x in range(0, 42):
            h = int(1 + x * 0.2)
            for y in range(-h, h + 1):
                if r.random() < 0.65 - x / 120:
                    g.set(x, y, '1' if r.random() < .4 else '9')
        out.append(g)
    return out

def armour_shard():
    g = G(6, 6, 3, 3)
    g.rect(-1, -1, 1, 0, 'd'); g.set(2, -1, '1'); g.set(-2, 1, '9')
    return g

# ---------------------------------------------------------------- the arena: the altar of the Frost Dragon
def bg_altar():
    g = bg_base(lambda y: 'f')
    r = random.Random(341)
    # a vaulted hall of ice: pale walls going up into darkness
    # dark, deep-blue stone glazed with ice (dark enough that he stands out against it)
    for y in range(0, GROUND):
        for x in range(160):
            t = y / GROUND
            row = y // 7
            joint = y % 7 == 0 or (x + (7 if row % 2 else 0)) % 14 == 0
            g.p[y][x] = 'f' if t < 0.12 or joint else ('c' if t < 0.4 or (x * 5 + y * 3) % 9 else '8')
            if t > 0.5 and r.random() < (t - 0.5) * 0.25: g.p[y][x] = '8'
    for x in range(0, 160, 3):       # icicles along the top
        for k in range(r.randint(2, 9)): g.p[12 + k][x] = '9' if k < 4 else '6'
    # shrines to dragons along the back wall: arched alcoves, a dragon statue in each, candles of blue flame
    for ax in (14, 52, 90):
        for y in range(GROUND - 46, GROUND - 6):
            for x in range(ax, ax + 24):
                dx = (x - (ax + 11.5)) / 12
                if y > GROUND - 34 or (y - (GROUND - 34)) ** 2 / 144 + dx * dx < 1:
                    g.p[y][x] = 'f'
        for x in range(ax - 1, ax + 25):
            g.p[GROUND - 6][x] = '6'
        # the dragon statue: a coiled body, neck up, head and wings
        cx = ax + 12
        for k in range(8):
            g.p[GROUND - 10 - k // 2][cx - 6 + k] = 'b'
        for y in range(GROUND - 30, GROUND - 12):
            g.p[y][cx + (GROUND - 12 - y) // 6] = 'b'
        g.p[GROUND - 31][cx + 3] = 'b'; g.p[GROUND - 31][cx + 4] = 'b'; g.p[GROUND - 32][cx + 2] = 'd'; g.p[GROUND - 30][cx + 5] = 'b'
        for k in range(6):
            g.p[GROUND - 26 + k][cx - 2 - k] = 'b'
        for (bx, by) in ((ax + 3, GROUND - 9), (ax + 20, GROUND - 9)):
            g.p[by][bx] = '1'; g.p[by - 1][bx] = '9'; g.p[by - 2][bx] = '6'
    # the altar: a block of ice, and on it the great skull of a dragon
    ax = ARENA_ALTAR_X
    for y in range(GROUND - 16, GROUND):
        for x in range(ax - 12, 160):
            g.p[y][x] = '9' if (x * 3 + y * 5) % 7 else '1'
    for x in range(ax - 13, 160): g.p[GROUND - 17][x] = '1'
    sk = GROUND - 30
    for y in range(sk, GROUND - 17):
        for x in range(ax - 10, ax + 16):
            if (x - ax) ** 2 / 180 + (y - sk - 7) ** 2 / 40 < 1:
                g.p[y][x] = 'd'
    for x in range(ax - 22, ax - 8):                               # the long snout, pointing at the arena
        for y in range(sk + 6, sk + 11):
            g.p[y][x] = 'd'
    for x in range(ax - 22, ax - 8, 2): g.p[sk + 11][x] = '1'
    g.p[sk + 5][ax - 4] = 'f'; g.p[sk + 5][ax - 3] = 'f'; g.p[sk + 6][ax - 4] = '9'
    for k in range(14):                                            # horns
        g.p[sk + 2 - k // 2][ax + 4 + k] = '1'
        g.p[sk + 1 - k // 3][ax + 2 + k] = 'd'
    # an icy floor, polished and reflecting
    for y in range(GROUND, 120):
        for x in range(160):
            g.p[y][x] = '9' if (x + y * 2) % 9 else '1'
            if y < GROUND + 4 and r.random() < .3: g.p[y][x] = '6'
    for x in range(160): g.p[GROUND][x] = '1'
    # the way back to the square (left), sealed with ice during the fight
    for y in range(GROUND - 24, GROUND):
        for x in range(0, 6): g.p[y][x] = 'f'
    return g

def bg_square_open():
    g = C.bg_cult_square()
    # the ice slab is gone: a dark doorway, shards of it scattered on the snow
    for y in range(GROUND - 46, GROUND):
        for x in range(C.DOOR_X - 10, C.DOOR_X + 11):
            d = abs(x - C.DOOR_X)
            if y > GROUND - 46 + max(0, d - 6) and g.p[y][x] in ('6', '9'):
                g.p[y][x] = 'f'
    r = random.Random(351)
    for _ in range(18):
        x = C.DOOR_X + r.randint(-22, 6); y = GROUND + r.randint(1, 4)
        if 0 <= x < 160: g.p[y][x] = '9' if r.random() < .6 else '6'
    return g

# ---------------------------------------------------------------- the Glaive, for you
def glaive_pickup():
    g = G(30, 12, 15, 11)
    glaive(g, (-3, -3), 0, length=22)
    g.outline()
    return g

def glaive_icon():
    g = G(12, 12, 0, 0)
    g2 = G(12, 12, 0, 0)
    import pixrig2 as Q
    butt = (1, 11)
    end = P(butt, 45, 6)
    g.line(butt, end, 'e')
    guandao_blade(g, end, 45, 6, 2)
    return g

# ---------------------------------------------------------------- you, with the Glaive (loadout 5). Follows Q.SAMURAI.
def glaive_frames():
    import pixrig2 as Q
    k = lambda **kw: Q.knight('glaive', **kw)
    f = {}
    f['idle1'] = k(arm=-40, sword=78)
    f['idle2'] = k(arm=-38, sword=75, crouch=1)
    for i, (lg, ln) in enumerate([((4, 0), (-3, 0)), ((1, 0), (0, 0)), ((-2, 0), (4, 0)), ((0, 0), (1, 0))]):
        f[f'walk{i+1}'] = k(legs=(lg, ln), lean=1, arm=-40, sword=72, crouch=-1 if i % 2 else 0)
    f['jump'] = k(legs=((2, -3), (-3, -2)), knees=((3, -6), (-1, -6)), arm=-20, sword=55)
    f['drink'] = Q.knight('glaive', arm=120, flask=True, back_arm=-100)
    f['hurt'] = k(lean=-2, arm=-140, sword=150, back_arm=170, legs=((2, 0), (-3, 0)))
    f['climb1'] = Q.knight('none', arm=95, back_arm=60, legs=((2, -2), (-2, 0)), knees=((3, -5), (-2, -4)))
    f['climb2'] = Q.knight('none', arm=60, back_arm=95, legs=((2, 0), (-2, -2)), knees=((2, -4), (-3, -5)))
    # two great cleaves and a thrust
    f['windup'] = k(lean=-2, arm=150, sword=150, legs=((3, 0), (-4, 0)), back_arm=-150)
    f['slash'] = k(lean=3, arm=-20, sword=-30, legs=((5, 0), (-4, 0)), back_arm=-160, fx=slash_arc(2, -13, 15, 130, -40))
    f['windup2'] = k(lean=1, arm=-40, sword=-50, crouch=1, legs=((4, 0), (-4, 0)), back_arm=-150)
    f['slash2'] = k(lean=2, arm=70, sword=80, legs=((4, 0), (-4, 0)), back_arm=-140, fx=slash_arc(2, -13, 15, -50, 110))
    f['windup3'] = k(lean=-3, arm=180, sword=0, crouch=2, legs=((5, 0), (-5, 0)), back_arm=-60)
    def long_thrust(g):
        for x in range(14, 20):
            g.set(x, -13, '1')
    f['thrust'] = k(lean=5, arm=0, sword=0, crouch=1, legs=((7, 0), (-5, 0)), back_arm=-150, fx=long_thrust)
    # the special: raised high, then driven into the ground - ice bursts out
    f['slamUp'] = k(lean=-1, arm=110, sword=100, crouch=-1, legs=((3, 0), (-3, 0)), back_arm=-100)
    def burst(g):
        for (x, y) in ((10, -1), (12, -3), (14, -1), (16, -4), (18, -2), (11, -6), (15, -7), (8, -3)):
            g.set(x, y, '9'); g.set(x, y - 1, '1')
    f['slam'] = k(lean=4, arm=-30, sword=-42, crouch=3, legs=((6, 0), (-5, 0)), back_arm=-40, fx=burst)
    return f
