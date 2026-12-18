// ---------------------------------------------------------------- world flow
function respawn() {
    hp = maxHP
    stamina = maxSta
    stamDelay = 0
    cordials = maxCordials
    px = spawnX + 18
    py = 0
    vy = 0
    pDir = 1
    pState = "idle"
    pFrame = 0
    dmgIn = 0
    invuln = 30
    atkActive = false
    riposteOn = -1
    bossActive = false
    sprites.destroyAllSpritesOfKind(SpriteKind.FireWave)
    sprites.destroyAllSpritesOfKind(SpriteKind.EnemyArrow)
    sprites.destroyAllSpritesOfKind(SpriteKind.PlayerArrow)
    sprites.destroyAllSpritesOfKind(SpriteKind.PowerArrow)
    dropAllKnives()
    dropAllIce()
    clearFrost()
    frozenDeath = false
    resetWorld()
    goToArea(spawnArea)
    gameState = "play"
    knight.setFlag(SpriteFlag.Invisible, false)
    saveGame()
}
// Resting or dying brings every enemy back - the souls-like rule
function resetWorld() {
    for (let i = 0; i <= eType.length - 1; i++) {
        eAlive[i] = 1
    }
    if (!(bossDead)) {
        bossHP = 280
        bx = 120
        bState = "stalk"
        bFrame = 0
        bDir = -1
        bLast = atkID
        bPhase = 1
    }
    for (let j = 0; j <= eType.length - 1; j++) {
        setupEnemy(j)
    }
}
function goToArea(n: number) {
    area = n
    sprites.destroyAllSpritesOfKind(SpriteKind.EnemyArrow)
    sprites.destroyAllSpritesOfKind(SpriteKind.PlayerArrow)
    sprites.destroyAllSpritesOfKind(SpriteKind.PowerArrow)
    sprites.destroyAllSpritesOfKind(SpriteKind.Smoulder)
    dropAllKnives()
    dropAllIce()
    if (area == 0) {
        scene.setBackgroundImage(bgCell)
    } else if (area == 1) {
        scene.setBackgroundImage(bgGate)
    } else if (area == 2) {
        scene.setBackgroundImage(bgHall)
    } else if (area == 3) {
        scene.setBackgroundImage(bgWoods)
    } else if (area == 4) {
        scene.setBackgroundImage(bgRampart)
    } else if (area == 5) {
        scene.setBackgroundImage(bgArena)
    } else if (area == 6) {
        scene.setBackgroundImage(bgField)
    } else if (area == 7) {
        scene.setBackgroundImage(bgLake)
    } else if (area == 8) {
        scene.setBackgroundImage(bgRoad)
    } else if (area == 9) {
        scene.setBackgroundImage(bgForde1)
    } else if (area == 10) {
        scene.setBackgroundImage(bgHouseIn)
    } else if (area == 11) {
        scene.setBackgroundImage(bgForde2)
    } else if (area == 12) {
        scene.setBackgroundImage(bgChurchIn)
    } else if (area == 13) {
        scene.setBackgroundImage(bgForde3)
    } else if (area == 14) {
        scene.setBackgroundImage(bgShopIn)
    } else if (area == 15) {
        scene.setBackgroundImage(bgTree)
    } else if (area == 16) {
        scene.setBackgroundImage(bgTreehouse)
    } else if (area == 17) {
        scene.setBackgroundImage(bgWarren1)
    } else if (area == 18) {
        scene.setBackgroundImage(bgHollow)
    } else if (area == 19) {
        scene.setBackgroundImage(bgWarren2)
    } else if (area == 20) {
        scene.setBackgroundImage(bgWarrenEdge)
    } else if (area == 21) {
        scene.setBackgroundImage(bgCamp1)
    } else if (area == 22) {
        scene.setBackgroundImage(bgCamp2)
    } else if (area == 23 && campGateOpen) {
        scene.setBackgroundImage(bgCamp3Open)
    } else if (area == 23) {
        scene.setBackgroundImage(bgCamp3)
    } else if (area == 24) {
        scene.setBackgroundImage(bgThrone)
    } else if (area == 29) {
        scene.setBackgroundImage(bgFolkeRoad)
    } else if (area == 30 && dragonDone) {
        scene.setBackgroundImage(bgFolkeFrozen)
    } else if (area == 30) {
        scene.setBackgroundImage(bgFolke)
    } else if (area == 31) {
        scene.setBackgroundImage(bgCult)
    } else if (area == 32 && skullLit) {
        scene.setBackgroundImage(bgSquareDragon)
    } else if (area == 32 && cultDoorOpen) {
        scene.setBackgroundImage(bgSquareOpen)
    } else if (area == 32) {
        scene.setBackgroundImage(bgSquare)
    } else if (area == 34 && skullLit) {
        scene.setBackgroundImage(bgAltarLit)
    } else if (area == 34) {
        scene.setBackgroundImage(bgAltar)
    } else if (area == 35) {
        scene.setBackgroundImage(bgSummit)
    } else if (area == 36) {
        scene.setBackgroundImage(bgCastle)
    } else if (area == 37) {
        scene.setBackgroundImage(bgStorm)
    } else if (area == 33) {
        scene.setBackgroundImage(bgHallInside)
    } else if (area == 25) {
        scene.setBackgroundImage(bgCrypt1)
    } else if (area == 26) {
        scene.setBackgroundImage(bgCrypt2)
    } else if (area == 27) {
        scene.setBackgroundImage(bgCrypt3)
    } else {
        scene.setBackgroundImage(bgCrypt4)
    }
    // snow only falls on the frozen field
    if (area == 6) {
        effects.blizzard.startScreenEffect()
    } else {
        effects.blizzard.endScreenEffect()
    }
    if (area == 1) {
        fireX = 22
    } else if (area == 7) {
        fireX = 40
    } else if (area == 16) {
        fireX = 50
    } else if (area == 18) {
        fireX = 100
    } else if (area == 23) {
        fireX = CAMP_FIRE_X
    } else if (area == 32) {
        fireX = SQUARE_FIRE_X
    } else if (area == 35) {
        fireX = SUMMIT_FIRE_X
    } else {
        fireX = 30
    }
    for (let k = 0; k <= eType.length - 1; k++) {
        setupEnemy(k)
    }
    if (!(visited[area])) {
        visited[area] = true
        if (area == 1) {
            showBanner(bnGate, 45)
        } else if (area == 2) {
            showBanner(bnHall, 45)
        } else if (area == 3) {
            showBanner(bnWoods, 45)
        } else if (area == 4) {
            showBanner(bnRampart, 45)
        } else if (area == 6) {
            showBanner(bnField, 45)
        } else if (area == 7) {
            showBanner(bnLake, 60)
        } else if (area == 9) {
            showBanner(bnForde, 60)
        } else if (area == 17) {
            showBanner(bnWarren, 60)
        } else if (area == 21) {
            showBanner(bnCamp, 60)
        } else if (area == 25) {
            showBanner(bnCrypt, 60)
        } else if (area == 30) {
            showBanner(bnFolke, 60)
        }
    }
    if (area == 5 && !(bossDead) && !(bossActive)) {
        bossActive = true
        bState = "roar"
        bFrame = 0
        bDir = -1
        showBanner(bnBoss, 75)
    }
}
function setupEnemy(i: number) {
    if (eArea[i] == area && eAlive[i] == 1) {
        eX[i] = eHome[i]
        eHP[i] = eMaxHP[i]
        eState[i] = "idle"
        eFrame[i] = 0
        eDir[i] = -1
        eLast[i] = atkID
        eKb[i] = 0
        glaiveSlain[i] = false
        eSprites[i].setFlag(SpriteFlag.Invisible, false)
        setRoam(i)
        if (eType[i] == "bandit" && eArea[i] == 10) {
            // the bandits in the house wait in the shadows until you're halfway in
            eState[i] = "hidden"
            eSprites[i].setFlag(SpriteFlag.Invisible, true)
        }
        if (eArea[i] == 30) {
            // Folkewood's bandits: milling about until the dragon comes; ice for good after it
            if (dragonDone) {
                eState[i] = "frozen"
            } else {
                eState[i] = "milling"
                eDir[i] = 1 - 2 * (i % 2)
            }
        }
        if (eType[i] == "sacrifice") {
            // back on his knees at the altar, as if you'd never come
            eState[i] = "kneel"
            eDir[i] = 1
            eH[i] = 0
            scPhase = 1
            scCaught = false
            scVolleyCD = 0
            if (sacrificeDead) {
                eAlive[i] = 0
                eSprites[i].setFlag(SpriteFlag.Invisible, true)
            }
        }
        if (eType[i] == "redhand") {
            // back on his throne, Cordials refilled
            eState[i] = "throne"
            rhCordials = 3
            rhEscaped = false
            rhPoise = 0
            if (redHandDead) {
                eAlive[i] = 0
                eSprites[i].setFlag(SpriteFlag.Invisible, true)
            }
        }
    } else {
        eSprites[i].setFlag(SpriteFlag.Invisible, true)
    }
}
function hasBonfire(): boolean {
    return area == 1 || area == 3 || area == 7 || area == 16 || area == 18 || area == 23 || area == 32 || area == 35
}
function rest() {
    clearFrost()
    hp = maxHP
    cordials = maxCordials
    stamina = maxSta
    spawnArea = area
    spawnX = fireX
    music.play(music.melodyPlayable(music.magicWand), music.PlaybackMode.InBackground)
    resetWorld()
    showBanner(bnRest, 50)
    saveGame()
}
function die() {
    pState = "dead"
    gameState = "dead"
    deadT = 0
    // all your souls are left where you fell
    stainSouls = souls
    stainArea = area
    stainX = px
    stainH = supportAt(px, py)
    souls = 0
    music.stopAllSounds()
    curMusic = ""
    music.play(music.melodyPlayable(music.wawawawaa), music.PlaybackMode.InBackground)
}

