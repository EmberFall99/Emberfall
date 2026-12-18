// ---------------------------------------------------------------- chunk 9: the road to Glargon
// The Sacrifice dead: the talisman goes in the great skull's jaws and its eyes light up. Back in the square,
// Cee'El Thar is waiting by the bonfire (only his front quarter fits), with a letter from Glargon - and Cedric, if
// you ever spoke to him. Reading the letter: the flight (hold A to keep your grip through the storm, then out above
// the clouds), the summit, Glargon's castle, your memories, and Cressida.

// Charlie's words
let LETTER3_TEXT = "Cee'El Thar will take you to me. I still owe you that glass of wine. Be warned - he's a fast flyer."
let CEDRIC_A = "Well done. Those pesky cultists don't have the first clue about who the dragons of this world are. They've all lost their minds. Listen, Glargon spoke with me earlier. He needs me on another mission, in the deadlands. I'd love for you to join me, but you're on your own for now... Oh! One more thing! I realised how long it's been. You probably don't remember my name."
let CEDRIC_B = "I am Cedric. We really are friends, believe it or not. Glargon will explain. People used to call me The Shadow of Aerith, but that's a title from a bygone age. I wish you well on your travels."
let GLARGON_1 = "I'm happy to see you. You probably don't remember me, it's been so long. You were in the prison. I was in the stocks on the battlefield. It's been a mighty long time, old friend. I'm going to give you your memories back now."
let GLARGON_2 = "You are Cressida, the undying Phoenix of the ninth order. From the embers of the slain, you are reborn."

// ---- the skull
function placeTalisman() {
    skullLit = true
    waitRelease = true
    music.play(music.melodyPlayable(music.magicWand), music.PlaybackMode.InBackground)
    scene.cameraShake(3, 600)
    for (let fl = 0; fl <= 1; fl++) {
        overlay.setImage(fadeWhite[1])
        overlay.setFlag(SpriteFlag.Invisible, false)
        pause(90)
        overlay.setFlag(SpriteFlag.Invisible, true)
        pause(110)
    }
    scene.setBackgroundImage(bgAltarLit)
    saveGame()
}

// ---- the square: is Cedric there?
function cedricInSquare(): boolean {
    return area == 32 && skullLit && banditMet && friendFolkeDone && !(cedricDone)
}
function cedricScene() {
    pDir = sign(FRIEND_FOLKE_X - px)
    cedricSpeech()
    fadeOut(false)
    pause(700)
    gameState = "play"
    waitRelease = true
    fadeIn(false)
}
function cedricSpeech() {
    say("???", CEDRIC_A)
    say("CEDRIC", CEDRIC_B)
    cedricDone = true
    saveGame()
}

// ---- the flight
let rideGrip = 100
// Glargon faces left, towards you as you come in
let wizardLeft = faced(wizardImg, -1)
let wizardCastLeft = faced(wizardCastImg, -1)
function flightScene() {
    fadeOut(false)
    inFlight = true
    goToArea(37)
    scene.setBackgroundImage(bgStorm)
    music.stopAllSounds()
    curMusic = "silence"
    let ride = sprites.create(rideImgs[0], SpriteKind.Scenery)
    ride.setPosition(70, 64)
    ride.z = 4
    let wisps: Sprite[] = []
    for (let w = 0; w <= 5; w++) {
        let ws = sprites.create(wispImgs[w % 2], SpriteKind.Scenery)
        ws.setPosition(randint(0, 200), randint(4, 116))
        ws.z = w % 2 == 0 ? 2 : 10
        wisps.push(ws)
    }
    pState = "ride"
    pDir = 1
    rideGrip = 100
    holdPrompt.setFlag(SpriteFlag.Invisible, false)
    holdPrompt.setPosition(80, 12)
    fadeIn(false)
    // the take-off: he's a fast flyer. Hold A to keep your grip (you can't fall - but you'll feel it)
    music.play(music.melodyPlayable(music.beamUp), music.PlaybackMode.InBackground)
    for (let t = 0; t <= 150; t++) {
        let held = controller.A.isPressed() || forceChoice == 1
        if (held) {
            rideGrip = Math.min(100, rideGrip + 4)
        } else {
            rideGrip = Math.max(0, rideGrip - 3)
        }
        ride.setImage(rideImgs[Math.idiv(t, 4) % 4])
        ride.y = 64 + Math.sin(t / 8) * 4
        // you, on his back: slipping back towards the tail as your grip goes
        px = ride.x + 18 - Math.idiv(100 - rideGrip, 4)
        knight.x = px
        knight.bottom = ride.y - 8 + Math.idiv(100 - rideGrip, 12)
        py = GROUND - knight.bottom
        for (let ws of wisps) {
            ws.x += -9 - (ws.z > 5 ? 5 : 0)
            if (ws.x < -30) {
                ws.x = 190
                ws.y = randint(4, 116)
            }
        }
        if (t % 20 == 0) {
            scene.cameraShake(rideGrip < 50 ? 4 : 2, 300)
        }
        holdPrompt.setFlag(SpriteFlag.Invisible, held && t % 10 < 5)
        pause(30)
    }
    holdPrompt.setFlag(SpriteFlag.Invisible, true)
    // bursting out above the clouds
    fadeOut(true)
    ride.destroy()
    for (let ws of wisps) {
        ws.destroy()
    }
    scene.setBackgroundImage(bgAbove)
    knight.setFlag(SpriteFlag.Invisible, true)
    pState = "hidden"
    let far = sprites.create(smallDragonImgs[0], SpriteKind.Scenery)
    far.setPosition(-10, 74)
    far.z = 4
    music.play(music.melodyPlayable(music.magicWand), music.PlaybackMode.InBackground)
    fadeIn(true)
    // gliding across the sunlit cloud sea to the summit
    for (let t2 = 0; t2 <= 130; t2++) {
        far.setImage(smallDragonImgs[Math.idiv(t2, 6) % 4])
        far.x = -10 + t2 * 1.05
        far.y = 74 - t2 * 0.32 + Math.sin(t2 / 10) * 2
        pause(30)
    }
    fadeOut(false)
    far.destroy()
    inFlight = false
    flownToGlargon = true
    goToArea(35)
    px = 70
    py = 0
    pDir = 1
    pState = "idle"
    spawnArea = 35
    spawnX = SUMMIT_FIRE_X + 14
    saveGame()
    pause(400)
    gameState = "play"
    waitRelease = true
    fadeIn(false)
}

