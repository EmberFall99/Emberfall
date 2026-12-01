// ---------------------------------------------------------------- the dragon cult (chunk 7)
// Robed in ice-blue, helmets made from dragons' horns. The casters stand on the hall roof and lob
// ice balls; the warrior in the street swings a great ice axe. Every hit of theirs builds frost.

// casters: wind up, throw, wait. Any hit makes them stagger. Too close on the roof and they back off.
function casterThink(i: number, dist: number): Image {
    let im = csIdle
    let st = eState[i]
    if (st != "dying" && st != "stagger") {
        eDir[i] = sign(dist)
    }
    if (st == "idle") {
        if (Math.abs(dist) < 22 && Math.abs(py - eH[i]) < 10) {
            // you're up on the roof with it: it gives ground
            eX[i] = eX[i] - eDir[i] * 0.6
        }
        if (eFrame[i] > 55 && Math.abs(dist) < 150) {
            eState[i] = "wind"
            eFrame[i] = 0
        }
    } else if (st == "wind") {
        im = csWind
        if (eFrame[i] > 14) {
            launchIce(i)
            eState[i] = "throw"
            eFrame[i] = 0
        }
    } else if (st == "throw") {
        im = csThrow
        if (eFrame[i] > 9) {
            eState[i] = "idle"
            // a little irregular, so the two on the roof drift out of step
            eFrame[i] = randint(0, 20)
        }
    } else if (st == "stagger") {
        im = csHurt
        if (eFrame[i] > 18) {
            eState[i] = "idle"
            eFrame[i] = 20
        }
    } else if (st == "dying") {
        im = csHurt
    }
    return im
}

// the warrior: slow and heavy. Two big swings of the ice axe, each one packing on frost.
// Light hits don't move it (heavies stagger it); both swings can be parried.
function cultistThink(i: number, dist: number): Image {
    let im = cwIdle
    let st = eState[i]
    let level = Math.abs(py - eH[i]) < 16
    if (st == "idle" || st == "chase") {
        eDir[i] = sign(dist)
        if (level && Math.abs(dist) < 100) {
            st = "chase"
            eState[i] = "chase"
        }
        if (st == "chase") {
            if (!(level)) {
                eState[i] = "idle"
            } else if (Math.abs(dist) > 18) {
                eX[i] = eX[i] + eDir[i] * 0.55
                im = cwWalk[Math.idiv(animT, 7) % 2]
            }
            if (level && Math.abs(dist) < 24 && eFrame[i] > eWait[i]) {
                eState[i] = "windup1"
                eFrame[i] = 0
            }
        }
    } else if (st == "windup1") {
        im = cwWindup1
        if (eFrame[i] > 15) {
            eState[i] = "strike1"
            eFrame[i] = 0
            music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
        }
    } else if (st == "strike1") {
        im = cwStrike1
        if (eFrame[i] < 4) {
            eX[i] = eX[i] + eDir[i] * 1.2
        }
        if (eFrame[i] == 2) {
            cultHit(i, 20, 34, 16)
        }
        if (eFrame[i] > 10) {
            eFrame[i] = 0
            if (Math.abs(dist) < 30) {
                // the follow-through: back the other way
                eState[i] = "windup2"
            } else {
                eState[i] = "recover"
            }
        }
    } else if (st == "windup2") {
        im = cwWindup2
        if (eFrame[i] > 10) {
            eState[i] = "strike2"
            eFrame[i] = 0
            music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
        }
    } else if (st == "strike2") {
        im = cwStrike2
        if (eFrame[i] < 4) {
            eX[i] = eX[i] + eDir[i] * 1.5
        }
        if (eFrame[i] == 2) {
            cultHit(i, 24, 40, 17)
        }
        if (eFrame[i] > 12) {
            eState[i] = "recover"
            eFrame[i] = 0
        }
    } else if (st == "recover") {
        // the axe is heavy: a long, punishable pause after the combo
        im = cwIdle
        if (eFrame[i] > 32) {
            eState[i] = "chase"
            eFrame[i] = 0
            eWait[i] = randint(10, 40)
        }
    } else if (st == "stagger") {
        im = cwHurt
        if (eFrame[i] > 20) {
            eState[i] = "chase"
            eFrame[i] = 0
        }
    } else if (st == "dying") {
        im = cwHurt
    }
    return im
}
function cultHit(i: number, dmg: number, frostAdd: number, reach: number) {
    if (Math.abs(px - (eX[i] + eDir[i] * 10)) < reach && Math.abs(py - eH[i]) < 14) {
        dmgIn += dmg
        dmgDir = eDir[i]
        frostIn += frostAdd
    }
}

