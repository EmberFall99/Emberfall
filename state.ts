// ---------------------------------------------------------------- game state
let GROUND = 104
let gameState = "title"
let area = 1
// player
let px = 40
let py = 0
let vy = 0
let pDir = 1
let pState = "idle"
let pFrame = 0
let combo = 0
let hp = 100
let stamina = 100
let stamDelay = 0
let cordials = 3
let invuln = 0
let kb = 0
let animT = 0
let ladder = -1

// ---------------- levelling: souls buy stat levels at bonfires
// carrying at least this fraction of the next level's cost makes you glow with embers (+20%)
let EMBER_AT = 1
let lvSta = 0
let lvCon = 0
let lvStr = 0
let lvDex = 0
let lvAtt = 0
let totalLv = 0
let maxHP = 100
let maxSta = 100
let maxCordials = 3
let embered = false
let lvSel = 0
let lvPanel: Sprite = null
// equipment: 0 = sword, 1 = sword & shield, 2 = bow
let loadout = 0
let hasShield = false
let shieldDropped = false
let shieldArea = 0
let hasBow = false
let bowDropped = false
let hasKey = false
// the prologue: you wake in a cell, and a key has fallen from somewhere above
let hasCellKey = false
let cellOpen = false
// after the Warden: his key ring opens the prison gate behind him
let hasKeyRing = false
let keyRingDropped = false
let gateOpen = false
let glargonFreed = false
let teleported = false
// "glargon" or "note" when you're close enough to press A
let talkTarget = ""
let doorOpen = false
let menuSel = 0
let menuPanel: Sprite = null
// damage the player is about to take (enemies add to this, the player decides if it lands)
let dmgIn = 0
let dmgDir = 1
// input
let buf = ""
let bufT = 0
let aHeld = 0
let waitRelease = false
let bWas = false
let upWas = false
let downWas = false
// the player's sword hitbox
let atkActive = false
let atkID = 0
let atkX = 0
let atkRange = 0
let atkDmg = 0
let atkHeavy = false
// souls and the bloodstain you leave when you die
let souls = 0
let stainSouls = 0
let stainArea = 1
let stainX = 0
let stainH = 0
// world
let spawnArea = 1
let spawnX = 40
let nearFire = false
let fireX = 22
let visited: boolean[] = []
for (let v = 0; v <= 40; v++) {
    visited.push(false)
}
let bannerT = 0
let deadT = 0
// ladders and ledges, one slot per ladder / ledge
// ladUpTo: the area the top of the ladder leads up into (-1 = it just ends on a ledge);
// coming back, you climb down through a hatch at the same x in that area
let ladArea = [2, 4, 15, 18, 31]
let ladX = [120, 92, 120, 130, 130]
let ladTop = [96, 44, 86, 96, 40]
let ladUpTo = [3, -1, 16, 21, -1]
// platforms you can stand on (one-way: you can jump up through them)
let platArea = [4, 18, 19, 21, 22, 22, 23, 26, 26, 26, 31]
let platX1 = [96, 52, 110, 20, 40, 82, 116, 34, 70, 104, 20]
let platX2 = [140, 92, 150, 60, 68, 126, 156, 58, 94, 130, 138]
let platH = [44, 20, 20, 18, 0, 0, 20, 12, 24, 12, 40]
// pits: gaps in the ground. Fall in and you die. (Kept in step with tools/art/pixrig5.py)
let pitArea = [22, 25, 26, 27, 27]
let pitX1 = [40, 88, 30, 48, 110]
let pitX2 = [126, 108, 136, 70, 128]
// enemies: one slot in each list per enemy
// slots 6-7: the corrupted bandits who ambush you inside the first house in Ashen Forde; 8-9: under the great tree;
// 10-13: the Warren; 14-20: the abandoned camp; 21-27: the crypt (their skeletons get back up - eRevive);
// 28: the Red Hand, on his throne (area 24); 29-35: the bandits in Folkewood's street (frozen by the dragon);
// 36-37: the dragon cult's ice casters on the hall roof (area 31); 38: the cult warrior in the street below;
// 39: The Sacrifice, at the altar of the Frost Dragon (area 34). (The hollow, by the bonfire, has no enemy - Charlie's call.)
let eType = ["skel", "skel", "skel", "knight", "archer", "archer", "bandit", "bandit", "bandit", "bandit", "bandit", "bandit", "bandit", "thrower", "bandit", "thrower", "bandit", "thrower", "bandit", "bandit", "thrower", "skel", "skel", "skel", "skel", "skel", "skel", "skel", "redhand", "bandit", "bandit", "bandit", "bandit", "bandit", "bandit", "bandit", "caster", "caster", "cultist", "sacrifice"]
let eArea = [1, 2, 2, 3, 3, 4, 10, 10, 15, 15, 17, 19, 19, 19, 21, 21, 22, 22, 23, 23, 23, 25, 25, 26, 26, 27, 27, 27, 24, 30, 30, 30, 30, 30, 30, 30, 31, 31, 31, 34]
let eHome = [117, 55, 88, 70, 138, 126, 30, 142, 92, 146, 110, 60, 100, 130, 80, 40, 20, 146, 50, 96, 136, 60, 130, 82, 148, 30, 90, 146, 128, 62, 78, 94, 108, 122, 136, 150, 52, 100, 84, 112]
let eH = [0, 0, 0, 0, 0, 44, 0, 0, 0, 0, 0, 0, 0, 20, 0, 18, 0, 0, 0, 0, 20, 0, 0, 24, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 0, 0]
let eMaxHP = [40, 40, 40, 70, 30, 30, 120, 120, 120, 120, 120, 120, 120, 70, 120, 70, 120, 70, 120, 120, 70, 40, 40, 40, 40, 40, 40, 40, 400, 120, 120, 120, 120, 120, 120, 120, 60, 60, 240, 1000]
let eSouls = [50, 50, 50, 120, 80, 80, 150, 150, 150, 150, 150, 150, 150, 120, 150, 120, 150, 120, 150, 150, 120, 50, 50, 50, 50, 50, 50, 50, 1500, 150, 150, 150, 150, 150, 150, 150, 200, 200, 450, 5000]
let eRevive = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
let eAlive: number[] = []
let eX: number[] = []
let eHP: number[] = []
let eState: string[] = []
let eFrame: number[] = []
let eDir: number[] = []
let eLast: number[] = []
let eKb: number[] = []
// how far each enemy can roam (its platform, or its stretch of ground between pits) - set in setupEnemy()
let eMin: number[] = []
let eMax: number[] = []
// how long each bandit waits before its next attack (re-rolled after every attack)
let eWait = [0, 0, 0, 0, 0, 0, 30, 50, 40, 55, 30, 40, 55, 0, 50, 0, 55, 0, 50, 40, 0, 0, 0, 0, 0, 0, 0, 0, 40, 40, 55, 30, 50, 45, 35, 60, 0, 0, 30, 0]
// thrown knives: one shared pool for the knife throwers, the Red Hand and the Rusted Dagger's ghost dagger.
// knOwner: the enemy slot that threw it, -1 = the player's ghost dagger, -2 = free
let KNIVES = 8
let knOwner: number[] = []
let knT: number[] = []
let knTime: number[] = []
let knX: number[] = []
let knY: number[] = []
let knUx: number[] = []
let knUy: number[] = []
let knR: number[] = []
let knHit: boolean[] = []
let knId: number[] = []
let knSpr: Sprite[] = []
let ghostID = 500000
for (let kk = 0; kk <= KNIVES - 1; kk++) {
    knOwner.push(-2)
    knT.push(0)
    knTime.push(46)
    knX.push(0)
    knY.push(0)
    knUx.push(0)
    knUy.push(0)
    knR.push(0)
    knHit.push(false)
    knId.push(0)
}
for (let n = 0; n <= eType.length - 1; n++) {
    eAlive.push(1)
    eX.push(0)
    eHP.push(0)
    eState.push("idle")
    eFrame.push(0)
    eDir.push(-1)
    eLast.push(0)
    eKb.push(0)
    eMin.push(4)
    eMax.push(156)
}
let eSprites: Sprite[] = []
// the boss
let bossActive = false
let bossDead = false
let bossHP = 280
let bx = 120
let bState = "stalk"
let bFrame = 0
let bDir = -1
let bLast = 0
let bPhase = 1
let bDashHit = false
let bPick = 0
let wUp = 0
// ---------------- Ashen Forde (chunk 2)
// areas: 8 the road, 9-13 the village streets (10, 12, 14 are the insides of their buildings),
// 15 the great tree, 16 the treehouse
let DOOR_X = 80
// amulets: 0 = none, 1 = Farsight (lets you parry). Only one can be worn at a time.
let amulet = 0
let hasFarsight = false
let farsightDropped = false
let farsightArea = 0
// the uncorrupted bandit: met in the church, waits later in the treehouse
let banditMet = false
// ...and after his words in the treehouse he's gone from there too
let banditGone = false
// the d6 the corrupted bandits roll when your hit would land. Tests set forceRoll to pick the result.
let forceRoll = 0
// riposte: which enemy you're running through
let riposteOn = -1
// which background track is playing ("" = none)
let curMusic = ""
// ---------------------------------------------------------------- the Warren (chunk 3)
// areas: 17 entrance, 18 the hollow (bonfire, ladder up, stair down), 19 deeper woods, 20 the edge (to Folkewood);
// up: 21-23 the abandoned camp; down: 25-28 the crypt. (24 is kept for the Red Hand's throne.)
let HOLE_X = 30
let KATANA_X = 112
let hasKatana = false
// ---------------------------------------------------------------- the Red Hand (chunk 4)
// area 24: his throne room, through the camp gate (lift the bar to open it). He fights like a player:
// combos, rolls, a lunge, thrown knives, parries your third hit, and drinks Cordials when he's hurt.
let RH = eType.indexOf("redhand")
let THRONE_X = 128
let CAMP_FIRE_X = 64
let campGateOpen = false
let redHandDead = false
let rhCordials = 3
let rhPoise = 0
let rhStep = 1
let rhFired = false
let rhRollDir = 1
// he's already rolled away once to drink: he has to attack before he tries again
let rhEscaped = false
let hasHorn = false
let hasDagger = false
let merchantAwake = false
// amulets you own (Farsight is hasFarsight); `amulet` is the one you wear: 0 none, 1 Farsight, 2 Stalwart, 3 Focus
let hasStalwart = false
let hasFocus = false
let hasBrewer = false
let AMULET_PRICE = 1500
let bossTune = music.stringPlayable("D4 D4 F4 D4 A4 G4 F4 E4 ", 260)
// ---------------------------------------------------------------- Folkewood, part two (chunk 7)
// area 31: the dragon cult's hall - casters on the roof lob ice balls, a warrior in the street below.
// area 32: the frozen square - a bonfire, your friend, and the sealed door to the cult's master.
// (kept in step with tools/art/pixrig8.py)
let TALISMAN_X = 28
let SQUARE_FIRE_X = 40
let FRIEND_FOLKE_X = 104
let CULT_DOOR_X = 130
let hasTalisman = false
let friendFolkeDone = false
// the Shadowed Men's cloak - never named in the game. Your cape turns black, ranged hits from
// behind do nothing, and frost holds you half as long. Stays until another offer is made.
let shadowCloak = false
// frost: the cultists' hits build it up; at 100 you freeze solid for a moment
let frost = 0
let frostDelay = 0
let frostIn = 0
let frozenT = 0
let FROST_STUN = 50
// ranged hits (arrows, knives, ice balls) land here first, so the cloak can turn the ones from behind
let rangedIn = 0
let rangedDir = 0
let rangedFrost = 0
// the casters' ice balls: a small pool, flown by hand (they arc under gravity)
let ICE = 6
let ibOn: boolean[] = []
let ibX: number[] = []
let ibY: number[] = []
let ibVx: number[] = []
let ibVy: number[] = []
let ibFloor: number[] = []
let ibSpr: Sprite[] = []
// per ball: its gravity, damage and frost; and whether it's an arrow (The Sacrifice throws yours back)
let ibGrav: number[] = []
let ibDmg: number[] = []
let ibFrost: number[] = []
let ibArrow: boolean[] = []
for (let ii = 0; ii <= ICE - 1; ii++) {
    ibOn.push(false)
    ibX.push(0)
    ibY.push(0)
    ibVx.push(0)
    ibVy.push(0)
    ibFloor.push(0)
    ibGrav.push(0.18)
    ibDmg.push(12)
    ibFrost.push(30)
    ibArrow.push(false)
}
// area 33: inside the cult hall - a warded room, a woman huddled by her fire (pixrig8.py)
let HALL_DOOR_X = 71
let HEARTH_X = 90
let WOMAN_X = 106
// area 34: the altar of the Frost Dragon - The Sacrifice (chunk 8, pixrig9.py). The talisman opens the square's door.
let KNEEL_X = 112
let SC = eType.indexOf("sacrifice")
let cultDoorOpen = false
let sacrificeDead = false
let hasGlaive = false
// an attack that freezes you outright if it lands (his cone 45 ticks, his breath 75)
let freezeIn = 0
// after you thaw you can't be frozen again straight away
let frostImmune = 0
// the Dragon Tail Glaive (loadout 5): its slam's attack id, whether this slam's Cordial came back, who it cut down
let slamID = -1
let slamRefunded = false
let glaiveSlain: boolean[] = []
for (let gs = 0; gs <= eType.length - 1; gs++) {
    glaiveSlain.push(false)
}
// chunk 9: the road to Glargon (pixrig10.py) - area 35 the summit, 36 Glargon's castle, 37 the sky (the flight)
let SUMMIT_FIRE_X = 36
let CASTLE_DOOR_X = 132
let ALTAR_X = 104
let GLARGON_X = 126
let LETTER_X = 92
let skullLit = false
let cedricDone = false
let flownToGlargon = false
// your memories are back: you are Cressida. Helmet off (unless the samurai armour's contract holds it on)
let cressida = false
let inFlight = false
