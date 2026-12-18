// ---------------------------------------------------------------- version
// shown on the title screen; bump it with every update
let VERSION = "v0.13.2"

// ---------------------------------------------------------------- the main loop
game.onUpdateInterval(33, function () {
    if (gameState == "title") {
        pressText.setFlag(SpriteFlag.Invisible, Math.idiv(animT, 15) % 2 == 1)
        animT += 1
    } else if (gameState == "play") {
        takeDamage()
        if (gameState == "play") {
            readInput()
            doAction()
            physics()
            for (let m = 0; m <= eType.length - 1; m++) {
                if (eArea[m] == area && eAlive[m] == 1) {
                    enemyThink(m)
                }
            }
            updateBoss()
            updateProjectiles()
            updateEmbers()
        }
        animateKnight()
    } else if (gameState == "cutscene") {
        animateKnight()
    } else if (gameState == "dead") {
        deadT += 1
        if (deadT == 20) {
            showBanner(bnDied, 90)
        }
        if (deadT > 120) {
            respawn()
        }
        animateKnight()
    }
    if (gameState != "title") {
        updateScenery()
    }
    if (gameState != "title") {
        dragonTrigger()
        updateDragon()
    }
    updateMusic()
    updateEmbered()
    drawHud()
    if (bannerT > 0) {
        bannerT += -1
        if (bannerT == 0) {
            banner.setFlag(SpriteFlag.Invisible, true)
        }
    }
})