// ---------------------------------------------------------------- background music
// dark and moody from the title to the prison gate; only wind on the Frostbitten Field;
// something mystical at the Still Lake; dark and moody again in Ashen Forde
function musicFor(): string {
    if (gameState == "dead") {
        return ""
    } else if (bossActive) {
        return "boss"
    } else if (redHandActive()) {
        return "redhand"
    } else if (sacrificeActive()) {
        return "sacrifice"
    } else if (area == 34) {
        // the altar hall: the wind, and nothing else
        return "wind"
    } else if (dragonT >= 0) {
        return "silence"
    } else if (area == 33 || area == 37) {
        // inside the warded room: just the fire. In the sky: just the wind
        return "silence"
    } else if (area == 35 || area == 36) {
        // the summit, above the clouds, and Glargon's castle
        return "lake"
    } else if ((area == 29 || area == 30) && dragonDone || area == 31 || area == 32) {
        return "wind"
    } else if (gameState == "title" || area <= 5) {
        return "dark"
    } else if (area == 6) {
        return "wind"
    } else if (area == 7) {
        return "lake"
    } else if (area >= 21 && area <= 24) {
        return "trees"
    } else if (area >= 25 && area <= 28) {
        return "crypt"
    }
    return "town"
}
function updateMusic() {
    let want = musicFor()
    if (want == curMusic) {
        return
    }
    if (curMusic == "boss") {
        music.stopAllSounds()
    } else {
        music.sequencer._stopAllSongs()
    }
    curMusic = want
    if (want == "boss") {
        music.play(bossTune, music.PlaybackMode.LoopingInBackground)
    } else if (want == "dark") {
        music.play(songDark, music.PlaybackMode.LoopingInBackground)
    } else if (want == "wind") {
        music.play(songWind, music.PlaybackMode.LoopingInBackground)
    } else if (want == "lake") {
        music.play(songLake, music.PlaybackMode.LoopingInBackground)
    } else if (want == "town") {
        music.play(songTown, music.PlaybackMode.LoopingInBackground)
    } else if (want == "trees") {
        music.play(songTrees, music.PlaybackMode.LoopingInBackground)
    } else if (want == "crypt") {
        music.play(songCrypt, music.PlaybackMode.LoopingInBackground)
    } else if (want == "redhand") {
        music.play(songRedHand, music.PlaybackMode.LoopingInBackground)
    } else if (want == "sacrifice") {
        music.play(songSacrifice, music.PlaybackMode.LoopingInBackground)
    }
}

