// ---------------------------------------------------------------- The Sacrifice (chunk 8)
// A high priest of the Frost Dragon Cee'El Thar's cult, kneeling at the ice altar to be given to the dragon - until
// you walked in. Behind the square's sealed door (the talisman opens it), area 34. Three phases:
//  1 (100-60%): robed, a dragon-skull helm, the Dragon Tail Glaive. Two great cleaves and a thrust (your Glaive's
//    moves), long swings that hit hard. A cone of ice in front of him: caught in it, you freeze for 1.5 seconds.
//  2 (60-25%): wings burst out of his robe, the skull grows. He breathes ice and walks forward, locked in, all the
//    way to the wall: roll through him to get behind, or freeze for 2.5 seconds. He calls his men's ice volleys down.
//  3 (25-0%): the armour falls away - a pale-blue man, panting in the cold. Very fast, hits like a freight train,
//    and every hit packs on frost (two hits freeze you).
// Parry him with the Farsight Amulet in any phase. He drops the Glaive.

let SC_HP = 1000
let SC_PHASE2 = 600
let SC_PHASE3 = 250
let scPhase = 1
let scBreathHit = false
let scVolleyCD = 0
let scCombo = 0
// he catches the first arrow you loose at him in each phase, and throws it back iced over
let scCaught = false
// where he'll come down from the fly-slam
let scLandX = 0

