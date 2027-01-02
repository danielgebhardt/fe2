/** What a newcomer needs to know, told once, when it first matters. Kept for all games together, so nobody is told twice. */
import { leadName } from '../story/lead.ts';
import type { App } from '../game/app.ts';
import { KEY } from '../name.ts';
import { settings } from '../game/settings.ts';
import { kindIcon, sign } from '../art/icons.ts';
import { button, el, hide, quotes, show, type Kid } from './dom.ts';
import { sfx } from '../audio/sfx.ts';
import { LAMP, THIEF } from '../rules/dark.ts';
import { meeting } from '../rules/names.ts';
import { BATTLES } from '../story/battles.ts';
import { COUNT, list } from '../rules/words.ts';
import type { Battle } from '../rules/types.ts';

const swatch = (c: string, t: string) => el('span', 'swatch', el('i', c), t);
export const wheel = (...k: [string, string, string][]) => k.map(([a, say, b]) => el('p', 'wheel', kindIcon(a), say, kindIcon(b)));
/** `text` gets the battle it is told in, so that its numbers are the ones that count there; in Help there is none */
export const LESSONS: Record<string, { sign: string; title: string; text: (b?: Battle) => Kid[] }> = {
  sight: {
    sign: 'danger',
    title: 'In the smoke',
    text: () => [
      el(
        'p',
        {},
        'In the smoke nobody can see who is who. Whoever of yours ends your turn in it goes for the nearest outline, and that may be somebody of your other group.',
      ),
      el(
        'p',
        {},
        'The lines on the map show who will strike whom if the turn ended now. The numbers say in which order. A red line means that one of yours strikes one of yours.',
      ),
      el('p', {}, 'End your turn beside a burning stack to put it out. Its smoke is gone after the next turn.'),
    ],
  },
  join: {
    sign: 'door',
    title: 'Plates and gates',
    text: () => [
      el(
        'p',
        {},
        'Each plate holds up the gate with the same number, but only while one of yours stands on it. When they step off, the gate comes down again.',
      ),
      el('p', {}, 'The gate moves as soon as somebody has had their turn on the plate, so the others can walk through in the same turn.'),
      el('p', {}, 'A gate never comes down on anybody who stands under it. Foes stay behind a closed gate until you open it.'),
    ],
  },
  keep: {
    sign: 'bell',
    title: 'Carriers',
    text: () => [
      el('p', {}, 'Carriers pick Milo up as soon as they stand beside him. Tap Milo to see in pink where they can get at him in their next turn.'),
      el('p', {}, 'With Milo over the shoulder a carrier walks only three tiles a turn. Strike the carrier down, and Milo is free.'),
      el('p', {}, 'If Milo rings the bell, help comes a turn sooner, but so does the next group of foes.'),
    ],
  },
  ferry: {
    sign: 'rescue',
    title: 'Fetching people',
    text: () => [
      el('p', {}, 'Tiles with blue corners go under when this turn ends. Only the rock at the bottom of the map stays.'),
      el('p', {}, 'Whoever has had one of yours beside them when your turn ends walks to the rock by themselves, two tiles a turn.'),
      el('p', {}, 'You are faster: pick somebody up and set them down again in the same turn, and the next of yours can take them from there.'),
    ],
  },
  clear: {
    sign: 'people',
    title: 'Rules of their own',
    text: () => [
      el('p', {}, 'Each of these five has one rule that nobody else has. Tap somebody to read theirs under their name.'),
      el('p', {}, 'Two more things to see: the shield beside some people is full while the next attack on them does half, and empty once that is used up.'),
      el('p', {}, 'A foe without a health bar isn’t hurt yet. That is what Petra looks for.'),
    ],
  },
  swap: {
    sign: 'swap',
    title: 'Swapping places',
    text: () => [
      el('p', {}, 'Ines walks up to a friend, and the two trade places. Then she can still attack or help from there, but not walk on.'),
      el('p', {}, 'The friend loses nothing by it: whoever hasn’t had their turn yet still has all of it.'),
      el('p', {}, 'Until she attacks, helps or waits, Back undoes it.'),
    ],
  },
  rope: {
    sign: 'support',
    title: 'The rope',
    text: () => [
      el('p', {}, 'The rope pulls somebody who is two or three tiles away in a straight line right beside you, over water too. Nobody may stand in between.'),
      el('p', {}, 'Everybody the rope reaches stands on a gold tile. Tap anybody else to read why it doesn’t reach them.'),
      el('p', {}, 'Whoever is pulled can still act this turn. The one who pulls has had their turn.'),
    ],
  },
  move: {
    sign: 'visit',
    title: 'Moving',
    text: () => [
      el('p', {}, 'Tap a blue tile to walk there. You can always go back, as long as nothing has been done yet.'),
      el('p', 'keysof', swatch('blue', 'can walk here'), swatch('red', 'can attack here')),
      el('p', {}, 'Tap a foe on a red tile to walk up and attack right away.'),
    ],
  },
  odds: {
    sign: 'attack',
    title: 'Before a fight',
    text: () => [
      el(
        'p',
        {},
        el('b', {}, 'Damage'),
        ' is what one blow takes away. ',
        el('b', {}, 'Hit'),
        ' says how likely it lands: from 50 up it is even likelier than the number says, and below 50 it is less likely. ',
        el('b', {}, 'Crit'),
        ' is the chance that it does three times as much.',
      ),
      el('p', {}, 'Whoever is faster by 4 or more strikes twice, shown as ×2. Nothing is final until you tap the big button.'),
    ],
  },
  wheel: {
    sign: 'fight',
    title: 'Which weapon wins',
    text: () => [
      ...wheel(['sword', 'beats', 'axe'], ['axe', 'beats', 'lance'], ['lance', 'beats', 'sword']),
      el('p', {}, "The better weapon hits more often and a little harder. A green arrow in the forecast means that it's yours."),
    ],
  },
  stored: {
    sign: 'support',
    title: 'Level 20',
    text: () => [
      el('p', {}, `Level 20 is as far as anybody gets in the same class. A Knight's Crest helps nearly everybody else then, but not ${leadName()}.`),
      el('p', {}, `What ${leadName()} learns from now on is saved up and counts later. The page about ${leadName()} shows how much it is.`),
    ],
  },
  spots: {
    sign: 'attack',
    title: 'Attacking from somewhere else',
    text: () => [
      el('p', {}, 'While you look at a forecast, tap another blue tile to attack from there. The forecast changes with it.'),
      el(
        'p',
        {},
        'Tap another weapon to try that one. If it needs a different distance, your fighter walks there first. Nothing is final before you tap Attack.',
      ),
    ],
  },
  danger: {
    sign: 'danger',
    title: 'Danger',
    text: () => [
      el('p', {}, 'The Danger button at the top marks every tile the foes can reach on their next turn. It stays on until you tap it again.'),
      el('p', 'keysof', swatch('blue', 'safe to walk'), swatch('both', 'can walk, but foes reach it')),
      el('p', {}, 'Tap a single foe to see only where that one can go.'),
      el(
        'p',
        {},
        'After a step, the line at the bottom says how many foes can hit that tile and the most damage they could do together. That is how things stand now: a foe you bring down from there can make room for another one. Tap that line to see who they are.',
      ),
    ],
  },
  ground: {
    sign: 'visit',
    title: 'Good ground',
    text: () => [
      el('p', {}, 'People in a forest are harder to hit. A fort protects even better, and it heals whoever starts a turn there.'),
      el('p', {}, 'Tap an empty tile to see what it does.'),
    ],
  },
  rescue: {
    sign: 'rescue',
    title: 'Rescuing',
    text: () => [
      el('p', {}, 'Somebody strong can pick up a lighter friend and carry them out of danger.'),
      el('p', {}, 'Nobody can hurt the friend on the way, but the carrier is slower and clumsier until they set them down.'),
    ],
  },
  wear: {
    sign: 'attack',
    title: 'Weapons wear out',
    text: () => [
      el('p', {}, 'The small number beside a weapon says how many more blows it lasts.'),
      el('p', {}, 'Buy a new one in time, or carry a second. Shops wait on the map between the battles, and some battlefields have one, too.'),
    ],
  },
  leave: {
    sign: 'escape',
    title: 'Everybody has to get away',
    text: () => [
      el('p', {}, `Bring ${leadName()} to a tile with gold corners and choose Leave. The goal says how far everybody else has to get.`),
      el('p', {}, 'Others can leave by those tiles, too. Whoever has left is safe.'),
    ],
  },
  bring: {
    sign: 'escape',
    title: 'People who go by themselves',
    text: () => [
      el('p', {}, 'Your allies move after the foes do. They stop when a foe is within three tiles of their way, so clear the road ahead of them.'),
      el('p', {}, 'Hold a finger on one of them to see how it is doing.'),
    ],
  },
  tide: {
    sign: 'visit',
    title: 'The tide',
    text: () => [
      el('p', {}, 'The line at the top of the screen says how long the sea stays out. Tiles with blue corners change when the next turn begins.'),
      el('p', {}, 'Whoever stands on wet sand when the water comes back is carried to the nearest dry ground, and loses 5 health.'),
    ],
  },
  planks: {
    sign: 'visit',
    title: 'Planks that come and go',
    text: () => [
      el(
        'p',
        {},
        'The line at the top of the screen says how long the planks stay where they are. Blue corners show which go next, and where new ones will lie.',
      ),
      el('p', {}, 'Whoever still stands on a plank that is taken in gets wet, loses 5 health, and climbs out on the nearest boat.'),
    ],
  },
  meet: {
    sign: 'talk',
    title: 'People who look for each other',
    text: (b) => [
      el('p', {}, 'A thread leads from everybody who has come to the one they have come for. Hold a finger on one of them, and their thread shines.'),
      el('p', {}, 'They walk there by themselves, and as soon as they stand side by side, both of them are safe. Keep the others away from them.'),
      el('p', {}, 'You can pick one of them up with Rescue and set them down beside the one they are looking for. That is a lot faster.'),
      el('p', {}, meets(b)),
    ],
  },
  wake: {
    sign: 'talk',
    title: 'Those who stand still',
    text: () => [
      el(
        'p',
        {},
        'Walk up to somebody with a knot over their head and choose Call. A friend they have talked to on the way needs one call. Anybody else needs two.',
      ),
      el('p', {}, 'Whoever is awake can act from the next turn on, and call others, too.'),
      el('p', {}, 'The foes have only come for Osric. If he falls, the battle is lost. Somebody can carry him.'),
    ],
  },
  cold: {
    sign: 'danger',
    title: 'The cold',
    text: () => [
      el(
        'p',
        {},
        'Whoever stands on the same tile for more than two turns begins to freeze, and it gets worse with every turn. A flake over their head warns you.',
      ),
      el('p', {}, 'A step to another tile is enough. Nobody freezes within two tiles of a fire, and whoever stands beside a bowl can light it.'),
    ],
  },
  corners: {
    sign: 'seize',
    title: 'Four corners',
    text: () => [
      el('p', {}, `Somebody of yours has to stand on each of the four gold corners at the same time. Then ${leadName()} can pull the loose end in the middle.`),
      el('p', {}, 'Pink tiles show how far the word at each corner reaches. Pick somebody, and only the tiles that are a danger to them stay pink.'),
      el('p', {}, 'The words get up again two turns after they have fallen. They stay down as long as somebody holds their corner.'),
    ],
  },
  snuffs: {
    sign: 'light',
    title: 'Somebody puts out the lamps',
    text: (b) => [
      el('p', {}, `${sees(b)} A lamp lights everything within ${COUNT[LAMP]} tiles of it. Foes in the dark are there, even if nobody can see them.`),
      el(
        'p',
        {},
        'At the start of each enemy turn a lamp goes out: the one closest to you, with the blue corners. Whoever stands beside it can light it again.',
      ),
      el('p', {}, 'It ends when the one who does it falls.'),
    ],
  },
  shield: {
    sign: 'wait',
    title: 'Somebody who takes the blows for others',
    text: () => [
      el('p', {}, 'Whoever stands right beside him wears a small shield, and every blow against them does only half the damage. The forecast knows about it.'),
      el('p', {}, `He walks toward ${leadName()}, and nobody else interests him.`),
    ],
  },
  crates: {
    sign: 'rescue',
    title: 'Out of the fire',
    text: () => [
      el('p', {}, 'Stand beside a crate and choose Rescue to pick it up. Then carry it to the gold tiles in the south and set it down on one of them.'),
      el('p', {}, "Whoever carries something is slow, and doesn't fight well. Somebody else can take the crate from them if they set it down on the way."),
      el('p', {}, 'Tiles with blue corners burn when the next turn begins, and so does a crate that stands there.'),
    ],
  },
  gate: {
    sign: 'door',
    title: 'A gate that moves',
    text: () => [
      el('p', {}, 'The line at the top of the screen says how long the gate stays as it is. Tiles with blue corners change when the next turn begins.'),
      el('p', {}, "It won't come down on somebody who stands in it."),
    ],
  },
  hunter: {
    sign: 'danger',
    title: "Someone who can't be stopped",
    text: () => [
      el('p', {}, 'No weapon does anything to him. Pink tiles always show how far he reaches on his next turn.'),
      el('p', {}, "He can't walk through people, though. Whoever stands in a narrow place makes him go around."),
    ],
  },
  names: {
    sign: 'danger',
    title: 'Whoever is named',
    text: () => [
      el('p', {}, 'At the start of each of your turns a name is read out. Foes who can reach that person go for them, whoever else stands closer.'),
      el(
        'p',
        {},
        "Don't count on it to the last blow, though: a foe who can't hurt that person, or who sees an easy victory beside them, may choose somebody else.",
      ),
      el('p', {}, 'The person wears a red mark over their head until the next name is read.'),
    ],
  },
  bars: {
    sign: 'wait',
    title: 'Barricades',
    text: () => [
      el('p', {}, 'Four barricades already stand. Tap one, and then a gold tile, to move it there before the battle begins.'),
      el('p', {}, 'Nobody can walk through a barricade, not even you. Foes need two blows to break one. Arrows and magic fly over it.'),
    ],
  },
  views: {
    sign: 'danger',
    title: 'Guards who watch',
    text: () => [
      el('p', {}, "Guards don't move as long as they see nobody. Pink tiles always show what they see. Walls, houses and thickets are in their way."),
      el('p', {}, 'If one of your people ends the turn on a pink tile, or a guard is hurt and still stands, all of them come.'),
    ],
  },
  dark: {
    sign: 'light',
    title: 'In the dark',
    text: (b) => [
      el('p', {}, `${sees(b)} Foes in the dark are there, but nobody can see them or aim at them.`),
      el('p', {}, 'Whoever stands beside a brazier can light it. A torch from the bag helps, too.'),
      el('p', {}, 'If somebody walks into a foe in the dark, the walk ends right there.'),
    ],
  },
  fog: {
    sign: 'light',
    title: 'Mist',
    text: () => [
      el('p', {}, 'Your people only see a few tiles far, and thieves a little farther. Foes in the mist are there, but nobody can see them or aim at them.'),
      el('p', {}, 'A torch from the bag helps for five turns. If somebody walks into a foe in the mist, the walk ends right there.'),
    ],
  },
  column: {
    sign: 'danger',
    title: 'The column',
    text: () => [
      el(
        'p',
        {},
        "These soldiers walk in their sleep. They take two steps west on every enemy turn, and they can't lift an arm. They go around whoever stands in the way, or they stop.",
      ),
      el(
        'p',
        {},
        'Nobody can walk through them, so look for the gaps. If you strike somebody right beside sleepers, the noise wakes them, and then they fight.',
      ),
      el('p', {}, 'How many were struck down stands under the goal. Somebody will want to know.'),
    ],
  },
  gloom: {
    sign: 'danger',
    title: 'Whoever stands in the dark',
    text: () => [
      el('p', {}, 'Pink tiles show where the hexer strikes. Everybody who is still there when your turn ends loses 6 health, but never the last of it.'),
      el('p', {}, 'She can only do that to people who stand in the dark. Tiles near a fire are safe.'),
    ],
  },
  levers: {
    sign: 'lever',
    title: 'Wheels',
    text: () => [
      el('p', {}, 'Whoever stands beside a wheel can turn it, and a part of the ground changes. Tap a wheel to see which part: those tiles get blue corners.'),
      el('p', {}, 'Turn it again, and everything is as it was before.'),
    ],
  },
  banks: {
    sign: 'wait',
    title: 'Two banks',
    text: () => [
      el('p', {}, 'The river is between you, and nobody on foot gets across before the ford in the east.'),
      el(
        'p',
        {},
        'You decide who stands on which bank. Each side should be able to look after itself for a while: somebody sturdy, and somebody who can heal.',
      ),
    ],
  },
  gates: {
    sign: 'lever',
    title: 'Gates and levers',
    text: () => [
      el(
        'p',
        {},
        'Each lever opens a gate on the other bank. Whoever stands beside one can turn it. Tap a lever to see which gate it moves: that tile gets blue corners.',
      ),
      el('p', {}, "Don't turn it twice, or the gate comes down again."),
    ],
  },
  scent: {
    sign: 'danger',
    title: 'The dogs have found a trail',
    text: () => [
      el(
        'p',
        {},
        "The dogs follow blood. Foes go for whoever has lost the largest part of their health, as soon as a quarter of it is gone. Only a foe who can't hurt that person, or who sees an easy victory beside them, may choose somebody else.",
      ),
      el('p', {}, 'That person wears a red mark. Heal them or carry them, and the mark goes to somebody else, or to nobody.'),
      el('p', {}, 'It counts how things stand when your turn ends.'),
    ],
  },
  paper: {
    sign: 'wait',
    title: 'Whoever holds the contract',
    text: () => [
      el('p', {}, 'Only the one with the bright page over their head has to be beaten. That wins one page of three, and the rest is thrown to somebody else.'),
      el(
        'p',
        {},
        'It always goes to whoever stands farthest from all of you, also at the start of each of your turns. A small, dark page shows who that would be right now.',
      ),
      el('p', {}, 'So move your people first, look where it would go, and be there.'),
    ],
  },
  pipe: {
    sign: 'play',
    title: 'One more time',
    text: () => [
      el('p', {}, "A piper doesn't fight. Walk up beside somebody who has already finished and choose Play, and they can walk and act once more this turn."),
      el('p', {}, 'Keep the piper behind the others. A pipe stops nothing.'),
    ],
  },
  rising: {
    sign: 'escape',
    title: 'The water rises',
    text: () => [
      el('p', {}, 'Tiles with blue corners will be under water when the next turn begins. Whoever stands there is washed onto dry ground and loses 5 health.'),
      el('p', {}, `Bring ${leadName()} to a tile with gold corners and choose Leave. Everybody else gets out at the same time.`),
    ],
  },
  bells: {
    sign: 'bell',
    title: 'Bells',
    text: () => [
      el(
        'p',
        {},
        'Every second turn each bell that still rings calls more foes, up to four times. Red corners show where they will come from, and the goal says how many calls are left.',
      ),
      el('p', {}, 'Bring anybody to a bell tower and choose Silence it. Whoever stands in the tower has to be beaten first. Any order will do.'),
    ],
  },
  boats: {
    sign: 'moor',
    title: 'Barges on the river',
    text: () => [
      el('p', {}, 'The barges drift south at the end of every turn, with everybody aboard. Tiles with blue corners show where they will be.'),
      el('p', {}, 'People can step across from a landing or a bank. Bring somebody to the red tiller and choose Stop the barge.'),
      el('p', {}, 'A barge that has been stopped blocks the river for whatever comes behind it.'),
    ],
  },
  pays: {
    sign: 'danger',
    title: 'Paid on the spot',
    text: () => [
      el(
        'p',
        {},
        'He throws money to his people. Every foe with a gold coin beside them acts twice on the next enemy turn. They have to stand near him for that.',
      ),
      el('p', {}, 'He can only do it as long as he has his purse. A thief who is fast enough can take it from him.'),
    ],
  },
  moot: {
    sign: 'talk',
    title: 'Winning people over',
    text: () => [
      el('p', {}, 'Walk up to a lord and choose Persuade. Two good words are enough, and the spots over their head show how many there have been.'),
      el(
        'p',
        {},
        'Everybody can talk to each lord once. If the right person does it, one word is enough. A lord who gets hurt by the others thinks about it, too.',
      ),
      el('p', {}, `Three lords have to be with you. Then bring ${leadName()} to the stone in the middle.`),
    ],
  },
  winch: {
    sign: 'lever',
    title: 'The winch',
    text: () => [
      el('p', {}, 'Anybody who stands on a gold tile when your turn ends turns the winch by one. With two people it goes twice as fast.'),
      el('p', {}, 'A foe on one of those tiles turns it back instead.'),
    ],
  },
  herd: {
    sign: 'escape',
    title: 'Riders who run',
    text: () => [
      el('p', {}, "They don't want to fight, they want to be gone. Each of them rides for the edge of the map on every enemy turn."),
      el('p', {}, 'Whoever stands in the way makes them go around. Hold a finger on a rider to see how far that one gets.'),
    ],
  },
  house: {
    sign: 'talk',
    title: 'People of the house',
    text: () => [
      el('p', {}, 'People with a small house over their head only do as they are told. When they strike, none of you strikes back.'),
      el('p', {}, 'Anybody of their family can walk up to them and choose Send home. The goal says how many may be hurt.'),
    ],
  },
  life: {
    sign: 'wait',
    title: 'Somebody to protect',
    text: () => [
      el('p', {}, "The person with a shield over their head won't move and can't be carried. If that person falls, the battle is lost."),
      el(
        'p',
        {},
        'Foes with a red ring over their head, and their leader, have only come for them. The men also strike whoever stands in their way, but their leader strikes at nobody else and pays no attention to you. The others leave that person alone and go for you. Stand in the way, or beside the chair.',
      ),
    ],
  },
  halt: {
    sign: 'danger',
    title: "Somebody who won't stop, and won't touch you",
    text: () => [
      el(
        'p',
        {},
        "No weapon does anything to her. She walks after those who run, and pink tiles always show how far she reaches. She doesn't strike at your people.",
      ),
      el('p', {}, 'As long as somebody of yours stands within two tiles of her, she stays where she is.'),
    ],
  },
  save: {
    sign: 'visit',
    title: 'Houses that can burn',
    text: () => [
      el('p', {}, 'Some of the foes carry torches. They walk to the houses and burn them down, whoever stands around.'),
      el(
        'p',
        {},
        'A house you have visited is safe: the people inside know what to do then. Nobody can burn a house either while somebody stands in front of its door.',
      ),
    ],
  },
  orders: {
    sign: 'danger',
    title: 'Somebody gives orders',
    text: () => [
      el('p', {}, 'At the start of each of your turns their leader picks two of his people. They wear a gold coin, and they act twice when their turn comes.'),
      el('p', {}, 'It is always those who stand closest to you. Beat them first, or stay out of their reach. It ends when the leader falls.'),
    ],
  },
  logs: {
    sign: 'lever',
    title: 'Things that roll',
    text: () => [
      el('p', {}, 'Whoever stands beside a pile of logs can let it go. It rolls down the hill in a straight line and strikes everybody on its way.'),
      el('p', {}, "Tiles with blue corners show the way it takes. It doesn't ask whose side somebody is on, so look twice."),
    ],
  },
  dives: {
    sign: 'danger',
    title: 'Here, and then there',
    text: () => [
      el('p', {}, 'She dives when the others have finished and comes up somewhere else. A tile with blue corners shows where that will be.'),
      el(
        'p',
        {},
        'So be there before she is, but stand beside that tile and not on it: if somebody is in her way, she takes the nearest other place, and the corners show that one.',
      ),
    ],
  },
  wing: {
    sign: 'talk',
    title: 'Riders and wyverns',
    text: () => [
      el('p', {}, 'The riders with a small house over their head belong to the old wing. They have sworn. Nobody has asked their wyverns.'),
      el('p', {}, 'A rider who flies can come up beside one of them and choose Whistle. Then the wyvern goes home and takes the rider along.'),
      el('p', {}, 'None of you strikes back at them. The goal says how many may be struck down.'),
    ],
  },
  clever: {
    sign: 'fight',
    title: 'Somebody who knows how to answer',
    text: () => [
      el('p', {}, 'He carries more than one weapon, and he always answers with the one that beats yours. The forecast shows which one it will be.'),
      el('p', {}, 'Look at what he carries, and find something he has no answer to.'),
    ],
  },
  notch: {
    sign: 'fight',
    title: 'Leaders with a notch',
    text: () => [
      el(
        'p',
        {},
        'From now on the health bar of some leaders has a notch in it, or two. No blow takes more than down to the next notch. The fight ends there, and the leader does something about it at once, each in a way of their own.',
      ),
      el('p', {}, 'The forecast tells you when a fight will end at a notch. A notch works only once, and healing never brings it back.'),
      el('p', {}, 'A big shield beside a leader means a raised guard: blows do half until their next turn begins.'),
    ],
  },
  steep: {
    sign: 'fight',
    title: 'It gets harder from here',
    text: () => [
      el(
        'p',
        {},
        'The first four chapters were there to learn from. From chapter 5 on there are more foes, they carry better weapons, and they come at you together.',
      ),
      el('p', {}, 'Before you set out, see that everybody has a good weapon and a Tonic. In a battle, look at the danger tiles and let the foes come to you.'),
      el(
        'p',
        {},
        'Side battles help as well: they bring experience, gold and good weapons. If a turn goes wrong, the menu in a battle takes you back to the start of that turn.',
      ),
    ],
  },
  friends: {
    sign: 'talk',
    title: 'Friends',
    text: () => [
      el('p', {}, 'People who end their turns side by side grow close. When a talk is ready, you find it under Friends.'),
      el('p', {}, 'Friends who stay within three tiles of each other fight better.'),
    ],
  },
};
/** how far everybody sees in the dark, with the numbers of this battle */
const sees = (b?: Battle) => {
  const n = (b && BATTLES[b.id]?.dark?.sight) ?? 4;
  return `Your people see ${COUNT[n]} tiles far here, and thieves see ${COUNT[n + THIEF]}.`;
};
/** what has to be done in all, and by when */
const meets = (b?: Battle) => {
  const m = b && meeting(b);
  return m
    ? `At least ${COUNT[m.need]} have to find each other before turn ${m.turns} is over, and ${list(m.must.map((p) => p.of.name))} have to be among them. The top of the screen shows how it stands, with a mark for each of these.`
    : 'The top of the screen shows how many have to find each other, who has to be among them, and how many turns there are.';
};
const k = `${KEY}.taught.v1`;
let told = new Set<string>();
try {
  told = new Set(JSON.parse(localStorage.getItem(k) ?? '[]') as string[]);
} catch {
  /* everything is new */
}
const read = new Set(told);
/** forget it all, so that it's told again */
export const again = () => {
  told.clear();
  read.clear();
  try {
    localStorage.removeItem(k);
  } catch {
    /* as it is */
  }
};
/** has come up already */
export const known = (id: string) => told.has(id);
export const untold = (id: string) => settings.lessons && !told.has(id);
export function teach(app: App, id: string, /** the battle its numbers come from; `null` = told outside of one */ b: Battle | null): Promise<void> {
  if (!untold(id)) return Promise.resolve();
  told.add(id);
  const L = LESSONS[id]!;
  sfx('open');
  app.wake();
  return new Promise((r) => {
    const veil = show(app.ui, el('div', `veil low${id === 'odds' || id === 'wheel' ? ' high' : ''}`)),
      end = () => {
        // it only counts once it has been closed: whoever leaves the game before that sees it again
        read.add(id);
        try {
          localStorage.setItem(k, JSON.stringify([...read]));
        } catch {
          /* told again next time */
        }
        hide(veil);
        r();
      };
    veil.append(
      el(
        'div',
        'ask lesson',
        el('h3', {}, sign(L.sign), L.title),
        ...L.text(b ?? undefined),
        el('div', 'keys', button('Got it', end, { class: 'main', id: 'got' })),
      ),
    );
    for (const p of veil.querySelectorAll('p')) for (const n of p.childNodes) if (n.nodeType === 3) n.textContent = quotes(n.textContent ?? '');
  });
}
