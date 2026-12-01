// ---------------------------------------------------------------- the Dragon Tail Glaive (loadout 5)
// The Sacrifice's weapon, and the first magic one. Tap: two great cleaves and a thrust - slow, long, heavy.
// Hold: spend a Cordial, raise it high and slam it down - ice bursts out around you, freezing everything it hits for
// 3 seconds. Roll during the wind-up to cancel (the Cordial is only spent when it lands, so cancelled or interrupted
// costs nothing). A kill with the slam gives the Cordial back (once per slam). Strength and Attunement both make it
// hit harder (`glaiveMul`). Needs 10 Strength. Crypt skeletons it kills stay dead.
function glaiveLight() {
    if (combo == 1) {
        if (pFrame < 10) {
            px += pDir * 0.3
        }
        if (pFrame == 8) {
            music.play(music.melodyPlayable(music.knock), music.PlaybackMode.InBackground)
            swingHitbox(14, 15, 26, false)
        }
        if (pFrame == 12) {
            atkActive = false
        }
        if (pFrame >= 12 && buf == "light" && stamina > 0) {
            startLight(2)
            stamina += -6
        } else if (pFrame > 24) {
            pState = "idle"
        }
    } else if (combo == 2) {
        if (pFrame < 8) {
            px += pDir * 0.3
        }
        if (pFrame == 7) {
            music.play(music.melodyPlayable(music.knock), music.PlaybackMode.InBackground)
            swingHitbox(14, 15, 26, false)
        }
        if (pFrame == 11) {
            atkActive = false
        }
        if (pFrame >= 11 && buf == "light" && stamina > 0) {
            startLight(3)
            stamina += -8
        } else if (pFrame > 22) {
            pState = "idle"
        }
    } else {
        // the thrust: a long lunge with the longest reach of anything you carry
        if (pFrame > 6 && pFrame < 13) {
            px += pDir * 2.2
        }
        if (pFrame == 11) {
            music.play(music.melodyPlayable(music.smallCrash), music.PlaybackMode.InBackground)
            swingHitbox(22, 14, 34, false)
        }
        if (pFrame == 15) {
            atkActive = false
        }
        if (pFrame > 30) {
            pState = "idle"
        }
    }
}
function glaiveImage(): Image {
    if (combo == 1) {
        if (pFrame < 8) {
            return kWindup[5]
        }
        return pFrame < 15 ? kSlash[5] : kWindup2[5]
    } else if (combo == 2) {
        return pFrame < 7 ? kWindup2[5] : kSlash2[5]
    }
    return pFrame < 10 ? kWindup3[5] : kThrust[5]
}
function glaiveSlam() {
    if (pFrame < 18 && buf == "roll") {
        // cancelled: no Cordial spent
        pState = "idle"
        startAction()
        return
    }
    if (pFrame == 18) {
        cordials += -1
        slamRefunded = false
        music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
        scene.cameraShake(3, 300)
        // all around you, both sides
        swingHitbox(0, 40, 30, true)
        slamID = atkID
        for (let n = 0; n <= 11; n++) {
            let sh = sprites.create(iceSparks[n % 2], SpriteKind.Smoulder)
            sh.setPosition(px + randint(-40, 40), GROUND - py - randint(0, 6))
            sh.vx = randint(-20, 20)
            sh.vy = randint(-60, -20)
            sh.lifespan = randint(300, 600)
            sh.z = 12
        }
    }
    if (pFrame == 23) {
        atkActive = false
    }
    if (pFrame > 36) {
        pState = "idle"
    }
}
let icedSrc: Image[] = []
let icedDst: Image[] = []
function icedLook(im: Image): Image {
    let k = icedSrc.indexOf(im)
    if (k < 0) {
        icedSrc.push(im)
        icedDst.push(iced(im))
        k = icedSrc.length - 1
    }
    return icedDst[k]
}