function sacrificeActive(): boolean {
    return area == 34 && !(sacrificeDead) && eAlive[SC] == 1 && eState[SC] != "kneel" && eState[SC] != "dying"
}
function scSpeed(): number {
    if (scPhase == 3) {
        return 1.6
    }
    return scPhase == 2 ? 0.7 : 0.6
}
// windup length for each swing of the combo, by phase
function scWindup(n: number): number {
    if (scPhase == 3) {
        return [8, 6, 9][n]
    }
    return [20, 16, 18][n] - (scPhase == 2 ? 2 : 0)
}
function sacrificeThink(i: number, dist: number): Image {
    let st = eState[i]
    let f = eFrame[i]
    let d = Math.abs(dist)
    let fm = scPhase - 1
    let im = scIdle1[fm]
    if (Math.idiv(animT, 12) % 2 == 1) {
        im = scIdle2[fm]
    }
    if (scPhase == 3) {
        im = scPant
    }
    if (scVolleyCD > 0) {
        scVolleyCD += -1
    }
    // phase changes: he can't be hurt while he changes
    if (scPhase == 1 && eHP[i] <= SC_PHASE2 && st != "burst") {
        scPhase = 2
        scCaught = false
        eH[i] = 0
        eHP[i] = SC_PHASE2
        st = "burst"
        eState[i] = "burst"
        eFrame[i] = 0
        f = 0
        scene.cameraShake(4, 700)
        music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
        eSprites[i].startEffect(effects.blizzard, 900)
    } else if (scPhase == 2 && eHP[i] <= SC_PHASE3 && st != "shed") {
        scPhase = 3
        scCaught = false
        eH[i] = 0
        eHP[i] = SC_PHASE3
        st = "shed"
        eState[i] = "shed"
        eFrame[i] = 0
        f = 0
        dropAllIce()
        scene.cameraShake(3, 500)
        music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
        for (let n = 0; n <= 9; n++) {
            let sh = sprites.create(shardImg, SpriteKind.Smoulder)
            sh.setPosition(eX[i] + randint(-8, 8), GROUND - randint(10, 44))
            sh.vx = randint(-60, 60)
            sh.vy = randint(-70, -20)
            sh.ay = 200
            sh.lifespan = 1200
            sh.z = 7
        }
    }
    if (st == "kneel") {
        // kneeling at the altar, his back to you
        eX[i] = KNEEL_X
        eDir[i] = 1
        im = scKneel
        if (px > 52 && gameState == "play") {
            eState[i] = "rise"
            eFrame[i] = 0
            showBanner(bnSacrifice, 80)
            music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
        }
    } else if (st == "rise") {
        im = scKneel
        if (f > 18) {
            im = scRise
        }
        if (f > 30) {
            eDir[i] = sign(dist)
        }
        if (f > 46) {
            scStalk(i, 20)
        }
    } else if (st == "burst") {
        // the robe tears open and the wings come out
        im = scBurst
        if (f > 26) {
            im = scVolley
        }
        if (f > 50) {
            scStalk(i, 10)
        }
    } else if (st == "shed") {
        // the armour falls away, the skull with it
        im = scShed
        if (f > 30) {
            im = scPant
        }
        if (f > 56) {
            scStalk(i, 6)
        }
    } else if (st == "stalk") {
        eDir[i] = sign(dist)
        if (d > 30) {
            eX[i] = eX[i] + eDir[i] * scSpeed()
            im = scWalk1[fm]
            if (Math.idiv(animT, scPhase == 3 ? 3 : 7) % 2 == 1) {
                im = scWalk2[fm]
            }
        }
        if (scPhase == 3 && animT % 40 == 0) {
            // panting in the freezing cold
            let puff = sprites.create(breathImgs[1], SpriteKind.Smoulder)
            puff.setPosition(eX[i] + eDir[i] * 6, GROUND - 46)
            puff.vx = eDir[i] * 8
            puff.vy = -6
            puff.lifespan = 700
            puff.z = 8
        }
        if (f > eWait[i] && Math.abs(py) < 30) {
            scChoose(i, d)
        }
    } else if (st == "w1" || st == "w2" || st == "w3") {
        let n = st == "w1" ? 0 : (st == "w2" ? 1 : 2)
        im = [scWindup1, scWindup2, scWindup3][n][fm]
        if (f == 1) {
            eDir[i] = sign(dist)
        }
        if (f > scWindup(n)) {
            eState[i] = ["c1", "c2", "th"][n]
            eFrame[i] = 0
            music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
        }
    } else if (st == "c1" || st == "c2" || st == "th") {
        let n = st == "c1" ? 0 : (st == "c2" ? 1 : 2)
        im = [scCleave1, scCleave2, scThrust][n][fm]
        // he steps into each swing; the thrust lunges
        if (f < 5) {
            eX[i] = eX[i] + eDir[i] * (n == 2 ? 2.6 : 1.2) * (scPhase == 3 ? 1.5 : 1)
        }
        if (f == 2) {
            let reach = n == 2 ? 44 : 34
            let dmg = [34, 34, 42][n]
            let fr = 0
            if (scPhase == 2) {
                fr = 15
            } else if (scPhase == 3) {
                dmg = [48, 48, 56][n]
                fr = 55
            }
            if (eDir[i] * (px - eX[i]) > -8 && eDir[i] * (px - eX[i]) < reach && Math.abs(py) < 26) {
                dmgIn += dmg
                dmgDir = eDir[i]
                frostIn += fr
            }
        }
        let hold = scPhase == 3 ? 6 : 12
        if (f > hold) {
            eFrame[i] = 0
            if (n < 2 && d < 70) {
                eState[i] = ["w2", "w3"][n]
            } else {
                eState[i] = "rec"
            }
        }
    } else if (st == "rec") {
        // a long, heavy recovery - your opening (short in phase 3)
        im = scPhase == 3 ? scPant : scIdle1[fm]
        if (f > (scPhase == 3 ? 16 : (scPhase == 2 ? 34 : 40))) {
            scStalk(i, scPhase == 3 ? 4 : 12)
        }
    } else if (st == "coneUp") {
        im = scConeUp
        if (f > 26) {
            eState[i] = "cone"
            eFrame[i] = 0
            music.play(music.melodyPlayable(music.zapped), music.PlaybackMode.InBackground)
        }
    } else if (st == "cone") {
        // the cone of ice: caught in it, you freeze
        im = scCone
        if (f >= 2 && f <= 8 && eDir[i] * (px - eX[i]) > 0 && eDir[i] * (px - eX[i]) < 74 && Math.abs(py) < 24 && !(scBreathHit) && scCanCatch()) {
            scBreathHit = true
            dmgIn += 20
            dmgDir = eDir[i]
            freezeIn = 45
        }
        if (f > 16) {
            eState[i] = "rec"
            eFrame[i] = 10
        }
    } else if (st == "breathUp") {
        // he rears back, wings wide: the breath is coming
        im = scBreathUp
        if (f == 1) {
            eDir[i] = sign(dist)
            music.play(music.melodyPlayable(music.powerDown), music.PlaybackMode.InBackground)
        }
        if (f > 30) {
            eState[i] = "breath"
            eFrame[i] = 0
            scBreathHit = false
        }
    } else if (st == "breath") {
        // locked in: breathing ice and walking forward, all the way to the wall
        im = Math.idiv(f, 6) % 2 == 0 ? scBreath1 : scBreath2
        eX[i] = eX[i] + eDir[i] * 1.5
        let ahead = eDir[i] * (px - eX[i])
        // the breath only hurts near his jaws; the mist beyond is just mist. Rolling (or dashing) through it, you're safe
        if (ahead > 6 && ahead < 38 && Math.abs(py) < 26 && !(scBreathHit) && scCanCatch()) {
            scBreathHit = true
            dmgIn += 26
            dmgDir = eDir[i]
            freezeIn = 75
        }
        if (eDir[i] > 0 && eX[i] >= eMax[i] || eDir[i] < 0 && eX[i] <= eMin[i]) {
            eState[i] = "rec"
            eFrame[i] = 0
        }
    } else if (st == "volley") {
        // he calls his men on the roof: ice balls rain down around you
        im = scVolley
        if (f >= 18 && f <= 50 && (f - 18) % 8 == 0) {
            iceFromSky(px + randint(-24, 24))
        }
        if (f > 56) {
            scVolleyCD = 220
            scStalk(i, 10)
        }
    } else if (st == "catch") {
        // your arrow, plucked out of the air - turned over in his hand as the frost creeps up it
        im = scWindup1[fm]
        if (f == 16) {
            eDir[i] = sign(dist)
            iceArrowBack(i)
        }
        if (f > 22) {
            scStalk(i, 6)
        }
    } else if (st == "dashUp") {
        // phase 1's gap closer: he drops low, the Glaive drawn back...
        im = scWindup3[fm]
        if (f == 1) {
            eDir[i] = sign(dist)
        }
        if (f > 16) {
            eState[i] = "dash"
            eFrame[i] = 0
            scBreathHit = false
            music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
        }
    } else if (st == "dash") {
        // ...and drives across the ice at you, the blade out in front
        im = scThrust[fm]
        eX[i] = eX[i] + eDir[i] * 5
        let ahead2 = eDir[i] * (px - eX[i])
        if (ahead2 > -6 && ahead2 < 26 && Math.abs(py) < 26 && !(scBreathHit)) {
            scBreathHit = true
            dmgIn += 36
            dmgDir = eDir[i]
        }
        if (f > 18 || ahead2 < -14 || eDir[i] > 0 && eX[i] >= eMax[i] || eDir[i] < 0 && eX[i] <= eMin[i]) {
            eState[i] = "rec"
            eFrame[i] = 8
        }
    } else if (st == "flyUp") {
        // phase 2's gap closer: the wings beat and he rises out of reach, drifting over you...
        im = Math.idiv(f, 4) % 2 == 0 ? scVolley : scBreathUp
        if (f == 1) {
            music.play(music.melodyPlayable(music.thump), music.PlaybackMode.InBackground)
        }
        eH[i] = Math.min(70, eH[i] + 4)
        scLandX = Math.max(eMin[i], Math.min(eMax[i], px))
        eX[i] = eX[i] + Math.max(-2.5, Math.min(2.5, scLandX - eX[i]))
        eDir[i] = sign(dist)
        // the last moment you can see where he'll land: he stops following you
        if (f > 34) {
            eState[i] = "slamDown"
            eFrame[i] = 0
        }
    } else if (st == "slamDown") {
        // ...then drops like a stone, the Glaive first
        im = scCleave2[fm]
        if (f > 6) {
            eH[i] = Math.max(0, eH[i] - 14)
        }
        if (eH[i] == 0) {
            music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
            scene.cameraShake(4, 300)
            if (Math.abs(px - eX[i]) < 30 && py < 20 && scCanCatch()) {
                dmgIn += 40
                dmgDir = sign(px - eX[i])
                frostIn += 30
            }
            for (let n = 0; n <= 9; n++) {
                let sh = sprites.create(iceSparks[n % 2], SpriteKind.Smoulder)
                sh.setPosition(eX[i] + randint(-30, 30), GROUND - randint(0, 4))
                sh.vx = randint(-30, 30)
                sh.vy = randint(-60, -20)
                sh.lifespan = randint(300, 600)
                sh.z = 12
            }
            eState[i] = "rec"
            eFrame[i] = 4
        }
    } else if (st == "dying") {
        im = scDead
    }
    // his shadow on the ice while he's in the air
    scShadow.setFlag(SpriteFlag.Invisible, !(st == "flyUp" || st == "slamDown"))
    scShadow.x = eX[i]
    scShadow.y = GROUND
    // the cone and the breath, drawn in front of him
    scBreath.setFlag(SpriteFlag.Invisible, !(st == "cone" && f >= 1 && f <= 12 || st == "breath"))
    if (st == "cone") {
        scBreath.setImage(faced(coneImgs[Math.idiv(f, 3) % 3], eDir[i]))
        scBreath.y = GROUND - 30
        scBreath.x = eX[i] + eDir[i] * 42
    } else if (st == "breath") {
        scBreath.setImage(faced(dragonBreathImgs[Math.idiv(f, 3) % 2], eDir[i]))
        scBreath.y = GROUND - 36
        scBreath.x = eX[i] + eDir[i] * 34
    }
    return im
}
function scStalk(i: number, wait: number) {
    eState[i] = "stalk"
    eFrame[i] = 0
    eWait[i] = wait
}
// what he does next, by phase and range
function scChoose(i: number, d: number) {
    eFrame[i] = 0
    scBreathHit = false
    let r = randint(1, 10)
    if (scPhase == 1) {
        if (d < 46) {
            eState[i] = r <= 6 ? "w1" : "coneUp"
        } else if (d > 70 && r <= 6) {
            // too far: he closes the gap
            eState[i] = "dashUp"
        } else if (d < 80 && r <= 4) {
            eState[i] = "coneUp"
        } else {
            eWait[i] = 8
        }
    } else if (scPhase == 2) {
        if (d < 40 && r <= 6) {
            eState[i] = "w1"
        } else if (d > 60 && r <= 4) {
            // too far: up into the air, and down on top of you
            eState[i] = "flyUp"
        } else if (r <= 4) {
            eState[i] = "breathUp"
        } else if (scVolleyCD == 0 && r <= 8) {
            eState[i] = "volley"
        } else if (d < 46) {
            eState[i] = "w1"
        } else {
            eWait[i] = 10
        }
    } else {
        if (d < 40) {
            eState[i] = "w1"
        } else if (r <= 5) {
            // he closes the gap with the thrust
            eState[i] = "w3"
        } else {
            eWait[i] = 2
        }
    }
}
// his men's ice balls, dropping out of the sky
function iceFromSky(x: number) {
    for (let k = 0; k <= ICE - 1; k++) {
        if (!(ibOn[k])) {
            ibOn[k] = true
            ibX[k] = Math.max(6, Math.min(154, x))
            ibY[k] = -4
            ibVx[k] = randint(-3, 3) / 10
            ibVy[k] = 1
            ibFloor[k] = 0
            iceKind(k, false)
            ibSpr[k].setFlag(SpriteFlag.Invisible, false)
            ibSpr[k].setPosition(ibX[k], ibY[k])
            music.play(music.melodyPlayable(music.pewPew), music.PlaybackMode.InBackground)
            return
        }
    }
}
// his rules for being hit: false = it doesn't land
function sacrificeCanBeHit(i: number): boolean {
    let st = eState[i]
    return !(st == "kneel" || st == "rise" || st == "burst" || st == "shed" || st == "catch")
}
// your first arrow each phase: caught, if he isn't busy swinging
function sacrificeCatches(i: number, fromX: number): boolean {
    let st = eState[i]
    if (scCaught || fromX == px || !(st == "stalk" || st == "rec")) {
        return false
    }
    scCaught = true
    eState[i] = "catch"
    eFrame[i] = 0
    eDir[i] = sign(fromX - eX[i])
    music.play(music.melodyPlayable(music.knock), music.PlaybackMode.InBackground)
    return true
}
// ...and throws it back at you, iced over: it hits hard and freezes
function iceArrowBack(i: number) {
    for (let k = 0; k <= ICE - 1; k++) {
        if (!(ibOn[k])) {
            ibOn[k] = true
            ibX[k] = eX[i] + eDir[i] * 10
            ibY[k] = GROUND - eH[i] - 30
            let tx = px - ibX[k]
            let ty = GROUND - py - 9 - ibY[k]
            let dd = Math.max(1, Math.sqrt(tx * tx + ty * ty))
            ibVx[k] = tx / dd * 5
            ibVy[k] = ty / dd * 5
            ibFloor[k] = 0
            iceKind(k, true)
            ibSpr[k].setFlag(SpriteFlag.Invisible, false)
            ibSpr[k].setPosition(ibX[k], ibY[k])
            music.play(music.melodyPlayable(music.pewPew), music.PlaybackMode.InBackground)
            return
        }
    }
}
function sacrificeFalls(i: number) {
    sacrificeDead = true
    music.stopAllSounds()
    curMusic = ""
    music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
    scene.cameraShake(4, 500)
    showBanner(bnSacrificeDead, 150)
    dropAllIce()
    scBreath.setFlag(SpriteFlag.Invisible, true)
    scShadow.setFlag(SpriteFlag.Invisible, true)
    eH[i] = 0
    saveGame()
}
// the Glaive, where he fell (on the ice before the altar)
function updateSacrificeScenery() {
    glaiveItem.setFlag(SpriteFlag.Invisible, !(area == 34 && sacrificeDead && !(hasGlaive)))
    if (area != 34) {
        scBreath.setFlag(SpriteFlag.Invisible, true)
        scShadow.setFlag(SpriteFlag.Invisible, true)
        return
    }
    if (sacrificeDead && !(hasGlaive)) {
        glaiveItem.x = KNEEL_X - 16
        glaiveItem.bottom = GROUND
        if (Math.abs(px - glaiveItem.x) < 10 && py == 0 && gameState == "play") {
            hasGlaive = true
            music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
            showBanner(bnGlaive, 110)
            saveGame()
        }
    }
}
// you're rolling (or otherwise untouchable): the cone and the breath pass over you
function scCanCatch(): boolean {
    return !(pState == "roll" || pState == "riposte" || pState == "iaiDash" || invuln > 0)
}