// ---------------------------------------------------------------- on start
scene.setBackgroundImage(bgTitle)
let bonfire = sprites.create(fireImgs[0], SpriteKind.Scenery)
bonfire.setFlag(SpriteFlag.Invisible, true)
let restPrompt = sprites.create(txtRest, SpriteKind.Scenery)
restPrompt.setPosition(22, 66)
restPrompt.setFlag(SpriteFlag.Invisible, true)
let stain = sprites.create(stainImg, SpriteKind.Scenery)
stain.setFlag(SpriteFlag.Invisible, true)
let fog = sprites.create(fogImgs[0], SpriteKind.Scenery)
fog.setFlag(SpriteFlag.Invisible, true)
fog.z = 20
let keyItem = sprites.create(keyImg, SpriteKind.Scenery)
keyItem.setPosition(150, GROUND - 6)
keyItem.setFlag(SpriteFlag.Invisible, true)
let door = sprites.create(doorClosedImg, SpriteKind.Scenery)
door.x = 151
door.bottom = GROUND
door.setFlag(SpriteFlag.Invisible, true)
let lockedPrompt = sprites.create(txtLocked, SpriteKind.Scenery)
lockedPrompt.setPosition(140, 68)
lockedPrompt.z = 50
lockedPrompt.setFlag(SpriteFlag.Invisible, true)
let shieldItem = sprites.create(shieldPickupImg, SpriteKind.Scenery)
shieldItem.setFlag(SpriteFlag.Invisible, true)
let bowItem = sprites.create(bowPickupImg, SpriteKind.Scenery)
bowItem.setFlag(SpriteFlag.Invisible, true)
for (let n = 0; n <= eType.length - 1; n++) {
    let en = sprites.create(sIdle, SpriteKind.Enemy)
    en.setFlag(SpriteFlag.Invisible, true)
    en.z = 5
    eSprites.push(en)
}
// the shared pool of thrown knives
for (let kn2 = 0; kn2 <= KNIVES - 1; kn2++) {
    let kn = sprites.create(knifeImgs[0], SpriteKind.Scenery)
    kn.setFlag(SpriteFlag.Invisible, true)
    kn.z = 6
    knSpr.push(kn)
}
// the casters' ice balls, and the cult talisman on the roof
for (let ib2 = 0; ib2 <= ICE - 1; ib2++) {
    let ibs = sprites.create(iceballImgs[0], SpriteKind.Scenery)
    ibs.setFlag(SpriteFlag.Invisible, true)
    ibs.z = 6
    ibSpr.push(ibs)
}
// The Sacrifice's cone of ice / dragon's breath, and the Glaive where he falls
let scShadowImg = image.create(28, 4)
scShadowImg.fillRect(3, 0, 22, 4, 15)
scShadowImg.fillRect(0, 1, 28, 2, 15)
let scShadow = sprites.create(scShadowImg, SpriteKind.Scenery)
scShadow.setFlag(SpriteFlag.Invisible, true)
scShadow.z = 1
let scBreath = sprites.create(coneImgs[0], SpriteKind.Scenery)
scBreath.setFlag(SpriteFlag.Invisible, true)
scBreath.z = 9
let glaiveItem = sprites.create(glaiveImg, SpriteKind.Scenery)
glaiveItem.setFlag(SpriteFlag.Invisible, true)
// chunk 9: Glargon's letter in the square, Glargon (and his book) in the castle, the HOLD A prompt for the flight
let letterItem = sprites.create(noteImg, SpriteKind.Scenery)
letterItem.setFlag(SpriteFlag.Invisible, true)
let glargon2 = sprites.create(wizardImg, SpriteKind.Scenery)
glargon2.setFlag(SpriteFlag.Invisible, true)
let book = sprites.create(bookImgs[0], SpriteKind.Scenery)
book.setFlag(SpriteFlag.Invisible, true)
book.z = 5
let holdPrompt = sprites.create(txtHoldA, SpriteKind.Scenery)
holdPrompt.setFlag(SpriteFlag.Invisible, true)
holdPrompt.z = 100
let hearth = sprites.create(hearthImgs[0], SpriteKind.Scenery)
hearth.setFlag(SpriteFlag.Invisible, true)
let woman = sprites.create(womanImgs[0], SpriteKind.Scenery)
woman.setFlag(SpriteFlag.Invisible, true)
let talismanItem = sprites.create(talismanImg, SpriteKind.Scenery)
talismanItem.setFlag(SpriteFlag.Invisible, true)
let hornItem = sprites.create(hornImg, SpriteKind.Scenery)
hornItem.setFlag(SpriteFlag.Invisible, true)
let daggerItem = sprites.create(daggerImg, SpriteKind.Scenery)
daggerItem.setFlag(SpriteFlag.Invisible, true)
// the Red Hand's flags, streaming from their poles (the poles are in the background)
let rhFlags: Sprite[] = []
let FLAG_POLE_X = [74, 100, 156]
let FLAG_POLE_TOP = [48, 44, 46]
for (let fl = 0; fl <= FLAG_POLE_X.length - 1; fl++) {
    let fs = sprites.create(rhFlagImgs[0], SpriteKind.Scenery)
    fs.left = FLAG_POLE_X[fl]
    fs.top = FLAG_POLE_TOP[fl]
    fs.z = 2
    fs.setFlag(SpriteFlag.Invisible, true)
    rhFlags.push(fs)
}
// Folkewood: Glargon's second note, and the dragon (only ever partly on screen)
let note2 = sprites.create(noteImg, SpriteKind.Scenery)
note2.x = NOTE2_X
note2.bottom = GROUND
note2.setFlag(SpriteFlag.Invisible, true)
let dragonShadow = sprites.create(dragonShadowImg, SpriteKind.Scenery)
dragonShadow.z = 3
let dragonWing = sprites.create(dragonWingImg, SpriteKind.Scenery)
dragonWing.z = 40
let dragonHead = sprites.create(dragonHeadImg, SpriteKind.Scenery)
dragonHead.z = 40
let breath = sprites.create(breathImgs[0], SpriteKind.Scenery)
breath.z = 39
for (let ds of [dragonShadow, dragonWing, dragonHead, breath]) {
    ds.setFlag(SpriteFlag.Invisible, true)
}
let samurai = sprites.create(samuraiImg, SpriteKind.Scenery)
samurai.x = SAMURAI_X
samurai.bottom = GROUND
samurai.z = 2
samurai.setFlag(SpriteFlag.Invisible, true)
let redAura = sprites.create(auraImgs[0], SpriteKind.Scenery)
redAura.z = 9
redAura.setFlag(SpriteFlag.Invisible, true)
let katanaItem = sprites.create(katanaImg, SpriteKind.Scenery)
katanaItem.x = KATANA_X
katanaItem.bottom = GROUND - 10
katanaItem.setFlag(SpriteFlag.Invisible, true)
let boss = sprites.create(bIdle[0], SpriteKind.Boss)
boss.setFlag(SpriteFlag.Invisible, true)
boss.z = 6
let aura = sprites.create(auraImgs[0], SpriteKind.Scenery)
aura.setFlag(SpriteFlag.Invisible, true)
aura.z = 11
let knight = sprites.create(kIdle1[0], SpriteKind.Player)
knight.setFlag(SpriteFlag.Invisible, true)
knight.z = 10
let hud = sprites.create(image.create(104, 24), SpriteKind.Scenery)
hud.setPosition(53, 13)
hud.z = 100
// your embers, top right. Drawn by hand every frame: MakeCode's own score counter belongs to whichever scene
// was showing when it was set, so spending in the bonfire or shop menus left the old number on screen.
let embersHud = sprites.create(image.create(60, 9), SpriteKind.Scenery)
embersHud.setPosition(129, 6)
embersHud.z = 100
let weaponIcon = sprites.create(icons[0], SpriteKind.Scenery)
weaponIcon.setPosition(40, 19)
weaponIcon.z = 100
let keyIcon = sprites.create(keyImg, SpriteKind.Scenery)
keyIcon.setPosition(68, 19)
keyIcon.z = 100
keyIcon.setFlag(SpriteFlag.Invisible, true)
let amuletIcon = sprites.create(icons[4], SpriteKind.Scenery)
amuletIcon.setPosition(54, 19)
amuletIcon.z = 100
amuletIcon.setFlag(SpriteFlag.Invisible, true)
let farsightItem = sprites.create(farsightImg, SpriteKind.Scenery)
farsightItem.setFlag(SpriteFlag.Invisible, true)
let friend = sprites.create(friendLeanImg, SpriteKind.Scenery)
friend.z = 4
friend.setFlag(SpriteFlag.Invisible, true)
let merchant = sprites.create(faced(merchantImg, -1), SpriteKind.Scenery)
merchant.x = 124
merchant.bottom = GROUND - 14
merchant.z = 4
merchant.setFlag(SpriteFlag.Invisible, true)
let bossBar = sprites.create(image.create(104, 5), SpriteKind.Scenery)
bossBar.setPosition(80, 114)
bossBar.z = 100
bossBar.setFlag(SpriteFlag.Invisible, true)
let bossName = sprites.create(txtBossName, SpriteKind.Scenery)
bossName.setPosition(80, 106)
bossName.z = 100
bossName.setFlag(SpriteFlag.Invisible, true)
let banner = sprites.create(bnGate, SpriteKind.Scenery)
banner.z = 200
banner.setFlag(SpriteFlag.Invisible, true)
let titleText = sprites.create(txtTitle, SpriteKind.Scenery)
titleText.setPosition(80, 22)
let subText = sprites.create(txtSub, SpriteKind.Scenery)
subText.setPosition(80, 38)
let pressText = sprites.create(txtPress, SpriteKind.Scenery)
pressText.setPosition(80, 104)
let controlsText = sprites.create(image.create(160, 8), SpriteKind.Scenery)
controlsText.image.printCenter("B: controls", 0, 11)
controlsText.setPosition(80, 115)
let versionText = sprites.create(image.create(40, 8), SpriteKind.Scenery)
versionText.image.print(VERSION, 0, 0, 11)
versionText.left = 2
versionText.bottom = 119
let titleMenu = sprites.create(image.create(160, 20), SpriteKind.Scenery)
titleMenu.setPosition(80, 100)
let introText = sprites.create(image.create(160, 24), SpriteKind.Scenery)
introText.setPosition(80, 56)
introText.z = 300
let keyRingItem = sprites.create(keyRingImg, SpriteKind.Scenery)
keyRingItem.setFlag(SpriteFlag.Invisible, true)
let prisonGate = sprites.create(gateClosedImg, SpriteKind.Scenery)
prisonGate.x = 150
prisonGate.bottom = GROUND
prisonGate.setFlag(SpriteFlag.Invisible, true)
let flags: Sprite[] = []
for (let fx2 of [34, 92, 146]) {
    let flg = sprites.create(flagImgs[0], SpriteKind.Scenery)
    flg.x = fx2
    flg.bottom = GROUND
    flg.setFlag(SpriteFlag.Invisible, true)
    flags.push(flg)
}
let stocksSprite = sprites.create(stocksClosedImg, SpriteKind.Scenery)
stocksSprite.x = 112
stocksSprite.bottom = GROUND
stocksSprite.setFlag(SpriteFlag.Invisible, true)
let glargon = sprites.create(image.create(1, 1), SpriteKind.Scenery)
glargon.setFlag(SpriteFlag.Invisible, true)
let note = sprites.create(noteImg, SpriteKind.Scenery)
note.x = 66
note.bottom = GROUND
note.setFlag(SpriteFlag.Invisible, true)
let talkPrompt = sprites.create(txtTalk, SpriteKind.Scenery)
talkPrompt.z = 150
talkPrompt.setFlag(SpriteFlag.Invisible, true)
let dialogue = sprites.create(image.create(156, 50), SpriteKind.Scenery)
dialogue.setPosition(80, 52)
dialogue.z = 260
dialogue.setFlag(SpriteFlag.Invisible, true)
let overlay = sprites.create(image.create(160, 120), SpriteKind.Scenery)
overlay.setPosition(80, 60)
overlay.z = 280
overlay.setFlag(SpriteFlag.Invisible, true)
let cellKey = sprites.create(keyImg, SpriteKind.Scenery)
cellKey.setPosition(80, 100)
cellKey.setFlag(SpriteFlag.Invisible, true)
let cellDoor = sprites.create(cellDoorClosedImg, SpriteKind.Scenery)
cellDoor.x = 150
cellDoor.bottom = GROUND
cellDoor.setFlag(SpriteFlag.Invisible, true)
// title screen: Continue / New Game (if there's a save), B for the controls
let titleSel = 0
let saved = hasSave()
if (saved) {
    pressText.setFlag(SpriteFlag.Invisible, true)
}
function drawTitleMenu() {
    let tm = titleMenu.image
    tm.fill(0)
    if (saved) {
        if (titleSel == 0) {
            tm.printCenter("> Continue <", 0, 5)
            tm.printCenter("New Game", 10, 11)
        } else {
            tm.printCenter("Continue", 0, 11)
            tm.printCenter("> New Game <", 10, 5)
        }
    }
}
drawTitleMenu()
while (!(controller.A.isPressed())) {
    if (saved && (controller.up.isPressed() || controller.down.isPressed())) {
        titleSel = 1 - titleSel
        drawTitleMenu()
        pauseUntil(() => !(controller.up.isPressed()) && !(controller.down.isPressed()))
    }
    if (controller.B.isPressed()) {
        game.showLongText("CONTROLS\nLeft/Right: move\nUp: jump, climb\nDown: climb, Cordial\nDown at bonfire: rest\nB: roll (dodge)\nTap A: attack / combo\nHold A: heavy/block/aim\nA near someone: talk\nMENU: equipment", DialogLayout.Full)
        pauseUntil(() => !(controller.A.isPressed()) && !(controller.B.isPressed()))
    }
    pause(20)
}
pauseUntil(() => !(controller.A.isPressed()))
titleText.destroy()
subText.destroy()
pressText.destroy()
controlsText.destroy()
titleMenu.destroy()
versionText.destroy()
for (let fl3 = 1; fl3 <= 4; fl3++) {
    fadeBlack.push(makeFade(fl3, 15))
    fadeWhite.push(makeFade(fl3, 1))
}
controller.menu.onEvent(ControllerButtonEvent.Pressed, openMenu)
if (saved && titleSel == 0) {
    loadGame()
    respawn()
} else {
    settings.writeNumber("ef_saved", 0)
    playIntro()
    pauseUntil(() => !(controller.A.isPressed()))
    startNewGame()
}
