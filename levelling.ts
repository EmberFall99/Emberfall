// ---------------------------------------------------------------- levelling + embers
function levelCost(): number {
    // climbs steadily, then much faster past 20 levels in total: a 30 in a stat is a commitment
    let past = Math.max(0, totalLv - 20)
    return 100 + 50 * totalLv + 4 * past * past
}
function statCost(stat: number): number {
    // attunement: the first two levels (extra Cordials) cost double; the rest (stronger Cordials) triple
    if (stat == 4 && lvAtt < 2) {
        return levelCost() * 2
    } else if (stat == 4) {
        return levelCost() * 3
    }
    return levelCost()
}
function statLevel(stat: number): number {
    if (stat == 0) {
        return lvSta
    } else if (stat == 1) {
        return lvCon
    } else if (stat == 2) {
        return lvStr
    } else if (stat == 3) {
        return lvDex
    }
    return lvAtt
}
let STAT_CAP = 30
function statMaxed(stat: number): boolean {
    // Strength and Dexterity cap at 30; the rest (Attunement included) at 10
    if (stat == 2 || stat == 3) {
        return statLevel(stat) >= STAT_CAP
    }
    return statLevel(stat) >= 10
}
// Strength / Dexterity damage bonus, front-loaded like Dark Souls: +12% a level to 10, +8% to 20, +4% to 30
// (30 = x3.4)
function statBonus(lv: number): number {
    return 0.12 * Math.min(lv, 10) + 0.08 * Math.max(0, Math.min(lv, 20) - 10) + 0.04 * Math.max(0, Math.min(lv, 30) - 20)
}
function emberMul(): number {
    if (embered) {
        return 1.2
    }
    return 1
}
function meleeMul(): number {
    return (1 + statBonus(lvStr)) * emberMul() * curseMul()
}
// the katana scales with dexterity, not strength
function katanaMul(): number {
    return (1 + statBonus(lvDex)) * emberMul() * curseMul()
}
// the Glaive: Strength, and Attunement too (+6% a level)
function glaiveMul(): number {
    return (1 + statBonus(lvStr) + 0.06 * lvAtt) * emberMul() * curseMul()
}
function weaponMul(): number {
    if (loadout == 5) {
        return glaiveMul()
    }
    if (loadout == 3 || loadout == 4) {
        // the katana and the Rusted Dagger scale with dexterity
        return katanaMul()
    }
    return meleeMul()
}
// bows scale a little less than blades: you're safer at range, so it pays less (30 Dex = x2.9)
function rangedMul(): number {
    return (1 + 0.8 * statBonus(lvDex)) * emberMul() * curseMul()
}
function buyStat(stat: number) {
    let cost = statCost(stat)
    if (statMaxed(stat) || souls < cost) {
        music.play(music.melodyPlayable(music.buzzer), music.PlaybackMode.InBackground)
        return
    }
    souls += 0 - cost
    totalLv += 1
    if (stat == 0) {
        lvSta += 1
        maxSta = 100 + 10 * lvSta
        stamina = maxSta
    } else if (stat == 1) {
        lvCon += 1
        maxHP = computeMaxHP()
        hp = maxHP
    } else if (stat == 2) {
        lvStr += 1
    } else if (stat == 3) {
        lvDex += 1
    } else {
        lvAtt += 1
        maxCordials = cordialCount()
        cordials = maxCordials
    }
    music.play(music.melodyPlayable(music.powerUp), music.PlaybackMode.InBackground)
}
function updateEmbered() {
    let was = embered
    embered = gameState == "play" && souls >= EMBER_AT * levelCost()
    if (embered && !(was)) {
        music.play(music.melodyPlayable(music.magicWand), music.PlaybackMode.InBackground)
    }
    aura.setFlag(SpriteFlag.Invisible, !(embered))
    aura.setImage(faced(auraImgs[Math.idiv(animT, 4) % 3], pDir))
    aura.x = px
    aura.bottom = GROUND - py
}
// the embers of whatever you kill drift into you
function spawnEmbers(x: number, y: number, n: number) {
    for (let k = 0; k <= n - 1; k++) {
        let em = sprites.create(emberImg, SpriteKind.Ember)
        em.setPosition(x + randint(-6, 6), y + randint(-8, 4))
        em.vx = randint(-15, 15)
        em.vy = randint(-30, -10)
        em.lifespan = 3500
    }
}
function updateEmbers() {
    for (let em2 of sprites.allOfKind(SpriteKind.Ember)) {
        let dx = px - em2.x
        let dy = GROUND - py - 10 - em2.y
        let d = Math.max(1, Math.sqrt(dx * dx + dy * dy))
        if (em2.lifespan > 3000) {
            // first half a second: float gently upwards out of the remains
            em2.vx = em2.vx * 0.9
            em2.vy = em2.vy * 0.95
        } else if (d < 5) {
            em2.destroy()
        } else {
            em2.vx = em2.vx * 0.9 + dx / d * 14
            em2.vy = em2.vy * 0.9 + dy / d * 14
        }
    }
}
// the bonfire menu: spend embers on stats (the world is frozen with pushScene, like the equipment menu)
function openLevelMenu() {
    let snap = image.screenImage().clone()
    game.pushScene()
    scene.setBackgroundImage(snap)
    lvSel = 0
    lvPanel = sprites.create(image.create(150, 108), SpriteKind.Scenery)
    lvPanel.setPosition(80, 60)
    drawLevelMenu()
    controller.up.onEvent(ControllerButtonEvent.Pressed, function () {
        lvSel = (lvSel + 5) % 6
        drawLevelMenu()
    })
    controller.down.onEvent(ControllerButtonEvent.Pressed, function () {
        lvSel = (lvSel + 1) % 6
        drawLevelMenu()
    })
    controller.A.onEvent(ControllerButtonEvent.Pressed, function () {
        if (lvSel == 5) {
            closeMenu()
        } else {
            buyStat(lvSel)
            drawLevelMenu()
        }
    })
    controller.B.onEvent(ControllerButtonEvent.Pressed, closeMenu)
}
let statNames = ["Stamina", "Constitution", "Strength", "Dexterity", "Attunement"]
let statInfo = ["+10 max stamina", "+12 max health", "Sword damage, block", "Bow, katana, dagger", "+1 Cordial (max 5)"]
function drawLevelMenu() {
    let m2 = lvPanel.image
    m2.fill(15)
    m2.drawRect(0, 0, 150, 108, 4)
    m2.drawRect(1, 1, 148, 106, 14)
    m2.print("BONFIRE", 6, 4, 4)
    m2.print("Embers " + souls, 70, 4, 5)
    for (let r2 = 0; r2 <= 5; r2++) {
        let y2 = 18 + r2 * 12
        if (r2 == lvSel) {
            m2.fillRect(3, y2 - 2, 144, 11, 12)
        }
        if (r2 == 5) {
            m2.print("Leave", 6, y2, 1)
        } else {
            m2.print(statNames[r2], 6, y2, 1)
            m2.print("" + statLevel(r2), 88, y2, 13)
            if (statMaxed(r2)) {
                m2.print("MAX", 112, y2, 11)
            } else if (souls >= statCost(r2)) {
                m2.print("" + statCost(r2), 112, y2, 7)
            } else {
                m2.print("" + statCost(r2), 112, y2, 2)
            }
        }
    }
    if (lvSel < 5) {
        if (lvSel == 4 && lvAtt >= 2) {
            m2.print("Cordials heal more", 6, 94, 13)
        } else {
            m2.print(statInfo[lvSel], 6, 94, 13)
        }
    } else {
        m2.print("A: buy   B: leave", 6, 94, 13)
    }
}