// ---- Glargon, and your memories
let unhelmStage = 0
function glargonReveal() {
    pDir = 1
    say("GLARGON", GLARGON_1)
    // he raises his staff
    glargon2.setImage(wizardCastLeft)
    glargon2.bottom = GROUND
    music.play(music.melodyPlayable(music.beamUp), music.PlaybackMode.InBackground)
    glargon2.startEffect(effects.coolRadial, 1200)
    knight.startEffect(effects.warmRadial, 1500)
    pause(900)
    for (let fl = 0; fl <= 2; fl++) {
        overlay.setImage(fadeWhite[2])
        overlay.setFlag(SpriteFlag.Invisible, false)
        scene.cameraShake(3, 150)
        pause(90)
        overlay.setFlag(SpriteFlag.Invisible, true)
        pause(140)
    }
    glargon2.setImage(wizardLeft)
    glargon2.bottom = GROUND
    pause(600)
    say("GLARGON", GLARGON_2)
    cressida = true
    pState = "unhelm"
    if (armourOn) {
        // she reaches for the helmet, and it won't come off: the contract binds it
        unhelmStage = 3
        for (let tug = 0; tug <= 2; tug++) {
            scene.cameraShake(1, 200)
            music.play(music.melodyPlayable(music.thump), music.PlaybackMode.InBackground)
            pause(450)
        }
    } else {
        // the helmet comes off, and long red hair falls down her back
        unhelmStage = 0
        pause(700)
        unhelmStage = 1
        music.play(music.melodyPlayable(music.magicWand), music.PlaybackMode.InBackground)
        pause(1100)
        unhelmStage = 2
        pause(700)
    }
    pState = "idle"
    saveGame()
    gameState = "play"
    waitRelease = true
}

// ---- Cressida's look (helmet off), swapped in like the armour is
let cressidaTo: Image[] = kcIdle1.concat(kcIdle2).concat(kcJump).concat(kcDrink).concat(kcHurt).concat(kcWalk)
    .concat(kcWindup).concat(kcSlash).concat(kcWindup2).concat(kcSlash2).concat(kcWindup3).concat(kcThrust)
    .concat([kcHeavyUp, kcHeavySlash, kcBlock, kcDraw, kcLoose, kcIai, kcIaiDash, kcIaiEnd, kcLeapUp, kcLeap]).concat(kcOffer).concat(kcClimb).concat(kcDash).concat([kcSlamUp, kcSlam])
function haired(im: Image): Image {
    let t = samuraiFrom.indexOf(im)
    if (t >= 0) {
        return cressidaTo[t]
    }
    return im
}

// ---- the summit and the castle, each frame
function updateJourneyScenery() {
    // Glargon's letter, by the dragon's head
    letterItem.setFlag(SpriteFlag.Invisible, !(area == 32 && skullLit))
    letterItem.x = LETTER_X
    letterItem.bottom = GROUND
    if (area == 32 && skullLit && animT % 50 == 0) {
        // the dragon's breath, steaming from his nostrils
        let puff = sprites.create(puffImgs[animT % 100 == 0 ? 0 : 1], SpriteKind.Smoulder)
        puff.setPosition(84, GROUND - 16)
        puff.vx = 10
        puff.vy = -6
        puff.lifespan = 900
        puff.z = 8
    }
    // Glargon and his book
    glargon2.setFlag(SpriteFlag.Invisible, area != 36)
    book.setFlag(SpriteFlag.Invisible, area != 36)
    if (area == 36) {
        if (gameState != "cutscene") {
            glargon2.setImage(wizardLeft)
        }
        glargon2.x = GLARGON_X
        glargon2.bottom = GROUND
        book.setImage(bookImgs[Math.idiv(animT, 8) % 4])
        book.x = ALTAR_X
        book.bottom = GROUND - 15
    }
}