// ---------------------------------------------------------------- ice balls
// thrown in an arc at where you're standing; they burst on whatever they hit
let ICE_G = 0.18
function launchIce(i: number) {
    for (let k = 0; k <= ICE - 1; k++) {
        if (!(ibOn[k])) {
            ibOn[k] = true
            ibX[k] = eX[i] + eDir[i] * 6
            ibY[k] = GROUND - eH[i] - 22
            let dx = px - ibX[k]
            let dy = GROUND - py - 9 - ibY[k]
            let t = Math.min(40, Math.max(16, Math.abs(dx) / 1.8))
            ibVx[k] = dx / t
            ibVy[k] = (dy - 0.5 * ICE_G * t * t) / t
            // it bursts on the roof if that's where you were standing, otherwise on the ground
            ibFloor[k] = supportAt(px, py)
            iceKind(k, false)
            ibSpr[k].setFlag(SpriteFlag.Invisible, false)
            ibSpr[k].setPosition(ibX[k], ibY[k])
            music.play(music.melodyPlayable(music.pewPew), music.PlaybackMode.InBackground)
            return
        }
    }
}
function updateIce() {
    for (let k = 0; k <= ICE - 1; k++) {
        if (!(ibOn[k])) {
            continue
        }
        ibX[k] = ibX[k] + ibVx[k]
        ibVy[k] = ibVy[k] + ibGrav[k]
        ibY[k] = ibY[k] + ibVy[k]
        if (ibArrow[k]) {
            ibSpr[k].setImage(faced(icedLook(arrowPower), sign(ibVx[k])))
        } else {
            ibSpr[k].setImage(iceballImgs[Math.idiv(animT, 3) % 2])
        }
        ibSpr[k].setPosition(ibX[k], ibY[k])
        if (Math.abs(ibX[k] - px) < 5 && Math.abs(ibY[k] - (GROUND - py - 9)) < 9) {
            rangedIn += ibDmg[k]
            rangedFrost += ibFrost[k]
            rangedDir = sign(ibVx[k])
            if (rangedDir == 0) {
                rangedDir = 1
            }
            shatterIce(k)
        } else if (ibY[k] >= GROUND - 1 || ibFloor[k] > 0 && ibY[k] >= GROUND - ibFloor[k] && supportAt(ibX[k], ibFloor[k]) == ibFloor[k]) {
            shatterIce(k)
        } else if (ibX[k] < -10 || ibX[k] > 170) {
            ibOn[k] = false
            ibSpr[k].setFlag(SpriteFlag.Invisible, true)
        }
    }
}
// an ordinary ice ball, or your own arrow thrown back, iced over
function iceKind(k: number, arrow: boolean) {
    ibArrow[k] = arrow
    ibGrav[k] = arrow ? 0 : ICE_G
    ibDmg[k] = arrow ? 24 : 12
    ibFrost[k] = arrow ? 60 : 30
}
function shatterIce(k: number) {
    ibOn[k] = false
    ibSpr[k].setFlag(SpriteFlag.Invisible, true)
    music.play(music.melodyPlayable(music.knock), music.PlaybackMode.InBackground)
    for (let n = 0; n <= 3; n++) {
        let sh = sprites.create(iceSparks[n % 2], SpriteKind.Smoulder)
        sh.setPosition(ibX[k] + randint(-2, 2), ibY[k] - 1)
        sh.vx = randint(-30, 30)
        sh.vy = randint(-40, -10)
        sh.lifespan = randint(200, 450)
        sh.z = 6
    }
}
function dropAllIce() {
    for (let k = 0; k <= ICE - 1; k++) {
        ibOn[k] = false
        ibSpr[k].setFlag(SpriteFlag.Invisible, true)
    }
}

