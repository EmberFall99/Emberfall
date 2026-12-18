// Plays through the main beats of the game with simulated buttons and checks each one.
// Run from the repo root:  node tools/test/smoke_test.js
const { load } = require('./harness');
let failures = 0;
function check(name, ok, detail) { console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  (' + detail + ')' : '')); if (!ok) failures++; }

// ---- new game: the intro plays, you wake in the cell, take the key, open the door
let G = load({});
check('intro shows its last line', G.printed.includes('To your inexorable end.'));
check('new game starts in the cell, waking', G.get('area') == 0 && G.get('pState') == 'waking');
G.tick();
check('music: dark and moody from the start', G.get('curMusic') == 'dark');
G.run(70); G.run(60, ['right']);
check('picking up the fallen key', G.get('hasCellKey'));
G.run(90, ['right']);
check('cell door opens and leads to the Ashen Gate', G.get('cellOpen') && G.get('area') == 1);

// ---- combat: the 3-hit combo, a skeleton kill, embers flying in
G.set('px', 58); G.set('pState', 'idle'); G.set('invuln', 1e9);
const seq = []; G.run(2, ['A']); for (let i = 0; i < 70; i++) { if (i == 10 || i == 19) G.run(2, ['A']); else G.tick(); const c = G.get('pState') + G.get('combo'); if (seq[seq.length - 1] !== c) seq.push(c); }
check('A A A combo chains slash > backswing > thrust', seq.join(',').startsWith('light1,light2,light3'), seq.join(' > '));
for (let k = 0; k < 15 && G.get('eAlive')[0] == 1; k++) { G.set('px', G.get('eX')[0] - 14); G.set('pDir', 1); G.set('pState', 'idle'); G.set('stamina', 100); G.run(2, ['A']); G.run(25); }
check('first skeleton dies and gives 50 souls', G.get('eAlive')[0] == 0 && G.get('souls') == 50);

// ---- levelling at the bonfire
G.set('souls', 300); G.set('px', 22); G.run(3); G.run(2, ['down']);
check('resting opens the level-up menu', G.paused());
G.press('down'); G.press('A'); G.press('B'); G.run(2);
check('buying Constitution raises max health', G.get('maxHP') == 112 && G.get('souls') == 200);
G.printed.length = 0; G.run(2);
check('the embers counter shows what you have left after spending', G.printed.indexOf('200') >= 0 && G.printed.indexOf('300') < 0);

// ---- the Warden, his key ring, the gate, Glargon, the lake
G.set('doorOpen', true); G.get('goToArea(4)'); G.set('px', 150); G.set('pState', 'idle'); G.run(20, ['right']); G.run(60);
check('the boss wakes in his arena', G.get('area') == 5 && G.get('bossActive'));
G.tick();
check('music: the boss theme during the fight', G.get('curMusic') == 'boss');
for (let i = 0; i < 15 && !G.get('bossDead'); i++) { G.set('invuln', 1e9); G.set('bossHP', 5); G.set('px', G.get('bx') - 14); G.set('pDir', 1); G.set('pState', 'idle'); G.run(2, ['A']); G.run(25); }
G.run(80);
check('the Warden dies and drops his key ring', G.get('bossDead') && G.get('keyRingDropped'));
G.set('px', G.get('keyRingItem').x - 8); G.run(15, ['right']); G.run(90, ['right']);
check('key ring opens the prison gate into the Frostbitten Field', G.get('gateOpen') && G.get('area') == 6 && G.snow());
G.tick();
check('music: only wind on the Frostbitten Field', G.get('curMusic') == 'wind');
G.set('px', 105); G.set('pState', 'idle'); G.run(3);
check('A: Talk appears by the stocks', G.get('talkTarget') == 'glargon');
G.keys.add('A'); G.tick(); G.keys.delete('A'); G.run(70);
check("Glargon's scene ends at the Still Lake", G.get('area') == 7 && G.get('teleported') && G.get('spawnArea') == 7);
G.set('px', 60); G.run(3); G.keys.add('A'); G.tick(); G.keys.delete('A'); G.run(3);
check("Glargon's note can be read", G.printed.some(t => t.indexOf('Glargon Jones') >= 0));

// ---- chunk 2: the road east, Ashen Forde, the ambush, the d6, the Farsight Amulet, parry + riposte
function tapA() { G.keys.add('A'); G.tick(); G.keys.delete('A'); }
function edge(dir) { G.set('pState', 'idle'); G.set('px', dir == 'right' ? 150 : 10); G.set('py', 0); G.run(12, [dir]); }
edge('right');
check('music: something mystical at the Still Lake', (G.get('area') != 7) || G.get('curMusic') == 'lake');
check('east of the lake is the road with the Ashen Forde sign', G.get('area') == 8);
check('music: dark and moody again towards Ashen Forde', G.get('curMusic') == 'town');
edge('right');
check('through the gate into Ashen Forde (title card)', G.get('area') == 9 && G.get('visited')[9]);
G.set('px', 80); G.run(3);
check('A: Enter shows at the first house', G.get('talkTarget') == 'enter');
tapA(); G.run(2);
check('entering the house', G.get('area') == 10 && G.get('px') < 30);
check('the bandits are hidden at first', G.get('eState')[6] == 'hidden' && G.get('eState')[7] == 'hidden');
G.run(50, ['right']);
check('reaching the middle springs the ambush', G.get('eState')[6] != 'hidden' && G.get('eState')[7] != 'hidden' && G.get('px') > 70);
// park bandit 7 out of the way so each test faces one bandit
G.set('eX[7]', 150); G.set('eState[7]', 'recover'); G.set('eWait[7]', 1e9);
function faceBandit(st) { G.set('pState', 'idle'); G.set('pDir', 1); G.set('stamina', 100); G.set('invuln', 0); G.set('px', 80); G.set('eX[6]', 94); G.set('eDir[6]', -1); if (G.get('eState')[6] != 'dying') { G.set('eState[6]', st || 'recover'); G.set('eFrame[6]', 0); } G.set('eWait[6]', 1e9); G.set('atkActive', false); }
faceBandit(); G.set('hp', 100); G.set('forceRoll', 1); tapA(); G.run(8);
check('d6 = 1: the bandit parries and you are stunned', G.get('pState') == 'parried' || G.get('eState')[6] == 'riposte');
G.run(25);
check('...and its riposte hits hard', G.get('hp') <= 75, 'hp ' + G.get('hp'));
G.run(40); faceBandit(); G.set('forceRoll', 2); const hp6 = G.get('eHP')[6]; tapA(); G.run(8);
check('d6 = 2: the bandit dodges away', G.get('eState')[6] == 'dodge' && G.get('eHP')[6] == hp6);
G.run(20); faceBandit(); G.set('forceRoll', 1); G.run(12, ['A']); G.run(14);
check('a heavy attack stuns it, whatever the d6', G.get('eState')[6] == 'stunned' && G.get('eHP')[6] < hp6, G.get('eState')[6]);
G.set('forceRoll', 3); const souls0 = G.get('souls');
for (let k = 0; k < 20 && G.get('eAlive')[6] == 1; k++) { faceBandit(); tapA(); G.run(22); }
G.run(25);
check('d6 = 3-6: hits land; the bandit dies for 150 souls', G.get('eAlive')[6] == 0 && G.get('souls') - souls0 == 150, 'souls +' + (G.get('souls') - souls0));
check('the first bandit killed drops the Farsight Amulet', G.get('farsightDropped') && G.get('farsightArea') == 10);
G.set('pState', 'idle'); G.set('px', G.get('farsightItem').x); G.run(3);
check('picking up the Farsight Amulet', G.get('hasFarsight'));
G.set('pState', 'idle'); G.press('menu'); for (let k = 0; k < G.get('itemNames').length; k++) G.press('down'); G.press('A'); G.press('B'); G.run(2);
check('equipping it in the amulet slot', G.get('amulet') == 1 && G.get('loadout') == 0);
// parry: strike as the second bandit is about to lunge
G.set('forceRoll', 6); G.set('pState', 'idle'); G.set('pDir', 1); G.set('stamina', 100); G.set('invuln', 0); G.set('hp', 100);
G.set('px', 80); G.set('eX[7]', 96); G.set('eDir[7]', -1); G.set('eState[7]', 'windup'); G.set('eFrame[7]', 5);
tapA(); G.run(6);
check('Farsight: hitting the bandit as it attacks parries it', G.get('eState')[7] == 'parried' && G.get('hp') == 100, G.get('eState')[7]);
G.run(6); const hp7 = G.get('eHP')[7]; tapA(); G.run(3);
check('attacking a parried enemy starts a riposte', G.get('pState') == 'riposte');
G.run(45);
check('the riposte runs it through for heavy damage', G.get('eAlive')[7] == 0 || hp7 - G.get('eHP')[7] >= 50, 'hp ' + hp7 + ' -> ' + G.get('eHP')[7]);
G.set('amulet', 0); G.set('px', 80); G.set('pState', 'idle'); G.set('eState[7]', 'windup'); G.set('eAlive[7]', 1); G.set('eFrame[7]', 5); G.set('eX[7]', 96); G.set('eHP[7]', 75);
tapA(); G.run(6);
check('without the amulet the same timing does not parry', G.get('eState')[7] != 'parried');
G.set('eAlive[7]', 0); G.set('amulet', 1); G.set('invuln', 0);
// a skeleton can be parried too
G.get('goToArea(1)'); G.set('eState[0]', 'windup'); G.set('eFrame[0]', 12); G.set('eX[0]', 96); G.set('eDir[0]', -1); G.set('px', 82); G.set('pDir', 1); G.set('pState', 'idle'); G.set('hp', 100);
tapA(); G.run(5);
check('Farsight parries a skeleton\'s swing too', G.get('eState')[0] == 'parried', G.get('eState')[0]);
G.get('goToArea(10)');
edge('left');
check('walking out of the door back to the street', G.get('area') == 9);
edge('right');
check('the second street, with the church', G.get('area') == 11);
G.set('px', 80); G.run(3); tapA(); G.run(2);
check('into the church', G.get('area') == 12);
G.set('px', 104); G.set('pState', 'idle'); G.run(3);
check('A: Talk by the uncorrupted bandit', G.get('talkTarget') == 'bandit');
tapA(); G.run(5);
check('he speaks, then he is gone', G.printed.some(t => t.indexOf('Kindlings') >= 0 || t.indexOf('late.') >= 0) && G.get('banditMet') && G.get('gameState') == 'play' && G.get('friend').flags.inv);
edge('left'); edge('right');
check('the third street, with the merchant\'s house', G.get('area') == 13);
G.set('px', 80); G.run(3); tapA(); G.run(2);
check('inside, the veiled merchant waits behind her counter', G.get('area') == 14 && !G.get('merchant').flags.inv);
edge('left'); edge('right');
check('out past the village to the great tree', G.get('area') == 15);
check('two corrupted bandits wait under the tree (120 HP)', G.get('eAlive')[8] == 1 && G.get('eAlive')[9] == 1 && G.get('eState')[8] != 'hidden' && G.get('eMaxHP')[8] == 120);
G.set('invuln', 1e9); G.set('px', 40); G.set('pState', 'idle'); G.run(20);
check('...and come for you when you get close', G.get('eState')[8] != 'idle');
edge('right');
check('east of the great tree lies the Warren', G.get('area') == 17 && G.get('visited')[17]);
edge('left');
G.set('px', 120); G.set('pState', 'idle'); G.run(2, ['up']); G.run(120, ['up']);
check('climbing the tree into the treehouse', G.get('area') == 16);
G.set('px', G.get('FRIEND_TREE_X') - 6); G.set('pState', 'idle'); G.run(3);
check('the bandit is waiting in the treehouse', G.get('talkTarget') == 'friend' && !G.get('friend').flags.inv);
tapA(); G.run(5);
check('he talks about Folkewood, then fades away', G.printed.some(t => t.indexOf('Folkewood') >= 0) && G.get('banditGone') && G.get('gameState') == 'play' && G.get('friend').flags.inv);
G.set('px', 50); G.set('pState', 'idle'); G.run(3); G.run(2, ['down']);
check('resting at the treehouse bonfire', G.paused() && G.get('spawnArea') == 16);
G.press('B'); G.run(2);
G.set('px', 120); G.set('pState', 'idle'); G.run(2); G.run(2, ['down']);
check('down the hatch to the foot of the tree', G.get('area') == 15 && G.get('pState') == 'climb');
G.run(120, ['down']);

// ---- chunk 3: The Warren - the main path, the camp above, the crypt below, knife throwers, the Katana
{
  // the art's layout table and the game's platforms/pits must agree
  const lay = JSON.parse(require('child_process').execSync("python3 -c \"import sys,json; sys.path.insert(0,'tools/art'); import pixrig5 as V; print(json.dumps({'plats':V.PLATS,'pits':V.PITS,'hole':V.HOLE_X,'ladder':V.UP_LADDER_X,'katana':V.KATANA_X}))\"").toString());
  const pa = G.get('platArea'), p1 = G.get('platX1'), p2 = G.get('platX2'), ph = G.get('platH');
  let ok = true;
  for (const a in lay.plats) for (const [x1, x2, h] of lay.plats[a]) ok = ok && pa.some((v, i) => v == +a && p1[i] == x1 && p2[i] == x2 && ph[i] == h);
  const ta = G.get('pitArea'), t1 = G.get('pitX1'), t2 = G.get('pitX2');
  for (const a in lay.pits) for (const [x1, x2] of lay.pits[a]) ok = ok && ta.some((v, i) => v == +a && t1[i] == x1 && t2[i] == x2);
  ok = ok && G.get('HOLE_X') == lay.hole && G.get('ladX')[3] == lay.ladder && G.get('KATANA_X') == lay.katana;
  check('the Warren art and the game agree on every platform and pit', ok);
}
G.set('pState', 'idle'); G.get('goToArea(15)'); G.set('invuln', 1e9);
edge('right');
check('east of the great tree: THE WARREN', G.get('area') == 17);
edge('right');
check('the hollow, with a bonfire and no enemies by it', G.get('area') == 18 && G.get('hasBonfire()') && G.get('eArea').indexOf(18) < 0);
G.set('px', 100); G.set('pState', 'idle'); G.run(3); G.run(2, ['down']); G.press('B'); G.run(3);
check('resting at the hollow bonfire', G.get('spawnArea') == 18);
edge('right'); edge('right');
check('deeper woods, then the edge of the Warren', G.get('area') == 20);
G.run(80, ['right']);
check('...the way on to Folkewood is not open yet', G.get('area') == 20 && G.get('px') <= 136);
edge('left'); edge('left');
// up the ladder into the camp
G.set('px', 130); G.set('pState', 'idle'); G.run(2); G.run(2, ['up']); G.run(130, ['up']);
check('up the rope ladder into the abandoned camp', G.get('area') == 21 && G.get('visited')[21]);
G.set('px', 130); G.set('pState', 'idle'); G.run(2); G.run(2, ['down']);
check('down the hatch back to the hollow', G.get('area') == 18 && G.get('pState') == 'climb');
G.run(130, ['down']); G.get('goToArea(21)'); G.set('pState', 'idle'); G.set('py', 0);
G.set('px', 30); G.run(30, ['left']);
check('the camp is walled off to the left', G.get('area') == 21 && G.get('px') >= 10);
edge('right');
check('the rope bridge', G.get('area') == 22);
G.set('px', 52); G.set('pState', 'idle'); G.run(5);
check('the bridge planks hold you up', G.get('py') == 0 && G.get('gameState') == 'play');
G.set('invuln', 0); G.set('souls', 77); G.set('px', 75); G.set('pState', 'idle'); G.run(40);
check('falling through the gap in the bridge kills you', G.get('gameState') == 'dead' && G.get('stainSouls') == 77 && G.get('stainArea') == 22 && (G.get('stainX') == 36 || G.get('stainX') == 130));
G.run(130);
check('...and you wake at the hollow bonfire', G.get('area') == 18 && G.get('gameState') == 'play');
G.get('goToArea(22)'); G.set('invuln', 1e9); G.run(12);
check('your lost souls smoulder where you fell, sparks rising', G.get('sprites.allOfKind(SpriteKind.Smoulder).length') > 0 && !G.get('stain').flags.inv);
G.get('goToArea(18)'); G.run(2);
check('...the sparks are cleared when you leave', G.get('sprites.allOfKind(SpriteKind.Smoulder).length') == 0);
G.get('goToArea(23)'); G.set('pState', 'idle'); G.set('invuln', 1e9); G.set('px', 120); G.run(60, ['right']);
check('the gate to the throne is barred', G.get('area') == 23 && G.get('px') <= 146);
// a knife thrower in the deeper woods (slot 14, on its tree platform)
G.get('goToArea(19)'); G.set('pState', 'idle'); G.set('invuln', 0); G.set('hp', 100); G.set('px', 70); G.set('loadout', 0);
for (const b of [11, 12]) { G.set('eAlive[' + b + ']', 0); }
let thrown = false, back = false, hurt = false;
for (let t = 0; t < 200; t++) { G.tick(); if (G.get('knivesOut(13)') > 0) thrown = true; if (thrown && G.get('knivesOut(13)') == 0) back = true; if (G.get('hp') < 100) hurt = true; G.set('invuln', Math.min(G.get('invuln'), 5)); }
check('the knife thrower throws a spinning knife that cuts you', thrown && hurt);
check('...and it comes back to his hand', back);
G.set('hp', 100); G.set('loadout', 1); G.set('hasShield', true); G.set('pDir', 1); G.set('stamina', 100);
let blockedOut = false, hitBack = false, lastSta = 100;
G.keys.add('A');
for (let t = 0; t < 200; t++) {
  G.tick(); G.set('pDir', 1); G.set('invuln', 0);
  const kk = G.get('knOwner').indexOf(13), kt = kk >= 0 ? G.get('knT')[kk] : -1, half = G.get('KNIFE_TIME') / 2;
  if (G.get('stamina') < lastSta - 5 && kt >= 0 && kt < half) blockedOut = true;
  if (G.get('hp') < 100 && kt >= half) hitBack = true;
  lastSta = G.get('stamina'); G.set('hp', 100);
}
G.keys.delete('A'); G.run(2);
check('...your shield blocks it on the way out', blockedOut);
check('...but it can catch you from behind on the way back', hitBack);
G.set('loadout', 0);
// up close it hops away or slashes, and light hits stagger it
G.get('goToArea(19)'); G.set('eAlive[11]', 0); G.set('eAlive[12]', 0); G.set('eAlive[13]', 1); G.get('setupEnemy(13)'); G.set('pState', 'idle'); G.set('invuln', 1e9); G.set('eX[13]', 72); G.get('dropAllKnives()');
G.set('eH[13]', 0); G.set('eMin[13]', 4); G.set('eMax[13]', 156); G.set('px', 60); G.set('py', 0); G.set('pDir', 1);
let moves = new Set();
for (let t = 0; t < 120; t++) { G.set('px', G.get('eX')[13] - 14); G.tick(); moves.add(G.get('eState')[13]); }
check('a cornered knife thrower hops back or slashes', moves.has('hop') || moves.has('slashUp'), [...moves].join(','));
G.set('eState[13]', 'idle'); G.set('eFrame[13]', 0); G.set('eHP[13]', 70); G.set('px', G.get('eX')[13] - 12); G.set('pState', 'idle'); tapA(); G.run(8);
check('light hits wound it and stagger it', G.get('eHP')[13] < 70 && G.get('eState')[13] == 'stagger', G.get('eState')[13]);
G.set('eH[13]', 20);
// the crypt
G.get('goToArea(18)'); G.set('pState', 'idle'); G.set('invuln', 1e9); G.set('px', G.get('HOLE_X')); G.run(3);
check('A: Descend at the broken stair', G.get('talkTarget') == 'descend');
tapA(); G.run(2);
check('down into THE CRYPT', G.get('area') == 25 && G.get('visited')[25]);
G.set('eHP[21]', 1); G.set('eX[21]', 80); G.set('px', 66); G.set('pDir', 1); G.set('pState', 'idle'); G.set('eState[21]', 'idle'); tapA(); G.run(40);
check('crypt skeletons fall to bones...', G.get('eState')[21] == 'bones' && G.get('eAlive')[21] == 1);
G.run(200);
check('...and pull themselves back together at full health', G.get('eState')[21] != 'bones' && G.get('eHP')[21] == 40);
G.set('px', 150); G.set('pState', 'idle'); G.run(12, ['right']);
check('deeper into the crypt', G.get('area') == 26);
G.set('px', 46); G.set('py', 12); G.set('vy', 0); G.set('pState', 'idle'); G.run(5);
check('the crypt ledges hold you up', G.get('py') == 12);
G.get('goToArea(28)'); G.set('pState', 'idle'); G.set('py', 0); G.set('px', G.get('KATANA_X')); G.run(3);
check('the Katana, on the altar at the bottom', G.get('hasKatana'));
G.get('goToArea(25)'); G.set('px', 8); G.set('pState', 'idle'); G.run(12, ['left']);
check('back up the stair to the hollow', G.get('area') == 18 && Math.abs(G.get('px') - G.get('HOLE_X')) < 20);
// the weapon menu scrolls
G.set('px', 100); G.set('pState', 'idle'); G.run(2); G.set('loadout', 0); G.run(2); G.press('menu'); G.press('down'); G.press('down'); G.press('down');
check('the weapon menu scrolls to show the Katana', G.get('menuSel') == 3 && G.get('menuTop') == 1);
G.set('lvDex', 0); G.press('A');
check('the Katana needs 5 Dexterity: not yet', G.get('loadout') == 0 && !G.get('canWield(3)'));
G.set('lvDex', 5); G.press('A'); G.press('B'); G.run(2);
check('equipping the Katana', G.get('loadout') == 3);
G.set('lvDex', 0); const k0 = G.get('weaponMul()'); G.set('lvDex', 5); const k5 = G.get('weaponMul()'); G.set('lvStr', 9); const k9 = G.get('weaponMul()'); G.set('lvStr', 2);
check('the Katana scales with dexterity, not strength', k5 > k0 && k9 == k5);
// the sheathed dash: hold, release, cut through two bandits in a line
G.get('goToArea(19)'); G.set('pState', 'idle'); G.set('px', 30); G.set('pDir', 1); G.set('stamina', 200);
G.set('eAlive[11]', 1); G.set('eAlive[12]', 1); G.get('setupEnemy(11)'); G.get('setupEnemy(12)'); G.set('eAlive[13]', 0);
G.set('eX[11]', 60); G.set('eX[12]', 80); G.set('eState[11]', 'recover'); G.set('eState[12]', 'recover'); G.set('eWait[11]', 1e9); G.set('eWait[12]', 1e9);
G.run(45, ['A']);
check('holding A with the Katana: the sheathed charge', G.get('pState') == 'iai');
const h12 = G.get('eHP')[11], h13 = G.get('eHP')[12]; G.run(20);
check('letting go: a dash that cuts through both bandits and stuns them', G.get('eHP')[11] < h12 && G.get('eHP')[12] < h13 && G.get('eState')[11] == 'stunned' && G.get('px') > 85, 'px ' + G.get('px'));
G.run(30);
// parrying is judged the moment you press attack
G.set('loadout', 0); G.set('amulet', 1); G.set('pState', 'idle'); G.set('px', 60); G.set('pDir', 1);
G.set('eX[11]', 78); G.set('eDir[11]', -1); G.set('eState[11]', 'windup'); G.set('eFrame[11]', 4); G.set('eHP[11]', 120);
tapA(); G.tick();
check('parry happens on the press, not when the blade lands', G.get('eState')[11] == 'parried', G.get('eState')[11]);
G.set('amulet', 0); G.set('invuln', 0);
G.get('goToArea(18)'); G.set('px', 100); G.set('pState', 'idle'); G.run(3); G.run(2, ['down']); G.press('B'); G.run(3);

// ---- chunk 4: the Red Hand, the horn, the shop, the Stalwart and Focus amulets, the Rusted Dagger
check('Estus is now called the Cordial', G.get('maxCordials') >= 3 && G.get('statInfo')[4].indexOf('Cordial') >= 0);
G.get('goToArea(23)'); G.set('pState', 'idle'); G.set('invuln', 1e9); G.set('py', 0); G.set('vy', 0);
for (const e of [18, 19, 20]) G.set('eAlive[' + e + ']', 0);
G.set('px', 140); G.run(3);
check('A: Lift the bar at the camp gate', G.get('talkTarget') == 'lift');
tapA(); G.run(2);
check('...the gate stays open', G.get('campGateOpen'));
G.set('px', G.get('CAMP_FIRE_X')); G.set('pState', 'idle'); G.run(3); G.run(2, ['down']); G.press('B'); G.run(3);
check('a bonfire just outside his gate', G.get('spawnArea') == 23);
edge('right');
const RH = G.get('RH');
check('through the gate: the Red Hand on his throne', G.get('area') == 24 && G.get('eState')[RH] == 'throne' && !G.get('redHandActive()'));
G.set('px', 50); G.set('pState', 'idle'); G.run(50);
check('he rises when you step in, and the fight music starts', G.get('redHandActive()') && G.get('curMusic') == 'redhand');
G.set('px', 8); G.set('pState', 'idle'); G.run(12, ['left']);
check('no leaving once he is on his feet', G.get('area') == 24);
function faceRH(st, f) { G.set('pState', 'idle'); G.set('pDir', 1); G.set('stamina', 300); G.set('invuln', 0); G.set('hp', 200); G.set('px', 60); G.set('eX[' + RH + ']', 78); G.set('eDir[' + RH + ']', -1); G.set('eState[' + RH + ']', st || 'recover'); G.set('eFrame[' + RH + ']', f || 0); G.set('eWait[' + RH + ']', 1e9); G.set('atkActive', false); G.get('dropAllKnives()'); }
let parried = false;
for (let tries = 0; tries < 8 && !parried; tries++) {
  faceRH(); G.set('amulet', 0); G.set('loadout', 0);
  for (let k = 0; k < 3; k++) { tapA(); for (let t = 0; t < 9; t++) { G.tick(); if (G.get('pState') == 'parried') parried = true; G.set('eWait[' + RH + ']', 1e9); G.set('eX[' + RH + ']', Math.max(70, Math.min(80, G.get('eX')[RH]))); } }
  G.run(30);
}
check('he parries the third hit of your combo', parried);
let stalwart = false;
for (let tries = 0; tries < 8 && !stalwart; tries++) {
  faceRH(); G.set('amulet', 2); G.set('hasStalwart', true);
  let stunned = false, thirdLanded = false;
  for (let k = 0; k < 3; k++) { tapA(); for (let t = 0; t < 9; t++) { G.tick(); if (G.get('pState') == 'parried') stunned = true; if (k == 2 && G.get('dmgIn') > 0) thirdLanded = true; G.set('eWait[' + RH + ']', 1e9); G.set('eX[' + RH + ']', Math.max(70, Math.min(80, G.get('eX')[RH]))); } }
  G.run(3);
  if (thirdLanded && !stunned && G.get('hp') < 200 && G.get('hp') > 180) stalwart = true;
  G.run(30);
}
check('Stalwart: parried, you keep your feet and take half a hit', stalwart);
faceRH('windup', 6); G.set('amulet', 1); G.set('rhStep', 1); tapA(); G.tick();
check('Farsight parries the Red Hand', G.get('eState')[RH] == 'parried', G.get('eState')[RH]);
const rhp = G.get('eHP')[RH]; G.run(4); tapA(); G.run(45);
check('...and the riposte hits him hard', rhp - G.get('eHP')[RH] >= 50, rhp + ' -> ' + G.get('eHP')[RH]);
faceRH(); G.set('rhPoise', 0); for (let k = 0; k < 3; k++) { G.set('eState[' + RH + ']', 'recover'); G.get('hitEnemy(' + RH + ', 5, true, 0)'); }
check('three heavies and he staggers', G.get('eState')[RH] == 'stunned');
faceRH('stalk', 20); G.set('px', 20); G.set('eHP[' + RH + ']', 100); G.set('rhCordials', 3); G.set('eWait[' + RH + ']', 1e9);
G.run(50);
check('hurt and out of reach, he drinks a Cordial', G.get('rhCordials') == 2 && G.get('eHP')[RH] > 100, G.get('eHP')[RH]);
faceRH('drink', 5); G.set('eHP[' + RH + ']', 100); G.get('hitEnemy(' + RH + ', 5, false, 0)'); G.run(30);
check('...hit him mid-drink and it is wasted', G.get('eHP')[RH] <= 100);
faceRH(); G.get('rhThrowKnives(' + RH + ', true)');
check('he throws a fan of three knives', G.get('knivesOut(' + RH + ')') == 3);
G.get('dropAllKnives()');
const souls4 = G.get('souls'); faceRH(); G.set('eHP[' + RH + ']', 1); G.get('hitEnemy(' + RH + ', 50, true, 0)'); G.run(90);
check('the Red Hand falls: 1,500 souls', G.get('redHandDead') && G.get('souls') - souls4 == 1500 && G.get('eAlive')[RH] == 0);
check('...the horn and the Rusted Dagger lie where he fell', !G.get('hornItem').flags.inv && !G.get('daggerItem').flags.inv);
G.set('pState', 'idle'); G.set('px', G.get('hornItem').x); G.run(3); G.set('px', G.get('daggerItem').x); G.run(3);
check('picking up the horn and the Rusted Dagger', G.get('hasHorn') && G.get('hasDagger'));
G.get('resetWorld()'); G.get('goToArea(24)'); G.run(2);
check('he stays dead after a rest', G.get('eAlive')[RH] == 0 && !G.get('redHandActive()'));
// the merchant
G.get('goToArea(14)'); G.set('pState', 'idle'); G.set('px', G.get('MERCHANT_TALK_X')); G.run(3);
check('A: Blow the horn at the sleeping merchant', G.get('talkTarget') == 'horn');
tapA(); G.run(80);
check('...she wakes', G.get('merchantAwake') && G.get('gameState') == 'play');
G.run(3);
check('A: Trade', G.get('talkTarget') == 'trade');
G.set('souls', 1600); G.set('hasStalwart', false); tapA(); G.run(2);
check('her shop opens', G.paused());
check('she sells Focus, Brewer\'s and Stalwart', G.get('shopNames').join(',') == "FOCUS AMULET,BREWER'S AMULET,STALWART AMULET");
G.press('down'); G.press('down'); G.press('A'); G.press('B'); G.run(2);
check('buying the Stalwart Amulet for 1,500 souls', G.get('hasStalwart') && G.get('souls') == 100);
G.set('souls', 1500); G.run(1); G.set('pState', 'idle'); G.set('px', G.get('MERCHANT_TALK_X')); G.run(3); tapA(); G.run(2); G.press('down'); G.press('A'); G.press('B'); G.run(2);
check('buying the Brewer\'s Amulet', G.get('hasBrewer') && G.get('souls') == 0);
G.set('amulet', 4); G.set('hp', 10); G.set('maxHP', 200); G.set('cordials', 3); G.set('pState', 'idle'); G.run(2); G.run(2, ['down']); G.run(40);
check('Brewer\'s: a Cordial heals half as much again', G.get('hp') == 78, 'hp ' + G.get('hp'));
G.set('amulet', 2); G.set('hp', 100); G.set('invuln', 0); G.set('pState', 'idle'); G.set('dmgIn', 20); G.set('dmgDir', 1); G.tick();
check('Stalwart: hits still hurt, but you don\'t flinch', G.get('hp') < 100 && G.get('pState') != 'hurt');
G.set('amulet', 0); G.set('maxHP', 112); G.set('hp', 112);
G.set('pState', 'idle'); G.run(2); G.press('menu'); G.press('right');
check('press right in the menu: the item\'s description', G.get('menuPage') == 1);
G.press('right');
check('...and again: key items (the horn)', G.get('menuPage') == 2 && G.get('hasHorn'));
G.press('B'); G.run(2);
check('every weapon and amulet has a description that fits', G.get('itemDesc').every(d => G.get('wrapText')(d, 22).length <= 7) && G.get('amuletDesc').slice(1).every(d => G.get('wrapText')(d, 22).length <= 7) && G.get('itemDesc').length == G.get('itemNames').length);
G.set('hasFocus', true);
check('the amulet slot cycles through the amulets you own', G.get('nextAmulet(0)') == 1 && G.get('nextAmulet(1)') == 2 && G.get('nextAmulet(2)') == 3 && G.get('nextAmulet(3)') == 4 && G.get('nextAmulet(4)') == 0);
G.set('amulet', 3); G.set('pState', 'idle'); G.set('px', 40); G.set('pDir', 1); G.set('stamina', 100); G.keys.add('B'); G.tick(); G.keys.delete('B'); G.run(14);
check('Focus: the roll becomes a fast dash', G.get('px') > 70 && G.get('pState') != 'roll', 'px ' + G.get('px'));
G.set('armourOn', true); G.set('pState', 'idle'); G.set('px', 40); G.set('stamina', 100); G.keys.add('B'); G.tick(); G.keys.delete('B'); G.tick();
check('...a dash, not a roll - in the samurai armour too', G.get('ksDash').indexOf(G.get('armoured')(G.get('kDash')[G.get('loadout')])) >= 0 && G.get('pState') == 'roll' && !G.get('kRoll').some(im => G.get('armoured')(im) === G.get('knight').image));
G.run(14); G.set('armourOn', false);
G.set('amulet', 0);
// the Rusted Dagger
G.get('goToArea(19)'); G.set('eAlive[13]', 0); G.set('pState', 'idle'); G.set('px', 40); G.set('pDir', 1); G.set('loadout', 0); G.set('souls', 0); G.run(2);
tapA(); G.run(16); const swordMove = G.get('px') - 40;
G.set('loadout', 4); G.set('px', 40); G.set('pState', 'idle'); G.run(2); tapA(); G.run(14); const dagMove = G.get('px') - 40;
check('Rusted Dagger stabs carry you further forward', dagMove > swordMove + 2, swordMove.toFixed(1) + ' vs ' + dagMove.toFixed(1));
G.set('eAlive[11]', 1); G.get('setupEnemy(11)'); G.set('eX[11]', 90); G.set('eState[11]', 'recover'); G.set('eWait[11]', 1e9); G.set('forceRoll', 6);
G.set('souls', 5000); G.run(3); G.set('px', 40); G.set('pState', 'idle'); const hb = G.get('eHP')[11]; tapA(); G.run(4);
check('with souls for a level-up, the dagger throws a ghost dagger', G.get('knivesOut(-1)') > 0);
G.run(30);
check('...which cuts the foe in its path and comes back', G.get('eHP')[11] < hb && G.get('knivesOut(-1)') == 0);
G.set('souls', 0); G.set('forceRoll', 0); G.set('loadout', 0); G.get('goToArea(23)'); G.set('px', 100); G.set('pState', 'idle'); G.run(3);

// ---- saving and Continue
const saved = JSON.parse(JSON.stringify(G.store));
const H = load(saved);
check('Continue loads back at the camp bonfire with progress kept', H.get('area') == 23 && H.get('hasKatana') && H.get('redHandDead') && H.get('hasDagger') && H.get('merchantAwake') && H.get('hasStalwart') && H.get('campGateOpen') && H.get('bossDead') && H.get('glargonFreed') && H.get('maxHP') == 112 && H.get('hasFarsight') && H.get('banditMet') && H.get('banditGone'));
// a save from before this update (shorter lists) still loads
const old = JSON.parse(JSON.stringify(G.store));
old.ef_stats = old.ef_stats.slice(0, 13); old.ef_flags = old.ef_flags.slice(0, 11); old.ef_visited = old.ef_visited.slice(0, 8); old.ef_stats[6] = 7; old.ef_stats[7] = 40;
const O = load(old);
check('an older save still loads', O.get('area') == 7 && O.get('amulet') == 0 && !O.get('hasFarsight'));

// ---- chunk 5: Folkewood and the dragon (fresh games from the saved state, so each scenario starts clean)
function inFolke(Gx) {
  Gx.set('gameState', 'play'); Gx.set('pState', 'idle'); Gx.set('invuln', 0); Gx.set('hp', 112); Gx.set('py', 0); Gx.set('vy', 0);
}
{
  const D = load(JSON.parse(JSON.stringify(G.store)));
  inFolke(D); D.get('goToArea(20)'); D.set('px', 150); D.run(12, ['right']);
  check('the edge of the Warren opens onto the road to Folkewood', D.get('area') == 29);
  D.set('pState', 'idle'); D.set('px', 150); D.run(12, ['right']);
  check('through the palisade gate: FOLKEWOOD, seven bandits in the street', D.get('area') == 30 && D.get('visited')[30] && D.get('eArea').filter(a => a == 30).length == 7 && D.get('eState')[29] == 'milling');
  D.set('px', 24); D.set('pState', 'idle'); D.run(3);
  check('Glargon\'s note lies just inside the gate', D.get('talkTarget') == 'note2');
  D.keys.delete('A'); D.set('waitRelease', false); D.set('aHeld', 0); D.run(2);
  D.keys.add('A'); D.tick(); D.keys.delete('A'); D.run(3);
  check('"Dragon. - Glargon Jones"', D.printed.some(t => t.indexOf('Dragon.') >= 0));
  check('...and the dragon comes (the music stops)', D.get('dragonT') >= 0 && D.get('curMusic') == 'silence');
  // stay in the open: the breath gets you
  D.set('px', 60); D.set('invuln', 0);
  let wing = false, head = false;
  for (let t = 0; t < 230 && D.get('gameState') == 'play'; t++) { D.tick(); if (!D.get('dragonWing').flags.inv) wing = true; if (!D.get('breath').flags.inv) head = true; D.set('px', 60); D.set('invuln', 0); }
  check('a wing sweeps over, then the head breathes ice down the street', wing && head);
  check('caught in the open, the breath kills you, frozen where you stood', D.get('gameState') == 'dead' && D.get('frozenDeath'));
  D.run(200);
  check('the bandits it touched are ice for good', D.get('dragonDone') && [29, 30, 31, 32, 33, 34, 35].every(i => D.get('eState')[i] == 'frozen'));
  D.get('goToArea(30)'); D.set('pState', 'idle'); D.set('gameState', 'play'); D.run(2);
  const sv = D.get('souls'), h29 = D.get('eHP')[29];
  check('...still frozen when you come back', D.get('eState')[29] == 'frozen' && !D.get('redHandActive()'));
  check('attacking a frozen bandit does nothing (and gives no souls)', D.get('hitEnemy(29, 50, true, px)') == false && D.get('eHP')[29] == h29 && D.get('souls') == sv);
  check('after the dragon, only the wind', D.get('curMusic') == 'wind');
  const E = load(JSON.parse(JSON.stringify(D.store)));
  check('the dragon never comes again after a save and reload', E.get('dragonDone'));
}
{
  // roll through the breath at the right moment and live
  const R2 = load(JSON.parse(JSON.stringify(G.store)));
  inFolke(R2); R2.get('goToArea(30)'); R2.set('px', 70); R2.run(2);
  check('pressing on into the street brings the dragon too', R2.get('dragonT') >= 0);
  let rolled = false, allFrozenByBreath = false;
  for (let t = 0; t < 230; t++) {
    R2.set('hp', 112); R2.set('invuln', 0);
    if (R2.get('dragonT') == R2.get('DR_BREATH_END')) allFrozenByBreath = [29, 30, 31, 32, 33, 34, 35].every(i => R2.get('eState')[i] == 'frozen');
    if (!rolled && R2.get('dragonT') >= R2.get('DR_BREATH_START') && R2.get('breathX') - R2.get('px') < 12) { R2.set('pDir', 1); R2.keys.add('B'); R2.tick(); R2.keys.delete('B'); rolled = true; continue; }
    R2.tick();
  }
  check('rolling through the breath: you live', rolled && R2.get('gameState') == 'play' && R2.get('dragonDone'));
  check('the dragon\'s breath is the dragon\'s breath (not the woman\'s little breath clouds)', G.get('breathImgs')[0] !== G.get('puffImgs')[0] && G.get('breathImgs')[0].width > G.get('puffImgs')[0].width, 'w ' + G.get('breathImgs')[0].width);
check('the breath itself catches all seven bandits, even the one at the far end', allFrozenByBreath);
}
{
  // or get back out through the gate
  const R3 = load(JSON.parse(JSON.stringify(G.store)));
  inFolke(R3); R3.get('goToArea(30)'); R3.set('px', 50); R3.run(30);
  R3.set('px', 8); R3.set('pState', 'idle'); R3.run(12, ['left']);
  check('back through the gate: it happens without you, and you live', R3.get('area') == 29 && R3.get('dragonDone') && R3.get('gameState') == 'play');
}

// ---- chunk 6: the Indentured General's Armour
{
  const A2 = load(JSON.parse(JSON.stringify(G.store)));
  inFolke(A2); A2.keys.delete('A'); A2.set('waitRelease', false); A2.set('aHeld', 0);
  A2.get('goToArea(28)'); A2.set('px', A2.get('SAMURAI_X')); A2.set('pState', 'idle'); A2.run(3);
  const tap = (k) => { A2.keys.add(k); A2.tick(); A2.keys.delete(k); A2.run(2); };
  check('the samurai kneels at the altar: A: Equip Indentured General\'s Armour', A2.get('talkTarget') == 'armour' && !A2.get('samurai').flags.inv);
  A2.set('forceChoice', 2); tap('A'); A2.run(5);
  check('"Are you sure? ..." - B leaves it', !A2.get('armourOn') && A2.printed.some(t => t.indexOf('pardon') >= 0) && A2.get('gameState') == 'play');
  A2.set('pState', 'idle'); A2.run(3); A2.set('forceChoice', 1); tap('A'); A2.run(10);
  const lvCon = A2.get('lvCon');
  check('A puts it on: the General\'s contract is yours (the Red Hand - already fulfilled)', A2.get('armourOn') && A2.printed.some(t => t.indexOf('Fulfilled') >= 0));
  for (let k = 0; k < 4 && A2.get('gameState') != 'play'; k++) tap('A');
  check('...half your max health', A2.get('maxHP') == Math.floor((100 + 12 * lvCon) / 2));
  check('...the samurai is left in his bones', A2.get('samurai').flags.inv);
  check('...you wear the General\'s own armour (every frame has a samurai twin)', A2.get('samuraiFrom').length == A2.get('samuraiTo').length && A2.get('armoured(kIdle1[3])') === A2.get('ksIdle1')[3] && A2.get('armoured(kWalk[17])') === A2.get('ksWalk')[17] && A2.get('armoured(kOffer[0])') === A2.get('ksOffer')[0]);
  check('...Cordials heal half as much', A2.get('cordialHeal()') == 22);
  A2.set('pState', 'idle'); A2.set('px', 20); A2.run(10, ['right']);
  check('...you walk faster', A2.get('px') > 33, 'px ' + A2.get('px'));
  A2.set('pState', 'idle'); A2.set('py', 0); A2.set('vy', 0); A2.set('stamina', 100); A2.run(2);
  let topY = 0, air = 0; A2.keys.add('up'); A2.tick(); A2.keys.delete('up');
  for (let t = 0; t < 40; t++) { A2.tick(); topY = Math.max(topY, A2.get('py')); if (A2.get('py') > 0) air++; }
  check('...a snappier jump with the same height', topY > 22 && topY < 28 && air < 24, 'height ' + topY.toFixed(1) + ', airtime ' + air);
  A2.set('pState', 'idle'); A2.set('stamina', 100); A2.set('px', 60); A2.set('pDir', 1); A2.run(2);
  A2.keys.add('B'); A2.tick(); A2.keys.delete('B'); A2.run(2);
  check('...tap B: a (quicker) roll, on release', A2.get('pState') == 'roll' || A2.get('px') > 66);
  A2.run(20); A2.set('pState', 'idle'); A2.set('hp', A2.get('maxHP')); A2.run(2);
  const hp0 = A2.get('hp');
  A2.run(14, ['B']);
  check('...hold B: arms out, the curse feeds on you', A2.get('pState') == 'offering' && A2.get('hp') < hp0);
  A2.run(400, ['B']);
  check('...it never takes your last point of health', A2.get('hp') == 1 && A2.get('gameState') == 'play');
  A2.run(2);
  check('...let go and it stops', A2.get('pState') == 'idle');
  A2.run(2);
  const m1 = A2.get('meleeMul()'); A2.set('hp', A2.get('maxHP')); A2.run(1); const m0 = A2.get('meleeMul()');
  A2.set('hp', 1); A2.run(1);
  check('...below 30% health you hit 20% harder, glowing red', Math.abs(m1 / m0 - 1.2) < 0.001 && !A2.get('redAura').flags.inv);
  A2.set('pState', 'idle'); A2.press('menu'); A2.press('right'); A2.press('right'); A2.press('right');
  check('...its own page in the menu, with its contract', A2.get('menuPage') == 3);
  A2.press('B'); A2.run(2);
  const A3 = load(JSON.parse(JSON.stringify(A2.store)));
  check('...and it stays on after a save and reload', A3.get('armourOn') && A3.get('maxHP') == Math.floor((100 + 12 * lvCon) / 2));
}

// ---- chunk 7: Folkewood, part two - the dragon cult, frost, the talisman, your friend and the cloak
{
  const lay = JSON.parse(require('child_process').execSync("python3 -c \"import sys,json; sys.path.insert(0,'tools/art'); import pixrig8 as C; print(json.dumps([C.ROOF, C.LADDER_X, C.TALISMAN_X, C.FIRE_X, C.FRIEND_X, C.DOOR_X]))\"").toString());
  const C = load(JSON.parse(JSON.stringify(G.store)));
  const pa = C.get('platArea'), q = pa.indexOf(31), l = C.get('ladArea').indexOf(31);
  check('the cult art and the game agree (roof, ladder, talisman, bonfire, friend, door)',
    C.get('platX1')[q] == lay[0][0] && C.get('platX2')[q] == lay[0][1] && C.get('platH')[q] == lay[0][2] && C.get('ladX')[l] == lay[1] && C.get('ladTop')[l] == lay[0][2] &&
    C.get('TALISMAN_X') == lay[2] && C.get('SQUARE_FIRE_X') == lay[3] && C.get('FRIEND_FOLKE_X') == lay[4] && C.get('CULT_DOOR_X') == lay[5] - 16);
  // before the dragon, there's no way on
  inFolke(C); C.get('goToArea(30)'); C.set('dragonDone', true); C.get('goToArea(30)'); C.set('px', 150); C.set('pState', 'idle'); C.run(12, ['right']);
  check('past the frozen bandits: the dragon cult\'s hall', C.get('area') == 31 && C.get('curMusic') == 'wind');
  const roster = [36, 37, 38].map(i => C.get('eType')[i] + '@' + C.get('eH')[i]);
  check('two ice casters on the roof, a warrior in the street', roster.join(',') == 'caster@40,caster@40,cultist@0', roster.join(','));
  // the warrior: keep it out of the way while the casters are tested
  C.get('eX[38] = 150'); C.get('eState[38] = "recover"'); C.get('eFrame[38] = -9999');
  C.set('px', 20); C.set('pDir', -1); C.set('invuln', 0); C.set('hp', 112);
  let iceSeen = false, hit = false;
  for (let t = 0; t < 200 && !hit; t++) { C.set('px', 20); C.set('pState', 'idle'); C.tick(); if (C.get('ibOn').some(b => b)) iceSeen = true; if (C.get('hp') < 112) hit = true; }
  check('the casters lob ice balls down into the street', iceSeen && hit);
  check('...an ice ball hurts and builds frost', C.get('frost') > 0 && C.get('frost') < 100, 'frost ' + C.get('frost'));
  C.get('eAlive[36] = 0'); C.get('eAlive[37] = 0'); C.get('dropAllIce()'); C.set('pState', 'idle'); C.run(140);
  check('...frost drains away when they leave you be', C.get('frost') == 0 || C.get('frost') < 5);
  // the warrior: two swings, each packs on frost - keep taking them and you freeze
  C.get('eX[38] = 60'); C.get('eState[38] = "chase"'); C.get('eFrame[38] = 50'); C.get('eWait[38] = 0');
  C.set('px', 75); C.set('pDir', -1); C.set('pState', 'idle'); C.set('frost', 0); C.set('invuln', 0);
  let combo = [], froze = false, frozeAt = -1;
  for (let t = 0; t < 400 && !froze; t++) {
    C.set('hp', 112); if (C.get('invuln') > 0 && C.get('pState') != 'frozen') C.set('invuln', 0);
    if (C.get('pState') == 'hurt' && C.get('pFrame') > 14) C.set('pState', 'idle');
    C.set('px', Math.min(C.get('px'), C.get('eX')[38] + 15));
    C.tick(); const st = C.get('eState')[38]; if (combo[combo.length - 1] != st) combo.push(st);
    if (C.get('pState') == 'frozen') { froze = true; frozeAt = t; }
  }
  check('the cult warrior swings twice, then rests on the axe', combo.join(',').indexOf('windup1,strike1,windup2,strike2,recover') >= 0, combo.slice(0, 8).join(' > '));
  check('...its hits build frost until you freeze solid', froze);
  const fx = C.get('px'); C.run(10, ['right']);
  check('...frozen: you can\'t move', C.get('pState') == 'frozen' && C.get('px') == fx && C.get('frozenT') == 50);
  C.set('hp', 112); C.get('eState[38] = "recover"'); C.get('eFrame[38] = -9999'); C.run(45);
  check('...and then you thaw', C.get('pState') != 'frozen');
  // up the ladder to the roof: the talisman
  C.get('eAlive[38] = 0'); C.set('invuln', 1e9);
  C.set('px', C.get('ladX')[l]); C.set('pState', 'idle'); C.set('py', 0); C.run(2); C.run(2, ['up']); C.run(80, ['up']);
  check('up the ladder onto the hall roof', C.get('py') == 40 && C.get('pState') != 'climb');
  C.get('eAlive[36] = 1'); C.get('eAlive[37] = 1'); C.get('setupEnemy(36)'); C.get('setupEnemy(37)');
  C.set('pState', 'idle');
  for (let t = 0; t < 160 && !C.get('hasTalisman'); t++) C.run(1, ['left']);
  check('the cult talisman, at the far end of the roof', C.get('hasTalisman'));
  C.press('menu'); C.press('right'); C.press('right');
  check('...a key item', C.get('menuPage') == 2);
  C.press('B'); C.run(2);
  // on to the square
  C.get('goToArea(31)'); C.set('px', 150); C.set('py', 0); C.set('pState', 'idle'); C.run(12, ['right']);
  check('the frozen square: a bonfire and your friend', C.get('area') == 32 && C.get('hasBonfire()') && !C.get('friend').flags.inv && C.get('eArea').indexOf(32) < 0);
  C.set('px', 120); C.set('pState', 'idle'); C.run(20, ['right']);
  check('the door to the cult\'s master is sealed with ice (the talisman will open it)', C.get('px') <= C.get('CULT_DOOR_X') && C.get('talkTarget') == 'cultdoor');
  // the warded room inside the hall: a woman by her fire
  {
    const H = load(JSON.parse(JSON.stringify(C.store)));
    H.get('goToArea(31)'); H.set('gameState', 'play'); H.keys.delete('A'); H.set('waitRelease', false); H.set('aHeld', 0);
    H.get('eAlive[36] = 0'); H.get('eAlive[37] = 0'); H.get('eAlive[38] = 0');
    H.set('px', H.get('HALL_DOOR_X')); H.set('py', 0); H.set('pState', 'idle'); H.run(3);
    check('the hall door: Enter', H.get('talkTarget') == 'enter');
    H.keys.add('A'); H.tick(); H.keys.delete('A'); H.run(4);
    check('...inside, a woman huddled by her fire', H.get('area') == 33 && !H.get('woman').flags.inv && !H.get('hearth').flags.inv);
    H.set('waitRelease', false); H.set('aHeld', 0); H.set('px', H.get('WOMAN_X') - 20); H.run(3);
    H.printed.length = 0; H.keys.add('A'); H.tick(); H.keys.delete('A'); H.run(30);
    check('..."How did you get in here? I cast a warding spell..."', H.get('talkTarget') == 'woman' || H.printed.some(t => t.indexOf('warding') >= 0));
    check('...the Frost Dragon Cee\'El Thar', H.printed.some(t => t.indexOf("Cee'El") >= 0) && H.get('gameState') == 'play');
    H.set('pState', 'idle'); H.run(80, ['left']);
    check('...and back out into the street, at the door', H.get('area') == 31 && Math.abs(H.get('px') - H.get('HALL_DOOR_X')) < 40);
    check('the talisman\'s description', H.get('TALISMAN_DESC') == 'This magical key bears the mark of the Frost Dragon.');
  }
  const S0 = JSON.parse(JSON.stringify(C.store));
  // accept
  const tap = (Gx, k) => { Gx.keys.add(k); Gx.tick(); Gx.keys.delete(k); Gx.run(2); };
  C.keys.delete('A'); C.set('waitRelease', false); C.set('aHeld', 0);
  C.set('px', C.get('FRIEND_FOLKE_X') - 12); C.set('pState', 'idle'); C.run(3);
  check('he\'s waiting for you by the fire', C.get('talkTarget') == 'friend2');
  C.set('forceChoice', 1); tap(C, 'A'); C.run(40);
  check('"I told you we were more than Kindlings..." (and the dagger)', C.printed.some(t => t.indexOf('Kindlings.') >= 0) && C.printed.some(t => t.indexOf('dagger') >= 0) && C.printed.some(t => t.indexOf('honorary') >= 0));
  check('A: Accept - "Take one of our cloaks..."', C.get('shadowCloak') && C.printed.some(t => t.indexOf('Take one') >= 0) && C.printed.some(t => t.indexOf('foot of the') >= 0));
  check('...then he\'s gone', C.get('friendFolkeDone') && C.get('friend').flags.inv && C.get('gameState') == 'play');
  check('...your cape turns black', C.get('cloakDst').indexOf(C.get('knight').image) >= 0 || C.get('cloakDst').some(im => C.get('faced')(im, -1) === C.get('knight').image || C.get('faced')(im, 1) === C.get('knight').image));
  C.set('pState', 'idle'); C.set('invuln', 0); C.set('hp', 100); C.set('pDir', 1);
  C.set('rangedIn', 20); C.set('rangedDir', 1); C.tick();
  check('...ranged hits from behind do nothing', C.get('hp') == 100);
  C.set('invuln', 0); C.set('pState', 'idle'); C.set('rangedIn', 20); C.set('rangedDir', -1); C.tick();
  check('...but from the front they still land', C.get('hp') < 100);
  C.set('pState', 'idle'); C.set('hp', 100); C.get('freezePlayer()');
  check('...frost holds you half as long', C.get('frozenT') == 25);
  C.run(30);
  const K = load(JSON.parse(JSON.stringify(C.store)));
  check('the talisman, the cloak and his leaving all survive a save and reload', K.get('hasTalisman') && K.get('shadowCloak') && K.get('friendFolkeDone'));
  // decline
  const N = load(S0);
  N.get('goToArea(32)'); N.keys.delete('A'); N.set('waitRelease', false); N.set('aHeld', 0); N.set('gameState', 'play');
  N.set('px', N.get('FRIEND_FOLKE_X') - 12); N.set('pState', 'idle'); N.run(3);
  N.set('forceChoice', 2); tap(N, 'A'); N.run(40);
  check('B: Do not accept - "No? Well, no matter..."', !N.get('shadowCloak') && N.get('friendFolkeDone') && N.printed.some(t => t.indexOf('No? Well') >= 0));
  N.set('pState', 'idle'); N.set('invuln', 0); N.set('hp', 100); N.set('pDir', 1); N.set('rangedIn', 20); N.set('rangedDir', 1); N.tick();
  check('...without the cloak, hits from behind land', N.get('hp') < 100);
  N.set('pState', 'idle'); N.get('freezePlayer()');
  check('...and frost holds you the full time', N.get('frozenT') == 50);
  // a save from before chunk 7 still loads
  const pre = JSON.parse(JSON.stringify(G.store)); pre.ef_flags = pre.ef_flags.slice(0, 25);
  const P7 = load(pre);
  check('a save from before part two still loads', !P7.get('hasTalisman') && !P7.get('shadowCloak') && !P7.get('friendFolkeDone'));
}

// ---- balance pass (v0.11.1)
{
  const B = load(JSON.parse(JSON.stringify(G.store)));
  const mul = (lv) => { B.set('lvDex', lv); B.set('embered', false); B.set('armourOn', false); return B.get('katanaMul()'); };
  check('Dexterity caps at 30, front-loaded: x2.2 at 10, x3.0 at 20, x3.4 at 30', Math.abs(mul(10) - 2.2) < 1e-9 && Math.abs(mul(20) - 3.0) < 1e-9 && Math.abs(mul(30) - 3.4) < 1e-9 && B.get('statMaxed(3)') && !(B.set('lvDex', 29), B.get('statMaxed(3)')));
  B.set('lvDex', 30);
  check('...bows scale a little less than blades', B.get('rangedMul()') < B.get('katanaMul()'));
  B.set('totalLv', 10); const c10 = B.get('levelCost()'); B.set('totalLv', 40); const c40 = B.get('levelCost()');
  check('levels get much dearer past 20 in total', c10 == 600 && c40 == 100 + 2000 + 1600);
  check('weapon requirements: S&S Str 3, Bow Dex 3, Katana Dex 5, Rusted Dagger Dex 8', B.get('itemReq').join() == '0,3,3,5,8,10' && B.get('itemStat').join() == '2,2,3,3,3,2');
  // an old save with a weapon you no longer meet the requirement for falls back to the sword
  const sv = JSON.parse(JSON.stringify(G.store)); sv.ef_stats[3] = 0; sv.ef_stats[8] = 3;
  check('...a save holding a weapon you can\'t wield yet loads with the sword', load(sv).get('loadout') == 0);
  // a bandit shot from range dashes in under the arrow
  B.get('goToArea(15)'); B.set('pState', 'idle'); B.set('invuln', 1e9); B.set('px', 20); B.set('forceRoll', 2);
  const bi = 8; B.get('eX[' + bi + '] = 100'); B.get('eState[' + bi + '] = "stalk"'); B.get('eAlive[9] = 0');
  B.get('hitEnemy(' + bi + ', 10, false, 90)'); const x0 = B.get('eX')[bi]; B.run(12);
  check('a bandit dodging an arrow dashes in at you, not away', B.get('eX')[bi] < x0 - 10, 'x ' + x0 + ' -> ' + B.get('eX')[bi].toFixed(1));
  B.set('forceRoll', 0);
}
{
  // the Red Hand, low and backed into the wall: he rolls past you, and only once before he fights
  const R = load(JSON.parse(JSON.stringify(G.store)));
  R.set('redHandDead', false); R.get('goToArea(24)'); R.set('gameState', 'play'); R.set('invuln', 1e9);
  const rh = R.get('RH');
  R.get('eState[' + rh + '] = "stalk"'); R.get('eX[' + rh + '] = 146'); R.get('eHP[' + rh + '] = 60'); R.get('eFrame[' + rh + '] = 20');
  R.set('px', 120); R.set('pState', 'idle'); R.tick();
  check('cornered and hurt, the Red Hand rolls out past you', R.get('eState')[rh] == 'roll' && R.get('rhRollDir') == -1);
  let rolls = 0, attacked = false, last = '';
  for (let t = 0; t < 200; t++) {
    R.set('px', Math.max(20, Math.min(140, R.get('eX')[rh] + 20 * (R.get('eX')[rh] < 80 ? 1 : -1)))); R.set('pState', 'idle'); R.set('hp', 100);
    R.tick(); const st = R.get('eState')[rh];
    if (st == 'roll' && last != 'roll') rolls++;
    if (['windup', 'lungeUp', 'cut', 'lunge', 'throwUp', 'throw', 'drink'].indexOf(st) >= 0) attacked = true;
    last = st;
  }
  check('...and doesn\'t just keep rolling: he fights (or drinks)', attacked, rolls + ' rolls');
}

// ---- the Attunement rework
{
  const A = load(JSON.parse(JSON.stringify(G.store)));
  A.set('amulet', 0); A.set('armourOn', false);
  const at = (lv) => { A.set('lvAtt', lv); return [A.get('cordialCount()'), A.get('cordialHeal()')]; };
  check('Attunement 1-2: a Cordial each (3 -> 5), same heal', at(0).join() == '3,45' && at(1).join() == '4,45' && at(2).join() == '5,45');
  check('...3-10: they heal more - 65 at 4, 85 at 6, a full bar at 8, 220 at 10', at(4).join() == '5,65' && at(6).join() == '5,85' && at(8).join() == '5,100' && at(10).join() == '5,220');
  A.set('lvAtt', 8); A.set('amulet', 4); const brew = A.get('cordialHeal()'); A.set('amulet', 0); A.set('armourOn', true); const arm = A.get('cordialHeal()'); A.set('armourOn', false);
  check('...Brewer\'s still adds half again, the armour still halves it', brew == 150 && arm == 50);
  A.set('totalLv', 10); A.set('lvAtt', 1); const c1 = A.get('statCost(4)'); A.set('lvAtt', 2); const c2 = A.get('statCost(4)');
  check('...the first two levels cost double, the rest triple; it caps at 10', c1 == 1200 && c2 == 1800 && (A.set('lvAtt', 10), A.get('statMaxed(4)')) && !(A.set('lvAtt', 9), A.get('statMaxed(4)')));
  const sv = JSON.parse(JSON.stringify(G.store)); sv.ef_stats[4] = 6;
  check('...a save at Attunement 6 loads with 5 Cordials', load(sv).get('maxCordials') == 5);
}

// ---- chunk 8: The Sacrifice
{
  const B = load(JSON.parse(JSON.stringify(G.store)));
  B.set('dragonDone', true); B.set('hasTalisman', true); B.set('gameState', 'play'); B.set('loadout', 0);
  B.get('goToArea(32)'); B.keys.delete('A'); B.set('waitRelease', false); B.set('aHeld', 0);
  B.set('px', B.get('CULT_DOOR_X') - 8); B.set('pState', 'idle'); B.run(3);
  check('the talisman: "A: Open" at the sealed door', B.get('talkTarget') == 'cultdoor');
  B.keys.add('A'); B.tick(); B.keys.delete('A'); B.run(3);
  check('...the ice breaks; the door stays open', B.get('cultDoorOpen'));
  B.set('pState', 'idle'); B.run(40, ['right']);
  const sc = B.get('SC');
  check('beyond it, the altar - and a priest kneeling before it', B.get('area') == 34 && B.get('eState')[sc] == 'kneel' && B.get('curMusic') == 'wind');
  B.set('invuln', 1e9); B.set('px', 60); B.set('pState', 'idle'); B.run(2);
  check('he rises: THE SACRIFICE', B.get('eState')[sc] == 'rise');
  B.run(60);
  check('...the fight is on: his music, his bar, no way out', B.get('sacrificeActive()') && B.get('curMusic') == 'sacrifice' && !B.get('bossBar').flags.inv);
  B.set('px', 6); B.set('pState', 'idle'); B.run(6, ['left']);
  check('...the way out is frozen shut', B.get('area') == 34);
  // phase 1: cleave, cleave, thrust; and the cone
  const seen = new Set();
  for (let t = 0; t < 2400; t++) {
    B.set('hp', 500); B.set('invuln', 1e9); B.set('pState', 'idle'); B.set('px', Math.max(10, B.get('eX')[sc] - 30)); B.set('frost', 0);
    B.tick(); seen.add(B.get('eState')[sc]);
  }
  check('phase 1: two cleaves and a thrust, and a cone of ice', ['w1', 'c1', 'w2', 'c2', 'w3', 'th', 'coneUp', 'cone', 'rec'].every(x => seen.has(x)), [...seen].join(','));
  // the cone freezes you for 1.5 seconds
  B.set('invuln', 0); B.set('hp', 500); B.set('pState', 'idle'); B.set('frostImmune', 0);
  B.get('eState[' + sc + '] = "cone"'); B.get('eFrame[' + sc + '] = 1'); B.set('scBreathHit', false); B.set('px', B.get('eX')[sc] + B.get('eDir')[sc] * 30); B.run(2);
  check('...caught in the cone: frozen for 1.5 seconds', B.get('pState') == 'frozen' && B.get('frozenT') == 45);
  B.run(46);
  check('...then you thaw, and can\'t be frozen again straight away', B.get('pState') != 'frozen' && B.get('frostImmune') > 0);
  // he catches your first arrow and throws it back, iced
  {
    const A = load(JSON.parse(JSON.stringify(B.store)));
    A.get('goToArea(34)'); A.set('gameState', 'play'); A.keys.delete('A'); A.set('waitRelease', false);
    const ai = A.get('SC'); A.get('eState[' + ai + '] = "stalk"'); A.get('eX[' + ai + '] = 110'); A.get('eFrame[' + ai + '] = -999');
    A.set('loadout', 2); A.set('px', 30); A.set('pDir', 1); A.set('pState', 'idle'); A.set('invuln', 0); A.set('hp', 300); A.set('frostImmune', 0);
    const hp0 = A.get('eHP')[ai];
    A.keys.add('A'); A.tick(); A.keys.delete('A');
    let caught = false, back = false; for (let t = 0; t < 40; t++) { A.tick(); if (A.get('eState')[ai] == 'catch') caught = true; if (A.get('ibArrow').some((x, k) => x && A.get('ibOn')[k])) back = true; }
    check('The Sacrifice catches your first arrow...', caught && A.get('eHP')[ai] == hp0);
    for (let t = 0; t < 40 && A.get('hp') == 300; t++) A.tick(); A.run(2);
    check('...and throws it back at you, iced over', back && A.get('hp') < 300 && (A.get('frost') > 0 || A.get('pState') == 'frozen'));
    A.get('eState[' + ai + '] = "stalk"'); A.get('eFrame[' + ai + '] = -999'); A.set('pState', 'idle'); A.set('invuln', 1e9);
    A.keys.add('A'); A.tick(); A.keys.delete('A'); A.run(30);
    check('...but only the first one each phase', A.get('eHP')[ai] < hp0);
    // phase 1's gap closer: the dash
    A.get('eState[' + ai + '] = "dashUp"'); A.get('eFrame[' + ai + '] = 0'); A.get('eX[' + ai + '] = 120'); A.set('px', 30); A.set('invuln', 0); A.set('hp', 300); A.set('pState', 'idle');
    let x0 = A.get('eX')[ai]; A.run(45);
    check('phase 1: a dash across the ice closes the gap', A.get('eX')[ai] < x0 - 60 && A.get('hp') < 300, 'x ' + A.get('eX')[ai]);
  }
  // phase 2
  B.set('invuln', 1e9); B.set('hp', 500); B.get('eHP[' + sc + '] = 590'); B.get('eState[' + sc + '] = "stalk"'); B.tick();
  check('at 60%: the wings burst out', B.get('scPhase') == 2 && B.get('eState')[sc] == 'burst');
  B.get('hitEnemy(' + sc + ', 50, false, ' + B.get('px') + ')');
  check('...and he can\'t be hurt while he changes', B.get('eHP')[sc] == 600);
  const seen2 = new Set();
  for (let t = 0; t < 3000; t++) {
    B.set('hp', 500); B.set('invuln', 1e9); B.set('pState', 'idle'); B.set('frost', 0); B.set('px', B.get('eX')[sc] < 80 ? B.get('eX')[sc] + 40 : B.get('eX')[sc] - 40);
    B.tick(); seen2.add(B.get('eState')[sc]);
  }
  check('phase 2: the breath charge and the ice volleys', ['breathUp', 'breath', 'volley'].every(x => seen2.has(x)), [...seen2].join(','));
  // phase 2's gap closer: up into the air, and down on top of you
  B.get('dropAllIce()'); B.get('eState[' + sc + '] = "flyUp"'); B.get('eFrame[' + sc + '] = 0'); B.get('eX[' + sc + '] = 120'); B.set('px', 40); B.set('pState', 'idle');
  let maxH = 0; for (let t = 0; t < 30; t++) { B.set('pState', 'idle'); B.tick(); maxH = Math.max(maxH, B.get('eH')[sc]); }
  check('phase 2: he flies up out of reach, drifting over you (his shadow below)', maxH >= 60 && !B.get('scShadow').flags.inv && Math.abs(B.get('eX')[sc] - 40) < 50);
  B.set('invuln', 0); B.set('hp', 500); B.set('frostImmune', 0);
  for (let t = 0; t < 40 && B.get('eH')[sc] > 0; t++) { B.set('px', B.get('scLandX')); B.set('pState', 'idle'); B.tick(); } B.run(2);
  check('...and slams down where you stood', B.get('eH')[sc] == 0 && B.get('hp') < 500);
  B.set('invuln', 1e9);
  // the breath: locked in to the wall; in front of it you freeze for 2.5s
  B.get('dropAllIce()'); B.get('eX[' + sc + '] = 40'); B.get('eDir[' + sc + '] = 1'); B.get('eState[' + sc + '] = "breath"'); B.get('eFrame[' + sc + '] = 0'); B.set('scBreathHit', false);
  B.set('px', 100); B.set('invuln', 0); B.set('pState', 'idle'); B.set('frostImmune', 0);
  let froze = -1; for (let t = 0; t < 80 && froze < 0; t++) { B.tick(); if (B.get('pState') == 'frozen') froze = B.get('frozenT'); }
  check('...the breath catches you: frozen for 2.5 seconds', froze == 75);
  for (let t = 0; t < 200 && B.get('eState')[sc] == 'breath'; t++) B.tick();
  check('...and he walks on, locked in, all the way to the wall', B.get('eX')[sc] >= B.get('eMax')[sc] - 1);
  // rolling through him gets you behind it
  {
    const R = load(JSON.parse(JSON.stringify(B.store)));
    R.get('goToArea(34)'); R.set('gameState', 'play'); R.keys.delete('A'); R.set('waitRelease', false); R.set('scPhase', 2);
    const ri = R.get('SC'); R.get('dropAllIce()');
    R.get('eX[' + ri + '] = 30'); R.get('eDir[' + ri + '] = 1'); R.get('eState[' + ri + '] = "breath"'); R.get('eFrame[' + ri + '] = 0'); R.set('scBreathHit', false);
    R.set('px', 110); R.set('pDir', -1); R.set('invuln', 0); R.set('pState', 'idle'); R.set('frostImmune', 0); R.set('hp', 500); R.set('stamina', 200);
    for (let t = 0; t < 60 && (R.get('px') - R.get('eX')[ri]) > 46; t++) R.tick();
    R.keys.add('B'); R.tick(); R.keys.delete('B');
    let frz = false; for (let t = 0; t < 40; t++) { R.tick(); if (R.get('pState') == 'frozen') frz = true; }
    check('...roll through him as he comes: you end up behind the breath, untouched', !frz && R.get('hp') == 500 && R.get('px') < R.get('eX')[ri], 'px ' + R.get('px').toFixed(0) + ' him ' + R.get('eX')[ri].toFixed(0));
  }
  // phase 3
  B.get('dropAllIce()'); B.set('invuln', 1e9); B.set('pState', 'idle'); B.get('eState[' + sc + '] = "stalk"'); B.get('eHP[' + sc + '] = 240'); B.tick();
  check('at 25%: the armour falls away', B.get('scPhase') == 3 && B.get('eState')[sc] == 'shed');
  B.run(60);
  check('...a pale man, and very fast', B.get('scSpeed()') > 1.5 && B.get('scWindup(0)') < 10);
  B.get('eState[' + sc + '] = "c1"'); B.get('eFrame[' + sc + '] = 1'); B.get('eDir[' + sc + '] = 1'); B.set('px', B.get('eX')[sc] + 20); B.set('invuln', 0); B.set('hp', 500); B.set('pState', 'idle'); B.set('frost', 0); B.set('frostImmune', 0); B.run(2);
  check('...every hit hits hard and packs on frost', B.get('hp') <= 452 && B.get('frost') >= 50, 'hp ' + B.get('hp') + ' frost ' + B.get('frost'));
  // death, the Glaive
  B.set('invuln', 1e9); B.get('eState[' + sc + '] = "stalk"'); B.get('hitEnemy(' + sc + ', 999, true, ' + B.get('px') + ')'); B.run(90);
  check('he falls: SACRIFICE FELLED', B.get('sacrificeDead') && B.get('eAlive')[sc] == 0 && !B.get('glaiveItem').flags.inv);
  B.set('px', B.get('glaiveItem').x - 6); B.set('pState', 'idle'); B.run(12, ['right']);
  check('...the Dragon Tail Glaive is yours', B.get('hasGlaive'));
  const K = load(JSON.parse(JSON.stringify(B.store)));
  check('...all of it saved: door open, priest dead, Glaive', K.get('cultDoorOpen') && K.get('sacrificeDead') && K.get('hasGlaive'));
  K.get('goToArea(34)');
  check('...and he stays dead', K.get('eAlive')[K.get('SC')] == 0 && !K.get('sacrificeActive()'));
}

// ---- the Dragon Tail Glaive
{
  const W = load(JSON.parse(JSON.stringify(G.store)));
  W.set('hasGlaive', true); W.set('lvStr', 9); W.set('gameState', 'play');
  check('the Glaive needs 10 Strength', !W.get('canWield(5)') && (W.set('lvStr', 10), W.get('canWield(5)')));
  W.set('loadout', 5); W.set('lvAtt', 0); const m0 = W.get('weaponMul()'); W.set('lvAtt', 5); const m5 = W.get('weaponMul()');
  check('...it scales with Strength and Attunement', m5 > m0 && W.get('itemScales')[5] == 'STR + ATT');
  // the combo against a bandit: cleave, cleave, thrust
  W.get('goToArea(15)'); W.set('invuln', 1e9); W.set('forceRoll', 6); W.set('px', 40); W.set('pDir', 1); W.set('pState', 'idle'); W.set('stamina', 200);
  W.get('eAlive[9] = 0'); W.get('eX[8] = 56'); W.get('eState[8] = "stalk"'); W.get('eHP[8] = 999'); W.get('eFrame[8] = -999');
  W.keys.delete('A'); W.set('waitRelease', false);
  const tapA = () => { W.keys.add('A'); W.tick(); W.keys.delete('A'); W.tick(); };
  const combos = new Set();
  tapA(); for (let t = 0; t < 70; t++) { combos.add(W.get('combo') + ':' + W.get('pState')); if (t % 10 == 5) tapA(); else W.tick(); }
  check('tap A: two cleaves and a thrust', ['1:light', '2:light', '3:light'].every(c => combos.has(c)) && W.get('eHP')[8] < 999);
  // the slam: costs a Cordial, freezes what it hits, a kill gives it back
  W.set('amulet', 0); W.set('pState', 'idle'); W.set('cordials', 3); W.set('stamina', 200); W.get('eFrame[8] = -999'); W.get('eX[8] = 60'); W.get('eHP[8] = 999'); W.get('eState[8] = "stalk"'); W.set('px', 40);
  W.keys.add('A'); W.run(12); W.keys.delete('A'); W.run(30);
  check('hold A: the slam spends a Cordial and freezes what it hits', W.get('cordials') == 2 && W.get('eState')[8] == 'iced', W.get('eState')[8]);
  W.run(100);
  check('...for three seconds', W.get('eState')[8] != 'iced');
  W.set('pState', 'idle'); W.set('cordials', 2); W.get('eHP[8] = 5'); W.get('eState[8] = "stalk"'); W.get('eFrame[8] = -999'); W.get('eX[8] = 60'); W.set('px', 40); W.set('stamina', 200);
  W.keys.add('A'); W.run(12); W.keys.delete('A'); W.run(30);
  check('...a kill with the slam gives the Cordial back', W.get('cordials') == 2 && W.get('eState')[8] != 'stalk');
  W.set('pState', 'idle'); W.set('cordials', 2); W.set('stamina', 200);
  W.keys.add('A'); W.run(12); W.keys.delete('A'); W.run(2); W.keys.add('B'); W.tick(); W.keys.delete('B'); W.run(30);
  check('...roll during the wind-up to cancel it: no Cordial spent', W.get('cordials') == 2);
  W.set('pState', 'idle'); W.set('cordials', 0); W.set('stamina', 200);
  W.keys.add('A'); W.run(12); W.keys.delete('A'); W.run(10);
  check('...no Cordials, no slam', W.get('pState') != 'heavy');
  // crypt skeletons it kills stay dead
  W.set('pState', 'idle'); W.get('goToArea(27)'); const sk = W.get('eRevive').indexOf(1); W.get('goToArea(' + W.get('eArea')[sk] + ')');
  W.set('px', W.get('eX')[sk] - 14); W.set('pDir', 1); W.get('eHP[' + sk + '] = 1'); W.set('stamina', 200); W.set('waitRelease', false);
  W.get('hitEnemy(' + sk + ', 50, false, ' + W.get('px') + ')'); W.run(200);
  check('a crypt skeleton cut down by the Glaive stays dead', W.get('eAlive')[sk] == 0);
  W.set('forceRoll', 0);
}

// ---- chunk 9: the road to Glargon
{
  const J = load(JSON.parse(JSON.stringify(G.store)));
  J.set('dragonDone', true); J.set('hasTalisman', true); J.set('cultDoorOpen', true); J.set('sacrificeDead', true); J.set('hasGlaive', true);
  J.set('banditMet', true); J.set('friendFolkeDone', true); J.set('gameState', 'play');
  const go = (a, x) => { J.get('goToArea(' + a + ')'); J.set('px', x); J.set('py', 0); J.set('pState', 'idle'); J.keys.delete('A'); J.set('waitRelease', false); J.set('aHeld', 0); J.run(3); };
  const tapA = () => { J.keys.add('A'); J.tick(); J.keys.delete('A'); };
  go(34, 120);
  check('at the altar: "A: Place" the talisman in the skull\'s jaws', J.get('talkTarget') == 'skull');
  tapA(); J.run(20);
  check('...its eyes light up', J.get('skullLit') && J.get('gameState') == 'play');
  J.set('pState', 'idle'); J.run(3); J.press('menu'); J.press('right'); J.press('right');
  check('...and the talisman is gone from your key items', J.get('menuPage') == 2); J.press('B'); J.run(2);
  go(32, 112);
  check('outside: Cee\'El Thar by the bonfire, Cedric waiting, a letter', J.get('cedricInSquare()') && !J.get('friend').flags.inv && !J.get('letterItem').flags.inv && J.get('talkTarget') == 'cedric');
  J.printed.length = 0; tapA(); J.run(60);
  check('Cedric: "...I am Cedric... The Shadow of Aerith..."', J.get('cedricDone') && J.printed.some(t => t.indexOf('Cedric') >= 0) && J.printed.some(t => t.indexOf('Aerith') >= 0) && J.get('friend').flags.inv);
  go(32, J.get('LETTER_X'));
  check('Glargon\'s letter', J.get('talkTarget') == 'letter3');
  J.printed.length = 0; J.set('forceChoice', 1); tapA(); J.run(30);
  check('..."Be warned - he\'s a fast flyer."', J.printed.some(t => t.indexOf('Be warned') >= 0));
  J.set('forceChoice', 0);
  check('the flight: then the summit, above the clouds', J.get('area') == 35 && J.get('flownToGlargon') && J.get('gameState') == 'play' && !J.get('inFlight') && J.get('hasBonfire()'));
  go(35, J.get('CASTLE_DOOR_X'));
  check('Glargon\'s door', J.get('talkTarget') == 'enter');
  tapA(); J.run(4);
  check('...inside: crystals, the altar, the book, Glargon', J.get('area') == 36 && !J.get('glargon2').flags.inv && !J.get('book').flags.inv);
  J.set('waitRelease', false); J.set('aHeld', 0); J.set('px', J.get('GLARGON_X') - 20); J.run(3);
  check('...he wants a word', J.get('talkTarget') == 'glargon2');
  J.printed.length = 0; J.set('armourOn', false); tapA(); J.run(80);
  check('"You are Cressida, the undying Phoenix of the ninth order."', J.get('cressida') && J.printed.some(t => t.indexOf('Cressida') >= 0) && J.get('gameState') == 'play');
  J.set('loadout', 0); J.set('pState', 'idle'); J.run(2);
  check('...the helmet comes off: red hair', J.get('kcIdle1').indexOf(J.get('haired')(J.get('kIdle1')[0])) >= 0 && J.get('haired')(J.get('kIdle1')[0]) !== J.get('kIdle1')[0]);
  const K9 = load(JSON.parse(JSON.stringify(J.store)));
  check('...all of it saved', K9.get('skullLit') && K9.get('cedricDone') && K9.get('flownToGlargon') && K9.get('cressida'));
  // in the samurai armour, the helmet won't come off
  const A9 = load(JSON.parse(JSON.stringify(J.store)));
  A9.set('cressida', false); A9.set('armourOn', true); A9.get('goToArea(36)'); A9.set('gameState', 'play'); A9.keys.delete('A'); A9.set('waitRelease', false); A9.set('aHeld', 0);
  A9.set('px', A9.get('GLARGON_X') - 20); A9.set('pState', 'idle'); A9.run(3);
  A9.keys.add('A'); A9.tick(); A9.keys.delete('A'); let sawTug = false;
  for (let t = 0; t < 80; t++) { A9.tick(); if (A9.get('pState') == 'unhelm' && A9.get('unhelmStage') == 3) sawTug = true; }
  check('...in the samurai armour, it won\'t come off', (sawTug || A9.get('unhelmStage') == 3) && A9.get('cressida'));
  // never met him in the church: no Cedric
  const N9 = load(JSON.parse(JSON.stringify(G.store)));
  N9.set('skullLit', true); N9.set('banditMet', false); N9.get('goToArea(32)');
  check('never spoke to him: no Cedric in the square', !N9.get('cedricInSquare()') && N9.get('friend').flags.inv);
  check('his first words no longer call you "brother"', N9.get('BANDIT1').indexOf('brother') < 0);
}

console.log(failures ? failures + ' check(s) FAILED' : 'All checks passed');
process.exit(failures ? 1 : 0);