// where an enemy may roam: its own platform, or its stretch of ground between pits
function setRoam(i: number) {
    let lo = 4
    let hi = 156
    if (eType[i] == "redhand") {
        // he's big: keep all of him on screen
        lo = 16
        hi = 148
    } else if (eType[i] == "sacrifice") {
        // from the doorway to the foot of the altar
        lo = 18
        hi = 128
    } else if (eH[i] > 0) {
        for (let q = 0; q <= platArea.length - 1; q++) {
            if (platArea[q] == eArea[i] && platH[q] == eH[i] && eHome[i] >= platX1[q] && eHome[i] <= platX2[q]) {
                lo = platX1[q] + 4
                hi = platX2[q] - 4
            }
        }
    } else {
        for (let q = 0; q <= pitArea.length - 1; q++) {
            if (pitArea[q] == eArea[i]) {
                if (pitX2[q] <= eHome[i]) {
                    lo = Math.max(lo, pitX2[q] + 4)
                }
                if (pitX1[q] >= eHome[i]) {
                    hi = Math.min(hi, pitX1[q] - 4)
                }
            }
        }
    }
    eMin[i] = lo
    eMax[i] = hi
}
// the square's door: the talisman breaks the ice
function openCultDoor() {
    cultDoorOpen = true
    waitRelease = true
    music.play(music.melodyPlayable(music.bigCrash), music.PlaybackMode.InBackground)
    scene.cameraShake(3, 400)
    scene.setBackgroundImage(bgSquareOpen)
    for (let n = 0; n <= 9; n++) {
        let sh = sprites.create(iceSparks[n % 2], SpriteKind.Smoulder)
        sh.setPosition(CULT_DOOR_X + 16 + randint(-8, 8), GROUND - randint(4, 44))
        sh.vx = randint(-50, 10)
        sh.vy = randint(-40, 0)
        sh.lifespan = randint(400, 800)
        sh.z = 8
    }
    saveGame()
}