// ---------------------------------------------------------------- frost
// it builds with every cultist hit that lands and drains away when they leave you be.
// Full: you freeze solid (half as long under the Shadowed Men's cloak) and the cold bites.
function updateFrost() {
    if (frostImmune > 0) {
        frostImmune += -1
    }
    if (frostDelay > 0) {
        frostDelay += -1
    } else if (frost > 0) {
        frost = Math.max(0, frost - 0.5)
    }
}
function addFrost(n: number) {
    if (n <= 0 || frostImmune > 0 || pState == "frozen") {
        return
    }
    frost += n
    frostDelay = 60
    if (frost >= 100 && hp > 0) {
        freezePlayer()
    }
}
function freezePlayer() {
    freezeFor(FROST_STUN)
    // the frostbite bites
    hp += -10
}
// frozen solid for t ticks (half that under the Shadowed Men's cloak)
function freezeFor(t: number) {
    if (frostImmune > 0 || hp <= 0) {
        return
    }
    frost = 0
    frostDelay = 0
    pState = "frozen"
    pFrame = 0
    atkActive = false
    kb = 0
    frozenT = t
    if (shadowCloak) {
        frozenT = Math.idiv(t, 2)
    }
    scene.cameraShake(2, 200)
    music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.InBackground)
}
function thawPlayer() {
    pState = "idle"
    pFrame = 0
    // about a second before you can be frozen again
    frostImmune = 30
    music.play(music.melodyPlayable(music.knock), music.PlaybackMode.InBackground)
    for (let n = 0; n <= 5; n++) {
        let sh = sprites.create(iceSparks[n % 2], SpriteKind.Smoulder)
        sh.setPosition(px + randint(-5, 5), GROUND - py - randint(4, 18))
        sh.vx = randint(-30, 30)
        sh.vy = randint(-40, -5)
        sh.lifespan = randint(250, 500)
        sh.z = 12
    }
}
function clearFrost() {
    frost = 0
    frostDelay = 0
    frostIn = 0
    freezeIn = 0
    frostImmune = 0
    rangedIn = 0
    rangedFrost = 0
    if (pState == "frozen") {
        pState = "idle"
    }
}
let iceSparks = [recoloured(sparkImgs[0], [5, 4], [1, 9]), recoloured(sparkImgs[1], [4, 2], [9, 6])]
let frozenSrc: Image = null
let frozenImg: Image = null
function frozenLook(im: Image): Image {
    if (frozenSrc != im) {
        frozenSrc = im
        frozenImg = iced(im)
    }
    return frozenImg
}
// the Shadowed Men's cloak: your red cape goes black
let cloakSrc: Image[] = []
let cloakDst: Image[] = []
function cloaked(im: Image): Image {
    let k = cloakSrc.indexOf(im)
    if (k >= 0) {
        return cloakDst[k]
    }
    let c = recoloured(im, [2], [15])
    cloakSrc.push(im)
    cloakDst.push(c)
    return c
}
function isFrozen(): boolean {
    return pState == "frozen"
}
// the Focus dash leaves a fading shadow of you behind
let ghostSrc: Image[] = []
let ghostDst: Image[] = []
function dashGhost() {
    let src = knight.image
    let k = ghostSrc.indexOf(src)
    if (k < 0) {
        let g = src.clone()
        for (let c = 1; c <= 14; c++) {
            g.replace(c, 12)
        }
        ghostSrc.push(src)
        ghostDst.push(g)
        k = ghostSrc.length - 1
    }
    let gh = sprites.create(ghostDst[k], SpriteKind.Smoulder)
    gh.setPosition(knight.x, knight.y)
    gh.z = 9
    gh.lifespan = 120
}
