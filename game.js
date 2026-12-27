"use strict";
const $=s=>document.querySelector(s);
const rnd=n=>Math.floor(Math.random()*n),d6=()=>rnd(6)+1,pick=a=>a[rnd(a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const KEY='longroad_v1';
let S=null,atHub=false,panelOpen=false,bookOpen=false;

/* ---------- DATA ---------- */
const SKN={battle:'Arms',stealth:'Stealth',lore:'Lore',heal:'Healing',travel:'Wayfaring',speech:'Speech'};
const ANC={
 man:{n:'Man',hp:20,mor:20,sk:{},rep:{bree:2},d:'One of the Velun, the latecomers. By the time that they woke everything had been shared out, and they got a little of all of it. You have about seventy years, so you learn quickly.',perk:'Quick to learn: 10% more experience from every fight and errand.'},
 elf:{n:'Elf',hp:18,mor:22,sk:{},rep:{elves:2},d:'One of the Aidari, the people of the echo. Somebody called out, and they answered. You were born with the first line of a song, and you find the rest of it by living.',perk:'Keen-eyed: 5% more chance of a critical hit.'},
 dwarf:{n:'Dwarf',hp:23,mor:18,sk:{},rep:{dwarves:2},d:'One of the Rankun, the people of the hands. The best thing that you make in a year has to be given away before the year is out, and you may not say how long it took you.',perk:'Stone-hard: you take 10% less damage from every blow.'},
 hobbit:{n:'Halfling',hp:17,mor:24,sk:{},rep:{shire:2,bree:1},d:'One of the Duonai, the people of the bread. Nobody goes away hungry from your door. Yours are the only people who have ever beaten him, and they do not care to be thanked for it.',perk:'Small and sure: enemies notice you later.'}
};
const CALL={
 captain:{n:'Captain',hp:3,heavy:1,wpn:'sword',banner:1,arm:2,inv:{'w:great':1},sk:{},rep:{bree:1},basic:'melee',d:'A leader of people, who rallies the weary and calls friends to the fight. You borrow from Garban, who gave his honour, and you say thank you to him.',gear:'Wears heavy armour · one-handed weapon with banner or light shield, or a two-handed weapon'},
 ranger:{n:'Ranger',hp:1,wpn:'shortsword',dual:1,arm:1,inv:{},sk:{},rep:{rangers:1},basic:'bow',d:'A hunter of the wild who kills from far off with the bow, and fights with two blades when foes come close. You borrow from Budra, who gave her watch.',gear:'Wears medium armour · bow for ranged attacks, two one-handed weapons up close'},
 guardian:{n:'Guardian',hp:5,heavy:1,wpn:'sword',shield:1,arm:2,inv:{'w:great':1},sk:{},rep:{},basic:'melee',d:'A shield for others: in heavy armour, hard to kill, and the one whom the enemy has to deal with first. You borrow from Akmenar, who gave his bones.',gear:'Wears heavy armour · one-handed weapon and shield, or a two-handed weapon'},
 loremaster:{n:'Lore-master',hp:0,wpn:'staff',arm:1,inv:{book:1},sk:{},rep:{elves:1},basic:'melee',d:'A keeper of old knowledge who has the use of fire, frost and light, and the friendship of beasts. All of it was given, and you have the names of the givers in your book.',gear:'Wears light armour · staff and sword · carries a book of lore (+2 Will)'},
 minstrel:{n:'Minstrel',hp:1,wpn:'shortsword',arm:1,inv:{},sk:{},rep:{shire:1},basic:'lute',d:'A singer against the dark, whose songs hurt foes from far off and mend the singer, and who takes up sword and shield when the foe comes close. You borrow from Giesma, who gave her song.',gear:'Wears light armour · lute for ranged songs, one-handed sword and light shield up close'},
 burglar:{n:'Burglar',hp:1,wpn:'dagger',dual:1,arm:1,inv:{},sk:{},rep:{},basic:'melee',d:'A thief and a trickster, who hides at will, strikes from the shadows with poisoned blades, and throws knives at whatever stands off. You borrow from Naktara, who gave her darkness. You do mean to give it back.',gear:'Wears medium armour · two one-handed weapons, and knives thrown at foes out of reach · a master key (+5% luck with what drops)'},
 runekeeper:{n:'Runekeeper',hp:1,wpn:'runes',arm:1,inv:{},sk:{},rep:{dwarves:1},basic:'rune',d:'A keeper of the old runes with two small stones, one in each hand. You speak to them, and there is lightning and fire, and words that mend, and stones set in the ground that heal or burn. You borrow from Ugnar and Vasara, and never from both in one breath.',gear:'Wears light armour · two runestones, one in each hand · sets summoned runestones in the ground'},
 warden:{n:'Warden',hp:5,heavy:1,wpn:'spear',shield:1,arm:2,inv:{},sk:{},rep:{},basic:'melee',d:'A shield-bearer of the borders who holds the line with spear and great shield, and throws javelins at what comes on. You borrow from Zemir, who gave his footing.',gear:'Wears heavy armour · spear and tower shield · throws javelins'},
 champion:{n:'Champion',hp:3,heavy:1,wpn:'sword',arm:2,inv:{},sk:{},rep:{},basic:'melee',d:'A master of the thick of the fight, with no shield and no banner, only steel, swung harder and faster than anybody else can. Every blow stokes your Fervour, and Fervour spent makes the next one terrible. You borrow from Ugnar, and he was like that too.',gear:'Wears heavy armour · two one-handed weapons, or a two-handed weapon'}
};
const DUAL=c=>c==='ranger'||c==='burglar'||c==='champion';
const TRAIT={
 brooch:{n:'An old silver brooch',d:'Shaped like a rayed star, and worn smooth. Elves and wardens look twice at it, and warm to you sooner.'},
 tongues:{n:'A knack for languages',d:'You pick up speech as others pick up burrs. +1 Speech: traders give you better prices.'},
 knife:{n:'A chipped hunting knife',d:'Your grandfather’s. Ugly, and it has never once failed to fill a pot. Wild fruit restores more Health.'},
 pipe:{n:'A worn pipe and a pouch of leaf',d:'The best comfort the world has yet devised. A night at an inn heals you more.'},
 knee:{n:'A knee that knows the weather',d:'It aches before rain. You are warned of the coming weather before it turns.'},
 penny:{n:'A lucky penny',d:'Worn quite blank, with nothing on either side. It was your grandmother’s, and she would never say who gave it to her. Once each day, a blow that should have felled you does not.'},
 map:{n:'A much-folded map',d:'Copied from a copy. Somebody has ruled a straight line across it, very faintly, and rubbed it out again. You know the lie of the land from the first, and travel a tenth faster.'}
};
const WPN={knife:{n:'hunting knife',b:0},staff:{n:'ash staff',b:0,def:1},dagger:{n:'pair of daggers',b:1},bow:{n:'bow and long knife',b:1},shortsword:{n:'short sword',b:1},sword:{n:'sword',b:2},axe:{n:'dwarvish hand-axe',b:2},daxe:{n:'axe of Kujar steel',b:3},barrow:{n:'blade from the barrow',b:3},great:{n:'greatsword',b:3,two:1},wsword:{n:'Ford-steel sword',b:4},elfblade:{n:'Elven blade',b:5},dsword:{n:'dwarf-forged sword',b:6},kingsblade:{n:'King Nemir’s blade',b:8},gaxe:{n:'dwarvish great axe',b:4,two:1}};
const ARM=['travelling clothes','leather jerkin','ring-mail hauberk','dwarf-linked mail'];
const ITEMS={
 kingsfoil:{n:'Summerleaf',d:'A healing leaf. Vasara is supposed to have lain down on a patch of it. Use to mend hurts, even mid-fight.',use(){const h=Math.round(6*ST.healMul);S.hp=Math.min(S.hpMax,S.hp+h);note('You bruise the leaves and breathe their clean scent. The pain eases.');toast(`+${h*10} Health`,'good','heal')}},
 draught:{n:'Healer’s draught',d:'Bitter and strong.',use(){const h=Math.round(12*ST.healMul);S.hp=Math.min(S.hpMax,S.hp+h);note('It tastes of bark and regret, and it works.');toast(`+${h*10} Health`,'good','heal')}},
 pipeleaf:{n:'Hearthleaf',d:'A pouch of Southlinch leaf. The best comfort that the world has yet devised, after soup.',use(){S.hp=Math.min(S.hpMax,S.hp+3);advance(20);note('You smoke a quiet pipe and watch the smoke go where it pleases. The world seems a little less large.');toast('+30 Health','good','heal')}},
 torch:{n:'Torch',d:'Pitch-soaked. Needed in dark places.'},
 myrtle:{n:'Bog-myrtle',d:'Crushed on the skin, it keeps the midges off.'},
 pelt:{n:'Wolf pelt',d:'Worth a little at market.',val:4},
 trinket:{n:'Vagil-gear',d:'Crude iron and stolen silver, and one bootlace.',val:6},
 gold:{n:'White money',d:'A blank coin. There is nothing on it, on either side. A trader will give you something for it, and look puzzled afterwards.',val:30},
 leaf:{n:'Leaf of lore',d:'Notes on old things. A healer or pedlar will pay for it.',val:8},
 brooch:{n:'Silver brooch',d:'Your heirloom. You could sell it. You would not forgive yourself.',val:60},
 satchel:{n:'Post-satchel',d:'Letters for the Bridge.'},cask:{n:'Cask of brown ale',d:'Kepal’s best, for the mill at Malun.'},
 bundle:{n:'Tied bundle',d:'Heavy. You were told not to open it.'},pack:{n:'Dwarf’s pack',d:'Sodden, and clinking.'},
 cloak:{n:'Ranger’s cloak',d:'Grey-green; hard to see at twenty paces.'}
};
// locations
/* ---------- THE FOUR REGIONS ---------- */
// map units: 600 x 760, 1 unit = 6 m since v10.44 (was 4 m). West to east: Greenmarch, Mirkwold, Stonereach, Duskmoor.
const REGN=[null,
 {n:'Javarin',lo:1,hi:7,x0:12,x1:170,d:'Green hills with barley to the tops of them, and a white city on a river. It is the friendliest country in Dovaine, and the one with the most to eat. This morning the mayor gave away its fire. He was only being polite.'},
 {n:'Senigir',lo:7,hi:15,x0:170,x1:330,d:'An old, close wood on the far side of the Srovin. There are plenty of birds in it. They sit on the branches with their beaks open, and nothing comes out.'},
 {n:'Akmenor',lo:13,hi:20,x0:330,x1:470,d:'High grass and broken stone between two walls of mountains. Everything here is named after some part of a body, and the people have stopped hearing what they are saying. Something is digging.'},
 {n:'Kapalun',lo:20,hi:25,x0:470,x1:590,d:'Grey heath, barrows and dead trees. Nobody sleeps here. The living have got used to it, and they read a good deal. The dead have not.'},
 // the North, beyond the divide (map y below 0), lower levels in the east: Rimefells, Sallowmire, Grimweald, Blackreach
 {n:'Speigar',lo:25,hi:31,x0:445,x1:590,north:1,d:'Snow in every month of the year, and one town, built round one stove. The hills have kept their old names, and nobody remembers what a haymaker was.'},
 {n:'Balamar',lo:31,hi:37,x0:300,x1:445,north:1,d:'Bog from one side to the other, and a town on piles in the fog. It was a hill country once. It goes down by an inch a year, and somebody comes out every midsummer to measure it.'},
 {n:'Tamsagir',lo:37,hi:43,x0:150,x1:300,north:1,d:'An old wood with mist in it, and nobody who will tell you the way. There has not been a law here for thirteen hundred years, or a wedding with guests at it.'},
 {n:'Degesar',lo:43,hi:50,x0:18,x1:150,north:1,d:'Black rock, black glass and ash, beside a grey sea. It was the best fruit country in Dovaine. Its own people burned it, so that there should be nothing left to hand over. They won. Nobody has quite liked to ask them what.'}];
const LVMAX=50;
const regOf=(mx,my)=>my!==undefined&&my<0?(mx<150?8:mx<300?7:mx<445?6:5):mx<170?1:mx<330?2:mx<470?3:4;
const FAC={march:'Folk of Javarin',wold:'Ford-folk of Brastav',elves:'Aidari of Lakstin',dwarves:'Rankun of Kujar',wardens:'Wardens of the Break'};
const MSC=6;
const LOC={
 aldmere:{n:'Baltamur',reg:1,x:95,y:215,kind:'city',town:1,fac:'march',inn:{n:'The Second Helping',bed:4},market:'aldmere',
  d:'The white city of Javarin goes up its hill in rings, and every wall in it is built of the same good stone. It grew up round the Table, where the four peoples used to meet. The fish market is held on it.',nt:'There is a light in every window. People get up in the night to look at it.'},
 hollowbrook:{n:'Malun',reg:1,x:68,y:105,kind:'village',town:1,fac:'march',market:'hollowbrook',
  d:'Thatched cottages along a talkative brook, a mill-wheel, and barley up to the hedges. The folk here know every cow by name.',nt:'One lamp burns in the mill. The brook talks to itself in the dark.'},
 shepherd:{n:'Avin',reg:1,x:55,y:318,kind:'camp',safe:1,fac:'march',
  d:'Hide tents, a fold of hurdles and a great many sheep on the southern downs. The shepherds come up here every summer, and every summer the wolves come after them.',nt:'The fold is quiet. On the other side of the fire something large has lain down.'},
 wardens:{n:'Sargel',reg:1,x:150,y:165,kind:'camp',safe:1,fac:'march',
  d:'A timber watch-tower and a stockade on the eastern edge of Javarin. They saw the white road coming, nine nights running, and everybody thought that somebody else would say so.',nt:'A watch-fire burns on the tower. Somebody up there is awake, and writing it down.'},
 crowhollow:{n:'The Tithe Barn',reg:1,x:138,y:325,kind:'lair',hostile:1,
  d:'A barn in the crow woods with Tollmen camped all round it. It has been locked for as long as anybody can remember. There is a line of light along the bottom of the door, and there is no smoke.',nt:'The fires in the camp burn low. The light under the barn door does not burn low at all.'},
 brackenford:{n:'Brastav',reg:2,x:214,y:215,kind:'city',town:1,fac:'wold',inn:{n:'the Ferryman’s Rest',bed:6},market:'brackenford',
  d:'A timber town behind a stake-wall, where the Great Road fords the Srovin. Woodsmen, trappers and river-folk, and an axe beside every door. If you ask them about the birds they talk about something else.',nt:'Lanterns hang on the stake-wall. Out in the dark there is not a sound, and nobody here thinks that is odd.'},
 ashwillow:{n:'Karklin',reg:2,x:255,y:95,kind:'village',town:1,fac:'wold',market:'ashwillow',
  d:'A woodcutters’ village in a clearing of pale willows, with log-stacks and saw-pits and smoke, and the wood close up on every side.',nt:'The shutters are barred. Woodcutters do not go out after dark in a wood where nothing can be heard coming.'},
 fernhold:{n:'Papart',reg:2,x:305,y:175,kind:'camp',safe:1,fac:'wold',
  d:'A hunters’ camp of lean-tos and drying-racks deep in the fern. Pelts, antlers, and the smell of smoked meat.',nt:'A low fire and low voices. They sleep back to back.'},
 elderglade:{n:'Lakstin',reg:2,x:270,y:318,kind:'camp',safe:1,fac:'elves',
  d:'Pale pavilions among silver birches. The Elves here shared out the birds of the wood fifteen hundred years ago, one to each family, and they have sung them every morning since, so that they should not be lost.',nt:'There are lights like low stars between the trees. They are resting their voices.'},
 webbed:{n:'The Silent Hollow',reg:2,x:298,y:82,kind:'lair',hostile:1,
  d:'A sunken dell, spun shut from one side to the other. Nytra sits in the middle of it with her legs round something small.',nt:'You hear nothing at all. One leaf moves.'},
 greystead:{n:'Skaldun',reg:3,x:386,y:212,kind:'village',town:1,fac:'dwarves',inn:{n:'the Flint and Flagon',bed:7},market:'greystead',
  d:'Low slate houses behind a dry-stone wall in the high grass, with the mountains close on either hand. Most of the houses have a crack in them, and somebody has written the date beside it.',nt:'The shutters are closed. Indoors, very gently, the cups are walking along the shelf.'},
 hammerfall:{n:'Kujar',reg:3,x:436,y:108,kind:'camp',safe:1,fac:'dwarves',market:'hammerfall',
  d:'The dwarves’ workings in the northern foothills, with wagons and a roaring forge and the mouth of the old mine behind. You are shown a pair of empty palms at the door, and then you are given something.',nt:'The forge glows all night. Now and then they stop, all of them, and listen to the floor.'},
 grimscar:{n:'The Great Dig',reg:3,x:446,y:316,kind:'lair',hostile:1,
  d:'Last winter this was a pass. The Grobars have been digging in it since then, day and night, and they do not look up when you walk by. Kasgar sits at the edge with a stone tablet on his knees.',nt:'They do not light any lamps. You can hear the picks.'},
 lanternwatch:{n:'Ziburin',reg:4,x:500,y:214,kind:'camp',safe:1,fac:'wardens',market:'lanternwatch',
  d:'A small camp of wardens inside a ring of tall lamp-posts, on the edge of the moor. There are a great many books in it, and there is no bed.',nt:'Every lamp burns, and somebody is reading under each of them.'},
 kingsbarrow:{n:'Nemir’s Barrow',reg:4,x:552,y:200,kind:'lair',hostile:1,
  d:'The biggest barrow on the moor, with black stones round it. King Nemir is awake in there. So are his four brothers and his nephew, because that is where the family has always been buried.',nt:'A cold light comes out round the door. Somebody in there is walking up and down.'},
 // ---- the North ----
 frostholt:{n:'Krosnin',reg:5,x:520,y:-74,kind:'camp',safe:1,fac:'dwarves',market:'frostholt',inn:{n:'the Ember Hearth',bed:9},
  d:'A walled town of hides and stone in a hollow of the fells, with one long hall, one stove, and the only smoke for miles. The council handed over the summer sixteen hundred years ago, because of the midges. It is in the minutes.',nt:'The door of the hall glows red. Out on the fells something howls, and the dogs answer it.'},
 rimefang:{n:'Serksha’s Hollow',reg:5,x:566,y:-214,kind:'lair',hostile:1,
  d:'A bowl of blue ice and gnawed bones under the eastern peaks. Serksha, the white wolf, has his den here.',nt:'The wind moans over the ice. Two pale eyes are watching you.'},
 hrimgar:{n:'The Ice Chair',reg:5,x:476,y:-270,kind:'lair',hostile:1,
  d:'A ring of frost-split stones on a high shelf, with a chair of piled boulders in the middle. Ledgrob sits here and waits for travellers.',nt:'Snow drifts over the stones. Something very big is breathing.'},
 coldforge:{n:'The Shut Room',reg:5,x:528,y:-250,kind:'lair',hostile:1,
  d:'A door in the side of the mountain, under the northern peaks. Somebody has swept the snow away from it. The handle is warm.',nt:'There is a line of light round the door. It is the colour of a hayfield.'},
 stiltby:{n:'Poliar',reg:6,x:372,y:-140,kind:'village',town:1,market:'stiltby',inn:{n:'the Drowned Lantern',bed:10},
  d:'A whole town of old timber on oak piles in the fog. Every midsummer they drive in new piles on top of the old ones, and measure, and it is always an inch.',nt:'Lanterns on long poles. The planks creak. A long way down, somebody is ringing a dinner bell.'},
 slimepits:{n:'The Settling Pits',reg:6,x:322,y:-262,kind:'lair',hostile:1,
  d:'Sunken pools thick with green slime, where the stones are coated and the air tastes of rot. Mother Gleiv wallows at the bottom.',nt:'The pools glow a little. Something vast slides about under the scum.'},
 droning:{n:'The Humming Fen',reg:6,x:424,y:-246,kind:'lair',hostile:1,
  d:'A drowned wood of grey trunks, hung with papery hives as big as carts. The humming never stops. Zirza nests in the largest of them.',nt:'The humming is lower at night, but it never stops.'},
 drownroad:{n:'The Road Below',reg:6,x:368,y:-286,kind:'lair',hostile:1,
  d:'The old high road of Balamar, where it comes up nearest to the top. There are lamp-posts leaning every way, a cart on its side, and a big black chair standing in the water. Somebody is laughing.',nt:'Pale lights go along the road in a line, very slowly, with baskets.'},
 greenhearth:{n:'Pastog',reg:7,x:236,y:-96,kind:'camp',safe:1,fac:'march',market:'greenhearth',inn:{n:'Pastog',bed:11},
  d:'A long timber house behind its own fence, and the only one in the wood with its doors open. Milda took the locks off eleven years ago. She has buried more of her guests than she likes to say.',nt:'Lamplight in the doorway, all three of them, and soup. Beyond the gate the wood is very quiet, and it is listening.'},
 fairspeech:{n:'Fairword Hall',reg:7,x:178,y:-246,kind:'lair',hostile:1,
  d:'A ring of sharpened stakes round a log hall and a broken tower, with black and red cloth on the gate. You are asked in, and given wine, and somebody takes an interest in you. Lord Gerkalb keeps the box here, and sits on the lid.',nt:'There are torches at the gate, and pleasant laughter from the hall. Somebody is being told that it is only for the records.'},
 mossjaw:{n:'Mossback’s Den',reg:7,x:282,y:-232,kind:'lair',hostile:1,
  d:'A hollow under a tumble of mossy boulders, carpeted with old bones. Samangrob, the great bear of the wood, sleeps here.',nt:'Heavy breathing from under the stones.'},
 lastlight:{n:'Sargin',reg:8,x:126,y:-70,kind:'camp',safe:1,fac:'wardens',market:'lastlight',
  d:'A ring of black iron stakes and green-burning braziers. The wardens of the Break have guarded the first gap in the road here for a thousand years. Two years ago somebody filled it in one night. They have not told anybody.',nt:'The braziers burn green, as everything does in this country. In the middle there is one small fire that does not.'},
 trollpits:{n:'The Ash Diggings',reg:8,x:98,y:-176,kind:'lair',hostile:1,
  d:'Pits cut into the black rock and floored with cracked bones, where the Grobars of Degesar dig for something that was burned a thousand years ago. Juodgrob has charge of them.',nt:'The sound of digging comes up out of the pits, and somebody very large laughing at nothing.'},
 ulgrath:{n:'The Burnt Hall',reg:8,x:44,y:-150,kind:'lair',hostile:1,
  d:'A roofless hall of piled black stone on the cliffs above the grey sea. Grobkaral, King of the Diggers, sits in it on a throne of shields.',nt:'Firelight on wet black stone, and the noise of the sea below.'},
 vaelmor:{n:'The Captains’ Barrow',reg:8,x:112,y:-284,kind:'lair',hostile:1,
  d:'A black mound with standing stones round it. The queen’s captains were buried here with their torches. One of the torches has never gone out.',nt:'Green light at the door of the barrow, and somebody saying over and over that it had to be done.'},
 ashthrone:{n:'The Throne in the Ash',reg:8,x:46,y:-290,kind:'lair',hostile:1,
  d:'At the end of the black road, a chair stands on a rock in a field of ash. It was a house. Queen Liepsna gave the order, and then she sat down in what was left of it, and she is still sitting there.',nt:'The sky over the throne burns a dull, sick green. She does not look at it.'}
};
/* v10.47: five new quest hubs, in the zones that had only one safe place */
Object.assign(LOC,{
 hallowstone:{n:'Sventak',reg:4,x:532,y:70,kind:'camp',safe:1,fac:'wardens',hub:1,
  d:'A ring of grey standing stones on the northern moor, with one tall pale stone in the middle that the dead will not pass. It is the only really quiet place in Kapalun. The wardens keep a lamp lit beside it, and a few tents inside the ring.',nt:'The lamp by the pale stone burns steadily. Outside the ring they are standing in the heather, a good many of them, looking in.'},
 warmwell:{n:'Siltver',reg:5,x:486,y:-189,kind:'camp',safe:1,fac:'dwarves',hub:1,
  d:'A spring in a fold of the northern fells that has never frozen, not in the hardest winter. The ice-cutters camp round it inside a stake wall. Nobody has ever been able to tell them why it is warm.',nt:'Steam drifts up off the spring into the starlight. It smells, very faintly, of cut grass. Nobody here knows what the smell is.'},
 cuttersknoll:{n:'Durpin',reg:6,x:382,y:-238,kind:'camp',safe:1,hub:1,hubMin:2.2,
  d:'A hump of dry ground in the northern bog, where the peat-cutters of Poliar stack their turves to dry and wait for the fog to lift. It was the top of a hill, and then it was the top of a tower.',nt:'The lanterns burn in a ring round the knoll. Out in the bog there are other lights, and they answer.'},
 applegarth:{n:'Juodar',reg:7,x:192,y:-200,kind:'camp',safe:1,fac:'march',hub:1,
  d:'The last farm in the north of the wood, barricaded on every side, with a rangers’ lock-up in the yard. The outlaws burned its barn and killed its orchard, and it is still here. Nobody sleeps far from an axe.',nt:'There is one lit window, with the shutters barred. The dead orchard creaks in the wind.'},
 emberwatch:{n:'Zarin',reg:8,x:75,y:-240,kind:'camp',safe:1,fac:'wardens',hub:1,
  d:'The wardens’ forward watch, in a hollow of the black rock deep in Degesar. Green fire burns in its braziers, and there is always somebody on the tower.',nt:'The braziers burn green. From the tower you can see one light a long way off, on the throne. It never moves.'}});

// [a,b,kind]
/* v10.44: enemy camps and outposts on the new ground, six in every zone. world.js builds them, garrisons them and names their leaders;
   a garrison comes back half a day after it falls, a leader after a day. Unknown ones stay off the map until found. */
const SITEK={ecamp:'camp',outpost:'outpost'},SFN={outlaw:'outlaw',weald:'outlaw',goblin:'vagil',orc:'Alkar',east:'Tollmen’s',dead:'dead men’s',frost:'frost Alkar',frostgob:'frost-vagil',mire:'bog-vagil',bogdead:'drowned men’s',black:'Black Coats’',blackorc:'black Alkar'};
const SITES={
 wreckfire:{n:'The False Light',kind:'ecamp',foe:'outlaw',x:26,y:174,lv:3,lead:'Skalman Wetfingers',lb:'spear',lg:["spear", "escout"],g:["bandit3", "bandit2", "eraid"],
  d:'Driftwood shelters on the sea-cliffs, and a great fire that is kept burning on stormy nights to bring ships in on to the rocks. Whatever the sea gives up, the wreckers keep.',nt:"The fire on the cliff-top burns brighter than any lighthouse, and for the opposite reason."},
 fleecehollow:{n:'The Black Fold',kind:'ecamp',foe:'outlaw',x:42,y:254,lv:2,lead:'Kirpin Shear',lb:'spear',lg:["spear", "spear"],g:["bandit2", "bandit2", "bandit3"],
  d:'A smoky hollow on the southern downs, roofed with stolen fleeces. The sheep-thieves who sleep here have eaten half the lambs of Avin.',nt:"Mutton fat spits on the fire and somebody is singing, badly."},
 crowlook:{n:'Skrand’s Perch',kind:'outpost',foe:'outlaw',x:110,y:274,lv:2,lead:'Raudon',lb:'spear',lg:["ebrig", "spear"],g:["bandit3", "bandit2", "ebrig"],
  d:'An old shepherds’ watch-tower that Skrand’s Tollmen have taken over. From the top they can see every cart on the south road, and they count the ones that are worth stopping.',nt:'A shuttered lantern on the tower winks twice, and then twice again. Somebody down the road is answering.'},
 ratbone:{n:'Bootheap',kind:'ecamp',foe:'goblin',x:158,y:218,lv:4,lead:'Skudur the Ratcatcher',lb:'gobchief',lg:["goblin", "gobspear"],g:["gob2", "gobscouts", "gob3"],
  d:'Vagils from the eastern ridges have crept down to the Srovin and made a camp of hides, with a hill of boots in the middle of it. Hardly any two of them match.',nt:'Small fires and small voices in the dark. Somebody is trying one on.'},
 thistleburrow:{n:'Barefoot Burrows',kind:'ecamp',foe:'goblin',x:110,y:126,lv:4,lead:'Vishtik Hen-thief',lb:'gobchief',lg:["gobscout", "goblin"],g:["gob3", "gobspear", "gob2"],
  d:'Vagils have dug into a bank above Malun, close enough to raid the hen-houses and far enough away to run. They live here because people leave their boots at the bottom of the downs. It is the lowest thing that anybody can do, and they do it before breakfast.',nt:"Something is chewing in the thistles. Several somethings."},
 greywatch:{n:'The White Toll',kind:'outpost',foe:'east',x:82,y:54,lv:6,lead:'Toll-captain Raudmil',lb:'eraid',lg:["escout", "ebrig"],g:["ebrig", "eraid", "eburg"],
  d:'An old Javarin watch-post in the northern hills, held now by Tollmen in red and black. They do not raid. They watch the roads and write down who goes by, and on the first of the month they send the book north.',nt:"Their fire is small and well hidden. Somebody up there is reading by it."},
 bonefire:{n:'The Heap',kind:'ecamp',foe:'orc',x:316,y:254,lv:14,lead:'Godak Charmouth',lb:'orcvan',lg:["orcscout", "orcarch"],g:["orcscouts", "orcpat", "orcscouts"],
  d:'Alkar out of the stone hills camp in the deep wood here, round a heap of things that they fought to get hold of and then dropped. A clock, a cradle, half a plough. They feed the fire with bones, and they are still hungry.',nt:'The fire burns low and yellow, and it does not seem to do any of them any good.'},
 witchroot:{n:'Burdock Camp',kind:'ecamp',foe:'goblin',x:212,y:282,lv:9,lead:'Mother Griba',lb:'gobchief',lg:["gobwitch", "gobzerk"],g:["gobwitch", "gobarch", "gobzerks"],
  d:'Charms of feather, tooth and twine hang from every branch round this vagil camp, and the pots on its fires are better not looked into. Mother Griba curses whole villages from here, one at a time, for eggs.',nt:"Green light leaks from the pots, and the charms turn on their strings with no wind."},
 redhide:{n:'The Grey Hide',kind:'ecamp',foe:'east',x:216,y:150,lv:9,lead:'Toll-captain Ishkal',lb:'eraid',lg:["erang", "erang"],g:["eamb", "eburg", "ebrig"],
  d:'A hidden camp of Tollmen in red cloaks, dug in among the ferns where they can watch the ford and the wood road both. They shoot well. In this wood nobody hears an arrow either.',nt:'No fire and no voices. Only the creak of a bowstring, now and then.'},
 thornwall:{n:'The Hedge Toll',kind:'outpost',foe:'east',x:272,y:198,lv:12,lead:'Toll-commander Tarmin',lb:'eguard',lg:["erang", "eraid"],g:["eamb", "eraid", "eamb"],
  d:'A square fort of sharpened logs beside the wood road below Papart. The Tollmen put it up in a single month. They mean to stay.',nt:'Torches move along the wall in pairs, all night, and never hurry.'},
 mudpot:{n:'Cookpot Camp',kind:'ecamp',foe:'goblin',x:184,y:86,lv:8,lead:'Purvik',lb:'gobchief',lg:["goblin", "gobarcher"],g:["gob3", "gobarch", "gobscouts"],
  d:'Vagils from the ridges came down to the river-woods and stayed. They fish badly, steal well, and boil everything that they catch in one enormous pot. There are laces hanging over the side.',nt:'The great pot bubbles over the fire. Somebody is arguing about what is in it.'},
 splinter:{n:'Stumpwall',kind:'outpost',foe:'orc',x:292,y:130,lv:13,lead:'Rijuk Stumper',lb:'orcvan',lg:["orcarch", "orcscout"],g:["orcpat", "orcscouts", "orcpat"],
  d:'An Alkar stockade of split trunks, with a crude tower, built out of the oldest trees in the wood. They did not need a stockade. They saw that the trees were the biggest.',nt:'Axes ring in the dark. They are cutting more.'},
 skullcleft:{n:'The Spoil Heaps',kind:'ecamp',foe:'goblin',x:360,y:122,lv:15,lead:'Slamsh, Lord of the Heaps',lb:'gobchief',lg:["gobzerk", "gobwitch"],g:["gobband", "gob4", "gobarch"],
  d:'What came out of the Grobars’ holes was tipped here, and it has turned into hills. The vagils have moved in. They have put up a pole with skulls on it, so as to look like somebody, and Slamsh calls himself lord of it.',nt:'Drums and laughter, and the rattle of the pole in the wind.'},
 blackdrum:{n:'The Wanting Drum',kind:'ecamp',foe:'orc',x:436,y:174,lv:18,lead:'Drummaster Norok',lb:'orcvan',lg:["orcpriest", "orcvan"],g:["orcband", "orcmage", "orcwar"],
  d:'An Alkar camp with one great drum, which they beat all night. It is not for war. They had something once, and they cannot remember what it was, and when they beat the drum they nearly can. The dwarves of Kujar hear it in the lowest gallery.',nt:'Boom. Boom. Boom. It does not stop.'},
 irongate:{n:'The Iron Toll',kind:'outpost',foe:'east',x:452,y:254,lv:20,lead:'Toll-lord Skydan',lb:'ecapt',lg:["eguard", "epriest"],g:["ewar", "ecap", "ewar"],
  d:'Tollmen hold a fort of timber and slate on the high fells. They stand behind tower shields and do not give ground. The Grobars go in and out past them with their picks, and nobody pays a toll for that.',nt:'Shields lean in a row by the gate, with frost on the rims and firelight on the frost.'},
 flintcamp:{n:'Knappers’ Camp',kind:'ecamp',foe:'goblin',x:340,y:246,lv:13,lead:'Titnag',lb:'gobchief',lg:["gobarcher", "gobarcher"],g:["gob4", "gobarch", "gobspear"],
  d:'Vagils knap flint among the boulders here for arrowheads, and shoot their work at anything that comes near enough to look at it.',nt:'Chip, chip, chip. They work by firelight, and they work all night.'},
 crookback:{n:'Leanwall',kind:'outpost',foe:'orc',x:348,y:186,lv:14,lead:'Kumpak',lb:'orcvan',lg:["orcvan", "orcarch"],g:["orcpat", "orcband", "orcscouts"],
  d:'An Alkar stockade beside the road over the fells, where they stop whatever goes by and take hold of it. The gate is hung with travellers’ shields. The chief has a string round his neck with eleven wedding rings on it.',nt:"A horn blows from the tower whenever a lantern moves on the road."},
 wolfmaw:{n:'Kennel Camp',kind:'ecamp',foe:'orc',x:396,y:274,lv:16,lead:'Nasrak Wolfmouth',lb:'orcvan',lg:["warg", "warg"],g:["orcband", "wargs", "orcmage"],
  d:'Alkar who run with Vilkar camp here among the stones, and the Vilkar sleep by their fires like dogs. The ground is gnawed bone from one end to the other.',nt:'There are yellow eyes round the fire, low to the ground, and all of them have turned your way.'},
 hollowtower:{n:'The Wide-awake Tower',kind:'outpost',foe:'dead',x:580,y:58,lv:24,lead:'The Tower Sitter',lb:'wight',lg:["skel", "skelarch"],g:["skels", "umen", "wights"],
  d:'A broken tower on the far edge of the moor. The dead walk about on its walls and look out of its windows. There is nothing to see. They have only got the one night, and it is a long one.',nt:"Pale lights move behind the arrow-slits, slowly, from window to window."},
 ashencamp:{n:'The Chanters’ Camp',kind:'ecamp',foe:'east',x:528,y:106,lv:23,lead:'Chantmaster Giedor',lb:'ecapt',lg:["epriest", "emage"],g:["ecap", "ezerks", "ewar"],
  d:'The Grey Herald’s people camp here, in grey, and chant to the barrows from dusk until it is light. They are not asking for anything. They are just seeing to it that nobody drops off.',nt:'The chant goes up and down, and up and down. It never quite stops.'},
 gravecamp:{n:'Spade Camp',kind:'ecamp',foe:'east',x:480,y:158,lv:20,lead:'Digger Kastuv',lb:'ezerk',lg:["eburg", "eburg"],g:["eamb", "ezerks", "ebrig"],
  d:'Grave-robbers are digging up the old barrows here for gold and worse. The ground round the camp is turned like a ploughed field, and there are holes in it with an indignant look.',nt:'Lanterns bob about on the moor where the digging goes on. For once they are not the only ones up.'},
 deadlegion:{n:'The Third Watch',kind:'ecamp',foe:'dead',x:536,y:238,lv:23,lead:'Captain Rytoj',lb:'uman',lg:["skel", "skel"],g:["umen", "skels", "udead"],
  d:'Tents rotted to rags, cold fires, and rusted spears in their racks. They were told to hold the ford until morning, and that they would be relieved. It was a very long time ago. They have been relieved of everything else.',nt:'The camp is silent. Then all of them turn their heads together, to see whether you are the one.'},
 northwatch:{n:'The Night Toll',kind:'outpost',foe:'east',x:528,y:26,lv:21,lead:'Toll-watcher Nakvyn',lb:'eguard',lg:["erang", "erang"],g:["ewar", "eamb", "ecap"],
  d:'The Tollmen keep a fort on the old road north, to see who goes up to Speigar. They write it down. Then they see to it that fewer come back.',nt:"A brazier burns on the tower, and its light reaches a long way up the road."},
 bonepit:{n:'The Rattle',kind:'ecamp',foe:'dead',x:576,y:158,lv:24,lead:'The Bone-sorter',lb:'wight',lg:["ghoul", "ghoul"],g:["ghouls5", "uorcs", "skelarch"],
  d:'The dead carry bones here from every barrow on the moor and sort them out by size. Nobody knows what it is for. They cannot sleep, and it is something to do with their hands.',nt:'Clatter and scrape from the pit, as if somebody was putting away the dishes.'},
 frostfang:{n:'The Blue Hands',kind:'ecamp',foe:'frost',x:459,y:-162,lv:31,lead:'Shalnak',lb:'frostorc',lg:["frostshaman", "frostorc"],g:["frostorcs", "frostwar", "frosttrolls"],
  d:'The biggest camp of the frost Alkar, ringed with spears of ice and hung with the hides of snow bears. They have wrapped themselves in everything that they could get hold of, and their hands are still blue.',nt:'Their fires burn blue-white, and the snow round them does not melt.'},
 iciclecamp:{n:'Rawfinger Camp',kind:'ecamp',foe:'frostgob',x:571,y:-134,lv:26,lead:'Drebik',lb:'frostgob',lg:["frostgobarch", "frostgob"],g:["frostgobs", "frostgobs", "hawks"],
  d:'Frost vagils huddle here in white hides under an overhang of icicles, and drop them on whoever walks underneath.',nt:"Teeth chattering in the dark, dozens of them."},
 rimegate:{n:'The Frozen Toll',kind:'outpost',foe:'frost',x:467,y:-38,lv:30,lead:'Gate-chief Vartak',lb:'frostorc',lg:["frostorc", "frostgobarch"],g:["frostwar", "frostorcs", "frostgobs"],
  d:'An ice-fort at the head of the pass from Kapalun, built of packed snow and frozen logs. The Alkar who hold it take a toll from travellers, and then they throw it over the wall.',nt:"The gate is shut, and somebody on the wall is sharpening an axe."},
 snowhollow:{n:'Sledge-thieves’ Camp',kind:'ecamp',foe:'frostgob',x:547,y:-42,lv:27,lead:'Zvarbik',lb:'frostgob',lg:["frostgob", "frostgob"],g:["frostgobs", "snowwolves", "frostgobs"],
  d:'A camp of frost vagils in a snow-filled hollow, half buried, with tunnels running between the tents. There are nineteen sledges in it, and nobody who can drive one. Snow wolves sleep in the drifts all round.',nt:"The drifts breathe. Some of them are wolves."},
 whiteclaw:{n:'Baltnag Tower',kind:'outpost',foe:'frost',x:535,y:-194,lv:28,lead:'Baltnaga',lb:'frostorc',lg:["frostshaman", "frostgobarch"],g:["frostorcs", "frostwar", "frostgobs"],
  d:'An Alkar watch-tower of lashed pine and ice on a white ridge. Baltnaga keeps it. She has something that no other chief of the Alkar has got, and she is afraid of losing him.',nt:"A horn sounds once from the tower, long and low."},
 bearskin:{n:'Skinners’ Camp',kind:'ecamp',foe:'frost',x:511,y:-282,lv:29,lead:'Kailak the Skinner',lb:'frostorc',lg:["frostorc", "frostorc"],g:["frostorcs", "snowb", "frostwar"],
  d:'Alkar hunters camp here to take snow bears. The hides are stretched on frames between the tents, and some of the bears that they bring in are still alive.',nt:'A chained bear roars, and the Alkar laugh.'},
 stiltcamp:{n:'Stiltbreakers’ Camp',kind:'ecamp',foe:'mire',x:418,y:-50,lv:33,lead:'Old Dumblik',lb:'mudgob',lg:["mudwitch", "mudgob"],g:["mudgobs", "mudgobs", "slugs"],
  d:'Bog vagils live here above the water, in huts on piles that they have stolen from under other people’s houses. Everything that they own is wet, including their tempers.',nt:"Lamps on poles over black water, and the creak of wet timber in the dark."},
 reedwatch:{n:'The Reed Toll',kind:'outpost',foe:'mire',x:354,y:-210,lv:34,lead:'Spiegik',lb:'mudgob',lg:["mudgob", "mudwitch"],g:["mudgobs", "flies", "mudgobs"],
  d:'A tall tower of reed and bog-oak on stilts, where the bog vagils watch the plank roads and whistle to one another across the water.',nt:'Whistles, high and thin, go out from the tower into the reeds and come back again.'},
 drownedcamp:{n:'The Crew Below',kind:'ecamp',foe:'bogdead',x:330,y:-82,lv:36,lead:'Captain Lydek',lb:'mirewight',lg:["bogghoul", "bogghoul"],g:["bogdead", "bogdead", "bogspiders"],
  d:'A company of soldiers camped on this island long ago, when it was a hill. The water rose in a single night and took them, and they came back up with it.',nt:'Something wades about between the tents, slowly, and never quite gets to the fire.'},
 leechpot:{n:'Leechjar Camp',kind:'ecamp',foe:'mire',x:426,y:-166,lv:31,lead:'Mother Dyela',lb:'mudgob',lg:["mudwitch", "mudwitch"],g:["mudgobs", "slugspit", "mudgobs"],
  d:'Bog vagils farm leeches here, in pots and in pits of black water. They sell them, or they eat them, or they put them on their prisoners.',nt:'The pots seethe quietly. The vagils sleep with their feet up.'},
 mudwall:{n:'The Wet Wall',kind:'outpost',foe:'mire',x:318,y:-154,lv:37,lead:'Purvok Wetwall',lb:'mudgob',lg:["mudgob", "mudwitch"],g:["mudgobs", "bogtroll", "mudgobs"],
  d:'A fort of packed mud and bog-oak, held by vagils and by a Grobar whom they keep chained up at the gate, when they remember to chain him.',nt:'There is heavy breathing behind the wall, much too heavy for a vagil.'},
 peatthieves:{n:'Turf-thieves’ Camp',kind:'ecamp',foe:'mire',x:402,y:-274,lv:32,lead:'Kurmik',lb:'mudgob',lg:["mudgob", "mudgob"],g:["mudgobs", "mudgobs", "flies"],
  d:'These are the vagils who steal cut turf off Poliar’s stacks and sell it back to Poliar. Their camp is a heap of stolen turf with holes in it.',nt:'Peat-smoke, thick and sweet, and the sound of somebody counting very slowly.'},
 foxglove:{n:'Listeners’ Camp',kind:'ecamp',foe:'weald',x:184,y:-162,lv:42,lead:'Shilkin',lb:'brigchief',lg:["outlaw", "poacher"],g:["outlaws", "cutthroats", "thieves"],
  d:'A stockade close by the west road, with archers up in the trees and a good fire in the middle. They will ask you to sit down. They will ask how you are getting on, and who with. The last two travellers who told them are under the leaves.',nt:'Somebody is playing the fiddle by the fire, very well, and all the others are listening. Not to the fiddle.'},
 poacherglade:{n:'Keyhole Glade',kind:'ecamp',foe:'weald',x:280,y:-162,lv:38,lead:'Zharn',lb:'brigchief',lg:["poacher", "poacher"],g:["outlaws", "thornboars", "outlaws"],
  d:'The poachers hang what they catch on frames here. There is deer, and boar, and once, they say, there was a forester. Their snares run out from the glade like the spokes of a wheel.',nt:'Meat is smoking over a slow fire, and there is a dog that never stops growling.'},
 treehold:{n:'The Spyhole',kind:'outpost',foe:'weald',x:188,y:-58,lv:41,lead:'Captain Akila',lb:'brigchief',lg:["poacher", "outlaw"],g:["cutthroats", "outlaws", "outlaws"],
  d:'A fort of platforms and rope-walks up among the trees. The archers can see the whole of the road from it, and who is on it, and who with.',nt:'Lanterns sway high up in the branches, and the rope-walks creak.'},
 cutthroatcamp:{n:'The Quiet Word',kind:'ecamp',foe:'weald',x:228,y:-218,lv:41,lead:'Magda Stillwater',lb:'brigchief',lg:["cutthroat", "cutthroat"],g:["cutthroats", "thieves", "cutthroats"],
  d:'The worst of the wood’s outlaws camp here, the ones whom even the others will not drink with. It is where a name goes when somebody has paid for it.',nt:'Nobody sings here. There are low voices, and a whetstone going round and round.'},
 thievesmarket:{n:'The Name Market',kind:'ecamp',foe:'weald',x:280,y:-70,lv:38,lead:'Puoshin, a gentleman',lb:'brigchief',lg:["thief", "thief"],g:["thieves", "outlaws", "ambush"],
  d:'You can buy a spoon here, or a horse, or the name of the man who told them where your brother slept. The names cost more. There is no charge for finding out that yours is for sale.',nt:'Haggling by lantern-light, and laughter whenever somebody leaves.'},
 highstone:{n:'Lockstone Fort',kind:'outpost',foe:'weald',x:168,y:-314,lv:42,lead:'Kovas, who sells names',lb:'brigchief',lg:["cutthroat", "outlaw"],g:["outlaws", "cutthroats", "outlaws"],
  d:'A timber fort among the tallest standing stones in the wood. Kovas keeps court here. He knows what everybody is called, and he would like you to know that he knows.',nt:'There is music from the hall, and there are torches on the stones, as if it was a wedding. There are no guests.'},
 ironmaw:{n:'Gapemouth Camp',kind:'ecamp',foe:'blackorc',x:60,y:-54,lv:47,lead:'Rijak Gapemouth',lb:'blackorc',lg:["blackorcarch", "blackorc"],g:["blackorcs", "blackorcs", "blacktroll"],
  d:'A camp of black Alkar under iron banners, with its tents pegged down with spears. Their chief lost his jaw because he would not let go of something. He has an iron one now, and he does not let go of that either.',nt:'Green fire in iron bowls, and the clank of mail as the watch changes.'},
 blackkeep:{n:'The Soot Toll',kind:'outpost',foe:'black',x:108,y:-230,lv:45,lead:'Commander Sostka',lb:'blackcapt',lg:["blackguard", "blackguard"],g:["blackguards", "blackorcs", "blackguards"],
  d:'An iron tower of the Black Coats on a spur of black rock. It has no door on the ground. They go up by a ladder and pull it in after them, and nobody has been let in for a thousand years.',nt:'A green light burns on top of the tower, never brighter, never dimmer.'},
 guardcamp:{n:'The Black Coats',kind:'ecamp',foe:'black',x:132,y:-126,lv:44,lead:'Captain Drausmin',lb:'blackcapt',lg:["blackguard", "gravewraith"],g:["blackguards", "gravewraiths", "blackorcs"],
  d:'The queen’s guard drill here in ranks, in black plate, between rows of black tents. They were told to keep everybody out. There is nothing left behind them to keep people out of.',nt:'The ranks stand in the dark without moving. Nobody has told them to stop.'},
 cindertower:{n:'The Cinder Stack',kind:'outpost',foe:'blackorc',x:28,y:-182,lv:50,lead:'Svilas the Burnt',lb:'blackorc',lg:["blackorcarch", "blackorc"],g:["blackorcs", "blackhost", "blackorcs"],
  d:'A black stack on the sea-cliffs, scorched from top to bottom. There were jam-boilers here once, and you could smell it out at sea. The black Alkar light signal fires on it now.',nt:'Cinders blow off the top into the sea, and glow all the way down.'},
 ashpit:{n:'The Empty Larder',kind:'ecamp',foe:'blackorc',x:84,y:-318,lv:47,lead:'Alkmur',lb:'blackorc',lg:["shadowwarg", "shadowwarg"],g:["blackorcs", "shadowwargs", "blackorcs"],
  d:'Black Alkar camp in a hollow of ash at the north edge of the land. It was the cellar of a big house. They have been through it on their hands and knees more than once.',nt:"The ash stirs in the dark, and does not settle again."},
 palecamp:{n:'The White Coats',kind:'ecamp',foe:'black',x:40,y:-250,lv:48,lead:'Sir Baltram the Pale',lb:'blackcapt',lg:["gravewraith", "gravewraith"],g:["gravewraiths", "blackguards", "gravewraiths"],
  d:'These are people who rub themselves with ash and worship the queen. They have a pale banner and a knight, and they have given up everything that can be given up, and they would like you to do the same.',nt:"A pale banner stirs over the tents, though the air is perfectly still."}};
for(const k in SITES){if(LOC[k])throw new Error('site id taken: '+k);LOC[k]=Object.assign({reg:regOf(SITES[k].x,SITES[k].y),hostile:1,site:1,hidden:1},SITES[k])}
/* v10.46: the caves and dungeons, two in every zone (world.js builds and runs them). Each is a place apart, gone into by its door in the
   land: the way in shows the loading screen, and the place is laid out the same each time. Rooms keep their dead half a day, the lord
   of the place a day; the hoard behind the lord gives its best the first time. Unknown ones stay off the map until found.
   g: the groups met on the way down, the least first; bb/bg: what the lord is and who stands with it; th: how it looks; gate: its door. */
const DUNG={
 greyjaw:{n:'Hearthjaw’s Den',kind:'cave',th:'earth',x:65,y:270,lv:4,g:['wolf2','wolfyp','hunters','wolf3','wolves','dire'],boss:'Hearthjaw',bb:'direwolf',bg:['wolfh','wolf'],mus:'mirkN',
  d:'A cleft in the western hills where the wolves of Javarin have their dens. The bones at the mouth of it are not all sheep.',fl:'The air smells of wet fur and old bones.'},
 tollcellars:{n:'The Flour Cellars',kind:'delve',th:'cellar',gate:'stair',x:65,y:130,lv:6,g:['bandit2','ebrig','bandit3','eburg','eraid','eamb'],boss:'Kernag the Weigher',bb:'spear',bg:['ebrig','escout'],mus:'mirkN',
  d:'The cellars of a burnt flour-store on the old Malun road. The Tollmen keep what they take here, and Kernag weighs it. He puts his thumb on the scale out of habit. Nobody has ever come to check.',fl:'Cold stone, spilt ale and lamp-smoke.'},
 silkfall:{n:'Hushweb Cave',kind:'cave',th:'web',x:260,y:250,lv:10,g:['spider','spiders','gobwitch','spiders','dspiders'],boss:'The Egg-mother',bb:'spider',bg:['spider','spider'],mus:'mirkN',
  d:'A cave under Senigir where the webs hang like grey rain. Something very old spins at the bottom of it. You will not hear it. You would not hear it if it sneezed.',fl:'Threads brush your face in the dark.'},
 gutterholt:{n:'The Under-root',kind:'delve',th:'warren',gate:'adit',x:230,y:120,lv:13,g:['gob3','gobscouts','gobarch','gobspear','gobzerks','gobwar'],boss:'Dantek',bb:'gobchief',bg:['gobzerk','gobwitch'],mus:'mirkN',
  d:'Vagil tunnels, dug into a hillside and shored up with stolen timber. They come and go by it at night, and there are boots all the way down.',fl:'Smoke, rot and vagil-chatter far below.'},
 thunderdrip:{n:'Drumwater Cavern',kind:'cave',th:'stone',x:455,y:65,lv:16,g:['gob4','wargs','grizz','gobband','troll'],boss:'Riedul',bb:'troll',bg:['goblin','gobspear'],mus:'stoneN',
  d:'A great wet cavern under the northern hills. It is where he breathes in. A Grobar keeps it, and vagils keep the Grobar.',fl:'Water booms somewhere in the dark.'},
 deepdelve:{n:'The Long Shift',kind:'delve',th:'mine',gate:'adit',x:360,y:300,lv:19,g:['orcscouts','orcpat','orcmage','orcband','orcwar'],boss:'Zanduk Ironjaw',bb:'orcvan',bg:['orcpriest','orcarch'],mus:'stoneN',
  d:'An old mine of the hill-folk in the southern hills. The night shift went down one evening and did not come up again. The Alkar dig there now, for iron, and for anything else that they can take hold of.',fl:'The ring of picks, and an Alkar-drum far below.'},
 ghoulmere:{n:'The Yawning Caves',kind:'cave',th:'grave',x:510,y:50,lv:21,g:['ghouls','shades','uwolves','ghouls5','wraiths'],boss:'Mother Grauza',bb:'ghoul',bg:['ghoul','ghoul'],mus:'z4',
  d:'Caves under the northern moor where the dead go when the walking gets too much for them. A cold blue light shines in the rock. They sit in rows and yawn.',fl:'Cold light, and the sound of gnawing.'},
 ninefold:{n:'The Physicians’ Crypt',kind:'delve',th:'crypt',gate:'barrow',x:560,y:280,lv:24,g:['skels','skelarch','umen','wights','udead'],boss:'The Head Physician',bb:'wight',bg:['skel','skelarch'],mus:'z4',
  d:'Nine physicians were sent for to make King Nemir sleep. They tried warm milk, and counting, and worse. When it did not work he had them walled up in here to think about it. They are still thinking.',fl:'Dust, and the cold of the grave.'},
 frozenthroat:{n:'The Blue Throat',kind:'cave',th:'ice',x:515,y:-120,lv:27,g:['snowwolves','frostgobs','snowwargs','icewraiths','frosttrolls'],boss:'Gerkla',bb:'frosttroll',bg:['frostgob','frostgobarch'],mus:'z5',
  d:'A cave of blue ice with a cold breath in it. The frost vagils say that the Grobar at the bottom has never once been warm.',fl:'Your breath freezes as it leaves you.'},
 rimeholt:{n:'The Ice Kitchens',kind:'delve',th:'halls',gate:'adit',x:495,y:-205,lv:30,g:['frostorcs','icewraiths','frostgobs','frostwar','frostorcs'],boss:'The Frozen Steward',bb:'icewraith',bg:['icewraith','frostshaman'],mus:'z5',
  d:'The summer kitchens of an old hall, with all the doors on the shady side. They have been under the ice for sixteen hundred years. The steward is still down there, waiting to be told that it is too hot to cook.',fl:'Frost on the pillars, and fire against the cold.'},
 oozinghollow:{n:'The Soft Place',kind:'cave',th:'slime',x:435,y:-125,lv:33,g:['slugs','bogspiders','slugspit','flies3','bogspiders'],boss:'The Full One',bb:'slug',bg:['slug','slugspit'],mus:'z6',
  d:'A place where the bog drains away into the dark. The slugs breed there, and the biggest of them has never left. It is full. It goes on eating.',fl:'Everything drips, and glows a little.'},
 drownedtemple:{n:'Zemir’s House',kind:'delve',th:'temple',gate:'stair',x:310,y:-115,lv:36,g:['mudgobs','bogdead','bogspiders','bogdead','mudgobs'],boss:'High Brother Klampin',bb:'mirewight',bg:['bogghoul','mudwitch'],mus:'z6',
  d:'Zemir’s temple stood on the highest hill in the country. It is a long way down now, and half full of black water. Its last priest still keeps it, after his fashion.',fl:'Black water, and green fire on old stone.'},
 thornroot:{n:'The Tell-tale Caves',kind:'cave',th:'root',x:160,y:-85,lv:39,g:['wealdwolves','thornboars','outlaws','wealdwolves','mossback'],boss:'Old Ershket',bb:'mossback',bg:['wealdwolf','wealdwolf'],mus:'stoneN',
  d:'Caves under the roots of Tamsagir where the great bears sleep out the winter. If you say something at one end, somebody hears it at the other. People in the wood used to come here on purpose.',fl:'Roots overhead, and the smell of bear.'},
 thievesvault:{n:'The Box Room',kind:'delve',th:'vault',gate:'stair',x:290,y:-105,lv:42,g:['thieves','outlaws','cutthroats','ambush','banditcamp'],boss:'Rakta the Box-keeper',bb:'brigchief',bg:['cutthroat','poacher'],mus:'stoneN',
  d:'An old stone vault dug into the hillside near the Name Market. It has boxes in it up to the roof. Rakta has never lost one, and she has never been asked what is in them.',fl:'Lamplight on gold, and a knife being sharpened.'},
 ashendeep:{n:'The Warm Dark',kind:'cave',th:'ash',x:125,y:-200,lv:45,g:['shadowwargs','blackorcs','gravewraiths','blacktroll','blacktrolls'],boss:'Ziezir the Cinder-troll',bb:'blacktroll',bg:['shadowwarg','shadowwarg'],mus:'z8',
  d:'A wound in the black rock, lit green from below. The ground here is still warm from the burning. It has been a thousand years, and nobody has liked to say how deep it went.',fl:'Hot ash, and a green glow in the cracks.'},
 gloomhold:{n:'The Unburnt Cellar',kind:'delve',th:'under',gate:'adit',x:40,y:-100,lv:48,g:['blackorcs','blackguards','gravewraiths','blackhost','blackguards'],boss:'Warden Slapuk',bb:'blackcapt',bg:['blackguard','gravewraith'],mus:'z8',
  d:'When everybody else in Degesar was burning what they had, somebody hid something down here, and told nobody. The Black Coats found out that much. They have never found out what. There has been a warden on the door ever since.',fl:'Iron doors, green fire and chains.'}};
for(const k in DUNG){if(LOC[k])throw new Error('dungeon id taken: '+k);LOC[k]=Object.assign({reg:regOf(DUNG[k].x,DUNG[k].y),hostile:1,dg:1,hidden:1},DUNG[k]);DUNG[k].reg=LOC[k].reg}
const dgLabel=id=>{const D=DUNG[id];return D?(D.kind==='cave'?'cave':'dungeon')+' · levels '+(D.lv-1)+'–'+(D.lv+2):''};
/* going down for the first time: it goes on the map and in the chronicle */
function dgIn(id){const D=DUNG[id];if(!D)return;S.known[id]=1;S.dgv=S.dgv||{};if(!S.dgv[id]){S.dgv[id]=1;chron('Went down into '+D.n+'.');note(`<b>${D.n}</b> · ${D.d}`)}render()}
/* the lord of the place is dead: experience and coin, more the first time */
function dgCleared(id,lv){const D=DUNG[id];if(!D)return;S.dg=S.dg||{};const R_=S.dg[id]=S.dg[id]||{},first=!R_.n;R_.n=(R_.n||0)+1;R_.t=S.t;S.known[id]=1;
 const dm=lv>=S.lvl?Math.min(1.3,1+(lv-S.lvl)*.1):Math.max(.25,1-(S.lvl-lv)*.15),xp=Math.max(1,Math.round(xpNeedL(lv)*(first?.3:.12)*dm)),c=(first?12:5)+lv*(first?4:2);gainXP(xp);S.coin+=c;
 toast(`<b>${D.n}</b> is cleared.<br>${xp} experience · ${c} pennies`,'quest');chron(first?`Cleared ${D.n}, and slew ${D.boss}.`:`Cleared ${D.n} again.`);try{qCount('dungeon',id,D.reg);qCount('clear',id,D.reg)}catch(e){}render();save()}

const siteLabel=id=>{const s=SITES[id];return s?SFN[s.foe]+' '+SITEK[s.kind]:''},siteDown=id=>!!(S.sc&&S.sc[id]!==undefined&&S.t-S.sc[id]<720);
const EDGES=[['aldmere','hollowbrook','road'],['aldmere','shepherd','track'],['aldmere','wardens','road'],['wardens','brackenford','road'],['brackenford','ashwillow','track'],['brackenford','elderglade','track'],['brackenford','fernhold','road'],['fernhold','greystead','road'],['greystead','hammerfall','track'],['greystead','lanternwatch','road'],['lanternwatch','kingsbarrow','old'],
 ['lanternwatch','frostholt','old',[[510,140],[518,44,'snow'],[519,-6]]],['hammerfall','frostholt','track',[[446,100],[452,62],[462,6,'snow'],[480,-52]]],
 ['frostholt','stiltby','snow',[[472,-108],[446,-126,'board'],[410,-136]]],['stiltby','greenhearth','board',[[330,-128],[302,-118,'narrow'],[268,-104]]],
 ['greenhearth','lastlight','narrow',[[196,-88],[151,-78,'black']]],
 ['frostholt','hrimgar','snow',[[500,-170]]],['frostholt','rimefang','snow',[[548,-150]]],['stiltby','slimepits','board',[[346,-206]]],['stiltby','droning','board',[[402,-196]]],['stiltby','drownroad','board',[[364,-200],[370,-246]]],
 ['greenhearth','fairspeech','narrow',[[214,-166]]],['greenhearth','mossjaw','narrow',[[262,-166]]],['lastlight','trollpits','black',[]],['trollpits','ulgrath','black',[[70,-164]]],['lastlight','vaelmor','black',[[118,-190]]],['vaelmor','ashthrone','black',[[80,-296]]]];
LOC.wild={n:'The Wild',d:'Open country, and you upon it.',nt:'The dark country lies all about you.'};
/* v10.53 named country: the open land between the places has names, eleven to sixteen to a zone, so the minimap can say where you are.
   Each zone was split into areas that follow the lie of the land (woods, water, hills; no area crosses a zone's edge).
   AREAS: [name, map x, map y of its name on the map, zone]. AREAG: the area of each square of a grid every 3 map units (201 across from
   x 0, 254 down from y -360), as runs [area, count, ...] row after row. At a zone's edge the square's area must be of the zone you are in. */
const AREAS=[['Barley Rise',120,252,1],['Barefoot Downs',36,231,1],['The Loaves',144,39,1],['Srovin Meads',144,198,1],['Baltamur Fields',87,192,1],['Goosegrass Lea',90,324,1],['Cobnut Copses',42,102,1],['Herring Strand',42,156,1],['Salt Head',30,39,1],['The Crusts',132,369,1],['Tithe Downs',147,303,1],['Homeward Head',36,363,1],['Rooters’ Heath',123,147,1],['Kite Downs',138,99,1],['Tegwood',33,291,1],['Bramble Hanger',99,36,1],['Fireless Ridge',297,33,2],['The Knots',237,300,2],['Grizzle Hurst',306,150,2],['Wetfoot Carr',201,108,2],['Weavers’ Dells',291,105,2],['Paperbark Glades',303,309,2],['Dumb Owl Hurst',207,363,2],['Mute Swan Water',198,183,2],['Burners’ Hollow',291,252,2],['Antler Heights',285,363,2],['Halfspan Water',195,45,2],['Kneeling Wood',249,138,2],['Bittersweet Holt',246,48,2],['Acorn Shallows',186,279,2],['Sloe Shaw',297,204,2],['The Open Beaks',228,237,2],['Knuckle Fells',438,84,3],['Heelstone',435,294,3],['Kneecap Crags',363,18,3],['Throat Gill',444,27,3],['The Toothfield',360,231,3],['Shoulderfall',357,159,3],['The Ribs',396,381,3],['Hollow Chest',411,174,3],['Shinbone Scree',372,321,3],['The Palm',411,255,3],['Finger Pike',372,96,3],['Hairgrass',450,222,3],['Midnight Heath',567,36,4],['Blanketfell',504,360,4],['The Pillows',501,27,4],['Brothers’ Lows',561,231,4],['Spademan’s Moor',498,174,4],['The Tossings',561,177,4],['The Small Hours',570,93,4],['Nightbook Moor',501,240,4],['Sitters’ Lows',495,96,4],['Nevercrow Fell',570,363,4],['The Long Beds',534,132,4],['Rope Moor',567,303,4],['Widows’ Candle',501,300,4],['Hayrick Fell',510,-222,5],['Shady Pass',489,-48,5],['Sunburn Ridge',555,-174,5],['Haymakers’ Holt',564,-60,5],['Bee Crags',567,-303,5],['Cherrywood',534,-273,5],['Grasshopper Fell',561,-237,5],['Swimmers’ Mere',558,-114,5],['Paddlers’ Gill',486,-111,5],['The Threshing Floor',483,-165,5],['The Strawberry Stones',483,-309,5],['The Barley Drifts',465,-246,5],['High Street',411,-129,6],['Upper Causeway',339,-306,6],['The Chimney-pots',423,-195,6],['The Attics',399,-252,6],['Weathercock Marsh',369,-189,6],['Steeple Mere',327,-237,6],['Treetop Wood',420,-75,6],['Orchard Fen',324,-51,6],['Temple Roof',324,-177,6],['Bellringers’ Fen',414,-309,6],['Kitchen Mere',375,-66,6],['The Hundred Feet',336,-111,6],['Nobody’s Dingle',264,-249,7],['Pricklehurst',204,-39,7],['Eavesdrop Glade',201,-255,7],['Orphans’ Wood',261,-189,7],['Look-behind Ride',216,-108,7],['Second Thoughts',264,-51,7],['Halfdark',183,-90,7],['Hunted Man’s Chase',261,-306,7],['Trapdoor Wood',270,-132,7],['Watching Heights',189,-303,7],['Tongue Holt',168,-198,7],['Witness Glades',189,-138,7],['The Orchard',51,-189,8],['The Beehives',30,-309,8],['The Haybarns',117,-48,8],['Boatyard Shore',18,-240,8],['The Millpond',33,-123,8],['Church Field',24,-51,8],['The Schoolroom',78,-72,8],['The Smithies',120,-165,8],['The Vineyard',126,-246,8],['The Rose Walk',108,-309,8],['The Glasshouses',111,-114,8]];
const AREAG=[94,23,102,27,90,29,88,21,70,28,78,21,67,29,61,23,94,24,102,26,90,28,88,22,70,28,78,21,67,29,61,23,94,23,102,27,90,27,88,23,70,28,78,21,67,28,61,24,94,25,102,25,90,26,88,24,70,28,78,21,67,28,61,24,94,25,102,25,90,26,88,24,70,27,78,22,67,28,61,24,94,24,102,26,90,26,88,24,70,27,78,22,67,29,61,23,94,25,102,25,90,25,88,25,70,27,78,22,67,29,61,23,94,25,102,25,90,25,88,25,70,27,78,22,67,29,61,23,94,25,102,25,90,25,88,25,70,27,78,22,67,29,61,23,94,25,102,25,90,25,88,25,70,27,78,22,67,29,61,23,94,25,102,25,90,25,88,25,70,26,78,23,67,28,61,24,94,24,102,26,90,25,88,25,70,25,78,24,67,27,61,25,94,24,102,26,90,25,88,25,70,27,78,22,67,27,61,25,94,24,102,26,90,25,88,25,70,27,78,22,67,27,61,25,94,25,102,25,90,25,88,25,70,27,78,22,67,26,62,1,61,25,94,25,102,25,90,25,88,25,70,27,78,22,67,25,62,2,61,25,94,25,102,25,90,25,88,25,70,27,78,22,67,25,62,2,61,25,94,24,102,26,90,25,88,25,70,27,78,22,67,25,62,3,61,24,94,25,102,25,90,25,88,25,70,27,78,22,67,24,62,5,61,23,94,24,102,26,90,26,88,24,70,27,78,22,67,23,62,8,61,21,94,24,102,26,90,26,88,24,70,27,72,2,78,20,67,21,62,11,61,20,94,24,102,26,90,26,88,24,70,26,72,4,78,19,67,20,62,14,61,18,94,23,102,27,90,26,88,24,70,25,72,6,78,18,67,19,62,15,61,18,94,23,102,27,90,26,88,24,70,24,72,9,78,16,67,18,62,16,61,18,94,23,102,27,90,26,88,24,70,23,72,11,78,15,67,18,62,17,61,17,94,23,102,27,90,26,88,24,70,23,72,12,78,14,67,16,62,19,61,17,94,23,102,27,90,26,88,24,74,3,70,19,72,17,78,10,68,3,67,2,68,4,67,7,62,20,61,16,94,16,96,3,94,2,96,2,102,27,90,26,88,22,81,2,74,5,70,16,72,21,78,7,68,11,67,5,62,20,61,16,94,11,96,12,102,27,90,5,83,9,90,11,83,1,88,3,81,21,74,5,70,15,72,26,78,3,68,15,62,21,61,16,94,7,96,17,102,26,83,26,81,24,74,10,70,9,72,30,68,15,62,22,61,15,94,2,96,3,94,1,96,19,102,18,101,1,102,1,101,5,83,26,81,24,74,12,70,7,72,30,68,15,62,22,61,15,96,28,101,4,102,4,101,14,83,26,81,24,74,17,70,2,72,30,68,15,62,21,63,2,61,1,63,5,61,8,96,28,101,22,83,26,81,24,74,19,72,30,68,15,62,19,63,13,61,2,63,3,96,28,101,22,83,26,81,24,74,19,72,30,68,16,62,17,63,19,96,28,101,22,83,26,81,24,74,19,72,30,68,16,62,16,63,20,96,28,101,22,83,26,81,24,74,19,72,30,68,17,62,14,63,21,96,28,101,22,83,26,81,24,74,20,72,29,68,17,62,13,63,22,96,28,101,22,83,26,81,24,74,22,72,27,68,17,62,13,63,22,96,28,101,22,83,26,81,24,74,22,72,27,68,16,57,2,62,11,63,23,96,28,101,22,83,26,81,24,74,23,72,26,68,15,57,5,62,9,63,23,96,28,101,22,83,26,81,24,74,23,72,23,71,3,68,15,57,8,62,4,63,25,96,28,101,22,83,26,81,24,74,22,73,2,72,20,71,5,68,15,57,10,63,27,96,28,101,22,83,26,81,24,74,22,73,3,72,18,71,6,68,15,57,11,63,26,96,27,101,23,83,26,81,24,74,20,73,6,72,15,71,8,68,14,57,13,63,25,96,27,101,23,83,26,81,24,74,19,73,8,72,14,71,8,68,11,57,16,63,25,96,27,101,23,83,26,81,24,74,18,73,11,72,1,71,4,72,6,71,9,68,11,57,17,63,24,96,26,101,24,91,26,81,24,74,17,73,13,71,19,68,11,57,17,63,24,93,5,96,20,101,25,91,27,84,11,81,8,84,2,81,2,74,15,73,16,71,18,68,9,57,1,68,1,57,17,63,24,93,15,96,10,101,25,91,27,84,23,74,13,73,19,71,17,68,8,57,21,63,23,93,17,96,2,93,1,96,4,101,26,91,27,84,23,74,13,73,19,71,17,68,6,57,23,63,23,93,25,101,25,91,26,84,24,77,5,74,10,73,17,71,17,68,5,57,24,63,23,93,25,101,25,91,26,84,24,77,6,74,9,73,17,71,17,68,4,66,1,57,24,63,23,93,25,101,25,91,26,84,24,77,8,74,6,73,18,71,17,68,3,66,3,57,22,59,18,63,6,93,25,100,12,101,13,91,26,84,24,77,13,73,19,71,17,66,7,57,21,59,24,93,25,100,16,101,9,91,26,84,24,77,13,73,19,71,17,66,9,57,2,66,2,57,14,59,25,93,25,100,25,91,26,84,24,77,14,73,18,71,17,66,14,57,13,59,25,93,25,100,25,91,26,84,24,77,14,73,18,71,17,66,15,57,12,59,25,93,25,100,25,91,25,84,25,77,14,73,18,71,17,66,16,57,10,59,26,93,25,100,25,91,25,84,25,77,14,73,18,71,17,66,18,57,8,59,26,93,24,100,26,91,25,84,25,77,15,73,18,71,16,66,19,57,7,59,26,93,24,100,26,91,25,84,25,77,15,73,18,71,16,66,20,57,5,59,27,93,24,100,26,91,25,84,25,77,16,73,17,71,16,66,21,57,3,59,28,93,23,100,27,91,25,84,25,77,16,73,17,71,16,66,23,59,29,93,23,100,27,91,4,92,11,91,10,84,25,77,17,73,17,71,15,66,23,59,29,93,22,100,28,92,25,84,25,77,17,73,16,71,16,66,23,59,29,93,21,100,29,92,26,84,22,89,2,77,17,73,16,71,16,66,23,59,29,93,21,100,29,92,26,84,14,89,10,77,18,73,15,71,16,66,23,59,29,93,21,100,29,92,27,84,5,89,1,84,5,89,12,77,18,73,10,69,15,71,6,66,23,59,29,93,21,100,29,92,28,89,22,77,19,73,8,69,16,71,6,66,23,59,29,97,4,93,3,97,2,93,12,100,29,92,28,89,22,77,19,73,8,69,22,66,23,59,26,64,3,97,19,93,2,97,1,100,28,92,28,89,22,77,19,73,8,69,22,66,23,59,17,64,12,97,22,100,19,103,8,100,1,92,28,89,22,77,20,73,7,69,22,66,21,65,2,59,14,64,15,97,23,100,13,103,14,92,28,89,22,77,20,80,3,73,3,69,23,66,5,65,1,66,7,65,11,59,10,64,18,97,24,103,26,92,27,89,23,77,19,80,3,73,3,69,24,65,1,66,1,65,23,59,3,64,24,97,24,103,26,92,26,85,2,89,22,77,10,80,13,73,1,69,25,65,26,59,1,64,25,97,24,103,26,92,25,85,3,89,22,77,9,80,15,69,25,65,26,64,26,97,24,103,26,92,24,85,5,89,21,77,3,80,21,69,25,65,25,64,27,97,25,103,25,92,23,85,7,89,20,80,24,69,25,65,25,64,27,97,26,103,24,92,22,85,9,89,19,80,24,69,25,65,25,64,27,97,26,103,24,92,21,85,11,89,18,80,25,69,24,65,25,64,27,97,26,103,24,87,8,92,11,85,14,89,17,80,25,69,24,65,25,64,27,97,26,103,24,87,10,92,8,85,15,89,17,80,25,69,24,65,25,64,27,97,25,103,25,87,13,92,4,85,17,89,16,80,26,69,23,65,26,64,26,97,25,103,25,87,16,85,18,89,16,80,26,69,23,65,26,64,26,97,25,103,25,87,16,85,19,89,15,80,26,79,1,69,22,65,26,64,26,97,25,103,25,87,16,85,20,89,14,80,25,79,3,69,21,65,26,64,26,97,23,99,4,103,23,87,16,85,21,89,13,80,24,79,5,69,2,79,3,69,10,75,5,65,26,64,26,97,22,99,7,103,21,87,16,85,22,89,12,80,23,79,12,69,6,75,8,65,26,64,26,97,21,99,9,103,20,87,17,85,22,86,11,80,22,79,11,75,3,69,2,75,11,65,27,64,25,97,19,99,12,103,18,95,1,87,17,85,21,86,12,80,23,79,10,75,16,65,27,64,25,97,18,99,13,103,15,95,4,87,18,85,19,86,13,76,4,80,19,79,10,75,16,65,27,64,25,98,3,97,13,99,17,103,6,95,11,87,18,85,18,86,14,76,5,80,18,79,9,75,17,65,27,64,25,98,6,97,1,98,5,97,3,99,20,95,15,87,18,85,17,86,15,76,5,80,13,79,1,80,3,79,10,75,17,65,27,64,1,60,10,64,1,60,9,64,4,98,14,97,1,99,19,95,16,87,18,85,16,86,16,76,6,80,11,79,15,75,17,65,7,58,3,65,17,60,25,98,15,99,18,95,17,87,17,82,1,85,15,86,17,76,11,80,5,79,16,75,17,58,17,65,3,58,6,60,26,98,16,99,17,95,17,87,16,82,3,85,13,86,18,76,15,79,18,75,16,58,26,60,26,98,16,99,17,95,17,87,15,82,7,85,9,86,19,76,15,79,18,75,16,58,26,60,26,98,17,99,16,95,17,87,13,82,11,85,6,86,20,76,15,79,18,75,16,58,26,60,26,98,17,99,15,95,18,87,11,82,14,85,4,86,21,76,15,79,18,75,16,58,28,60,24,98,17,99,15,95,18,87,9,82,17,85,2,86,22,76,16,79,17,75,16,58,28,60,24,98,17,99,15,95,18,87,8,82,20,86,22,76,16,79,17,75,16,58,28,60,24,98,17,99,15,95,18,87,6,82,22,86,22,76,16,79,17,75,16,58,28,60,24,98,18,99,13,95,19,87,4,82,24,86,22,76,17,79,16,75,16,58,28,60,24,98,18,99,13,95,19,82,29,86,21,76,19,79,14,75,16,58,28,60,24,98,18,99,13,95,19,82,29,86,21,76,19,79,14,75,16,58,29,60,23,98,20,99,11,95,19,82,29,86,21,76,19,79,14,75,16,58,28,60,24,98,20,99,11,95,19,82,30,86,20,76,19,79,15,75,15,58,28,60,24,98,21,99,10,95,19,82,30,86,20,76,20,79,14,75,15,58,28,60,24,98,21,99,10,95,19,82,30,86,20,76,21,79,13,75,15,58,28,60,24,98,22,99,8,95,20,82,30,86,20,76,21,79,9,75,19,58,28,60,24,98,21,99,9,95,20,82,30,86,20,76,21,79,9,75,19,58,31,60,21,98,21,99,9,95,20,82,30,86,20,76,21,79,9,75,19,58,32,60,20,98,21,99,9,95,20,82,30,86,20,76,21,79,9,75,19,58,32,60,20,98,21,99,9,95,20,82,30,86,20,76,20,79,10,75,19,58,32,60,20,98,22,99,8,95,20,82,30,86,20,76,20,79,10,75,19,58,32,60,20,98,22,99,8,95,20,82,30,86,20,76,20,79,11,75,18,58,32,60,20,98,22,99,7,95,21,82,29,86,21,76,20,79,11,75,18,58,33,60,19,98,23,99,6,95,21,82,28,86,22,76,20,79,11,75,18,58,33,60,19,98,24,99,5,95,21,82,28,86,22,76,20,79,11,75,18,58,33,60,19,98,24,99,5,95,21,82,27,86,23,76,20,79,10,75,19,58,34,60,18,8,24,15,17,2,16,26,17,28,15,16,21,34,26,35,21,46,25,44,19,8,24,15,17,2,16,26,17,28,15,16,21,34,27,35,20,46,23,44,21,8,24,15,17,2,16,26,17,28,15,16,21,34,28,35,19,46,23,44,21,8,24,15,14,2,19,26,17,28,15,16,21,34,28,35,19,46,23,44,21,8,24,15,14,2,19,26,17,28,15,16,21,34,26,35,21,46,22,44,22,8,24,15,15,2,18,26,17,28,15,16,21,34,26,35,21,46,22,44,22,8,24,15,15,2,18,26,17,28,15,16,21,34,26,35,21,46,22,44,22,8,24,15,15,2,18,26,17,28,15,16,21,34,25,35,22,46,22,44,22,8,24,15,15,2,18,26,17,28,16,16,20,34,25,35,22,46,22,44,22,8,24,15,15,2,18,26,18,28,15,16,20,34,23,35,24,46,22,44,22,8,24,15,15,2,18,26,18,28,15,16,20,34,23,35,24,46,22,44,22,8,24,15,15,2,18,26,18,28,15,16,20,34,23,35,24,46,22,44,22,8,24,15,16,2,17,26,18,28,15,16,20,34,23,35,24,46,22,44,22,8,24,15,16,2,17,26,18,28,16,16,19,34,23,35,24,46,22,44,22,8,24,15,16,2,17,26,18,28,16,16,19,34,23,35,24,46,22,44,22,8,23,15,17,2,17,26,17,28,18,16,18,34,15,42,4,34,4,35,24,46,22,44,22,8,23,15,17,2,17,26,17,28,18,16,18,34,13,42,9,34,1,35,24,46,22,44,22,8,23,15,17,2,17,26,17,28,18,16,18,34,4,42,1,34,1,42,18,35,23,46,22,44,22,8,23,15,17,2,17,26,17,28,18,16,18,34,3,42,24,35,3,32,1,35,16,46,22,44,22,8,23,15,17,2,17,26,17,28,19,16,17,34,1,42,27,32,4,35,15,46,22,44,22,8,23,15,17,2,17,26,17,28,19,16,17,42,28,32,6,35,12,32,1,46,22,44,19,50,3,8,22,15,18,2,17,26,16,28,20,20,6,16,9,20,2,42,28,32,10,35,7,32,2,52,4,46,17,44,19,50,4,8,21,15,20,2,16,26,16,28,19,20,18,42,28,32,14,35,1,32,4,52,10,46,11,44,2,50,21,8,16,6,6,15,18,13,7,2,10,26,16,28,17,20,20,42,28,32,19,52,21,50,23,8,14,6,9,15,16,13,18,26,16,28,17,20,20,42,28,32,19,52,21,50,23,8,11,6,14,15,12,13,20,26,11,19,5,28,16,20,21,42,28,32,19,52,21,50,23,8,3,6,24,15,9,13,21,19,2,26,8,19,8,28,13,20,22,42,27,32,20,52,21,50,23,6,28,15,6,13,23,19,5,26,4,19,11,28,10,20,23,42,27,32,20,52,21,50,23,6,29,15,3,13,25,19,21,28,8,20,24,42,27,32,20,52,21,50,23,6,31,13,26,19,23,28,5,20,25,42,27,32,20,52,21,50,23,6,32,13,25,19,24,28,3,20,26,42,27,32,20,52,21,50,23,6,32,13,25,19,24,27,3,20,26,42,27,32,20,52,20,54,1,50,23,6,32,13,25,19,24,27,4,20,25,42,27,32,20,52,20,54,2,50,22,6,32,13,25,19,24,27,5,20,24,42,26,32,21,52,19,54,4,50,21,6,32,13,25,19,23,27,7,20,23,42,26,32,21,52,18,54,6,50,20,6,32,13,25,19,23,27,8,20,22,42,25,32,22,52,17,54,8,50,19,6,31,12,2,13,24,19,22,27,10,20,21,42,25,32,22,52,16,54,10,50,18,6,30,12,5,13,22,19,21,27,12,20,20,42,25,32,22,52,15,54,12,50,17,6,30,12,7,13,20,19,20,27,14,20,19,42,25,32,22,52,15,54,13,50,16,6,29,12,11,13,17,19,19,27,16,20,18,42,26,32,21,52,14,54,15,50,15,6,29,12,13,13,15,19,19,27,17,20,17,42,26,32,21,52,13,54,17,50,14,6,28,12,16,13,13,19,19,27,18,20,8,18,8,37,1,42,25,32,21,52,12,54,19,50,13,7,5,6,22,12,19,13,11,19,18,27,20,20,4,18,11,37,7,42,2,37,4,42,12,32,22,52,11,54,21,50,12,7,7,6,20,12,22,13,8,19,18,27,20,18,15,37,16,42,9,32,22,52,10,54,23,50,11,7,16,6,11,12,25,13,5,19,17,27,20,18,16,37,17,42,7,39,2,32,21,52,9,54,24,49,11,7,26,12,29,13,1,12,1,19,16,27,21,18,16,37,20,42,2,39,7,32,18,52,9,54,23,49,12,7,26,12,31,19,15,27,22,18,16,37,21,39,10,32,16,48,10,54,21,49,13,7,26,12,31,19,14,27,23,18,16,37,20,39,14,32,13,48,11,54,19,49,14,7,26,12,31,19,14,27,22,18,17,37,20,39,16,32,11,48,12,54,17,49,15,7,27,12,30,23,14,27,22,18,17,37,20,39,20,32,7,48,13,54,15,49,16,7,27,12,30,23,15,27,21,18,17,37,20,39,23,32,4,48,14,54,13,49,17,7,28,12,29,23,16,27,19,18,18,37,20,39,25,32,2,48,17,54,9,49,18,7,28,12,29,23,17,27,18,18,18,37,20,39,26,32,1,48,18,54,7,49,19,7,28,12,26,3,3,23,18,27,17,18,18,37,20,39,27,48,19,54,5,49,20,7,28,4,1,12,23,3,5,23,18,27,17,18,18,37,19,39,28,48,20,54,3,49,21,7,27,4,3,12,19,3,8,23,19,27,15,18,19,37,19,39,28,48,21,54,1,49,22,7,26,4,5,12,17,3,9,23,20,27,12,30,3,18,18,37,19,39,28,48,21,49,23,7,25,4,7,12,14,3,11,23,21,27,9,30,6,18,17,37,18,39,29,48,21,49,23,7,25,4,9,12,2,4,1,12,7,3,13,23,22,27,5,30,10,18,16,37,18,39,29,48,22,49,22,7,24,4,14,12,3,3,16,23,23,27,2,30,14,18,14,37,18,39,29,48,22,49,22,7,24,4,16,3,17,23,23,30,19,18,11,37,18,39,28,43,1,48,22,49,22,7,23,4,17,3,17,23,22,30,21,18,10,37,17,39,27,43,3,48,22,49,22,7,23,4,17,3,17,23,22,30,22,18,9,37,17,39,25,43,5,48,22,49,22,7,22,4,18,3,17,23,21,30,24,18,8,37,17,39,23,43,7,48,22,49,22,7,20,4,20,3,17,23,20,31,1,30,24,18,8,37,16,39,23,43,8,48,22,49,22,7,19,4,21,3,17,23,20,31,1,30,25,18,7,37,16,39,22,43,9,48,22,49,22,7,4,1,15,4,21,3,17,23,20,31,2,30,27,18,4,36,16,39,21,43,10,48,21,47,10,49,13,1,19,4,21,3,17,23,19,31,3,30,29,18,2,36,17,39,17,43,13,48,20,47,13,49,11,1,20,4,20,3,17,23,18,31,5,30,30,36,18,39,15,43,14,48,20,47,24,1,21,4,19,3,17,23,17,31,7,30,29,36,20,39,12,43,15,51,20,47,24,1,22,4,18,3,17,23,14,31,11,30,28,36,22,39,9,43,16,51,20,47,24,1,22,4,18,3,17,23,12,31,14,30,24,24,3,36,23,39,2,41,2,39,2,43,18,51,20,47,24,1,23,4,17,3,17,23,11,31,16,30,21,24,5,36,23,41,5,43,19,51,20,47,24,1,23,4,17,3,17,23,10,31,18,30,17,24,8,36,23,41,6,43,18,51,20,47,24,1,24,4,16,3,17,23,8,31,20,30,15,24,10,36,22,41,7,43,18,51,20,47,24,1,25,4,13,0,3,3,16,29,5,23,2,31,22,30,11,24,13,36,22,41,8,43,17,51,20,47,24,1,26,4,10,0,8,3,13,29,6,23,1,31,23,30,8,24,15,36,21,41,10,43,16,51,20,47,24,1,26,4,7,0,15,3,9,29,7,31,24,30,5,24,17,36,21,41,11,43,15,51,20,47,24,1,27,4,5,0,17,3,8,29,7,31,25,30,1,24,20,36,20,41,13,43,14,51,21,47,23,1,27,4,4,0,19,3,7,29,7,31,25,24,21,36,19,41,15,43,13,51,21,47,23,1,28,4,2,0,22,3,5,29,8,31,24,24,21,36,19,41,15,43,13,51,21,47,23,1,28,0,28,3,1,29,8,31,23,24,22,36,19,41,16,43,12,51,21,47,23,1,28,0,29,29,8,31,23,24,22,36,18,41,19,43,10,51,21,47,23,1,27,0,30,29,9,31,21,24,23,36,18,41,19,43,10,51,21,47,23,1,27,0,30,29,10,31,20,24,23,36,18,41,21,43,8,51,21,47,23,1,27,0,30,29,10,31,20,24,23,36,17,41,23,43,7,51,21,47,23,1,2,14,3,1,22,0,30,29,11,31,19,24,23,36,16,41,25,43,6,51,21,47,23,14,5,1,21,0,31,29,11,31,19,24,23,36,15,41,27,43,5,51,21,47,23,14,19,1,7,0,30,10,1,29,11,31,19,24,23,36,15,41,26,33,2,43,2,33,1,43,1,51,22,47,10,55,12,14,26,0,28,10,3,29,11,31,6,17,13,24,23,36,14,41,26,33,7,51,22,55,22,14,26,0,26,10,5,29,12,31,3,17,16,24,22,40,1,36,7,40,7,41,23,33,9,56,21,55,23,14,27,0,22,10,8,29,12,17,20,24,21,40,16,41,20,33,11,56,21,55,23,14,27,0,21,10,9,29,12,17,21,24,20,40,17,41,18,33,12,56,21,55,23,14,28,0,18,10,11,29,12,17,21,24,20,40,18,41,16,33,13,56,21,55,23,14,27,5,3,0,15,10,12,29,12,17,22,24,1,21,5,24,3,21,1,24,4,21,5,40,19,41,13,33,15,56,21,55,23,14,27,5,4,0,12,10,14,29,11,17,24,21,6,24,2,21,1,24,3,21,6,40,20,41,10,33,17,56,21,55,23,14,26,5,7,0,9,10,15,29,11,17,24,21,18,40,21,41,8,33,18,56,21,55,23,14,26,5,10,0,4,10,17,29,10,17,25,21,18,40,22,41,5,33,20,56,21,55,23,14,25,5,13,10,19,29,10,17,25,21,18,40,23,41,3,33,21,56,21,55,23,14,24,5,14,10,19,29,9,17,26,21,18,40,23,41,2,33,22,56,21,55,23,14,23,5,16,10,18,29,9,17,26,21,18,40,23,33,24,56,22,55,22,14,23,5,16,10,18,29,8,17,27,21,18,40,23,33,24,56,22,55,22,14,23,5,16,10,18,29,8,17,26,21,19,40,24,33,23,56,22,55,22,14,23,5,16,10,18,29,8,17,25,21,20,40,24,33,23,56,22,55,22,14,22,5,18,10,17,29,7,17,26,21,20,40,23,33,24,56,22,55,22,14,22,5,18,10,17,29,7,17,26,21,20,40,24,33,23,56,22,55,22,14,19,5,1,14,1,5,19,10,17,29,7,22,1,17,25,21,20,40,24,33,23,56,22,55,22,14,18,5,23,10,16,29,7,22,3,17,24,21,19,40,25,33,22,56,22,55,22,14,17,5,23,10,17,29,7,22,6,17,21,21,19,40,25,33,22,56,22,55,22,11,6,14,7,11,4,5,23,10,17,29,5,22,10,17,18,25,2,21,18,40,25,33,22,56,22,55,22,11,18,5,22,10,17,29,5,22,12,17,15,25,7,21,14,40,25,33,22,56,11,45,1,56,10,55,11,53,8,55,3,11,19,5,22,10,16,29,5,22,13,17,11,25,12,21,12,40,25,33,22,45,22,53,22,11,20,5,21,9,4,10,12,29,5,22,16,17,7,25,15,21,10,40,25,33,22,45,22,53,22,11,20,5,20,9,7,10,10,29,5,22,17,17,1,22,1,17,1,22,1,25,22,21,5,40,27,33,20,45,22,53,22,11,21,5,18,9,9,10,1,9,3,10,5,29,2,22,24,25,27,40,27,33,20,45,22,53,22,11,22,5,16,9,19,22,26,25,27,40,27,33,20,45,22,53,22,11,22,5,15,9,20,22,26,25,27,40,25,38,7,33,15,45,22,53,22,11,23,5,13,9,21,22,26,25,27,40,1,38,1,40,21,38,11,33,13,45,22,53,22,11,24,5,11,9,22,22,26,25,27,38,6,40,16,38,14,33,11,45,22,53,22,11,25,5,9,9,23,22,26,25,27,38,7,40,1,38,2,40,4,38,1,40,1,38,2,40,2,38,17,33,10,45,22,53,22,11,26,5,1,11,1,5,5,9,24,22,26,25,27,38,38,33,9,45,22,53,22,11,29,5,3,9,25,22,26,25,27,38,46,33,1,45,22,53,22,11,30,9,27,22,26,25,27,38,47,45,22,53,22,11,30,9,27,22,26,25,27,38,47,45,22,53,22,11,30,9,27,22,26,25,27,38,47,45,22,53,22,11,29,9,28,22,26,25,27,38,47,45,22,53,22,11,28,9,29,22,26,25,27,38,47,45,22,53,22,11,28,9,29,22,26,25,27,38,47,45,22,53,22,11,28,9,29,22,26,25,27,38,47,45,22,53,22,11,28,9,29,22,26,25,27,38,47,45,22,53,22,11,28,9,29,22,26,25,27,38,47,45,22,53,22,11,28,9,29,22,26,25,27,38,47,45,22,53,22,11,27,9,30,22,26,25,27,38,47,45,22,53,22,11,27,9,30,22,26,25,27,38,47,45,22,53,22];
let AREAI=-1,AREAB=null;
function areaAt(mx,my){if(!AREAB){AREAB=new Uint8Array(201*254);let o=0;for(let i=0;i<AREAG.length;i+=2){AREAB.fill(AREAG[i],o,o+AREAG[i+1]);o+=AREAG[i+1]}}
 const f=(i,j)=>AREAB[Math.max(0,Math.min(253,j))*201+Math.max(0,Math.min(200,i))],i=Math.floor(mx/3),j=Math.floor((my+360)/3),z=regOf(mx,my);let a=f(i,j);
 if(AREAS[a][3]!==z)for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const b=f(i+di,j+dj);if(AREAS[b][3]===z){a=b;break}}return a}
function areaUpd(mx,my){const a=areaAt(mx,my);if(a!==AREAI){AREAI=a;if(S&&S.loc==='wild')render()}}
function hereName(){if(!S)return'';if(S.loc!=='wild')return(LOC[S.loc]||LOC.wild).n;if(AREAI<0&&S.px!==undefined)AREAI=areaAt(S.px/MSC+300,S.pz/MSC+200);const a=AREAS[AREAI];return a?a[0]:LOC.wild.n}
function placeName(loc,x,z){if(loc!=='wild')return LOC[loc]?LOC[loc].n:'';if(x===undefined||z===undefined)return LOC.wild.n;const a=AREAS[areaAt(x/MSC+300,z/MSC+200)];return a?a[0]:LOC.wild.n}
const HAVENS=['aldmere','hollowbrook','shepherd','wardens','brackenford','ashwillow','fernhold','elderglade','greystead','hammerfall','lanternwatch','frostholt','stiltby','greenhearth','lastlight','hallowstone','warmwell','cuttersknoll','applegarth','emberwatch'];
const WX={
 clear:{n:'Clear',t:1,f:1,m:1},cloud:{n:'Overcast',t:1,f:1,m:0},mist:{n:'Mist',t:1.1,f:1,m:0},drizzle:{n:'Drizzle',t:1.1,f:1.1,m:0},
 rain:{n:'Rain',t:1.25,f:1.25,m:-1},storm:{n:'Storm',t:1.5,f:1.5,m:-3},snow:{n:'Snow',t:1.4,f:1.4,m:-1}};
const WXS=[{clear:3,cloud:3,mist:2,drizzle:2,rain:3,storm:1},{clear:2,cloud:3,mist:1,snow:3,rain:2,storm:1},{clear:4,cloud:3,mist:1,drizzle:2,rain:2,storm:1},{clear:6,cloud:3,drizzle:1,rain:1,storm:1}];
/* boss lairs */
const LAIRS={
 varek:{at:'crowhollow',g:'varek',lv:7,q:'e1_5',n:'Skrand',after:1},
 skethra:{at:'webbed',g:'skethra',lv:15,q:'e2_7',n:'Nytra, the Mother of Threads',after:1},
 gorgath:{at:'grimscar',g:'gorgath',lv:20,q:'e3_5',n:'Kasgar the Gravedigger',after:1},
 herald:{pt:[548,150],g:'herald',lv:24,q:'e4_4',n:'Pelsar, the Grey Herald',pn:'The Black Stones',after:1},
 hollowking:{at:'kingsbarrow',g:'hollowking',lv:25,q:'e4_6',n:'King Nemir',after:1},
 tusk:{pt:[95,150],g:'tusk',lv:5,q:'tusk',n:'Old Kuil',pn:'Old Kuil’s wallow',after:1},
 nettle:{pt:[118,64],g:'nettle',lv:7,q:'nettle',n:'Mother Dilga',pn:'Gallows Copse',after:1},
 greymane:{pt:[322,135],g:'greymane',lv:14,q:'greymane',n:'Pilkan',pn:'Pilkan’s run',after:1},
 whitebear:{pt:[395,300],g:'whitebear',lv:18,q:'whitebear',n:'Baltlok',pn:'Baltlok’s den',after:1},
 skarn:{pt:[462,180],g:'skarn',lv:19,q:'skarn',n:'Pokal, King Under the Hill',pn:'The old mine-head',after:1},
 drowned:{pt:[515,332],g:'drowned',lv:23,q:'drowned',n:'The Bride of the Mere',pn:'The Bride’s Mere',after:1},
 morthil:{pt:[492,112],g:'morthil',lv:25,q:'morthil',n:'Kunigar the Barrow-priest',pn:'The northern mounds',after:1},
 rimefang:{at:'rimefang',g:'rimefang',lv:30,q:'rimefang',n:'Serksha',al:1},hrimgar:{at:'hrimgar',g:'hrimgar',lv:31,q:'hrimgar',n:'Ledgrob the Ice-digger',al:1},
 mooze:{at:'slimepits',g:'mooze',lv:36,q:'mooze',n:'Mother Gleiv',al:1},gloomwing:{at:'droning',g:'gloomwing',lv:37,q:'gloomwing',n:'Zirza',al:1},
 mossjaw:{at:'mossjaw',g:'mossjaw',lv:41,q:'mossjaw',n:'Samangrob the Mossback',al:1},fairspeech:{at:'fairspeech',g:'fairspeech',lv:43,q:'e7_5',n:'Lord Gerkalb',after:1},
 ysgrim:{at:'coldforge',g:'ysgrim',lv:31,q:'e5_6',n:'Speigin, Keeper of the Shut Room',after:1},sallow:{at:'drownroad',g:'sallow',lv:37,q:'e6_5',n:'Dugnar, the Alderman Who Laughed',after:1},
 gharn:{at:'trollpits',g:'gharn',lv:46,q:'gharn',n:'Juodgrob',al:1,best:1},ulgrath:{at:'ulgrath',g:'ulgrath',lv:48,q:'ulgrath',n:'Grobkaral, King of the Diggers',al:1,best:1},
 vaelmor:{at:'vaelmor',g:'vaelmor',lv:48,q:'e8_4',n:'Captain Seshel, the First Torch',after:1,best:1},morvane:{at:'ashthrone',g:'morvane',lv:50,q:'e8_6',n:'Queen Liepsna',after:1,best:1}};
/* ---------- PEOPLE ---------- */
const NPC={
 // standing quartermasters: goods sold only to those the people trust
 qm_march:{n:'Quartermaster Gedmin Halfsack',r:'quartermaster of Baltamur',at:'aldmere',dx:-30,dz:22,lv:10,rshop:'march',look:{tunic:'#4a6a3a',sleeve:'#8a6a3a',hair:'#6a4a2a',bs:2,w:1.1},
  lines:['“Standing is earned, not bought. Once it is earned I will sell you anything on this wall.”','“They call me Halfsack. I once gave somebody short measure, and I was fourteen, and that is the name that I got.”']},
 qm_wold:{n:'Nendra Wetsleeve',r:'keeper of the Ford-stores',at:'brackenford',dx:24,dz:2,lv:10,rshop:'wold',look:{tunic:'#3e5a4a',skirt:1,hair:'#8a5a2a',long:1,fem:1},
  lines:['“Ford-folk look after their own. Show us that you are one of ours and the stores are open to you.”','“I have a blackbird that sits on that beam all day with its mouth open. I used to think it was hungry.”']},
 qm_elves:{n:'Smiltin',r:'of the family of the wren',at:'elderglade',dx:-9,dz:-2,lv:20,rshop:'elves',look:{tunic:'#d8d8c8',cloak:'#4a6a8a',skirt:1,hair:'#e8d8a0',long:1,fem:1},
  lines:['“We do not sell to strangers. To friends, we sometimes give.”','“Ours is the wren. It is the smallest bird in the wood and the loudest, and I have been doing it every morning for four hundred years. My neighbours are very patient.”']},
 qm_dwarves:{n:'Vario Handsel',r:'keeper of the stores of Kujar',at:'hammerfall',dx:-2,dz:12,lv:18,rshop:'dwarves',look:{tunic:'#6a3a1a',sleeve:'#5a5a62',heavy:1,hair:'#8a3a1a',bs:4,w:1.25},
  lines:['“Kujar work. It will not break, and we are not allowed to tell you how long it took.”','“Count the rings in the beard. That is how many times somebody has given his best thing away. Never ask a dwarf why there is a gap.”']},
 qm_wardens:{n:'Sister Zibuta',r:'keeper of the wardens’ stores',at:'lanternwatch',dx:9,dz:-4,lv:22,rshop:'wardens',look:{tunic:'#3a3a44',cloak:'#2a2a30',skirt:1,hair:'#a8a29a',long:1,fem:1},
  lines:['“Lamps, wicks, oil. We get through a good deal of it. Nobody here has ever put one out.”','“They do not mean any harm, the dead. They would like you to stop walking about on top of them.”']},
 // Aldmere
 edric:{n:'Mayor Vaidot Barley',r:'mayor of Baltamur',at:'aldmere',dx:0,dz:-30,lv:30,look:{tunic:'#2c3e66',cloak:'#7a2e24',sleeve:'#9aa0a8',heavy:2,hair:'#8a8a86',bs:3,wpn:'sword'},
  lines:['“I was only being polite.”','“The city is built of very good stone. All the same size, and all worn smooth on one side. I have never thought to ask where they got it.”']},
 brannoc:{n:'Captain Girvid Latch',r:'captain of the gate',at:'aldmere',dx:-12,dz:58,lv:14,look:{tunic:'#7a2e24',sleeve:'#80868e',heavy:2,helm:'#80868e',hair:'#3a2a20',bs:2,wpn:'sword',shield:1},
  lines:['“It is a gate. It is open or it is shut. At the moment it is open.”','“Thirty years on this gate, and I have never let in anybody that I should not have. He did not come in. We went out to him.”']},
 orla:{n:'Mistress Rasa Fennel',r:'healer of Baltamur',at:'aldmere',dx:22,dz:10,lv:9,heal:1,look:{tunic:'#5a7a5a',skirt:1,hair:'#a8a29a',long:1,fem:1},
  lines:['“Sit down before you fall down.”','“A healer borrows from Vasara, and you say thank you to her when it works. When it does not, you say it anyway.”']},
 tobin:{n:'Kepal Warmfoot',r:'keeper of The Second Helping',at:'aldmere',dx:8,dz:-12,lv:5,look:{tunic:'#8a6a3a',hair:'#6a3a20',w:1.2},
  lines:['“A bed and a hot supper, four pennies. If you are still hungry afterwards, then that was only the first half.”','“What would the seventeenth have given? My people say seconds. You may laugh. You have never been the ninth child at a table.”']},
 hesk:{n:'Kardan the Smith',r:'smith of Baltamur',at:'aldmere',dx:-24,dz:4,lv:12,shop:'aldmere',look:{tunic:'#4a3a2a',hair:'#2a2018',bs:3,w:1.2},
  lines:['“Steel is steel. But some steel is better. Mine.”']},
 wenna:{n:'Old Pletka',r:'gossip, and proud of it',at:'aldmere',dx:30,dz:34,lv:2,look:{tunic:'#6a5a6a',skirt:1,hair:'#d8d8d0',long:1,fem:1,h:.94},
  lines:['“My cousin’s boy went over the Srovin to cut timber. He says that you can hear yourself blink in there. He came home and slept with the window open, just for the noise.”','“The mayor walks about at night now. He goes round to look whether people’s fires are lit.”','“There is a country in the east where nobody goes to bed. I ask you. When do they do their thinking?”']},
 // Hollowbrook
 dunstan:{n:'Malvin Dust',r:'miller of Malun',at:'hollowbrook',dx:10,dz:6,lv:4,look:{tunic:'#c8c0a8',hair:'#8a6a3a',w:1.15},
  lines:['“Flour on everything. Even the cat.”']},
 gil:{n:'Javin Longfurrow',r:'farmer',at:'hollowbrook',dx:-10,dz:12,lv:3,look:{tunic:'#6a5a3a',hair:'#4a3020',bs:1},
  lines:['“The barley up on Barefoot Downs is always a hand higher than ours. You plough round the top, and you take your boots off to do it. My father never said why. He just looked at my boots.”']},
 elsie:{n:'Stoga Thatch',r:'thatcher’s wife',at:'hollowbrook',dx:2,dz:-12,lv:2,look:{tunic:'#b8902a',skirt:1,hair:'#7a4a2a',long:1,fem:1},
  lines:['“You have a look of the road about you. Mind your boots. There are vagils on the ridge.”','“Malvin’s wheel squeaks like a pig. It has done for nine years. I would miss it.”']},
 // Shepherd's Rest
 maddock:{n:'Kerdin Halfacre',r:'shepherd of Avin',at:'shepherd',dx:6,dz:5,lv:5,look:{tunic:'#7a6a4a',cloak:'#5a4a30',hair:'#9a9a9a',bs:3},
  lines:['“Sheep are fools, but they are honest fools.”']},
 ivy:{n:'Smilga',r:'shepherd’s daughter',at:'shepherd',dx:-6,dz:8,lv:1,look:{tunic:'#5a7a8a',skirt:1,hair:'#c08a50',long:1,fem:1,h:.86},
  lines:['“I named every lamb. Then I stopped, because of the wolves.”','“A wolf came and lay down on the other side of our fire last night. Pa said to keep still. It looked quite comfortable. That was the worst part.”']},
 // Wardens' Watch
 kael:{n:'Warden Kestin Farlook',r:'warden of the eastern watch',at:'wardens',dx:5,dz:-6,lv:13,look:{tunic:'#4a4a3a',cloak:'#3f5238',hood:1,hair:'#3a2a20',wpn:'bow'},
  lines:['“I have it all written down. I could tell you to the quarter of an hour when I ought to have said something.”']},
 sela:{n:'Warden Budrin',r:'warden of the eastern watch',at:'wardens',dx:-6,dz:4,lv:10,look:{tunic:'#4a4a3a',cloak:'#3f5238',hair:'#2a2018',long:1,fem:1,wpn:'bow'},
  lines:['“Cross at the ford and keep to the road. If you stop in the wood, put your back against something.”','“Brastav pays well for wolf-pelts. They have plenty to spare.”']},
 // Brackenford
 hadrian:{n:'Reeve Domant Slowford',r:'reeve of Brastav',at:'brackenford',dx:0,dz:-22,lv:24,look:{tunic:'#3a5a4a',cloak:'#2a3a30',hair:'#6a6a66',bs:2},
  lines:['“There is nothing the matter with the birds.”']},
 osric:{n:'Huntmaster Medard Quill',r:'master of the hunt',at:'brackenford',dx:-18,dz:6,lv:16,look:{tunic:'#5a4a30',cloak:'#4f5d48',hood:1,hair:'#2a2018',bs:3,wpn:'bow'},
  lines:['“Wolves I understand. Vilkar I respect. The Voragh I never hear until I have trodden on one.”']},
 pell:{n:'Old Keltin the Ferryman',r:'ferryman',at:'brackenford',dx:-30,dz:-6,lv:8,look:{tunic:'#3d4a6b',hair:'#a8a29a',bs:1},
  lines:['“I would rather not say.”']},
 bera:{n:'Greta Nimble',r:'trader',at:'brackenford',dx:16,dz:10,lv:9,shop:'brackenford',look:{tunic:'#8a3a2a',skirt:1,hair:'#2a2018',long:1,fem:1},
  lines:['“Elven blades, river-pearls, dried trout. Something for every purse. Not the white money. I took one of those once, and I have not been able to do my accounts since.”']},
 anselm:{n:'Brother Upin',r:'keeper of the river-shrine',at:'brackenford',dx:20,dz:-14,lv:11,heal:1,look:{tunic:'#c8c0b0',robe:1,hair:'#8a8a86',hs:'crop'},
  lines:['“Lietis wept, and that was the rain and the rivers and the sea. She never did find out what it was about. People come and sit here when they have the same trouble.”','“There are Elves at Lakstin, south in the wood. Go early. Go before it gets light, and do not talk.”']},
 // Ashwillow
 marrow:{n:'Elder Seniuna',r:'elder of Karklin',at:'ashwillow',dx:0,dz:-8,lv:12,look:{tunic:'#6a5a3a',hair:'#d8d8d0',bs:4,h:.96},
  lines:['“I can do the wren, a bit. The rest of it went with my great-grandmother.”']},
 wynn:{n:'Kirvin the Woodcutter',r:'woodcutter',at:'ashwillow',dx:-9,dz:7,lv:10,look:{tunic:'#5a4632',hair:'#7a4a2a',bs:2,w:1.2,wpn:'axe'},
  lines:['“There are vagils in the wood with our axe-heads on their arrows. I should not mind so much if they had asked.”']},
 tamsin:{n:'Little Uga',r:'woodcutter’s child',at:'ashwillow',dx:8,dz:9,lv:1,look:{tunic:'#8a3a5a',skirt:1,hair:'#d8b860',long:1,fem:1,h:.7},
  lines:['“I saw a bear as big as a house. Well. A shed.”','“Gran can make a noise like a bird. She only does it if you promise not to tell the reeve.”']},
 // Fernhold
 rowan:{n:'Shermin Galestep',r:'trapper',at:'fernhold',dx:5,dz:5,lv:14,look:{tunic:'#4a4a32',cloak:'#3f5238',hair:'#6a3a20',long:1,fem:1,wpn:'bow'},
  lines:['“Walk quiet, or walk elsewhere. It makes no odds to what is out there. It walks quieter.”']},
 hob:{n:'Old Spastin',r:'old trapper',at:'fernhold',dx:-6,dz:3,lv:9,look:{tunic:'#5a4a3a',hair:'#a8a29a',bs:3,h:.95},
  lines:['“Forty years in this wood. I lost two fingers and a wife. I kept the fingers.”','“East of here the trees stop and the stones start. They have very funny names for their hills up there.”']},
 // Elderglade
 ilyria:{n:'Lady Lakstina',r:'of the family of the nightingale',at:'elderglade',dx:0,dz:-6,lv:40,look:{tunic:'#c8d0d8',skirt:1,cloak:'#8a96a0',hair:'#e8dca0',long:1,fem:1,h:1.06,w:.92,skin:'#ecd8c4',ears:'elf'},
  lines:['“An Elf who has taught the whole of her song to somebody else is finished, and goes out the way that a sound does. We call it being answered. I have been keeping one verse back. Everybody knows. They are kind about it.”']},
 thalion:{n:'Strazdin',r:'of the family of the thrush',at:'elderglade',dx:7,dz:5,lv:28,look:{tunic:'#5a6a4a',cloak:'#7a8a6a',hair:'#2a2420',long:1,h:1.06,w:.92,skin:'#ecd8c4',ears:'elf',wpn:'bow'},
  lines:['“The thrush says everything twice. It is so that you know that he meant it.”','“What would the seventeenth have given? We say an ending. Nothing that we love has ever finished properly.”']},
 // Greystead
 garra:{n:'Headwoman Audra Cleft',r:'headwoman of Skaldun',at:'greystead',dx:0,dz:-10,lv:22,look:{tunic:'#5a5a5a',cloak:'#3a3a3a',hair:'#8a8a86',long:1,fem:1,wpn:'axe'},
  lines:['“They are only names. Knuckle Fells. The Ribs. You have to call a hill something.”']},
 corin:{n:'Ozin Crag',r:'shepherd of the fells',at:'greystead',dx:-12,dz:6,lv:15,look:{tunic:'#4a3a2a',cloak:'#2a2622',hair:'#2a2018',bs:2,wpn:'spear'},
  lines:['“The Vilkar do not take a lamb up here. They take the flock, and then the shepherd.”']},
 mira:{n:'Zola the Herbwife',r:'herbwife',at:'greystead',dx:12,dz:8,lv:14,heal:1,look:{tunic:'#6a7a5a',skirt:1,hair:'#4a3020',long:1,fem:1},
  lines:['“Stonebloom only grows where the rock is warm. I have never liked to think about why it should be warm.”']},
 fennick:{n:'Old Kasin',r:'old miner',at:'greystead',dx:6,dz:-18,lv:6,look:{tunic:'#6a6458',hair:'#d8d8d0',bs:3,h:.92},
  lines:['“The Grobars dug up my field and never looked at me. I stood there and shouted at them. It is very lowering.”','“The moor? I went there once. I asked for a bed, and they had to look it up.”']},
 // Hammerfall
 thrain:{n:'Gelzin Openhand',r:'foreman of Kujar',at:'hammerfall',dx:0,dz:-6,lv:26,look:{tunic:'#2f4f6a',hair:'#6a3a20',beard:1,bs:4,h:.78,w:1.3,heavy:2,sleeve:'#80868e',wpn:'axe'},
  lines:['“You show your palms when you come in, both of them, empty. It is manners. It is also so that I can see what you want.”']},
 dvalin:{n:'Kalvis Emptyshelf',r:'smith, with nothing on the shelf',at:'hammerfall',dx:-8,dz:6,lv:20,shop:'hammerfall',look:{tunic:'#3a3a3a',hair:'#1c1714',beard:1,bs:4,h:.78,w:1.3},
  lines:['“Dwarf-forged. Take it quickly, before I give it to somebody.”']},
 nori:{n:'Uolin Deepbreath',r:'miner',at:'hammerfall',dx:8,dz:4,lv:15,look:{tunic:'#5a5a2a',hair:'#a05a30',beard:1,bs:3,h:.78,w:1.3},
  lines:['“Put your ear to that wall. That is not water.”','“What would the seventeenth have given? Rest. Ask any dwarf. There is always more to do.”']},
 // Lanternwatch
 morwen:{n:'Warden-captain Budvila',r:'captain of the wardens of Ziburin',at:'lanternwatch',dx:0,dz:-7,lv:32,look:{tunic:'#3a3a40',cloak:'#6a6a70',hood:1,hair:'#d8d8d0',long:1,fem:1,heavy:3,sleeve:'#a8b0ba',wpn:'sword'},
  lines:['“I have read everything here twice. If you have a book on you, even a bad one, I would be grateful.”']},
 aldous:{n:'Brother Zvakar',r:'lamplighter',at:'lanternwatch',dx:-7,dz:5,lv:21,heal:1,look:{tunic:'#c8c0b0',robe:1,hair:'#8a8a86',hs:'bald',beard:1,bs:2},
  lines:['“Light is a small thing. That is why there has to be so much of it.”']},
 hask:{n:'Sergeant Kietan',r:'sergeant of the lamp-line',at:'lanternwatch',dx:7,dz:4,lv:24,shop:'lanternwatch',look:{tunic:'#3a3a40',cloak:'#2a2a2e',helm:'#5a5a5a',hair:'#2a2018',bs:2,heavy:2,sleeve:'#80868e',wpn:'sword',shield:1},
  lines:['“Oil, draughts, steel. Buy what you need. The shop does not shut. Nothing here shuts.”']},
 edda:{n:'Duoba the Gravedigger',r:'gravedigger',at:'lanternwatch',dx:-3,dz:11,lv:12,look:{tunic:'#4a4038',skirt:1,hair:'#3a2a20',long:1,fem:1,w:1.15},
  lines:['“I dig them down and they get up again. I have buried my uncle four times. The first time we had a cake.”','“He was a real king once, Nemir. He had four brothers and a nephew. They are all in there with him. That is where the family goes.”']},
 // ---- the North ----
 brynja:{n:'Ledina Sawyer',r:'ice-cutter of Krosnin',at:'frostholt',dx:-6,dz:8,lv:30,look:{tunic:'#d8d2c4',cloak:'#8a7a5a',hood:1,hair:'#e0c890',long:1,fem:1,skirt:1,wpn:'spear'},
  lines:['“Keep moving and keep your hood up. The cold is quieter than the wolves, and it gets more of us.”','“We have one holiday, the Feast of the Midge. You stand in a row and scratch. It has been going on for sixteen hundred years, and nobody knows what a midge is.”']},
 hald:{n:'Old Saltin',r:'dwarf of the frozen road',at:'frostholt',dx:8,dz:6,lv:32,shop:'frostholt',look:{tunic:'#4a5a6a',cloak:'#5a4a3a',hair:'#c8c8c0',beard:1,bs:4,h:.78,w:1.3,heavy:2,sleeve:'#8a98a8',wpn:'axe'},
  lines:['“It was about so high, and yellow, and it was not for anything. That is what I cannot get them to see. It was not <i>for</i> anything.”','“Ledgrob sits on his stones up there and counts the travellers that he has eaten. He is a poor counter.”']},
 peatwenna:{n:'Durpa Inch',r:'keeper of the Measuring Post',at:'stiltby',dx:-8,dz:4,lv:34,look:{tunic:'#5a4a30',skirt:1,hair:'#6a4a2a',long:1,fem:1,w:1.1},
  lines:['“Don’t step where the moss is brightest. That is somebody’s chimney.”','“The slugs eat anything that holds still. Even the peat-stacks. Even Old Garrick once, but he was asleep.”']},
 eelman:{n:'Ungur Eelpot',r:'eel-catcher',at:'stiltby',dx:7,dz:7,lv:35,shop:'stiltby',look:{tunic:'#3a4a3a',hair:'#3a3020',bs:3,cloak:'#4a4030',hood:1,wpn:'spear'},
  lines:['“Hear the humming? That’s the flies. When it stops, duck.”','“I tie up to the weathercock out on Weathercock Marsh. It still turns. I find that I don’t like to look down.”']},
 marigold:{n:'Milda Threedoors',r:'keeper of Pastog',at:'greenhearth',dx:-6,dz:3,lv:40,look:{tunic:'#6a8a4a',skirt:1,hair:'#c89a50',long:1,fem:1},
  lines:['“Come in. No, do not tell me. There is soup.”','“The doors stay open at night as well. I lie there and listen to them being open. You get used to it. I am told that you get used to it.”']},
 greyfeather:{n:'Skirma',r:'huntress',at:'greenhearth',dx:9,dz:2,lv:41,shop:'greenhearth',look:{tunic:'#4a5a3a',cloak:'#3a4a2a',hood:1,hair:'#8a5a30',long:1,fem:1,wpn:'gbow'},
  lines:['“Those standing stones have their backs to each other. Go and look. Twelve witnesses, and not one of them saw anything.”','“If somebody in this wood tells you the way, thank him, and go the other way.”']},
 ysolde:{n:'Warden-captain Liuta',r:'captain of the wardens of the Break',at:'lastlight',dx:-5,dz:6,lv:48,look:{tunic:'#2a2a30',cloak:'#1a2a1e',hood:1,hair:'#d8d8d0',long:1,fem:1,heavy:3,sleeve:'#5a6a60',wpn:'sword',shield:1},
  lines:['“There is nothing to report.”','“My mother guarded that gap, and hers did, and hers. We were told what it was, in the beginning. Then we were told to go on guarding it.”']},
 caddoc:{n:'Brother Kuren',r:'keeper of the fire',at:'lastlight',dx:6,dz:5,lv:47,heal:1,shop:'lastlight',look:{tunic:'#1e2a22',robe:1,hair:'#6a6a66',hs:'bald',beard:1,bs:2},
  lines:['“It is only a fire. You would not look at it twice anywhere else. I should be obliged if you did not breathe on it.”','“She was right, you know. The queen. I have been over it and over it, and she was right.”']}
};
/* ---------- traders (v9.46): every city, village and camp has an armourer, a provisioner and a healer; the larger places a jeweller and a vault-keeper.
   NPC.tr is the trade; a floating sign over the head shows it. ---------- */
const TRADE={arm:{n:'Armourer',btn:'Arms and armour'},prov:{n:'Provisioner',btn:'Supplies'},heal:{n:'Healer',btn:'Potions'},jewel:{n:'Jeweller',btn:'Jewellery'},vault:{n:'Vault-keeper',btn:'Vault'},craft:{n:'Master of Crafts',btn:'Crafts'},qm:{n:'Quartermaster',btn:'Standing goods'}};
const trOf=N=>N.tr||(N.rshop?'qm':null);
for(const[k,t]of Object.entries({hesk:'arm',bera:'prov',dvalin:'arm',hask:'arm',hald:'arm',eelman:'prov',greyfeather:'arm',marigold:'prov',caddoc:'heal',orla:'heal',anselm:'heal',mira:'heal',aldous:'heal'}))if(NPC[k]){NPC[k].tr=t;delete NPC[k].shop}
{const TL={arm:['“Good steel and honest prices. Nothing fancy, but nothing that breaks on you.”','“Feeling lucky? The sealed chest holds whatever came off the forge this week. Could be rubbish. Could be a blade with a name.”'],
  prov:['“Flux, vials, thread, string: whatever your craft needs that the land won’t give you.”','“Bread and honey cakes too. Nobody fights well hungry.”'],
  heal:['“Tonics for cuts, draughts for poison. For better than that, find someone who brews.”','“Sit down. Let me look at that.”'],
  jewel:['“Rings, earrings, a chain or two. Every stone has a story. I charge for the stone.”'],
  vault:['“What you leave with me stays with me until you want it back. Not a day sooner.”','“Room in the vault costs coin, and more room costs more coin. That’s the way of vaults.”']};
 const M=(n,r,at,dx,dz,tr,look,lv)=>({n,r,at,dx,dz,tr,lv:lv||8,look,lines:TL[tr],gen:1});
 const elf={skin:'#ecd8c4',ears:'elf',h:1.06,w:.92},dw={beard:1,bs:4,h:.78,w:1.3};
 Object.assign(NPC,{
  aldprov:M('Algin Shortweight','provisioner','aldmere',18,-4,'prov',{tunic:'#7a6a3a',hair:'#6a4a2a',bs:2,w:1.15}),
  aldjewel:M('Gintara Finefinger','jeweller','aldmere',6,22,'jewel',{tunic:'#5a2a5a',skirt:1,hair:'#2a2018',long:1,fem:1}),
  aldvault:M('Rakvil Threelocks','keeper of the city vaults','aldmere',-8,-18,'vault',{tunic:'#2c3e66',cloak:'#3a3a3a',hair:'#8a8a86',beard:1,bs:2}),
  hbarm:M('Vidgin Hotnail','village smith','hollowbrook',-12,-4,'arm',{tunic:'#4a3a2a',hair:'#3a2a20',bs:3,w:1.25}),
  hbprov:M('Vaska Tallow','chandler','hollowbrook',4,14,'prov',{tunic:'#8a6a3a',skirt:1,hair:'#a86a3a',long:1,fem:1}),
  hbheal:M('Goody Salva','herb-healer','hollowbrook',-4,-14,'heal',{tunic:'#6a8a5a',robe:1,hair:'#d8d8d0',long:1,fem:1,h:.95}),
  sharm:M('Vismin Shearsmith','smith of the downs','shepherd',10,-4,'arm',{tunic:'#5a4a3a',hair:'#2a2018',bs:3}),
  shprov:M('Kantvil Woolsack','provisioner','shepherd',-10,-2,'prov',{tunic:'#8a7a5a',hair:'#c8c8c0',beard:1,bs:2}),
  shheal:M('Ramuna Tansy','shepherds’ healer','shepherd',2,-10,'heal',{tunic:'#7a9a6a',robe:1,hair:'#6a4a2a',long:1,fem:1}),
  shvault:M('Rimgaud Strongbox','keeper of the strongboxes','shepherd',-4,12,'vault',{tunic:'#4a4a3a',hair:'#5a3a20',bs:2,w:1.2}),
  wwarm:M('Armsman Narvil','armourer of the watch','wardens',-8,-6,'arm',{tunic:'#3f5238',cloak:'#2e3a2a',hair:'#2a2018',bs:3,heavy:1,sleeve:'#80868e'}),
  wwprov:M('Druska Halfpenny','provisioner','wardens',8,6,'prov',{tunic:'#6a5a3a',skirt:1,hair:'#8a6a3a',long:1,fem:1}),
  wwheal:M('Brother Linin','healer of the watch','wardens',-2,10,'heal',{tunic:'#c8c0b0',robe:1,hair:'#6a5a4a',hs:'bald',bs:2}),
  wwvault:M('Warden Skrynel','keeper of the watch-vault','wardens',10,-8,'vault',{tunic:'#3f5238',cloak:'#3f5238',hood:1,hair:'#4a3020',bs:2}),
  bfarm:M('Sharvin Plate','armourer','brackenford',-10,16,'arm',{tunic:'#4a3a2a',hair:'#2a2018',bs:3,w:1.25,wpn:'axe'}),
  bfjewel:M('Sidabra Spark','jeweller','brackenford',6,-20,'jewel',{tunic:'#2a4a6a',skirt:1,hair:'#d8b860',long:1,fem:1}),
  bfvault:M('Pinig Threepence','reeve’s vault-clerk','brackenford',-8,-14,'vault',{tunic:'#5a4a30',hair:'#3a2a20',bs:1,h:.96}),
  awarm:M('Medgin Axehand','woodsmith','ashwillow',-10,-4,'arm',{tunic:'#5a4a30',hair:'#4a3020',bs:4,w:1.25,wpn:'axe'}),
  awprov:M('Sauga Lastjar','provisioner','ashwillow',10,-2,'prov',{tunic:'#7a5a3a',skirt:1,hair:'#3a2a20',long:1,fem:1}),
  awheal:M('Mother Ruta','wise-woman','ashwillow',2,12,'heal',{tunic:'#4a5a3a',robe:1,hair:'#c8c8c0',long:1,fem:1,h:.92}),
  fharm:M('Strelin Fletcher','bowyer and armourer','fernhold',8,-4,'arm',{tunic:'#4f5d48',cloak:'#3a4a32',hair:'#6a4a2a',bs:2,wpn:'bow'}),
  fhprov:M('Kiauna Pelt','provisioner','fernhold',-8,-4,'prov',{tunic:'#7a5a3a',skirt:1,hair:'#8a4a20',long:1,fem:1}),
  fhheal:M('Barkuna','camp healer','fernhold',0,-9,'heal',{tunic:'#6a8a5a',robe:1,hair:'#a87a3a',long:1,fem:1}),
  fhvault:M('Tylven the Keeper','keeper of the hunters’ stores','fernhold',-2,9,'vault',{tunic:'#5a4a30',hair:'#2a2018',bs:3}),
  egarm:M('Zaibin','Elven armourer','elderglade',-8,6,'arm',Object.assign({tunic:'#a8b8a8',hair:'#e0d090',long:1},elf)),
  egprov:M('Kregin','provisioner of the glade','elderglade',8,-6,'prov',Object.assign({tunic:'#b8c8a8',skirt:1,hair:'#f0e0a0',long:1,fem:1},elf)),
  egheal:M('Asharin','Elven healer','elderglade',-4,-10,'heal',Object.assign({tunic:'#d8e0d0',robe:1,hair:'#f4ecd0',long:1,fem:1},elf)),
  egvault:M('Vaivorin','keeper of the glade-vault','elderglade',10,8,'vault',Object.assign({tunic:'#8a9aa8',cloak:'#6a7a8a',hair:'#c8c8d0',long:1},elf)),
  gsarm:M('Akmil Flint','smith of Skaldun','greystead',-10,-8,'arm',{tunic:'#4a4a4a',hair:'#3a2a20',bs:4,w:1.3}),
  gsprov:M('Statina Bung','provisioner','greystead',10,-4,'prov',{tunic:'#6a5a4a',skirt:1,hair:'#6a4a2a',long:1,fem:1}),
  hfprov:M('Virva Goodlength','provisioner of Kujar','hammerfall',10,-6,'prov',Object.assign({tunic:'#6a4a2a',hair:'#8a4a20'},dw)),
  hfheal:M('Kvarsa Freebalm','dwarf-healer','hammerfall',-10,-4,'heal',Object.assign({tunic:'#5a6a5a',robe:1,hair:'#a86a3a'},dw)),
  hfvault:M('Svarin Lockbeard','keeper of the deep vault','hammerfall',2,-12,'vault',Object.assign({tunic:'#3a3a3a',hair:'#1c1714'},dw)),
  hfjewel:M('Krishta Facet','gem-cutter','hammerfall',-6,-12,'jewel',Object.assign({tunic:'#5a2a3a',hair:'#c86a30'},dw)),
  lwprov:M('Dagtin Tallowman','provisioner of the wardens','lanternwatch',4,-12,'prov',{tunic:'#3a3a40',cloak:'#2a2a2e',hair:'#4a3a2a',bs:2}),
  lwvault:M('Sister Vashka','keeper of the lantern-vault','lanternwatch',-10,-6,'vault',{tunic:'#3a3a40',robe:1,hood:1,hair:'#c8c8c0',long:1,fem:1}),
  ftprov:M('Silka Saltbarrel','provisioner','frostholt',-8,-6,'prov',{tunic:'#c8c0b0',cloak:'#8a7a5a',hood:1,hair:'#e0c890',long:1,fem:1,skirt:1}),
  ftheal:M('Pusna Snowbalm','healer of the hall','frostholt',2,12,'heal',{tunic:'#d8d2c4',robe:1,hair:'#f0e8d0',long:1,fem:1}),
  ftvault:M('Shaldrin Iceward','keeper of the cold vault','frostholt',10,-6,'vault',{tunic:'#4a5a6a',cloak:'#6a6a6a',hair:'#d8d8d0',beard:1,bs:3}),
  ftjewel:M('Sniega Glass','jeweller','frostholt',-2,-12,'jewel',Object.assign({tunic:'#4a6a8a',hair:'#c8c8c0'},dw)),
  sbarm:M('Rudvil Rustpot','bog-smith','stiltby',-10,-8,'arm',{tunic:'#3a4a3a',hair:'#3a3020',bs:3,w:1.2}),
  sbheal:M('Mother Samana','bog-healer','stiltby',8,-10,'heal',{tunic:'#4a5a30',robe:1,hair:'#a8a888',long:1,fem:1,h:.94}),
  ghheal:M('Taura Threedoors','healer of the lodge','greenhearth',-2,-12,'heal',{tunic:'#8aa86a',robe:1,hair:'#e0b860',long:1,fem:1}),
  ghvault:M('Pumpur Deepcellar','keeper of the lodge-vault','greenhearth',12,-8,'vault',{tunic:'#5a6a3a',hair:'#6a4a2a',bs:2}),
  llarm:M('Armsmaster Kietvar','armourer of Sargin','lastlight',-10,-6,'arm',{tunic:'#2a2a30',cloak:'#1a2a1e',hair:'#4a4a48',bs:3,heavy:2,sleeve:'#5a6a60'}),
  llprov:M('Warden Gruzda','provisioner of Sargin','lastlight',8,-8,'prov',{tunic:'#2a2a30',cloak:'#1a2a1e',hood:1,hair:'#3a3020',bs:2}),
  llvault:M('Keeper Tamsel','keeper of the black vault','lastlight',-4,12,'vault',{tunic:'#1e2a22',robe:1,hood:1,hair:'#8a8a86',bs:1}),
  lljewel:M('Blizga Blackglass','jeweller','lastlight',10,6,'jewel',{tunic:'#2a1a2a',skirt:1,hair:'#1a1a1a',long:1,fem:1}),
  craftmaster:{n:'Master Dailid Evenhand',r:'master of crafts',at:'aldmere',dx:-27,dz:-14,lv:30,tr:'craft',look:{tunic:'#6a4a2a',hair:'#c8c8c0',beard:1,bs:3,w:1.2,sleeve:'#8a6a4a'},
   lines:['“Every craft begins with a mistake. Make yours here, where they come cheap.”','“Metal, lore or wood. Pick one and give it your life, or at least your afternoons.”','“Ore and herbs and timber only show themselves to those who know their craft. Look for them out in the wild.”']}})}
/* v10.4.7: fewer traders. The two cities, Aldmere and Brackenford, keep every trade, and only they keep vault-keepers. Every village and camp keeps one trade,
   picked at random once for the world (the same in every game), spread so that each trade turns up about as often. Traders who were only traders go;
   people with a story keep their story and lose only their trade. The quartermasters (reputation) and the Master of Crafts are as they were. */
const CITIES=['aldmere','brackenford'];
{const H=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0)/4294967296};
 const by={};for(const k in NPC){const N=NPC[k];if(!N.tr||N.tr==='craft'||N.rshop)continue;(by[N.at]=by[N.at]||[]).push(k)}
 const used={arm:0,prov:0,heal:0,jewel:0};
 for(const at of Object.keys(by).filter(a=>!CITIES.includes(a)).sort((a,b)=>H(a+'~')-H(b+'~'))){const ks=by[at];
  const t=[...new Set(ks.map(k=>NPC[k].tr).filter(x=>x!=='vault'))].sort((a,b)=>used[a]-used[b]||H(at+a)-H(at+b))[0];used[t]++;
  const keep=ks.filter(k=>NPC[k].tr===t).sort((a,b)=>(NPC[a].gen?1:0)-(NPC[b].gen?1:0))[0];
  for(const k of ks){if(k===keep)continue;if(NPC[k].gen)delete NPC[k];else{delete NPC[k].tr;delete NPC[k].heal}}
  if(LOC[at])LOC[at].trade=t}}
/* v10.47: new people with work for travellers: quest-givers in the old towns and camps, and the folk of the five new hubs (each hub keeps one trade) */
Object.assign(NPC,{
 // Aldmere
 joss:{n:'Jurgin Outbound',r:'mariner of Jurakant',at:'aldmere',dx:-20,dz:14,lv:6,look:{tunic:'#3d4a6b',hair:'#8a6a3a',bs:3,w:1.15,cloak:'#2a3240'},
  lines:['“I am from Svitur. You can sail out of it. That is all that anybody has ever been able to do. No ship that left has found the way back.”','“I left a pan on the stove. That was eleven years ago.”']},
 nan:{n:'Nida Carter',r:'carter of the south road',at:'aldmere',dx:12,dz:40,lv:4,look:{tunic:'#7a5a3a',skirt:1,hair:'#6a3a20',long:1,fem:1,w:1.15},
  lines:['“Forty miles of road and every mile of it robbed.”','“My mule will not put a foot on that white road. I have never yet been able to fault her judgement.”']},
 // Fernhold and Elderglade
 garrick:{n:'Zingvil Manymiles',r:'walker of the wood road',at:'fernhold',dx:-2,dz:-8,lv:14,look:{tunic:'#4a4a32',cloak:'#3a4a32',hair:'#5a3a20',bs:2,wpn:'spear'},
  lines:['“I walk the road from the ford to the fells. This is the long one. It goes round by everybody’s door. The short one is not for walking on.”','“The Tollmen are building. Men who build mean to stay.”']},
 faelin:{n:'Pempin',r:'of the family of the lapwing',at:'elderglade',dx:-8,dz:6,lv:24,look:{tunic:'#5a6a4a',cloak:'#6a7a5a',hair:'#d8c890',long:1,h:1.06,w:.92,skin:'#ecd8c4',ears:'elf',wpn:'bow'},
  lines:['“Ours is the lapwing. It has a cry like a gate. Nobody else wanted it, and I have grown very fond of it.”','“A dwarf will tell you that you cannot give away a song, because when you have given it you have still got it. I have never understood why he thinks that is an objection.”']},
 // Greystead and Hammerfall
 tobbe:{n:'Svilpin',r:'goatherd of the fells',at:'greystead',dx:-14,dz:-8,lv:12,look:{tunic:'#6a5a3a',cloak:'#4a3a2a',hair:'#8a6a3a',bs:1,h:.96},
  lines:['“A goat will climb anything. Then it will stand there shouting until you fetch it down.”','“Mind the eagles. They mind you.”']},
 bram:{n:'Tasin Squarecut',r:'quarryman',at:'greystead',dx:14,dz:-6,lv:16,look:{tunic:'#7a7468',hair:'#3a2a20',bs:4,w:1.3,wpn:'axe'},
  lines:['“Skaldun was built out of the high quarry, every stone of it. There is a vein up there that is a sort of a pink. I do not cut that one.”','“Stone does not lie. Men do. Stone just sits there.”']},
 sigrun:{n:'Urva Longtunnel',r:'tunnel-warden of Kujar',at:'hammerfall',dx:-8,dz:4,lv:18,look:{tunic:'#4a3a2a',sleeve:'#80868e',hair:'#c86a30',long:1,fem:1,h:.8,w:1.25,heavy:1,wpn:'axe'},
  lines:['“I know every gallery under these hills, and one that I am digging myself. It goes east. I am not going to tell you where it comes out.”','“Listen. Down there. That is the drum again.”']},
 // Lanternwatch and Hallowstone
 osgar:{n:'Lempin Fortywicks',r:'keeper of the crypt-lamps',at:'lanternwatch',dx:10,dz:-5,lv:20,look:{tunic:'#4a4038',robe:1,hair:'#c8c8c0',hs:'bald',beard:1,bs:3,h:.95},
  lines:['“Nine physicians and nine lamps. They were the best in the country. All that he wanted was one night’s sleep, and they tried everything.”','“The dead are not wicked. They are only very, very tired.”']},
 ysmay:{n:'Mother Rimta',r:'keeper of the stones at Sventak',at:'hallowstone',dx:0,dz:-3.5,lv:28,look:{tunic:'#d8d2c4',robe:1,cloak:'#6a6a70',hood:1,hair:'#e8e4dc',long:1,fem:1,h:.94},
  lines:['“The pale stone was here before the barrows. It is the only place on the moor where it is really quiet. They come and stand round it. They do not come in.”','“Step inside the ring, child. Nothing follows you in.”']},
 lorcan:{n:'Rashtin Nightpage',r:'scholar of the barrows',at:'hallowstone',dx:6,dz:-2,lv:16,look:{tunic:'#5a4a3a',cloak:'#3a3a3a',hair:'#3a2a20',bs:1,w:.95},
  lines:['“The best scholars in Dovaine come from the moor. It is not that we are clever. We have had the nights.”','“I am not a grave-robber. Grave-robbers do not take notes.”']},
 tilda:{n:'Warden Siaura',r:'captain of the north watch',at:'hallowstone',dx:-5,dz:-6,lv:26,look:{tunic:'#3a3a40',cloak:'#2a2a2e',hair:'#6a4a2a',long:1,fem:1,heavy:2,sleeve:'#80868e',wpn:'sword',shield:1},
  lines:['“Ziburin keeps the south of the moor. We keep the north, and the north is worse.”','“Keep your lamp low and your voice lower. They do not like to be shouted over.”']},
 wystan:{n:'Brother Gydin',r:'healer of the stones',at:'hallowstone',dx:4,dz:6,lv:12,tr:'heal',look:{tunic:'#c8c0b0',robe:1,hair:'#8a8a86',hs:'crop',bs:2},
  lines:['“Sit by the stone. The hurts that you get here heal slowly, but they heal.”','“I give people chamomile. It does nothing at all. They like to hold the cup.”']},
 // Frostholt and Warmwell
 ketil:{n:'Rogin Sledger',r:'sledge-driver',at:'frostholt',dx:12,dz:14,lv:26,look:{tunic:'#d8d2c4',cloak:'#6a5a3a',hood:1,hair:'#c8a870',bs:3,w:1.15},
  lines:['“Six dogs and a sledge, and the snow roads from here to the pass. That is my life.”','“The dogs know where the ice is thin. I mostly trust the dogs.”']},
 marta:{n:'Mother Puoda',r:'cook of Krosnin',at:'frostholt',dx:-12,dz:-2,lv:20,look:{tunic:'#8a5a3a',skirt:1,hair:'#a8642a',long:1,fem:1,w:1.25},
  lines:['“Soup’s on. Soup is always on. There is one stove and I am standing at it.”','“There are recipes in my grandmother’s book that say <i>serve cold</i>. I have always taken it for a mistake.”']},
 dagny:{n:'Kirta Icepick',r:'ice-cutter',at:'warmwell',dx:5,dz:2,lv:28,look:{tunic:'#c8c0b0',cloak:'#7a6a4a',hair:'#e0c890',long:1,fem:1,w:1.15,wpn:'axe'},
  lines:['“We cut blue ice from Swimmers’ Mere and sell it in the south. Don’t ask me what a swimmer was. A sort of fish, I suppose.”','“There are kitchens down there under the ice, big ones, with all the doors on the shady side. I should like to know who wanted to be in the shade.”']},
 eyvind:{n:'Sulin of the Well',r:'keeper of Siltver',at:'warmwell',dx:3,dz:-7,lv:30,look:{tunic:'#4a5a6a',cloak:'#5a4a3a',hair:'#c8c8c0',beard:1,bs:4,h:.96,w:1.1},
  lines:['“The spring is warm. It has always been warm. I have never been able to find out what it knows that we do not.”','“Sit. Drink. You have come a long way through the cold.”']},
 hrefna:{n:'Loka Bearhide',r:'bear-hunter',at:'warmwell',dx:-5,dz:4,lv:29,look:{tunic:'#d8d2c4',cloak:'#9a8a6a',hood:1,hair:'#8a4a20',long:1,fem:1,wpn:'spear'},
  lines:['“I hunt bears. I do not cage them. There is a difference, and the Alkar do not know it.”','“A snow bear will leave you alone if you leave it alone. Mostly.”']},
 tove:{n:'Old Taupa',r:'provisioner of Siltver',at:'warmwell',dx:-4,dz:-3,lv:14,tr:'prov',look:{tunic:'#7a6a4a',hair:'#d8d8d0',bs:3,h:.92},
  lines:['“Rope, oil, salt fish. Everything that you need and nothing that you want.”']},
 // Stiltby and Cutter's Knoll
 goodie:{n:'Goody Lydeka',r:'lamp-keeper of Poliar',at:'stiltby',dx:-14,dz:-4,lv:30,look:{tunic:'#5a5a3a',skirt:1,cloak:'#4a4030',hair:'#a8a29a',long:1,fem:1,h:.93},
  lines:['“I light one for my husband every night. He drowned. It is not that I think he is coming. It is only that I should not like him to come and find it dark.”','“If a light moves towards you in the fog, it is not a lantern.”']},
 abel:{n:'Meldin Rush',r:'reed-cutter',at:'stiltby',dx:14,dz:-4,lv:32,look:{tunic:'#4a5a3a',hair:'#6a4a2a',bs:2,wpn:'spear'},
  lines:['“Reeds for thatch, reeds for baskets, reeds for floats. We grow a very good reed here. We used to grow corn.”','“Leeches. Don’t talk to me about leeches.”']},
 cuthwin:{n:'Brother Zemin',r:'last brother of Zemir’s House',at:'stiltby',dx:0,dz:14,lv:34,look:{tunic:'#3a4a3a',robe:1,hair:'#8a8a86',hs:'bald',beard:1,bs:2,h:.96},
  lines:['“It was on a hill. You could see it from three days away, they say, and people walked up to it on their knees. Now you could row there.”','“I was away on an errand on the night that the water came in at the door. I have been away ever since.”']},
 turvy:{n:'Old Velen',r:'head peat-cutter',at:'cuttersknoll',dx:6,dz:-3,lv:33,look:{tunic:'#5a4632',hair:'#a8a29a',bs:4,w:1.2},
  lines:['“You cut down through it and you come to all sorts. I found a gate last year. It was shut. I went round.”','“Cut it in spring, dry it in summer, burn it in winter. Lose it to vagils in autumn.”']},
 moll:{n:'Klampa Lantern',r:'bog-guide',at:'cuttersknoll',dx:-4,dz:4,lv:34,look:{tunic:'#4a5a4a',cloak:'#3a4a3a',hood:1,hair:'#2a2018',long:1,fem:1,wpn:'spear'},
  lines:['“Step where I step. Not near it. Where.”','“The vagils whistle to each other across the water. Learn the whistles and you can hear them coming.”']},
 sedge:{n:'Viksva',r:'hedge-witch of Durpin',at:'cuttersknoll',dx:4,dz:6,lv:35,look:{tunic:'#3a4a2a',robe:1,cloak:'#2a3a22',hair:'#6a7a5a',long:1,fem:1,h:.95},
  lines:['“I am a witch, yes. The good sort. Mostly.”','“The bog is not wicked. It was a hill, and nobody asked it.”']},
 reedwife:{n:'Granny Svendra',r:'healer of Durpin',at:'cuttersknoll',dx:-5,dz:-2,lv:14,tr:'heal',look:{tunic:'#5a6a4a',skirt:1,hair:'#d8d8d0',long:1,fem:1,h:.9},
  lines:['“Leech-bite, fen-fever, bog-rot. I have something for all of them. It all tastes the same.”']},
 // Greenhearth and Applegarth
 pip:{n:'Nykin Threedoors',r:'Milda’s son',at:'greenhearth',dx:-12,dz:12,lv:30,look:{tunic:'#6a8a4a',hair:'#c89a50',bs:1,h:.97},
  lines:['“Mother says that I am to be helpful. How can I help?”','“She lays two places too many every night. I have to wash them up as well. They are clean. I still have to wash them up.”']},
 wilmot:{n:'Girin Ashpole',r:'forester',at:'greenhearth',dx:12,dz:12,lv:38,look:{tunic:'#4a5a3a',cloak:'#3a4a2a',hair:'#6a4a2a',bs:2,wpn:'axe'},
  lines:['“I look after the trees. My sister sits up in them with a bow. We do not talk at feasts. There are no feasts.”','“The Spyhole was a foresters’ lookout once. I helped to build it.”']},
 hal:{n:'Bitin Hivekeeper',r:'beekeeper',at:'greenhearth',dx:16,dz:-6,lv:36,look:{tunic:'#8a7a3a',cloak:'#4a5a3a',hair:'#8a5a30',bs:3,w:1.15,wpn:'bow'},
  lines:['“Bees, boar and bears. In that order of how much I like them.”','“I tell the bees everything. Births, deaths, what I had for supper. You have to tell somebody, and they have never repeated it.”']},
 cobble:{n:'Grinda Blackacre',r:'mistress of Juodar',at:'applegarth',dx:0,dz:-6,lv:38,look:{tunic:'#7a5a3a',skirt:1,hair:'#8a5a30',long:1,fem:1,w:1.15},
  lines:['“My grandmother planted that orchard. They killed it to spite her. She had asked somebody to supper.”','“There has not been a wedding with guests at it in this wood for three hundred years. You would have to say who was coming.”']},
 hawthorn:{n:'Ranger Gudob',r:'ranger of the wood',at:'applegarth',dx:-6,dz:1,lv:40,look:{tunic:'#3a4a2a',cloak:'#2a3a22',hood:1,hair:'#2a2018',bs:2,wpn:'gbow'},
  lines:['“I keep a lock-up. People here trust it more than anything else. You can see who is in it.”','“The poachers do not hunt for food. They hunt for the fun of it.”']},
 ned:{n:'Vagor Plough',r:'farmhand',at:'applegarth',dx:5,dz:0,lv:36,look:{tunic:'#8a7a5a',hair:'#c8a060',bs:1,w:1.25,wpn:'axe'},
  lines:['“I’m a ploughman. But the cutthroats don’t plough, so I’ve had to learn their trade instead.”','“Grinda says that I’m to be civil to strangers. Hello.”']},
 tibby:{n:'Trupina',r:'provisioner of Juodar',at:'applegarth',dx:-2,dz:10,lv:12,tr:'prov',look:{tunic:'#8a3a5a',skirt:1,hair:'#8a5a30',long:1,fem:1,h:.92},
  lines:['“Cider, cheese, rope and arrows. If you get up early there may be half a loaf on the sill. It isn’t for you. But if you are hungry, then it is for you.”']},
 // Lastlight and Emberwatch
 branwen:{n:'Warden Knyga',r:'keeper of the gate-book',at:'lastlight',dx:-12,dz:-4,lv:44,look:{tunic:'#2a2a30',cloak:'#1a2a1e',hair:'#3a2a20',long:1,fem:1,heavy:2,sleeve:'#5a6a60',wpn:'sword'},
  lines:['“Everybody who goes out through the gate goes in the book. So does everybody who comes back. There is one page that I do not show people.”','“A thousand years of it, and most of it says <i>quiet night</i>. I used to be proud of that.”']},
 merrit:{n:'Zidina Hearth',r:'smith of the wardens',at:'lastlight',dx:12,dz:-4,lv:46,look:{tunic:'#3a2a22',sleeve:'#5a5a5a',hair:'#2a2018',bs:4,w:1.3,heavy:1,wpn:'axe'},
  lines:['“Iron for the wardens, and iron off the Alkar. Theirs is better. Don’t tell anybody.”','“Hold still. That buckle is about to go.”']},
 kit:{n:'Vievers',r:'runner of Sargin',at:'lastlight',dx:0,dz:14,lv:42,look:{tunic:'#3a3a2a',cloak:'#2a2a22',hood:1,hair:'#8a6a3a',bs:1,h:.94,wpn:'bow'},
  lines:['“I’m the fastest runner at the gate. I have to be.”','“Zarin is north, past the Ash Diggings. Run the last mile.”']},
 idris:{n:'Warden-captain Algard',r:'captain of Zarin',at:'emberwatch',dx:4,dz:-4,lv:48,look:{tunic:'#2a2a30',cloak:'#1e2a22',hair:'#2a2018',bs:3,heavy:3,sleeve:'#5a6a60',helm:'#4a4a4a',wpn:'sword',shield:1},
  lines:['“Sargin guards the gap. We go out and look at what comes through it. It is shorter, as a career.”','“What news? You are supposed to say <i>none</i>. About half the time it is even true.”']},
 maelis:{n:'Regla the Seer',r:'seer',at:'emberwatch',dx:-4,dz:3,lv:47,look:{tunic:'#1e2a22',robe:1,cloak:'#2a3a2a',hood:1,hair:'#c8c8c0',long:1,fem:1,h:.96},
  lines:['“I look into the green fire. Mostly I see orchards. It has never once told me anything of use.”','“What would the seventeenth have given? I have asked it. It showed me a table with the plates still on it, and somebody pushing his chair back.”']},
 garrow:{n:'Greitis',r:'scout of Zarin',at:'emberwatch',dx:5,dz:4,lv:45,look:{tunic:'#3a3a2a',cloak:'#2a2a22',hood:1,hair:'#5a3a20',bs:2,wpn:'bow'},
  lines:['“I have been inside the Soot Toll. Twice. I do not recommend it.”','“Black Alkar sleep with one eye open. The other one is usually missing.”']},
 ulric:{n:'Suodin Ashhand',r:'armourer of Zarin',at:'emberwatch',dx:0,dz:-7,lv:16,tr:'arm',look:{tunic:'#3a2a22',sleeve:'#5a5a5a',hair:'#8a8a86',bs:4,w:1.3,heavy:1},
  lines:['“Black iron off the Black Coats, beaten honest. It holds an edge.”']}});
for(const k of['wystan','tove','reedwife','tibby','ulric'])LOC[NPC[k].at].trade=NPC[k].tr;

/* v10.48: the people of the tales of choice, and what the people already here remember. on(): whether they are there; heir: who takes in
   their quests if they are gone; refuse(): whether they will give you work; linesIf: what they say, once a tale has gone a certain way. */
{const W_={tunic:'#5e5038',cloak:'#3e3a2c',hair:'#9a9288',beard:1,bs:2,wpn:'spear'},LEG={tunic:'#4a4e52',cloak:'#2e3236',helm:'#6a6e70',heavy:1,skin:'#a8b4b8',wpn:'spear',shield:1},
 BG={tunic:'#1a1a1e',cloak:'#2a2a2e',helm:'#2a2a2e',heavy:2,wpn:'spear',shield:1},UL={ears:'orc',skin:'#9aaab4',tunic:'#e0dcd4',cloak:'#c8c0b0',hair:'#e8e8e8',long:1,fem:1,heavy:1,wpn:'axe'},
 UZ={ears:'orc',skin:'#8a9aa4',tunic:'#4a4a52',hair:'#1a1a1a',bs:2},BRY=Object.assign({},(NPC.shheal&&NPC.shheal.look)||{tunic:'#6a7a5a',skirt:1,hair:'#8a5a3a',long:1,fem:1});
 Object.assign(NPC,{
 wat_p:{n:'Kirpin Shear',r:'leader of the fleecers',at:'fleecehollow',dx:3,dz:3,lv:4,look:Object.assign({hood:1},W_),on:()=>qOn('cs1_a')||qOn('cs1_b'),lines:['“Say what you came to say. We are not well enough for long talk.”']},
 wat:{n:'Kirpin Shear',r:'shepherd of the Fold',at:'fleecehollow',dx:-4,dz:4,lv:5,look:W_,tr:'prov',on:()=>calmOf('fleecehollow')==='fold',
  lines:['“The high flock is fat this year. Kerdin says so, and Kerdin does not say kind things easily.”','“Ramuna comes up every week. She says that the cough has gone out of the hollow.”','“A fold is only a fence until somebody opens the gate.”']},
 cass:{n:'Vilna Tegg',r:'shepherdess of the Fold',at:'fleecehollow',dx:6,dz:-4,lv:3,look:{tunic:'#7a6a4a',cloak:'#5a5038',hair:'#3a2a1a',long:1,fem:1,skirt:1},on:()=>calmOf('fleecehollow')==='fold',
  lines:['“A month ago we were fleecers. Now we are shepherds again. It is the same work with less running.”','“Kirpin says to thank you. I would sooner do it myself. Thank you.”']},
 wat_aw:{n:'Kirpin Shear',r:'charcoal-burner',at:'ashwillow',dx:-22,dz:12,lv:5,look:{tunic:'#3a3430',cloak:'#2a2622',hair:'#9a9288',beard:1,bs:2},on:()=>ch('r1')==='exile',
  lines:['“Charcoal is honest work. Filthy, but honest.”','“Nobody in Karklin knows I was a fleecer. Keep it that way.”']},
 bryony_al:{n:'Ramuna Tansy',r:'healer',at:'aldmere',dx:22,dz:34,lv:6,look:BRY,tr:'heal',on:()=>['left','stay'].includes(ch('r1h')),
  lines:['“Herbs, if you want them. Nothing else.”','“Baltamur is noisy, but nobody here has killed sick men in their beds. Not that I know of.”']},
 sefa:{n:'Begla',r:'deserter from the Grey Hide',at:'ashwillow',dx:20,dz:-14,lv:11,look:{tunic:'#6a2a24',cloak:'#3a1a18',hood:1,hair:'#1a1410',long:1,fem:1,wpn:'bow'},
  on:()=>qOn('cs2_a')||qOn('cs2_b')||qOn('cs2_e')||qOn('cs2_i'),lines:['“Keep your voice down. Please. I know that they are only birds, but they are all looking at me.”']},
 sefa_bf:{n:'Begla',r:'scout of the ford riders',at:'brackenford',dx:18,dz:-18,lv:12,look:{tunic:'#3a5a4a',cloak:'#6a2a24',hair:'#1a1410',long:1,fem:1,wpn:'bow'},on:()=>ch('r2s')==='pardon',
  lines:['“The reeve watches me as if I might bite. I might, one day. Not today.”','“I wear the wood’s green now, and my old red cloak over it. Nobody has told me to take it off.”']},
 sefa_eg:{n:'Begla',r:'guest of the Glade',at:'elderglade',dx:-10,dz:10,lv:12,look:{tunic:'#5a6a4a',cloak:'#6a2a24',hair:'#1a1410',long:1,fem:1,wpn:'bow'},on:()=>ch('r2')==='elves'&&qDone('cs2_e'),
  lines:['“They gave me a bird. They were one short. It is the bullfinch, and it only has one note, and I am told that I am flat.”','“Strazdin is teaching me to walk in the forest without being heard. I am very bad at it. He says that this is a good thing in a person.”']},
 ishar_p:{n:'Toll-captain Ishkal',r:'captain of the Grey Hide',at:'redhide',dx:3,dz:3,lv:10,look:{tunic:'#5a1e1a',cloak:'#2a1210',helm:'#3a3030',hair:'#1a1410',long:1,fem:1,heavy:1,wpn:'bow'},on:()=>qOn('cs2_i'),
  lines:['“You have something of mine, I hear.”']},
 flintnose:{n:'Titnag',r:'flint-knapper of the Flint Market',at:'flintcamp',dx:3,dz:3,lv:15,look:{ears:'gob',skin:'#7a8a52',tunic:'#5a4a30',cloak:'#3a3020',h:.74,wpn:'spear'},tr:'arm',on:()=>calmOf('flintcamp')==='market',
  lines:['“Sharp stones! Sharp stones for big-folk! Three for a penny, and Titnag does not cheat. Much.”','“Dwarf gave Titnag a hammer. For nothing! Titnag looked at it all night for the trick. There is no trick. Titnag does not sleep now.”']},
 skrit:{n:'Skelt',r:'goblin knapper',at:'flintcamp',dx:-4,dz:2,lv:13,look:{ears:'gob',skin:'#8a9a5a',tunic:'#4a3a28',h:.7},on:()=>calmOf('flintcamp')==='market',
  lines:['“Tap, tap, crack. Tap, tap, crack. Skelt makes the edges. Titnag takes the credit.”']},
 morrow_p:{n:'Captain Rytoj',r:'captain of the Third Watch',at:'deadlegion',dx:3,dz:3,lv:23,look:{tunic:'#4a4e52',cloak:'#2e3236',helm:'#6a6e70',heavy:2,skin:'#a8b4b8',hair:'#c8c8c0',beard:1,wpn:'sword',shield:1},
  on:()=>qOn('cs4_b')||qOn('cs4_z'),lines:['“Is it morning?”']},
 morrow_hs:{n:'Captain Rytoj',r:'bound to the stones',at:'hallowstone',dx:0,dz:15,lv:23,look:{tunic:'#4a4e52',cloak:'#2e3236',helm:'#6a6e70',heavy:2,skin:'#a8b4b8',hair:'#c8c8c0',beard:1,wpn:'sword',shield:1},on:()=>ch('r4z')==='bound',
  lines:['“We keep the stones. The dead do not pass.”','“It gets light, and then it gets dark. I had thought that somebody would come when it got light.”'],linesIf:[[()=>ch('r4g')==='kept',['“We keep the stones. I do not ask again.”']]]},
 leg1:{n:'Watchman Degul',r:'of the Third Watch',at:'hallowstone',dx:-15,dz:10,lv:22,look:LEG,on:()=>ch('r4z')==='bound',lines:['“The stones are kept.”']},
 leg2:{n:'Watchman Angis',r:'of the Third Watch',at:'hallowstone',dx:15,dz:10,lv:22,look:LEG,on:()=>ch('r4z')==='bound',lines:['“Nothing passes. Nothing ever passes.”']},
 urzhak:{n:'Alkuz',r:'prisoner in the ice-house',at:'frostholt',dx:16,dz:20,lv:26,look:UZ,on:()=>!['freed','gone'].includes(ch('r5u'))&&!qOn('cs5_m'),
  lines:['“My mother is Baltnaga. Remember the name, small-face. You will hear it again.”'],linesIf:[[()=>ch('r5u')==='kept',['“My mother is dead. I heard them say it. Go away.”']]]},
 ulka_p:{n:'Baltnaga',r:'war-chief of Baltnag',at:'frostholt',dx:120,dz:-456,lv:28,look:UL,on:()=>qOn('cs5_m'),lines:['“Where is my son?”']},
 ulka_w:{n:'Baltnaga',r:'war-chief of Baltnag',at:'whiteclaw',dx:3,dz:3,lv:28,look:UL,tr:'prov',on:()=>calmOf('whiteclaw')==='truce',
  lines:['“Furs for salt. Meat for iron. Baltnaga keeps her word. Keep yours.”','“Shalnak calls Baltnaga a traitor. Shalnak has not seen his son in chains.”']},
 urzhak_w:{n:'Alkuz',r:'son of Baltnaga',at:'whiteclaw',dx:-3,dz:2,lv:26,look:UZ,on:()=>calmOf('whiteclaw')==='truce',lines:['“Small-face! You kept your promise. My mother says that is rare among your kind. And ours.”']},
 pike_p:{n:'Captain Lydek',r:'once Captain Butvil Lydek',at:'drownedcamp',dx:3,dz:3,lv:36,look:{tunic:'#3a4a3a',cloak:'#2a3a2a',helm:'#4a5a4a',heavy:1,skin:'#7a8a78',hair:'#2a3a2a',beard:1,wpn:'sword'},on:()=>qOn('cs6_a'),
  lines:['“The water is cold.”']},
 dandy_p:{n:'Puoshin, a gentleman',r:'master of the Name Market',at:'thievesmarket',dx:3,dz:3,lv:38,look:{tunic:'#7a2a4a',cloak:'#3a1a2a',hair:'#c8a060',bs:1,wpn:'sword'},on:()=>qOn('cs7_a'),lines:['“Come in, come in. I will not ask what you are called. It would only be a temptation.”']},
 dandy_g:{n:'Puoshin, a gentleman',r:'gentleman of leisure',at:'greenhearth',dx:14,dz:-10,lv:38,look:{tunic:'#7a2a4a',cloak:'#3a1a2a',hair:'#c8a060',bs:1},on:()=>['truth','torn'].includes(ch('r7')),
  lines:['“A pardon is a wonderful thing. I recommend it. I have not sold anybody for nine whole days.”','“I was off to see the sea, but the cider here is very good.”']},
 pip_cell:{n:'Nykin Threedoors',r:'held in the lock-up',at:'applegarth',dx:12,dz:-10,lv:30,look:Object.assign({},(NPC.pip&&NPC.pip.look)||{tunic:'#6a8a4a',hair:'#c89a50',bs:1}),on:()=>ch('r7')==='truth',
  lines:['“The bread is better than you would think. Mum sends it.”','“Gudob says a season. I am counting the days on the wall.”']},
 corvin_p:{n:'Kovas',r:'who sells names',at:'highstone',dx:3,dz:3,lv:42,look:{tunic:'#1a1a22',cloak:'#3a0a1a',hair:'#1a1a1a',bs:2,heavy:1,wpn:'sword'},on:()=>qOn('cs7_c'),lines:['“You have something for me, I am told. I am told most things.”']},
 dral_p:{n:'Captain Drausmin',r:'of the Black Coats',at:'guardcamp',dx:3,dz:3,lv:44,look:{tunic:'#1a1a1e',cloak:'#2a2a2e',helm:'#2a2a2e',heavy:3,hair:'#8a8a88',beard:1,wpn:'sword',shield:1},on:()=>qOn('cs8_a')||qOn('cs8_b'),
  lines:['“Well? I am waiting.”']},
 dral:{n:'Captain Drausmin',r:'captain of Drausmin’s Watch',at:'guardcamp',dx:-3,dz:4,lv:44,look:{tunic:'#1a1a1e',cloak:'#2a3a2e',helm:'#2a2a2e',heavy:3,hair:'#8a8a88',beard:1,wpn:'sword',shield:1},tr:'arm',on:()=>calmOf('guardcamp')==='watch',
  lines:['“We fly the wardens’ banner and wear the queen’s iron. Nobody has told us to take it off, and it is good iron.”','“Liuta counts my men every morning from her wall. I count them too. We get the same number.”']},
 bg1:{n:'Corporal Eilin',r:'of Drausmin’s Watch',at:'guardcamp',dx:6,dz:-3,lv:42,look:BG,on:()=>calmOf('guardcamp')==='watch',lines:['“Strange, standing on this side of the road.”']},
 bg2:{n:'Guardsman Stovin',r:'of Drausmin’s Watch',at:'guardcamp',dx:-6,dz:-4,lv:42,look:BG,on:()=>calmOf('guardcamp')==='watch',lines:['“The pay is worse. The food is better. I will take it.”']}});
 /* those already here: who leaves, who will not deal with you, and what they say afterwards */
 NPC.rugila={n:'Rugila Ryecrust',r:'baker of Baltamur',at:'aldmere',dx:15,dz:-19,lv:5,look:{tunic:'#8a5a3a',skirt:1,hair:'#b57f35',long:1,fem:1,h:.64,w:.95},lines:['“The oven is lit. Come back in an hour, and there will be something in it. Come back in half an hour, and you can help.”','“He asked so nicely. That is the part that I cannot get over. If he had only said that he was hungry, he could have had a loaf.”','“There is half a loaf on the sill tonight. There always is. No, I could not tell you who eats it.”']};
 const T_=(k,o)=>{if(NPC[k])Object.assign(NPC[k],o)},LI=(k,L)=>{if(NPC[k])NPC[k].linesIf=(NPC[k].linesIf||[]).concat(L)};
 LI('rugila',[[()=>!qDone('e1_1'),['“It is no use asking me for bread. There is nothing in the oven. There is nothing in anybody’s oven.”','“It was my fire that he gave away. He thought that it was only the one.”']]]);
 T_('shheal',{on:()=>!['left','stay'].includes(ch('r1h'))});
 LI('shheal',[[()=>ch('r1h')==='back',['“I came back for Smilga’s lambs. Do not make me sorry.”','“Herbs and quiet. That is all I want from anyone now.”']],[()=>calmOf('fleecehollow')==='fold',['“The cough has gone out of the Fold. I go up every week to be sure of it.”','“Kirpin sends his thanks. So do I.”']]]);
 T_('maddock',{refuse:()=>ch('r1m')==='sore'});
 LI('maddock',[[()=>ch('r1m')==='sore',['“You. Get off my land.”','“I opened the gate. I never said I would like it.”']],[()=>ch('r1m')==='glad',['“Kirpin brought the ewes down himself, every one of them. We had a drink after. Do not tell anyone.”','“The high flock has never looked better. I hate that it was Kirpin who did it.”']],
  [()=>ch('r1m')==='paid',['“The hay is paid for. That is all I will say about it.”']],[()=>ch('r1')==='blood',['“The hollow is quiet now. I sleep well enough.”','“Ramuna would not look at me, after. Well.”']],[()=>ch('r1')==='exile',['“The ewes came back by themselves. No sign of Kirpin. Good.”']]]);
 LI('ivy',[[()=>calmOf('fleecehollow')==='fold',['“Kirpin taught me the high whistle. The dogs come running for it now.”']],[()=>['left','stay'].includes(ch('r1h')),['“There is nobody to see to the lambs now Ramuna has gone.”']]]);
 LI('tamsin',[[()=>ch('r2s')==='sold',['“You said you would help her.”','“I don’t want to talk to you.”']],[()=>ch('r2s')==='hanged',['“They hanged her in Brastav. Pa says I mustn’t cry about it.”']],[()=>ch('r2s')==='pardon',['“Begla rides with the ford riders now! She waved at me from her horse.”']],[()=>ch('r2')==='elves'&&qDone('cs2_e'),['“Begla lives with the Elves now. Do you think they will teach her magic?”']]]);
 LI('wynn',[[()=>ch('r2s')==='sold',['“Two barns gone. We will build them again.”']]]);
 LI('hadrian',[[()=>ch('r2s')==='pardon',['“Your deserter rides well. I have stopped counting the days until she betrays us. Nearly.”']],[()=>ch('r2s')==='hanged',['“The Grey Hide is ash. The rope did its work, and so did the rota.”']]]);
 LI('corin',[[()=>ch('r3b')==='break',['“The vagils are where vagils belong: on the end of a spear.”']],[()=>ch('r3b')==='trust',['“Vilkar. All along. I owe that vagil an apology, and he will never get one.”']],[()=>ch('r3')==='trade',['“A vagil market. In my fells. Because of you.”']],[()=>ch('r3')==='kill',['“Titnag is dead, and my goats sleep easy. You have my thanks.”']]]);
 LI('thrain',[[()=>calmOf('flintcamp')==='market',['“Vagil arrowheads, three for a penny and sharp as spite. Best trade I ever made.”']],[()=>ch('r3')==='kill'&&qDone('cs3_k'),['“Kalvis is learning to knap flint. It is not going well.”']]]);
 LI('lorcan',[[()=>calmOf('deadlegion')==='rest',['“Three hundred and four names, and the ford quiet at last. I will write it up properly one day.”']],[()=>ch('r4z')==='bound',['“They guard the stones, and I study them. It is not what I wanted for them.”']],[()=>ch('r4')==='burn'&&!ch('r4z'),['“You burned them. They came back. I could have told you they would.”']]]);
 LI('morwen',[[()=>calmOf('deadlegion')==='rest'&&ch('r4')==='writ',['“Duoba says the names are carved. I went to look. I am not ashamed of it.”']]]);
 LI('ysmay',[[()=>ch('r4z')==='bound',['“The Third Watch keeps the stones. I sleep better, and I like myself less.”']]]);
 LI('hask',[[()=>ch('r4')==='burn'&&!ch('r4z'),['“Salt and fire. They will be back, and so will I.”']]]);
 T_('hald',{refuse:()=>ch('r5')==='trap'});
 LI('hald',[[()=>ch('r5')==='trap',['“I do not drink with people who use children for bait. Even Alkar children.”']],[()=>calmOf('whiteclaw')==='truce',['“Baltnaga’s furs are the warmest in the fells. And she keeps her word. I said she would.”']]]);
 LI('ketil',[[()=>ch('r5k')==='stolen',['“Somebody let my Alkar out. I know it was you. I cannot prove it.”']],[()=>calmOf('whiteclaw')==='truce',['“My sleds came back. And the dogs. The dogs were fatter than when she took them.”']],[()=>ch('r5')==='trap',['“Best trade I ever made, that one.”']],[()=>ch('r5u')==='kept',['“The pup is still in the ice-house. Nobody wants to buy him now his mother is dead.”']]]);
 LI('eyvind',[[()=>qDone('cs5_h'),['“The well still runs, thanks to you and to an Alkar, and I am not sure in which order.”']]]);
 T_('goodie',{on:()=>ch('r6')!=='went',heir:'abel'});
 LI('goodie',[[()=>ch('r6')==='rung',['“I heard a bell in the night, from the south-west. Then the fog lifted. I do not know why I cried.”']],[()=>ch('r6')==='lie',['“He is at peace. I keep saying it. It helps, a little.”']],[()=>ch('r6')==='stayed',['“I light the lamps. That is what I do.”']]]);
 for(const k of['abel','peatwenna','eelman'])LI(k,[[()=>ch('r6')==='went',['“Nobody lights the lamps now. Goody walked into the mire, they say. We are home before dark.”']]]);
 LI('cuthwin',[[()=>ch('r6')==='rung',['“They sleep. I hear nothing from the camp now but frogs, and frogs are a mercy.”']]]);
 T_('hawthorn',{refuse:()=>ch('r7')==='keep'});
 LI('hawthorn',[[()=>ch('r7')==='keep',['“I have nothing to say to you.”']],[()=>ch('r7')==='truth',['“Nykin is a good lad who did a stupid thing. A season in the lock-up, and he will be a good man who once did a stupid thing.”']],[()=>ch('r7')==='torn',['“Every name in that ledger is in the lock-up or on the run. Every name but one, perhaps. I have not counted.”']]]);
 LI('marigold',[[()=>ch('r7')==='truth',['“I visit Nykin on market days. He is thinner. He says he is sorry, and he is.”']],[()=>ch('r7p')==='told'||ch('r7s')==='told',['“Nykin told me everything. I shouted, and then I hugged him, and then I shouted again.”']],[()=>ch('r7s')==='owned',['“The stores are short again. I do not know what is wrong with that boy.”']]]);
 T_('pip',{on:()=>ch('r7')!=='truth',heir:'marigold'});
 LI('pip',[[()=>ch('r7s')==='freed',['“I do not owe Kovas anything now. I keep checking, in case I am wrong.”']],[()=>ch('r7s')==='owned',['“Do not ask me where I go at night.”']]]);
 T_('ysolde',{refuse:()=>ch('r8b')==='idris'});
 LI('ysolde',[[()=>ch('r8b')==='idris',['“You know the way out of my gate.”']],[()=>ch('r8b')==='ysolde',['“Drausmin’s Watch has held a month. I am still waiting for the knife in the back.”']],[()=>ch('r8')==='war'&&qDone('cs8_w'),['“Drausmin’s name is in the gate-book, with the dead. He asked for a pardon. I gave him that much.”']],[()=>ch('r8')==='knife'&&qDone('cs8_n'),['“You did what needed doing. Do not expect me to like you for it.”']]]);
 T_('idris',{refuse:()=>ch('r8')==='knife'&&qDone('cs8_n')});
 LI('idris',[[()=>ch('r8')==='knife'&&qDone('cs8_n'),['“I have nothing to say to you.”']],[()=>calmOf('guardcamp')==='watch',['“Drausmin’s company holds the north road better than we ever did. Liuta knows it. She will never say so.”']]]);
 LI('branwen',[[()=>calmOf('guardcamp')==='watch',['“The gate-book has a new page: Drausmin’s Watch. Friends, after a fashion.”']]]);
}

/* ---------- QUESTS ---------- */
// type: kill {k:[kinds],n} · loot {what,n,from:[kinds],ch} · gather {prop,what,n,pts:[[x,y]..],label} · deliver {give,to} · talk {to} · visit {at} · boss {lair}
// ep:[book,chapter] marks the Epic questline; everything else is a side quest
const EPIC={n:'The Seventeenth Gift',books:['','The White Road','Only Birds','Whatever Was Under the Hills','Bad Dreams','The Midges','An Inch a Year','The Names of the Neighbours','Nothing'],
 d2:'Four lands have back what they once gave away. The road is still being mended. North of here somebody handed over the summer, and somebody handed over the ground, and nobody will tell you about it unless you ask. The way there is the old one. It is longer, and it goes round by every door.',
 d:'A thousand years ago the people of Dovaine broke a road, and then they forgot why. Now somebody is mending it, a mile every night. A polite man in grey has come down it with a ledger, and he asks every land for one small thing.'};
const QUESTS={
 // ===== EPIC — Book I: The Iron Seal (Greenmarch)
 e1_1:{ep:[1,1],n:'A Light for the Mayor',giver:'brannoc',reg:1,lv:1,type:'deliver',give:'riderseal',to:'edric',
  offer:'“Where did you sleep? By the wall? Then that is the only fire in Baltamur.” He is looking at your lantern. “The mayor gave one away this morning, to be polite, and all the others went with it. Lamps, ovens, the forge. Take yours up to the town hall. I cannot leave the gate. Do not let it go out.”',prog:'“The town hall is at the top of the city. Mind the wind on the corners.”',
  end:'The mayor lights the lamp on his desk from yours, and then the one in the window. People come up the hill with tapers. By noon there is a light in every house again, and nobody has cheered. He holds his hand over the flame and leaves it there. “It is your fire,” he says. “It lets us look at it. It does not get warm. Ours has gone off with that man.”',coin:10,rep:['march',1]},
 e1_2:{ep:[1,2],n:'Who Saw It Coming',giver:'edric',reg:1,lv:2,req:['e1_1'],type:'talk',to:'kael',
  offer:'“Rugila has tried a loaf on your fire. It went in as dough and it came out as dough.” He moves some papers from one side to the other. “A road does not come out of the hills in one night. Somebody must have seen it. The watch at Sargel is there to look north and east, and it is not there for anything else. Ask Warden Kestin what he saw.”',prog:'“Sargel is east of the city, on the Great Road. Warden Kestin Farlook.”',
  end:'“Nine nights,” says Kestin. “I watched it come for nine nights. There was knocking, and in the morning there was another mile of it.” You ask him whom he told. He rubs his neck. “I thought that somebody else would have.” After a while he says, “That grey man did not come alone. He has Tollmen on the roads, and they are paying for their beer with something that I do not like the look of.”',coin:10},
 e1_3:{ep:[1,3],area:[125,290],n:'White Money',giver:'kael',reg:1,lv:3,req:['e1_2'],type:'loot',what:'bgold',n_:5,from:['spear'],ch:.55,
  offer:'“Get me some of their money. Five pieces. I should like to have it on a table in daylight before I say anything else that makes me look a fool.”',prog:'“The Tollmen work the roads and the southern hills. Five of their white coins.”',
  end:'He lays them out in a row. They are white, and there is nothing on them, no head and no number. “The girl at the inn took one of these,” he says. “She gave change for it. Afterwards nobody could remember what it had been worth.” He turns one over. There is nothing on that side either. “They keep a tenth for holding his gates for him. The other nine go to the barn.”',coin:15,rep:['march',1]},
 e1_4:{ep:[1,4],n:'The Tithe Barn',giver:'kael',reg:1,lv:4,req:['e1_3'],type:'visit',at:'crowhollow',
  offer:'“There is a barn in the crow woods, south of the city. It was locked before my grandfather was born, and nobody can tell you whose it is. The Tollmen have camped all round it. Go and look. Do not go in. See how many there are, and see whether there is any smoke.”',prog:'“The Tithe Barn is south of the city, in the crow woods. Look, and then come back.”',
  end:'“Light under the door,” says Kestin, “and no smoke.” He asks how much light. When you have told him he takes off his hat. “Then that is all of it,” he says. “That is every fire in Baltamur.” He cuts nine pages out of his watch-book and gives them to you. “Those are for the mayor. They will show him that I can write, at any rate.”',coin:15,rep:['march',1]},
 e1_5:{ep:[1,5],n:'He Gave Them His Brother',giver:'edric',reg:1,lv:6,req:['e1_4'],type:'boss',lair:'varek',
  offer:'The mayor has read all nine pages. “Skrand has the key to that barn,” he says. “He is from here. One bad year the riders asked him for something, and he gave them his brother. They thought very highly of him for it.” He looks at the lamp. “I was at school with the brother. It cannot be one of us who goes. It has to be somebody who wants nothing for it. That is how it works, Rugila says. Her people know about these things.”',prog:'“The Tithe Barn, in the crow woods south of the city. Skrand has the key.”',
  end:'They were standing in rows, every hearth in the city, with a label on each. <i>Carter. Tansy. Latch. Warmfoot, back kitchen.</i> You carried them home in one lantern. The first window went gold, and then the next, and so on up the hill, and by the time that you got to the top the whole place smelled of bread. The mayor takes a sword down off the wall for you. “He said <i>we</i>,” he says. “<i>We were wondering what you would like to give.</i> He has done this before.”',coin:40,item:'w:wsword',rep:['march',2]},
 // ===== EPIC — Book II: The Silver Seal (Mirkwold)
 e2_1:{ep:[2,1],n:'Over the Srovin',giver:'edric',reg:2,lv:7,req:['e1_5'],type:'talk',to:'hadrian',
  offer:'“I want to know what the other lands gave him. It would be a comfort to hear that it was not only us.” He listens to how that sounded. “Cross at the ford and ask Reeve Domant, in Brastav. They do not think much of Baltamur over there. You could say that I sent you. No. Do not say that.”',prog:'“Brastav is east, where the Great Road fords the Srovin. Reeve Domant Slowford.”',
  end:'“Lost?” says the Reeve. “We have lost nothing here.” There is a blackbird on the sill behind him. Its beak is open and its throat is going, and nothing is coming out of it. You ask him what is the matter with it. “With what?” He looks round. “That is a bird.” He closes the window all the same. “Old Keltin has been saying things. You had better hear them from him.”',coin:15,rep:['wold',1]},
 e2_2:{ep:[2,2],n:'What the Ferryman Saw',giver:'hadrian',reg:2,lv:8,req:['e2_1'],type:'talk',to:'pell',
  offer:'“Keltin has the ferry. He saw something on the river one night, and he has been no use to anybody since. He will tell you that he would rather not say. He tells everybody that. Then he says it.”',prog:'“Old Keltin the ferryman, at the river side of the town.”',
  end:'“I would rather not say,” says Keltin. You sit down. He coils a rope, and then he coils it the other way. “There was a man in the river, up to here, with a stone in his arms. He put it down and went back for another one. All night. He wished me good evening.” He looks at the trees. “I was sitting where you are. He was as near as that before I knew. You never hear anything coming in this wood, and I would like to know why.”',coin:12},
 e2_3:{ep:[2,3],n:'What Is Wrong with the Wood',giver:'pell',reg:2,lv:9,req:['e2_2'],type:'talk',to:'marrow',
  offer:'“Elder Seniuna, in Karklin. Take the north track. When you are half way, stand still and listen for as long as you can bear to, and then ask her what is wrong with it.”',prog:'“Karklin is north of the town, through the wood. Elder Seniuna.”',
  end:'“So you heard it,” says Seniuna. “It took me sixty years.” She wets her lips and blows, two notes, the second one lower. In the thatch a wren turns right round to look at her. “My great-grandmother used to do that. She had it from hers, who had it from a bird. I was a grown woman before I understood that it was not just a story.” She points with her stick. “Look at them up there. They are all trying.”',coin:15,rep:['wold',1]},
 e2_4:{ep:[2,4],n:'The Family of the Wren',giver:'marrow',reg:2,lv:10,req:['e2_3'],type:'talk',to:'ilyria',
  offer:'“Ask the Elves. They never forget anything, poor things. They live at Lakstin, south of the ford, where the wood is deepest. Be there at first light, if your legs are up to it. Mine were, once, and I did not go. My mother said that it was only Elves.”',prog:'“Lakstin lies south of Brastav, deep in the wood. Lady Lakstina.”',
  end:'You hear them before you see them. It is a whole wood at daybreak, blackbird and thrush and wren, and then you come round a tree and it is Elves, sitting on the ground with their eyes shut. The lady is the last to stop. “The men at the ford gave it away,” she says. “It was only birds. So we shared them out, one to each family, to keep until they were wanted. That was fifteen hundred years ago.” Her voice catches on something. “Mine is the nightingale. I have nobody to give it to.”',coin:15,rep:['elves',1]},
 e2_5:{ep:[2,5],n:'Four Night-flowers',giver:'ilyria',reg:2,lv:11,req:['e2_4'],type:'gather',prop:'moonpetal',what:'moonpetal',n_:4,label:'Pick the night-flower',pts:[[240,280],[300,340],[250,350],[310,280],[225,310],[290,250]],
  offer:'“There is a flower that opens in the dark. It is good for the throat.” She has to stop, and she begins again lower down. “Four would see me through to the winter. They grow in the shade round the glade. I would send one of the young ones. We have sent three. They have not come back, and nobody heard anything.”',prog:'“Night-flowers grow in the shaded places round Lakstin. Four.”',
  end:'She drinks it, and tries one note, and it holds. “Thank you,” she says. “Do you know what they were for? The birds. They stop when something is coming. It is all that anybody ever needed to know in a wood.” She looks round the glade. “Now a thing can stand as near to you as I am.” Strazdin, who is on watch, turns round to look behind him.',coin:20,rep:['elves',2]},
 e2_6:{ep:[2,6],area:[290,262],n:'No Sound at All',giver:'thalion',reg:2,lv:12,req:['e2_5'],type:'kill',k:['spider'],n_:8,
  offer:'“It is the Voragh,” says Strazdin. “They gave him the sound of their feet. I do not think that they missed it. You will not hear them, so do not listen. Watch the leaves. When one moves and the others do not, that is where it is.” He lets you look for a while. “Eight. And see which way they are facing.”',prog:'“The Voragh hunt in the deep wood, thickest to the south and the north. Eight.”',
  end:'“North-east,” says Strazdin, when you have told him. “All eight?” He draws it in the earth with the end of his bow. “There is a hollow up there that they spun shut before my mother was born. We thought that it was a larder.” He looks at the drawing. “You do not put eight guards on a larder.”',coin:25,rep:['elves',1]},
 e2_7:{ep:[2,7],n:'The Cage',giver:'ilyria',reg:2,lv:14,req:['e2_6'],type:'boss',lair:'skethra',
  offer:'“It was never there to keep us out,” says Lady Lakstina. “It is there to keep something in. Nytra has sat in the middle of that hollow for fifteen hundred years with her legs round a thing, and she does not know what it is. We cannot fetch it. We want it too much. We have tried.” She has hardly any voice left. “Go in the dark. If you can manage it, be there when it gets light.”',prog:'“The Silent Hollow lies north-east, past Karklin. Nytra is in the middle of it.”',
  end:'It was a wicker cage, and you opened it at dawn. One bird starts up outside, and then the next. Each time, the Elf who has been keeping that song stops and listens, and does not begin again. When it is quite light there is only Lady Lakstina. She sings it through to the end. “It sings in the evening,” she says. “I shall wait up.” She puts a blade into your hands, in its cloth. “The stone hills were the first to give him anything. I do not think that anybody has told them so.”',coin:60,item:'w:elfblade',rep:['elves',2]},
 // ===== EPIC — Book III: The Stone Seal (Stonereach)
 e3_1:{ep:[3,1],n:'Where the Trees End',giver:'ilyria',reg:3,lv:14,req:['e2_7'],type:'talk',to:'garra',
  offer:'“Beyond Papart the trees end. The people there live on top of one of the great ones. They have named every part of him, the knuckles and the ribs and the palm of his hand. They say the names all day long, and they have stopped hearing them. Ask Headwoman Audra how her house is.”',prog:'“Skaldun lies east of Papart, in the high grass. Headwoman Audra Cleft.”',
  end:'She shows you her kitchen wall. There is a crack in it from the floor to the beam, with pencil marks beside it and a date at every mark. The last one is yesterday. “At night the cups walk along the shelf,” says Audra. “It is like lying next to somebody who is being pulled by the arm.” She puts her thumb into the crack. It goes in as far as the knuckle. “The dwarves know what it is. They will not talk to me about it. I went up there with nothing in my hands.”',coin:20,rep:['dwarves',1]},
 e3_2:{ep:[3,2],n:'A Loaf for the Foreman',giver:'garra',reg:3,lv:15,req:['e3_1'],type:'deliver',give:'warnstone',to:'thrain',
  offer:'“Take them this. It is only bread, but it will have been walked there, and they will know that. Do not put it down on anything. Put it in his hands. Gelzin Openhand, he is the foreman. He will want to give you something back. Let him, or we shall be here all year.”',prog:'“Kujar is north of Skaldun, in the foothills. Gelzin Openhand. Put it in his hands.”',
  end:'He shows you both his palms, and then he takes the loaf. He breaks it and gives you the bigger half, and does not say a word until you have eaten it. “Now,” says Gelzin. “The Grobars came last winter. They have a stone with writing on it, and it says that they may dig. <i>Whatever is under the hills.</i> We were asked for it seventeen hundred years ago, and we said that nobody was using it.” He listens to something under the floor. “When a dwarf has given a thing he does not ask for it back.”',coin:25,rep:['dwarves',1]},
 e3_3:{ep:[3,3],area:[420,175],n:'Picks That Do Not Get Tired',giver:'thrain',reg:3,lv:16,req:['e3_2'],type:'loot',what:'pick',n_:4,from:['goblin','gobarcher','gobchief','troll'],ch:.4,
  offer:'“I cannot ask for it back. I can see no harm in somebody taking their picks away.” He goes over that again, and finds nothing wrong with it. “He gave them those. They do not get tired, so the Grobars do not stop. If they stopped, they might remember that they used to be able to think. Four would be a beginning. The vagils steal them, and sell them back.”',prog:'“Grobars and vagils both carry the picks. Four.”',
  end:'Gelzin stands one against the wall. It goes on nodding up and down by itself, very slowly, and you both watch it. “That is a wicked thing to give to anybody,” he says, and he puts a sack over it. “You are a friend of Kujar. You may buy at Kalvis’s forge. Be quick about it. He gives it all away.”',coin:40,rep:['dwarves',2]},
 e3_4:{ep:[3,4],area:[430,160],n:'The Spoil Heaps',giver:'thrain',reg:3,lv:17,req:['e3_3'],type:'kill',k:['goblin','gobarcher','gobchief'],n_:10,
  offer:'“What comes out of a hole has to go somewhere. There are hills up there now that are younger than my boots, and the vagils have moved into them. I cannot send anybody past with his back turned. Ten, if you would. And if you see boots up there that would fit you, leave them where they are. They belong to people.”',prog:'“Vagils roam Akmenor, thickest in the hills. Ten.”',
  end:'Gelzin has been down to the lowest gallery while you were out, and he took off his own boots to do it. “They have got as far as the wrist,” he says. “I put my ear to it. He is not awake.” He sits down on the step and begins to lace them up again. “He is about to be.”',coin:40,rep:['dwarves',1]},
 e3_5:{ep:[3,5],n:'The Gravedigger',giver:'thrain',reg:3,lv:19,req:['e3_4'],type:'boss',lair:'gorgath',
  offer:'“Kasgar has the tablet. He sits at the Great Dig with it on his knees. He cannot read it, but he knows what it says, and as long as it is whole they are allowed. I cannot break it. My name is on it. My grandfather’s, but it is the same name.” He holds out his hand for you to shake, which dwarves do not do. “It was given. I know that it was given. Go and break it.”',prog:'“The Great Dig is in the southern mountains. Kasgar has the tablet.”',
  end:'When it broke they stopped, one after another, all along the hill, and stood there looking at their hands. A long way down somebody let out a breath, and the ground settled, and it was quiet. In the forge Kalvis has taken off his boots. Gelzin puts a sword into your arms and walks away quickly, so that you cannot give him anything for it. “It is my best this year,” he says from the door. “I am not allowed to say more than that. Ask them on the moor what they gave. Ask them for a bed.”',coin:80,item:'w:dsword',rep:['dwarves',2]},
 // ===== EPIC — Book IV: The Lantern Seal (Duskmoor)
 e4_1:{ep:[4,1],n:'The Last Lamps',giver:'thrain',reg:4,lv:20,req:['e3_5'],type:'talk',to:'morwen',
  offer:'“Ziburin is on the edge of the moor, east of Skaldun. The captain there is called Budvila. I sent her a bed one year, for a handsel. Oak. She thanked me for it very nicely.” He frowns. “She keeps books on it.”',prog:'“Ziburin is east of Skaldun, on the edge of the moor. Warden-captain Budvila.”',
  end:'“A bed?” says Budvila. “I can give you a chair.” She has been up all night. She always has. “We gave our sleep away. It was fifteen hundred and ninety years ago, and it was to spare one man’s feelings. We have got used to it. You would be surprised how much one can read.” She looks out at the moor, where something is walking about. “<i>They</i> have not got used to it.”',coin:30,rep:['wardens',1]},
 e4_2:{ep:[4,2],n:'Four Lamps on the Low Road',giver:'aldous',reg:4,lv:21,req:['e4_1'],type:'gather',prop:'waystone',what:'lit',n_:4,label:'Light the lamp-stone',pts:[[480,140],[530,290],[555,130],[495,330],[575,280],[520,100]],
  offer:'“They want it dark, and they want it quiet. I do not blame them.” Brother Zvakar is trimming a wick. “But people have to get home. There are lamp-stones along the low road, and they will keep putting them out. Light four of them for me. Try to do it gently.”',prog:'“The lamp-stones stand out on the moor. Light four.”',
  end:'“Thank you,” he says. “My mother used to say that there was a time when people put the lamp out at night. On purpose. And then they lay down beside it.” He looks along the four lights. “I have always liked that. I expect that it was only a story.”',coin:45,rep:['wardens',1]},
 e4_3:{ep:[4,3],area:[545,280],n:'Keep It Down',giver:'morwen',reg:4,lv:22,req:['e4_2'],type:'kill',k:['shade'],n_:6,
  offer:'“There is a grey man out there with a hand-bell. He goes from barrow to barrow and rings it, and they get up. They had only just lain down.” Budvila shuts her book on her finger. “I cannot put them to sleep. I can only ask you to make six of them lie still. Be quick about it, for their sake.”',prog:'“The dead walk on the eastern moor. Six of them.”',
  end:'“Did they say anything?” asks Budvila. You tell her that one of them said <i>shh</i>. She nods. “That would be my aunt,” she says.',coin:55,rep:['wardens',1]},
 e4_4:{ep:[4,4],n:'The Grey Herald',giver:'morwen',reg:4,lv:23,req:['e4_3'],type:'boss',lair:'herald',
  offer:'“His name is Pelsar. He goes ahead of the riders and gets everybody up, so that there is somebody to ask. He has camped at the Black Stones, north of Nemir’s Barrow. Duoba has seen him. She says that he has something under his coat, and that he walks as if it was heavy.”',prog:'“The Black Stones stand on the moor, north of Nemir’s Barrow.”',
  end:'You put it down in front of her, and the table creaks. It is a cradle, an old one, with a hood. There is nothing in it that you can see. Budvila tries to lift it with one hand, and then with two. She looks into it for some time. “Oh,” she says. “It is all in there, isn’t it? Everybody’s.”',coin:70,rep:['wardens',1]},
 e4_5:{ep:[4,5],n:'The Cradle',giver:'morwen',reg:4,lv:24,req:['e4_4'],type:'deliver',give:'seals',to:'aldous',
  offer:'“I have never seen one of these used. Take it over to Brother Zvakar. He will know what one does with it. He is the only one of us who ever asked.”',prog:'“Brother Zvakar, the lamplighter, here in Ziburin.”',
  end:'Zvakar walks all the way round it. “You push it,” he says. “I have read about it.” He puts out one finger, and then he takes it away again. “Not yet. He would have to let go of it first. King Nemir. It was he who handed it over, and he is lying out there in his barrow with his eyes open. As long as he sits up, nobody else can lie down.”',coin:40,rep:['wardens',1]},
 e4_6:{ep:[4,6],n:'The King Who Could Not Sleep',giver:'aldous',reg:4,lv:25,req:['e4_5'],type:'boss',lair:'hollowking',
  offer:'“He had four brothers and a nephew, and then he was king. After that he had bad dreams. The rider asked him what he would like to be rid of, and he said sleep. He might have said <i>mine</i>. He said <i>ours</i>.” Zvakar gives you the smallest of his lamps. “I should think that he would be glad if somebody stopped him. Go down and stop him. I will wait here with this.”',prog:'“Nemir’s Barrow lies far to the east, at the edge of the moor.”',
  end:'Zvakar gives it one push. It rocks slowly, as if there was a weight in it, and the moor goes quiet, near by at first and then further off. The sergeant at the gate is asleep on his feet. Budvila has her head on a book. Out in the barrows they are lying down where they stood. “I will stay up,” says Zvakar. “Somebody should, the first night.” He sits down on the step with his hand on the hood, and his eyes are closing. “The king’s sword is yours. Tread softly.”',coin:150,item:'w:kingsblade',rep:['wardens',3]},
 e4_7:{ep:[4,7],n:'The First Night',giver:'aldous',reg:1,lv:25,req:['e4_6'],type:'talk',to:'edric',
  offer:'He is talking in his sleep, and you have to bend down to hear it. “Tell the mayor,” says Brother Zvakar. “Tell him that it can be fetched back.” Behind him everybody in Ziburin is snoring. You go out across the moor on tiptoe.',prog:'“Baltamur,” he says, without waking up. “It is a long way west. Tell the mayor.”',
  end:'The grey rider has been to call again. The mayor has to stand up to tell you about it. “He asked what else we would like to give. I said no.” He shows you how he said it. It was a small no, and his voice shook, and it was the first that anybody had said for a thousand years. “He looked in his book. There was no column for it. Then he wished me good morning.” He pours you something, and he spills some of it. “There are sixteen lands,” he says. “You have been to four.”',coin:100,rep:['march',3]},

 // ===== EPIC — Book V: The Frozen Road (Rimefells)
 e5_1:{ep:[5,1],n:'A Cold Wind',giver:'edric',reg:4,lv:25,req:['e4_7'],type:'talk',to:'morwen',
  offer:'“I have had a letter from Captain Budvila. It is very well written, and it says that she overslept.” He reads that part again, because he likes it. “She says that there is a cold wind on the moor, and that it comes from one place, as if somebody had left a door open. She would like you to come and look at it, when it is convenient. She says that twice.”',prog:'“Ziburin, on the edge of the moor, far to the east. Warden-captain Budvila.”',
  end:'There are beds in Ziburin, and a smell of new straw, and everybody you meet has a crease down one cheek. Budvila takes you up on the wall. “It wakes me,” she says. “I was never asleep before, so I never had anything to be woken by. Feel that. It is harvest time, and there is ice in it.” She turns up her collar. “Speigar is up there. They will tell you that it is only cold.”',coin:60,rep:['wardens',1]},
 e5_2:{ep:[5,2],n:'One Stove',giver:'morwen',reg:5,lv:26,req:['e5_1'],type:'talk',to:'hald',
  offer:'“The old road goes north from here, over the fells, to a town called Krosnin. There is a dwarf there, Old Saltin, who writes to me. He says that he once saw a flower. He would like to know whether I believe him.” She gives you a letter for him. It is one word long.',prog:'“Follow the old road north from Ziburin, over the fells, to Krosnin. Old Saltin.”',
  end:'The whole town is in one room, round one stove. Saltin reads the letter and puts it inside his shirt. “It was yellow,” he says. “I was going south with a sledge, and it was standing by the road with nobody looking after it. I have told them about it. They are very good about it.” He lowers his voice. “There was a wind that day, and it was <i>warm</i>. I have felt that once since then. On the high fells. It was there and it was gone, like somebody opening an oven.”',coin:70,rep:['dwarves',1]},
 e5_3:{ep:[5,3],area:[490,-180],n:'Blue Hands',giver:'hald',reg:5,lv:27,req:['e5_2'],type:'kill',k:['frostorc'],n_:8,
  offer:'“I went back to look for it, and the Alkar were there. They have blue hands up here. They gave him everything they had, and it did not keep them warm. They are digging in the snow all over the place, as if they had dropped something. Drive off eight of them and I could get up there again. I am not as quick as I was.”',prog:'“Frost Alkar roam the high fells north of Krosnin. Eight.”',
  end:'“What were they digging for?” says Saltin. You show him what one of them had shut up in his fist. It is a bit of stone, and it is as warm as an egg. He holds it against his cheek for so long that people round the stove begin to look. “There was a path up there once,” he says, “with stones along it. People used to go somewhere.”',coin:120,rep:['dwarves',1]},
 e5_4:{ep:[5,4],n:'The Flower Stones',giver:'hald',reg:5,lv:28,req:['e5_3'],type:'gather',prop:'waymark',what:'waymark',n_:4,label:'Brush off the way-stone',pts:[[505,-140],[535,-170],[498,-200],[552,-195],[515,-225],[545,-232]],
  offer:'“They are old way-stones. The snow goes over them, and then it comes off again. There is something cut on every one of them, and nobody has ever been able to say what it is. A star, they say, or a wheel. Find four and brush them off. I should like to know which way it leans.”',prog:'“The old way-stones stand on the high fells north of Krosnin. Four.”',
  end:'You draw it for him on the table in spilt tea, a round thing with points to it, on a stalk. “On a <i>stalk</i>,” says Saltin. He gets up. He goes all the way round the stove and brings everybody over to see the table. “That is it. That is what I saw.” When he has sat down again he puts a finger on each of the four stalks and follows them to where they meet. “Under the peaks,” he says.',coin:120},
 e5_5:{ep:[5,5],n:'The Door with the Warm Handle',giver:'hald',reg:5,lv:29,req:['e5_4'],type:'visit',at:'coldforge',
  offer:'“Go and see what is there. I would come. I should only slow you down, and if there is nothing there I would rather hear it from you than see it. Do not open anything.”',prog:'“It is under the northern peaks, between Serksha’s Hollow and the Ice Chair.”',
  end:'“A door,” says Saltin. “In the ice.” You tell him about the handle. The snow had melted off it, and it was as warm as a cup. He looks at his own hand. “They gave him the summer,” he says. “It is in the minutes. It was because of the midges. We read it out every year at the feast, and everybody scratches, and I have never once…” He stops. “It is only behind a door,” he says.',coin:100},
 e5_6:{ep:[5,6],n:'The Keeper of the Shut Room',giver:'hald',reg:5,lv:30,req:['e5_5'],type:'boss',lair:'ysgrim',
  offer:'“There is a man who keeps it. Speigin. He has a key and a broom. He sweeps the snow away from that door every morning, and he has never opened it, because he was told not to.” Saltin counts something on his fingers and has to begin again. “Only let out one. There must be sixteen hundred and fifty-five of them in there. If they all went at once we should have the sea up here.”',prog:'“The Shut Room is under the peaks, north of Krosnin. Speigin has the key.”',
  end:'You let out one, and it took your shoulder to get the door shut again. It went past you down the hill like a dog that has been kept in. In Krosnin they are standing about outside in their shirts, and they do not know what to do with their hands. There is wet grass along the wall. Something small lands on Old Saltin’s neck and bites him, and he sits down in the grass and cries. “It is only a midge,” he says. Somebody gives you a sword. They have all been giving each other things since the morning.',coin:250,item:'w:dsword',rep:['dwarves',2]},
 // ===== EPIC — Book VI: The Drowned Road (Sallowmire)
 e6_1:{ep:[6,1],n:'Into the Fog',giver:'hald',reg:6,lv:31,req:['e5_6'],type:'talk',to:'peatwenna',
  offer:'“There is water coming off the fells, and it has to go somewhere. It goes down into Balamar, and they have enough of it already. I feel badly about that. There is a woman in Poliar called Durpa Inch, who measures. Tell her that there will be more of it, and tell her that it was us.”',prog:'“Poliar stands on piles in the bog, north-west of Krosnin along the plank road. Durpa Inch.”',
  end:'“It won’t show,” says Durpa. She has a notched pole in her hand, and she does not look up from it. “We go down an inch a year. We always have. It is a hundred and thirty feet since they started, and this was hill country.” She makes a mark. “They asked for an inch of ground a year, and five aldermen shook hands on it. It didn’t sound like much. My mother had this same kitchen. It is five feet under this one.”',coin:90},
 e6_2:{ep:[6,2],n:'Lamps on Poles',giver:'peatwenna',reg:6,lv:32,req:['e6_1'],type:'gather',prop:'boglamp',what:'boglamp',n_:4,label:'Light the lamp',pts:[[352,-182],[338,-228],[395,-176],[410,-216],[424,-132],[336,-128]],
  offer:'“If you are going to walk about out there you will want to see where the edges are. There are old lamps by the plank-walks, on poles. The poles are very long. You only see the tops. Light four of them.”',prog:'“Old lamps stand by the plank-walks around Poliar. Light four.”',
  end:'You can see them from Durpa’s door, four small yellow lights in the fog. “That’s better,” she says. Then she stops. There are more of them behind yours, in a line, going north. They are not on the water. They are under it. She counts them twice. “That is the old high road,” says Durpa. “There must be somebody down there lighting it.”',coin:140},
 e6_3:{ep:[6,3],n:'The Road Below',giver:'peatwenna',reg:6,lv:33,req:['e6_2'],type:'visit',at:'drownroad',
  offer:'“I have measured down to that road every year for forty years, and I have never seen it. It comes up nearest to the top in the far bog, north of here. Go and have a look at it for me. If anybody down there nods to you, nod back. It does no harm.”',prog:'“The Road Below runs out into the far bog, north of Poliar.”',
  end:'You tell her about the lamps, and about the people going along under them with their baskets, very slowly, because of the mud. Some of them had their hats on. “And at the far end?” says Durpa. At the far end there was a man in a big chair, laughing. She puts down the pole. “There were five of them who shook hands on it,” she says. “My gran used to say that you could still hear one of them, when the wind was right.”',coin:120},
 e6_4:{ep:[6,4],area:[362,-250],n:'Five Rings',giver:'eelman',reg:6,lv:34,req:['e6_3'],type:'loot',what:'smithring',n_:5,from:['bogghoul'],ch:.5,
  offer:'“I get things in my pots,” says Ungur. “Last week it was a finger, with a ring on it. A good one, with a seal. The aldermen had those. The drowned have shared them out down there, so that nobody gets above himself. Fetch me five. I should like to read the names.”',prog:'“The drowned haunt the far bog. Five rings.”',
  end:'He puts them in a row on the bottom of an upturned boat and reads them with his thumb. “Cooper. Rush. Lydeka, that will be her husband’s people. Inch.” He looks at that one for a while before he goes on. “Don’t tell Durpa.” He puts the last one a little to one side. “And Dugnar. They laughed about it all the way home, the five of them. He laughed the loudest. They say that he has not been able to stop.”',coin:160},
 e6_5:{ep:[6,5],n:'The Alderman Who Laughed',giver:'eelman',reg:6,lv:36,req:['e6_4'],type:'boss',lair:'sallow',
  offer:'“He will have the bargain on him. He would want to show it to people. It is a ruler, Durpa says, an inch long, in a box with velvet in it. Bring it here, and let her be the one to break it.” Ungur puts the rings into his hat. “I would go myself. But I find that I want it too much. We had a field down there.”',prog:'“Dugnar sits at the end of the Road Below, north of Poliar.”',
  end:'Durpa breaks it over her knee. It is a very small thing, and it takes her three goes. Then everybody in Poliar looks over the side. “You won’t see anything,” she says. “It will be an inch by midsummer. The other way. We shall have it all back in fifteen hundred years.” Behind her two of the neighbours have already begun to argue about whose the bottom field is.',coin:300,item:'w:dsword'},
 // ===== EPIC — Book VII: The Outlaws’ Wood (the Grimweald)
 e7_1:{ep:[7,1],n:'The Last Open Door',giver:'eelman',reg:7,lv:37,req:['e6_5'],type:'talk',to:'marigold',
  offer:'“West of here, past the end of the plank road, there is a wood. I would not ask the way in it. There is one house there with its door open. Pastog, it is called, and Milda keeps it. She will not ask you anything either. But she does it on purpose.”',prog:'“Pastog lies west of Poliar, past the end of the plank road. Milda Threedoors.”',
  end:'She gives you soup. She does not ask your name, or where you have come from, and when you begin to tell her she puts more bread on your plate. “I took the locks off,” says Milda. “All three doors. That was eleven years ago, and people still stop outside and look for what is wrong with it.” She sits down. “They handed in their neighbours, one name from each house. It took forty years. They were told that it was only for the records.”',coin:110,rep:['march',1]},
 e7_2:{ep:[7,2],n:'Four Packs in the Leaves',giver:'marigold',reg:7,lv:38,req:['e7_1'],type:'gather',prop:'pack',what:'pack',n_:4,label:'Search the pack',pts:[[222,-140],[206,-200],[258,-140],[272,-200],[180,-86],[290,-112]],
  offer:'“I always lay for two more than there are. Some evenings nobody comes and sits there, and I know that they set out. There are packs lying in the leaves beside the paths. Find four of them, would you, and bring me anything with a name on it. I should like to know who I was cooking for.”',prog:'“Look for packs lying beside the narrow paths in the wood. Four.”',
  end:'There is a comb, and a letter, and a child’s drawing of a horse, and a pair of dry socks. Milda writes the four names on the wall beside the stove, where there are a good many others. “Every one of these was told the way,” she says. “By somebody who lives here. With a smile, I expect.” She hangs the socks up to warm for whoever is next. “Skirma would know who. She sits outside. It is nothing that we have done.”',coin:160},
 e7_3:{ep:[7,3],n:'Skirma',giver:'marigold',reg:7,lv:39,req:['e7_2'],type:'talk',to:'greyfeather',
  offer:'“Her people were asked for a name and would not give one, so everybody else gave theirs. They have been outlaws for thirteen hundred years. She will not tell you her name until you have told her yours. Do it. Do not do it for anybody else in this wood.”',prog:'“She will be at Pastog. She will not be indoors.”',
  end:'You tell her your name. She says it over once, to hear how it goes. “Skirma,” she says. It is the first name that anybody has given you in this wood. “They are all in one box, in Fairword Hall. Everybody’s, folded up small, with the name of whoever handed it in. Lord Gerkalb sits on the lid. He has never read one out. He only lets people know that he could.”',coin:120},
 e7_4:{ep:[7,4],area:[205,-200],n:'The Lists',giver:'greyfeather',reg:7,lv:40,req:['e7_3'],type:'loot',what:'blackwax',n_:4,from:['outlaw'],ch:.45,
  offer:'“They are still collecting. You would have thought that they had everybody by now. The Tollmen carry the new lists to him, sealed with black wax. Get me four. I do not want to know what is in them.” She thinks about it. “I want to know whether you do.”',prog:'“The Tollmen and thieves of the wood carry the lists. Four.”',
  end:'She holds them by the edges. The wax is not broken. “You did not read them,” says Skirma. She turns them over, and then over again. Then she walks across to Milda’s lamp at the gate and holds all four of them in the top of it until they have gone. It is the first time that you have seen her stand in the light. “I would like to burn the others,” she says.',coin:180},
 e7_5:{ep:[7,5],n:'A Charming Man',giver:'marigold',reg:7,lv:42,req:['e7_4'],type:'boss',lair:'fairspeech',
  offer:'“He will give you wine, and he will be interested in you. You will like him. I did.” Milda is cutting bread, and she cuts more than anybody could eat. “He asked me whether there was anybody who worried me. That was all. I was half way home before I noticed that I had told him.” She puts down the knife. “Fairword Hall, north of here, past Juodar. Bring me the box. Do not open it. You will want to.”',prog:'“Fairword Hall lies north of Pastog, past Juodar. Lord Gerkalb will be very pleased to see you.”',
  end:'It is not a big box. People have come to the gate, more than you thought lived in this wood, and they stand well apart from each other and look at it. Milda does not open it. She puts it on the fire. It takes a long time to catch. Nobody says anything, and nobody goes home, and when it gets light they are all still standing there. One of them asks another one what he is called.',coin:350,item:'w:kingsblade',rep:['march',2]},
 // ===== EPIC — Book VIII: The Pale King (Blackreach)
 e8_1:{ep:[8,1],n:'A Page in the Gate-book',giver:'marigold',reg:8,lv:43,req:['e7_5'],type:'talk',to:'ysolde',
  offer:'“West of here the path goes black, and then everything does. There are wardens there, at a place called Sargin. They guard the gap in the old road, the first one, where it was broken. Take them some bread from me. They will tell you that there is nothing to report. People always do.”',prog:'“Sargin lies west of Pastog, where the ground goes black. Warden-captain Liuta.”',
  end:'“There is nothing to report,” says Captain Liuta. “There has been nothing to report for a thousand years.” You put the bread down in front of her. She looks at it. Then she sends for Warden Knyga, and Knyga brings the gate-book, and opens it at a page two years back that has been stuck down at the corners. <i>In the night somebody filled the gap. We did not hear him. We have not told anybody.</i> “We are the wardens of the Break,” says Liuta. “There is no break.”',coin:130,rep:['wardens',1]},
 e8_2:{ep:[8,2],n:'The Last Ordinary Fire',giver:'ysolde',reg:8,lv:44,req:['e8_1'],type:'talk',to:'caddoc',
  offer:'“Talk to Brother Kuren. Fire burns green in this country. It is something in the ash. He has kept one going that does not, and he worries about it. Ask him what this land gave. I have never liked to.”',prog:'“Brother Kuren, by his fire in Sargin.”',
  end:'“Nothing,” says Kuren. He feeds the fire a twig. “That is what we gave him. In the year of the Breaking they burned it all, the houses and the corn and the orchards with the fruit on them, so that there should be nothing here that anybody could want. It was the best fruit country there ever was. And it worked. He went round us.” He looks at the black hills. “The queen gave the order. She is still sitting there. She said that nobody should ever have anything from Degesar again, and she has seen to it. There is not a weed.”',coin:140},
 e8_3:{ep:[8,3],area:[90,-130],n:'Five Circlets',giver:'ysolde',reg:8,lv:45,req:['e8_2'],type:'loot',what:'circlet',n_:5,from:['blackguard'],ch:.5,
  offer:'“The Black Coats were her guard. They still are. They were told to keep everybody out, and nobody has ever told them that it is over. They wear an iron ring under the helmet. Bring me five of those. I should like to see whether there is anything written on them.”',prog:'“The Black Coats patrol Degesar. Five iron circlets.”',
  end:'She turns one to the light. There is writing on the inside, where only the man who has it on would know about it. <i>Stand here until I say.</i> It is the same in all five. “She never said,” says Liuta. She puts them down in a row on the gate-book, very carefully. “I know some people like that,” she says.',coin:200,rep:['wardens',1]},
 e8_4:{ep:[8,4],n:'The First Torch',giver:'caddoc',reg:8,lv:47,req:['e8_3'],type:'boss',lair:'vaelmor',
  offer:'“Somebody had to go first. It was Captain Seshel. He put a torch to his own roof, so that the others would do theirs, and after that he could not very well have been wrong.” Brother Kuren rubs his eyes. “He is in the Captains’ Barrow, a long way north of here, and he still has it in his hand. It has never gone out. As long as it burns, he is still doing it. Put it out, and bring it to me.”',prog:'“The Captains’ Barrow lies north of Sargin, up the black road. Captain Seshel has the torch.”',
  end:'It is only a stick with some rag round it. Kuren turns it over, and finds the place that the hand has worn smooth. “He had a daughter who liked plums,” he says. “It is in the book. He asked the queen whether he might leave one tree.” He puts the stick on his fire. It burns the way that a stick does.',coin:400,item:'w:kingsblade',rep:['wardens',2]},
 e8_5:{ep:[8,5],n:'Four Watch-fires',giver:'ysolde',reg:8,lv:48,req:['e8_4'],type:'gather',prop:'wardfire',what:'wardfire',n_:4,label:'Light the watch-fire',pts:[[124,-112],[121,-155],[117,-215],[115,-250],[94,-296],[66,-294]],
  offer:'“There used to be watch-fires along the black road, as far as the throne. We gave up lighting them when there was nobody left who would come home by them. Take a light from Kuren. Four will do. I want her to look out tonight and see that somebody lives here.”',prog:'“The old watch-fires stand beside the black road. Light four.”',
  end:'There are four of them, all along the black road. Liuta stands on the wall and looks at them for longer than a captain needs to. “We have been guarding the wrong thing,” she says. “For two years, anyway. Perhaps before that.” She does up her collar. “Go and talk to her. I do not think that you will be able to. But somebody ought to have tried.”',coin:200},
 e8_6:{ep:[8,6],n:'The Throne in the Ash',giver:'caddoc',reg:8,lv:49,req:['e8_5'],type:'boss',lair:'morvane',
  offer:'“She said no once, when it mattered. She was right, and she has never been able to stop. She says it to the rain. She will say it to you.” Kuren banks up the fire. “I used to think that saying no was the whole of it. Then I looked at what it had done here. Somebody has to be able to say yes again afterwards, and nobody has told us how that goes. End it, if you can. Be civil.”',prog:'“Queen Liepsna sits on the Throne in the Ash, at the far end of the black road.”',
  end:'When she was beaten she looked at what was left, all the way down to the sea. “What was it for?” she said. You had no answer. Kuren has come out along the road with some of the others to meet you. At the back there is a man with his wife and his grandmother, all three of them very red in the face, and he is holding a sack. “We kept some,” he says. “When everybody else burned theirs. We have never told anybody.” It is full of apple pips.',coin:500,item:'w:kingsblade',rep:['wardens',3]},
 e8_7:{ep:[8,7],n:'Apple Pips',giver:'caddoc',reg:4,lv:50,req:['e8_6'],type:'talk',to:'morwen',
  offer:'“We have planted the first one, in front of the throne, where she can see it. There are a good many more in that sack than we shall ever have room for, and I am told that one is supposed to give them away. I had forgotten.” He counts some into your hand. “These are for Captain Budvila, on the moor. Tell her that they want digging in, and that after that they want leaving alone for ten years.”',prog:'“Ziburin, far to the south-east on the edge of the moor. Warden-captain Budvila.”',
  end:'Budvila puts them in along the south wall, and pats the earth flat, and says that she will sleep on it. That night there is a man in grey sitting at your fire, and he has taken off his gloves. You did not hear him come. “They call me Vardan,” he says. “There are eight more houses. You are welcome to try.” He looks at the fire. It does not seem to do anything for him. Then he gets up, and he stands there a moment longer than he needs to.',coin:300,rep:['wardens',3]},

 // ===== SIDE QUESTS — The Greenmarch (1–7)
 herbs:{n:'Silverleaf for the Sick',giver:'orla',reg:1,lv:1,type:'gather',prop:'silverleaf',what:'silverleaf',n_:4,label:'Pick silverleaf',pts:[[70,180],[118,250],[60,250],[125,190],[82,280],[40,200]],
  offer:'“Fever in the low town. I need silverleaf: pale, silver-backed leaves in the meadows round the walls. Four will do.”',prog:'“Silverleaf grows in the meadows outside the walls. Four leaves.”',end:'She crushes a leaf and smiles at the smell. “That will break a fever or three.”',coin:8,rep:['march',1]},
 cask:{n:'A Cask for the Mill',giver:'tobin',reg:1,lv:1,type:'deliver',give:'cask',to:'dunstan',
  offer:'“Malvin at the mill in Malun takes a cask of my best brown every month. The roads north are fair. He’ll pay at the door.”',prog:'“Malun is north, up the road. Malvin Dust, at the mill.”',end:'Malvin hugs the cask like a lost child. “Bless Kepal. And bless you. Eight pennies.”',coin:8,rep:['march',1]},
 wolves:{area:[70,250],n:'Wolves at the Walls',giver:'brannoc',reg:1,lv:2,type:'kill',k:['wolf'],n_:6,
  offer:'“Wolves have been taking travellers within sight of the walls. Thin them out. Six pelts’ worth.”',prog:'“Wolves roam the grass all round the city. Kill six.”',end:'“Six fewer wolves. The gate-guards will sleep easier, and so will I.”',coin:12,rep:['march',1]},
 boar:{area:[80,135],n:'Boar in the Barley',giver:'dunstan',reg:1,lv:2,req:['cask'],type:'kill',k:['boar'],n_:4,
  offer:'“Wild boar are in the barley, tearing it to ribbons. Four of them at least. Javin can’t shift them, and I can’t lift a sword.”',prog:'“Boar root in the fields round the village. Four.”',end:'“That’s the barley saved. Have some flour. No? Have some pennies, then.”',coin:12},
 lambs:{n:'Lost Lambs',giver:'maddock',reg:1,lv:3,type:'gather',prop:'lamb',what:'lamb',n_:4,label:'Catch the lamb',pts:[[38,290],[80,345],[100,300],[30,350],[70,270],[110,355]],
  offer:'“A wolf scattered the young ones last night. Four lambs out on the downs somewhere, bleating their silly heads off. Bring them back.”',prog:'“Out on the southern downs, near the fold. Four lambs.”',end:'Kerdin counts them twice. “All four. You’ve a shepherd’s luck.”',coin:14,rep:['march',1]},
 tusk:{n:'Old Kuil',giver:'gil',reg:1,lv:4,type:'boss',lair:'tusk',
  offer:'“There’s a boar in the east fields as big as a hay-cart. My grandfather called him Old Kuil forty years back, and swore he’d killed him. He hadn’t. He’s taken two dogs and a cart-horse this month.”',prog:'“Old Kuil wallows in the fields south-east of Malun.”',
  end:'Javin stares at the tusk that you have brought him. It is longer than his forearm. “Forty years,” he says. “Grandfather would have bought you a drink. I shall have to do instead.”',coin:18,item:'draught'},
 ridge:{area:[150,110],n:'Vagils on the Ridge',giver:'elsie',reg:1,lv:4,type:'kill',k:['goblin','gobarcher'],n_:6,
  offer:'“Vagils have come down off the eastern ridge. Last night they were in the hen-house, bold as you like. Six of them, and my husband might come out from under the bed.”',prog:'“Vagils creep along the ridges east of the village. Six.”',end:'“Six! I’ll tell the whole village. Well. I’ll tell everyone.”',coin:16,rep:['march',1]},
 tools:{area:[150,110],n:'Stolen Tools',giver:'gil',reg:1,lv:5,req:['tusk'],type:'loot',what:'tools',n_:5,from:['goblin','gobarcher'],ch:.55,
  offer:'“Vagils came down off the eastern ridge and took every tool in the village. Hoes, sickles, my father’s scythe. Get them back.”',prog:'“Vagils on the eastern ridges carry our tools. Five.”',end:'“My father’s scythe! You don’t know what this means. Here, take this, and take my thanks.”',coin:20,item:'draught'},
 roadwatch:{area:[125,290],n:'The Road Watch',giver:'brannoc',reg:1,lv:5,req:['wolves'],type:'kill',k:['spear'],n_:6,
  offer:'“Tollmen on the roads. They stop a cart and ask the man what he would like to give, and when he has given it they take the rest. Kill six, and the others may think twice before they do it in sight of my walls.”',prog:'“Skrand’s Tollmen work the roads and the southern hills. Six.”',end:'“Good. The carters will bless your name, and curse mine for not doing it sooner.”',coin:18,rep:['march',1]},
 nettle:{n:'The Hedge-witch of Gallows Copse',giver:'wenna',reg:1,lv:6,type:'boss',lair:'nettle',
  offer:'“There’s a witch in Gallows Copse, north of the city. Mother Dilga. Cows go dry, babies won’t sleep, and last week the thatcher’s boy went in after a goat and came out with his hair white. White! At twelve! Somebody ought to do something, and it oughtn’t to be me.”',prog:'“Gallows Copse is in the hills north of the city. Mother Dilga keeps wolves.”',
  end:'“Gone? Truly gone?” Pletka sits down hard on her step. “Then I’ll sleep tonight, and so will half the low town. Here. It’s not much. It’s more than I’ve given anybody in years.”',coin:25,rep:['march',1]},

 // ===== SIDE QUESTS — The Mirkwold (7–15)
 letter:{n:'Word for Karklin',giver:'anselm',reg:2,lv:7,type:'deliver',give:'letter',to:'marrow',
  offer:'“There’s a letter for the elder at Karklin, from her son, who is mending at my shrine, and nobody in Brastav will walk the north track alone. Will you?”',prog:'“Karklin is north of the town, through the wood. Elder Seniuna.”',end:'Seniuna reads it twice. “He is well, then. He says that it is noisy there, beside the water. He says that he cannot get enough of it.” She folds it up small. “Thank you, stranger.”',coin:15,rep:['wold',1]},
 wwolves:{area:[260,200],n:'Wolves of the wood',giver:'osric',reg:2,lv:8,type:'kill',k:['wolf','wolfL','warg'],n_:8,
  offer:'“The packs are bold this year. Eight wolves, and I’ll call you a hunter.”',prog:'“Wolves and Vilkar hunt all through the wood. Eight.”',end:'“A hunter after all. Come and drink with the lodge some night.”',coin:20,rep:['wold',1]},
 axes:{area:[280,130],n:'Timber Thieves',giver:'wynn',reg:2,lv:9,type:'loot',what:'axehead',n_:5,from:['goblin','gobarcher'],ch:.5,
  offer:'“Vagils raided our saw-pits and took the axe-heads. Five good steel heads. They’re making arrowheads of them, the vermin.”',prog:'“Vagils in the wood carry our axe-heads. Five.”',end:'Kirvin tests an edge with his thumb. “Still sharp. Karklin thanks you.”',coin:22},
 glowcap:{n:'Brother Upin’s Remedy',giver:'anselm',reg:2,lv:9,type:'gather',prop:'glowcap',what:'glowcap',n_:5,label:'Pick the glowcaps',pts:[[225,120],[260,160],[300,210],[235,240],[320,110],[280,300],[245,70]],
  offer:'“The river-fever is in the town again. Glowcap draws it out: little blue mushrooms that shine in the deep shade under the old trees. Five, if you can find them.”',prog:'“Glowcaps shine in the deep shade of the wood. Five.”',end:'He holds one up to the shrine-lamp and it glows like a coal. “Five lives, perhaps. The river thanks you, and so do I.”',coin:20,item:'draught',rep:['wold',1]},
 bears:{area:[240,125],n:'Bear Trouble',giver:'marrow',reg:2,lv:10,req:['letter'],type:'kill',k:['bear'],n_:3,
  offer:'“Three black bears have taken to raiding our stores. They’ve killed a dog and nearly a boy. Deal with them.”',prog:'“Black bears roam the wood around the village. Three.”',end:'“Three. Then the children can play outside again. You have Karklin’s thanks.”',coin:25,rep:['wold',1]},
 traps:{n:'Old Spastin’s Traplines',giver:'hob',reg:2,lv:10,type:'gather',prop:'trapline',what:'trap',n_:4,label:'Reset the trap',pts:[[315,195],[330,150],[290,140],[340,220],[300,240],[325,265]],
  offer:'“Something’s been springing my traps and eating the catch. Something big. Go round the traplines east of camp and reset four of them for me. If you meet what’s been eating my rabbits, don’t stop to ask its name.”',prog:'“My traplines run through the fern east of Papart. Reset four.”',end:'“Four reset, and you came back with all your fingers. Better than I managed.” He grins. He has seven.',coin:20},
 wargs:{area:[300,120],n:'The Vilkar Runs',giver:'osric',reg:2,lv:11,req:['wwolves'],type:'kill',k:['warg'],n_:6,
  offer:'“Vilkar, now. They were wolves once. They gave up being afraid of fire, and after that there was nothing to keep them on the other side of it. Six of them, and you’ll have earned a hunter’s cloak.”',prog:'“Vilkar run in the deeper wood, east and north. Six.”',end:'He hangs a hunter’s cloak on your shoulders. “Grey-green, for the wood. Wear it.”',coin:20,item:'cloak'},
 silk:{area:[290,262],n:'Voragh Silk',giver:'rowan',reg:2,lv:12,type:'loot',what:'silk',n_:6,from:['spider'],ch:.6,
  offer:'“Voragh silk makes the best bowstrings there are. It makes no noise when you let it go. The wood is full of them. Six hanks.”',prog:'“The Voragh lurk in the deep wood. Six hanks of silk.”',end:'She strings a bow with it and plucks. There is no sound at all, and the string goes on moving. “Perfect,” she says, and she puts it down quite quickly.',coin:28},
 greymane:{n:'Pilkan',giver:'osric',reg:2,lv:13,req:['wargs'],type:'boss',lair:'greymane',
  offer:'“There is a white Vilkar in the north-east of the wood. The vagils call it Pilkan and leave it gifts. It has killed eleven of my hunters in nine years. I am getting too old to be the twelfth.”',prog:'“Pilkan runs with its pack in the north-east of the wood.”',
  end:'Medard runs his hand through the white pelt for a long time. “Eleven,” he says. “Thank you.” Then, roughly: “Drink with us tonight. That’s an order.”',coin:45,rep:['wold',2]},

 // ===== SIDE QUESTS — The Stonereach (13–20)
 swargs:{area:[380,175],n:'Vilkar Among the Flocks',giver:'corin',reg:3,lv:14,type:'kill',k:['warg'],n_:8,
  offer:'“Vilkar on the fells, taking whole flocks. Eight of them. Then I can sleep.”',prog:'“Vilkar run the high grass all round Skaldun. Eight.”',end:'“Eight. You’ll do. Skaldun remembers its friends.”',coin:30,rep:['dwarves',1]},
 stonebloom:{n:'Stonebloom',giver:'mira',reg:3,lv:15,type:'gather',prop:'stonebloom',what:'stonebloom',n_:4,label:'Pick the stonebloom',pts:[[360,90],[400,70],[420,320],[370,330],[455,150],[350,280]],
  offer:'“Stonebloom grows on the rocky slopes under the mountains. It mends bones like nothing else. Four.”',prog:'“Stonebloom grows on the rocky mountain slopes, north and south. Four.”',end:'“Lovely. There’s a draught in it for you, and my thanks.”',coin:25,item:'draught'},
 trolls:{area:[420,300],n:'Grobars on the Fells',giver:'garra',reg:3,lv:16,type:'kill',k:['troll'],n_:3,
  offer:'“Grobars have come down off the mountains, and three of them have begun to dig up my south wall. They are not angry about it. They just will not stop. Kill them.”',prog:'“Hill Grobars roam the fells under the mountains. Three.”',end:'“Three Grobars.” Audra looks you up and down. “You’re bigger than you look.”',coin:35,rep:['dwarves',1]},
 lode:{n:'Kasin’s Lost Lode',giver:'fennick',reg:3,lv:16,type:'gather',prop:'ore',what:'ore',n_:4,label:'Chip the star-iron',pts:[[350,120],[375,60],[415,90],[365,300],[400,340],[440,280]],
  offer:'“Forty years ago I found star-iron in the hills. Blue as a winter night, and it rings when you strike it. Lost the claim in a dice game, and the man who won it died of a Grobar. Bring me four pieces, for an old man’s pride.”',prog:'“Star-iron shows blue in the rock under the mountains. Four pieces.”',end:'Kasin holds a piece up to the light and taps it with his ring. It sings. “There. I told them. I told all of them.”',coin:35,rep:['dwarves',1]},
 whitebear:{n:'Baltlok of the Fells',giver:'corin',reg:3,lv:17,req:['swargs'],type:'boss',lair:'whitebear',
  offer:'“There’s a white bear in the southern fells. Not a black bear: a white one, big as a cart, that came down out of the snows last winter. The Vilkar run from it. I’ve lost a dog and a brother to it, and I want neither back as much as I want it dead.”',prog:'“Baltlok dens in the southern fells, under the mountains.”',
  end:'Ozin looks at the great white pelt and says nothing at all. Then he takes your hand in both of his and holds it.',coin:50,item:'draught',rep:['dwarves',1]},
 skarn:{n:'Pokal, King Under the Hill',giver:'nori',reg:3,lv:18,type:'boss',lair:'skarn',
  offer:'“The vagils have a king now. Pokal, he calls himself, and he wears a crown he took off a dwarf-lord’s bones. He holds court in the old mine-head, south of here. I want that crown back where it belongs: in a grave, with the lord who wore it.”',prog:'“Pokal holds court at the old mine-head south of Kujar.”',
  end:'Uolin takes the bent gold crown in both hands. “Lord Bardi,” he says. “We bury them with their hands open. It will have been the easiest thing in the world to take.” He is quiet for a while. “We shall put it back. You will be there, I hope.”',coin:55,rep:['dwarves',2]},

 // ===== SIDE QUESTS — The Duskmoor (20–25)
 ghouls:{area:[500,300],n:'The Restless Dead',giver:'edda',reg:4,lv:21,type:'kill',k:['ghoul'],n_:10,
  offer:'“They get up out of my graves every night. I put them back, and I say the words over them again, and I am beginning to feel foolish. Ten of them. You put them down, and I will do the filling in.”',prog:'“The dead walk in every grave-field on the moor. Ten.”',end:'“Ten. They’ll be back. But not tonight, and not those ten.”',coin:50,rep:['wardens',1]},
 rings:{area:[520,220],n:'Grave-goods',giver:'hask',reg:4,lv:22,type:'loot',what:'gravering',n_:5,from:['ghoul','wight'],ch:.45,
  offer:'“The dead have their grave-rings on when they walk, and the rings remember whose they were. Bring me five. The families in Skaldun want them back.”',prog:'“The dead of the moor wear grave-rings. Five.”',end:'Kietan lays the rings out in a row and names each one. He knows every name. “Thank you.”',coin:50,rep:['wardens',1]},
 drowned:{n:'The Bride of the Mere',giver:'edda',reg:4,lv:22,type:'boss',lair:'drowned',
  offer:'“There’s a mere in the south of the moor where a bride drowned on her wedding night, three hundred years gone. She walks now, in her veil, and she sings, and anyone who follows the song goes into the water. Lost two wardens that way. Put her to rest. Don’t listen to the song.”',prog:'“The Bride of the Mere walks by the mere in the south of the moor.”',
  end:'Duoba takes the veil from you and folds it, very carefully, the way that you would fold a living thing. “There,” she says. “That is one who will not be out in the wet tonight.”',coin:60,rep:['wardens',1]},
 wights:{area:[530,150],n:'The Lords in the Mounds',giver:'hask',reg:4,lv:23,req:['ghouls'],type:'kill',k:['wight'],n_:6,
  offer:'“The old lords in the mounds wake up cross, and then they go round and wake everybody else. Six of them. Steel works on them, if you hit hard enough.”',prog:'“The old lords walk among the mounds. Six.”',end:'“Six. I have served here for nine years, and I have managed four.”',coin:55,rep:['wardens',1]},
 morthil:{n:'The Barrow-priest',giver:'aldous',reg:4,lv:24,req:['wights'],type:'boss',lair:'morthil',
  offer:'“Kunigar was King Nemir’s priest. He told the king that his dreams did not mean anything, and he was paid for it, and he was buried at his feet. Now he goes round the northern mounds getting the others up, so that he has somebody to explain it to. Every one of them puts out a lamp of mine. Light is my calling. He is yours.”',prog:'“Kunigar walks the northern barrow-mounds of the moor.”',
  end:'“Then the north mounds are quiet.” Zvakar lights a new lamp from the old one and hangs it at the gate. “One more. Thank you.”',coin:70,rep:['wardens',2]},
 // ===== THE NORTH: Rimefells (25–31), Sallowmire (31–37), Grimweald (37–43), Blackreach (43–50)
 frostwolves:{area:[540,-120],n:'Teeth in the Snow',giver:'brynja',reg:5,lv:26,type:'kill',k:['snowwolf'],n_:6,
  offer:'“Snow wolves have been at the ice-cutters on the fells. White on white: you see the teeth before you see the wolf. Six of them would make the fells a deal quieter.”',prog:'“Snow wolves hunt the fells around Krosnin. Six.”',end:'“Six. The cutters can work again.” She hands you a mug of something hot and fierce. “Drink. Then go and thaw.”',coin:60,item:'p:h5'},
 rimefang:{n:'Serksha',giver:'brynja',reg:5,lv:29,req:['frostwolves'],type:'boss',lair:'rimefang',
  offer:'“The wolves follow a white lord as big as a pony. We call him Serksha. He dens in a bowl of ice under the eastern peaks, and while he lives the packs keep coming.”',prog:'“Serksha dens in the ice-bowl under the eastern peaks.”',end:'Ledina lays the great white pelt over the hall door. “Let every wolf on the fells smell that.”',coin:110},
 frostgobs:{area:[480,-160],n:'Frost and Iron',giver:'hald',reg:5,lv:27,type:'kill',k:['frostgob'],n_:8,
  offer:'“Vagils in white furs, raiding the star-iron diggings on the western fells. Eight of them should teach the rest to dig their own.”',prog:'“Frost vagils raid the diggings north-west of Krosnin. Eight.”',end:'“Eight. Good. I’ll put an edge on your blade for nothing, next time.”',coin:65,rep:['dwarves',1]},
 hrimgar:{n:'Ledgrob the Ice-digger',giver:'hald',reg:5,lv:30,req:['frostgobs'],type:'boss',lair:'hrimgar',
  offer:'“The vagils are his. Ledgrob the Ice-digger sits on a heap of stones on the high shelf, far to the north of here, and takes tribute: iron, meat and travellers. End him and the vagils scatter.”',prog:'“Ledgrob sits on his stones on the high shelf, far to the north of Krosnin.”',end:'Saltin turns the frost Grobar’s iron collar over in his hands. “Dwarf-work, this. Stolen.” He sets it aside. “Thank you, friend.”',coin:120,rep:['dwarves',2]},
 slugs:{area:[350,-200],n:'What Eats the Peat',giver:'peatwenna',reg:6,lv:32,type:'kill',k:['slug'],n_:6,
  offer:'“Giant slugs. Long as a boat and twice as slow, and they’re eating the peat-stacks and anyone who naps near one. Six of them, please, before winter.”',prog:'“Giant slugs graze the mire around Poliar. Six.”',end:'“Six! You smell terrible. Come in by the fire anyway.”',coin:70,item:'p:c5'},
 mooze:{n:'Mother Gleiv',giver:'peatwenna',reg:6,lv:35,req:['slugs'],type:'boss',lair:'mooze',
  offer:'“They come from the Settling Pits, north of here. There’s a mother down in there. A big one. We hear her at night, sliding.”',prog:'“Mother Gleiv wallows in the Settling Pits, north of Poliar.”',end:'Durpa looks at the slime on your boots and laughs until she has to sit down. “Thank you. Truly. Burn those boots.”',coin:130},
 flies:{area:[410,-200],n:'The Droning',giver:'eelman',reg:6,lv:33,type:'kill',k:['sicklefly'],n_:8,
  offer:'“Sickle flies. Big as a dog, with hooks for arms. They’ve taken two of the eel-boats. Eight of them, and the rest might find somewhere else to drone.”',prog:'“Sickle flies hunt over the mire. Eight.”',end:'“Eight. Listen: it’s quieter already.” It is not. “Well. It feels quieter.”',coin:75},
 gloomwing:{n:'Zirza',giver:'eelman',reg:6,lv:36,req:['flies'],type:'boss',lair:'gloomwing',
  offer:'“The flies nest in the Humming Fen, north-east of here, in hives hung on the dead trees. The biggest hive belongs to the queen. Zirza. Kill her and the hives go quiet.”',prog:'“Zirza nests in the Humming Fen, north-east of Poliar.”',end:'Ungur holds up one of the great glassy wings to the lantern. “I’ll make a sail out of this. The finest on the bog.”',coin:135},
 outlaws:{area:[220,-180],n:'A Week’s Peace',giver:'marigold',reg:7,lv:38,type:'kill',k:['outlaw'],n_:10,
  offer:'“The wood is full of outlaws. Not the ragged kind: well fed, well armed, and polite until they cut your throat. Ten of them, and the road might be safe for a week.”',prog:'“Outlaws, cutthroats and thieves watch every path of the wood. Ten.”',end:'“Ten.” Milda sets down her cloth. “You have done more for this house than anybody who ever owned it. Sit. Eat.”',coin:85,rep:['march',1]},
 mossjaw:{n:'Samangrob the Mossback',giver:'greyfeather',reg:7,lv:40,type:'boss',lair:'mossjaw',
  offer:'“There’s a bear in the wood that the moss grows on. Samangrob the Mossback. Old as the stones, and it has learned to wait beside the paths. It has killed more hunters than the outlaws have.”',prog:'“Samangrob the Mossback sleeps under the mossy stones south-east of the lodge.”',end:'Skirma runs her hand over the green-furred hide. “I tracked her for six years. Thank you for not making it seven.”',coin:150},
 snares:{n:'Cut the Snares',giver:'greyfeather',reg:7,lv:39,type:'gather',prop:'trapline',what:'snare',n_:4,label:'Cut the snare',pts:[[230,-125],[195,-180],[250,-185],[285,-150],[200,-115],[240,-230]],
  offer:'“The thieves lay snares across the paths, under the leaves. Step in one and you are hanging by an ankle when they come to collect. Cut four for me, and watch where you put your feet.”',prog:'“Snares lie hidden on the paths of the wood. Cut four.”',end:'“Four fewer ankles broken this month.” Skirma coils the cut cord over her shoulder. “I will find a kinder use for it.”',coin:90},
 blackhost:{area:[90,-130],n:'The Black Coats at the Gate',giver:'ysolde',reg:8,lv:44,type:'kill',k:['blackguard'],n_:8,
  offer:'“The Black Coats have been at the gate again. They never steal anything. They take my wardens by the collar and put them outside the land, and they are not gentle about it, and not all of them get up. Eight of them. Steel works. So does talking to them, I dare say, but nobody has got to the end of a sentence yet.”',prog:'“The Black Coats patrol Degesar. Eight.”',end:'“Eight.” Liuta writes it in the gate-book. “It is the first page this year that does not say <i>quiet night</i>.”',coin:110,rep:['wardens',2]},
 gharn:{n:'Juodgrob',giver:'ysolde',reg:8,lv:45,type:'boss',lair:'gharn',
  offer:'“The Grobars of Degesar meet in the Ash Diggings, north of here. Their master is Juodgrob, who has a hide like the rock he sleeps on. Bring him down and the pits will fight over his place for a season.”',prog:'“Juodgrob rules the Ash Diggings, north of Sargin.”',end:'“Juodgrob is dead?” Liuta looks at the stone-hard hide you drag in and for once says nothing at all.',coin:180,rep:['wardens',2]},
 ulgrath:{n:'Grobkaral, King of the Diggers',giver:'ysolde',reg:8,lv:47,req:['gharn'],type:'boss',lair:'ulgrath',
  offer:'“Juodgrob answered to somebody. Grobkaral, they call him, the King of the Diggers. He has a roofless hall on the sea-cliffs, and he sits there on a throne of shields. The shields are ours. Bring one back.”',prog:'“Grobkaral sits in his hall on the sea-cliffs, west of the Ash Diggings.”',end:'Liuta takes the dented shield and hangs it on the gate, face out. “Let them see it.”',coin:210,rep:['wardens',3]},
 wraiths:{area:[90,-240],n:'Green Ash',giver:'caddoc',reg:8,lv:45,type:'kill',k:['gravewraith'],n_:8,
  offer:'“The burnt ones come up at night, the grave wraiths, and they go about putting out fires. I cannot find it in me to blame them. Eight, if you would. When they come apart they leave a green dust behind. It is in everything here. It is why our fires are the colour that they are.”',prog:'“The burnt dead haunt the barrows and the black road. Eight.”',end:'Brother Kuren brushes the green dust off your cloak, and carries it a good way from his fire before he shakes out the cloth. “That was somebody’s roof,” he says.',coin:115},
};
QUESTS.crafthall={n:'The Crafting Hall',giver:'craftmaster',reg:1,lv:5,type:'talk',to:'craftmaster',auto:1,
 offer:'A runner in Baltamur’s colours catches you up on the road with a folded note. <i>“Come to the crafting hall. Every traveller should know how to make something. D. Evenhand, Master of Crafts.”</i>',
 prog:'“The crafting hall stands on the west side of Baltamur, inside the walls. Master Dailid Evenhand keeps it.”',
 end:'Master Evenhand wipes his hands on his apron and looks you up and down. “Level five and still breathing. Good. Then it is time that you could make something as well as break it. Metal, lore or wood: choose one, and I will tell you all there is to know.”',coin:15,
 after:()=>openCraft('master')};
/* your own horse (horse.js): word comes at level 5; Hob Ridley in Aldmere has one for you (so does every other stable-master) */
QUESTS.ownhorse={n:'A Mount of Your Own',giver:'st_al',reg:1,lv:5,type:'talk',to:'st_al',auto:1,
 offer:'A stable lad on a muddy cob draws up beside you and says his piece in one breath. <i>“Arklin Straw at the stables in Baltamur says you have walked far enough. He has one in the yard who will carry nobody, and he thinks he is waiting for somebody. He says it might be you.”</i>',
 prog:'“The stables are in Baltamur, just inside the gate. Come and be looked over.”',
 end:'Kumela looks at your boots, and then at your hands. “Good. You have gentle hands. Stand still, hold one out flat, and let him come to you. He does the choosing, whatever they tell you. After that you need only whistle.”',coin:0,after:()=>{if(typeof S!=='undefined'&&S&&window.LRH&&!S.horse&&S.lvl>=LRH.RULE.level)openStable('st_al')}};
/* ---------- v10.47: about twenty side quests in every zone. Many send you to the camps and outposts (clear one, kill its leader, or take or break
   something inside it) and down into the caves and dungeons (clear one, or find something left down there). Quests flagged v47 place their own props. ---------- */
{const Q47={
 // ===== The Greenmarch (1–7)
 g_salvage:{n:'The Fifth Boat',giver:'joss',reg:1,lv:3,type:'gather',site:'wreckfire',prop:'stores',what:'cargo',n_:3,label:'Take back the cargo',
  offer:'“Every two years or so I get a boat together and set out for home. This was the fifth. There was a fire on the cliff, where there should not have been one, and I thought, just for a moment, that somebody had put a lamp in the window. I swam. The others didn’t. The wreckers have stacked our cargo round that fire of theirs. Bring me back three crates of it.”',prog:'“The False Light is on the sea-cliffs north-west of the city. Three crates of cargo, stacked round the fire.”',
  end:'Jurgin prises a crate open with his knife and lifts out a bolt of blue cloth, stiff with salt and ruined. “It was for my wife,” he says. “She will be eleven years older now. She may not care for blue.” He folds it up again all the same.',coin:10,rep:['march',1]},
 g_wreckers:{n:'The False Light',giver:'joss',reg:1,lv:4,req:['g_salvage'],type:'leader',site:'wreckfire',
  offer:'“The man who lights that fire is called Skalman Wetfingers. He was laughing when I came ashore. Put it out for good, and him with it. There are people out there who have been looking for a light for a very long time.”',prog:'“Skalman Wetfingers keeps the False Light on the cliffs north-west of the city.”',
  end:'“Skalman Wetfingers is dead.” Jurgin says it twice, as though tasting it. “I’ll go up to the cliff myself tomorrow and put a real lamp there. One that tells ships the truth.”',coin:16,item:'draught',rep:['march',1]},
 g_fleece:{n:'The Black Fold',giver:'maddock',reg:1,lv:2,type:'clear',site:'fleecehollow',
  offer:'“The wolves take a lamb or two, and I can bear that; wolves must eat. But there’s a hollow on the downs north of here, roofed with our own fleeces, and the men who sleep under it have eaten half my flock. Turn them out. All of them, and Kirpin Shear who leads them.”',prog:'“The Black Fold is on the downs north of here. Clear it, and Kirpin Shear with it.”',
  end:'“Cleared? Kirpin Shear too?” Kerdin takes off his hat and looks into it. “Then we’ll have lambs at the spring fair, for the first time in three years.”',coin:12,rep:['march',1]},
 g_greyjaw:{n:'Hearthjaw’s Den',giver:'maddock',reg:1,lv:4,req:['lambs'],type:'dungeon',dg:'greyjaw',
  offer:'“There’s a wolf on these downs bigger than a pony, and the others go where he goes. He lies down by people’s fires. He waits there until they have stopped being frightened. He dens in a cleft in the hills north of here, and I’ve seen the bones at the mouth of it, and they’re not all sheep. Go down there and finish him. Take a light. He won’t mind it, but you’ll want one.”',prog:'“Hearthjaw’s Den is a cleft in the hills north of Avin. Hearthjaw is at the bottom of it.”',
  end:'Kerdin looks at the grey hide you bring him and whistles low. “Hearthjaw. My father hunted him, and his father too, I’d swear it.” He folds the hide away. “The dogs can sleep by the fire tonight.”',coin:18,rep:['march',1]},
 g_burrows:{n:'Barefoot Burrows',giver:'elsie',reg:1,lv:4,req:['ridge'],type:'clear',site:'thistleburrow',
  offer:'“The vagils you chased off the ridge have dug in. Burrows in the thistle-bank east of the village, close enough to smell our hens. My husband says they’re only vagils. My husband is under the bed again. Clear the burrows out, every last one, and Vishtik the hen-thief too.”',prog:'“Barefoot Burrows are in the thistle-bank east of Malun. Clear them, and Vishtik with them.”',
  end:'“All of them!” Stoga hugs you, hard, then looks embarrassed about it. “I’ll tell the whole village. I mean, I’ll tell everyone.”',coin:14,rep:['march',1]},
 g_ratbone:{n:'Bootheap',giver:'sela',reg:1,lv:4,type:'clear',site:'ratbone',
  offer:'“There’s a vagil camp down by the Srovin, south of here, with a hill of boots in the middle of it. Last week a tinker went that way, and nobody has seen him since. Kestin says that he has seen his boots. Clear it out, and the one they call the Ratcatcher with it.”',prog:'“Bootheap is by the river south of Sargel. Clear it.”',
  end:'Budrin writes in the watch-book with a stub of pencil. “Bootheap, cleared. Skudur, dead.” She underlines it twice. “Kestin will want to buy you a drink. Let him.”',coin:14,rep:['march',1]},
 g_jory:{n:'Raudon’s Lookout',giver:'nan',reg:1,lv:3,type:'leader',site:'crowlook',
  offer:'“There’s an old shepherds’ tower on the south road, and Skrand’s men sit on top of it counting carts. When they count mine, they come down. Their captain is a red-bearded lout called Raudon, and he took my best mule. The mule came back on her own, which tells you who’s cleverer. Kill Raudon.”',prog:'“Skrand’s Perch is the old tower on the south road. Raudon is the one with the red beard.”',
  end:'“Raudon’s dead?” Nida pats her mule, who looks unimpressed. “Then the south road’s mine again. I’ll carry your next load for nothing, friend. Well. For half.”',coin:12,rep:['march',1]},
 g_tollhouse:{n:'The Toll Is Still Collected',giver:'dunstan',reg:1,lv:6,req:['boar'],type:'dungeon',dg:'tollcellars',
  offer:'“There was a flour-store on the old road south of here, until it burned. The cellars are still there, and there’s a Tollman in them called Kernag, with a pair of scales. He sends his lads up to the mill every quarter-day. They keep a tenth, and the rest goes wherever it goes. I have never been told what I get for it. Go down there and close his books for me.”',prog:'“The Flour Cellars are under the burnt store on the old road south of Malun. Kernag is at the bottom.”',
  end:'Malvin wipes the flour off his hands and shakes yours. “Quarter-day’s Thursday. First one in ten years that I’ll have the whole of my own flour.” He laughs, a big floury laugh. “Come by for a loaf. Come by for ten.”',coin:20,rep:['march',1]},
 g_deeds:{n:'Deeds in the Cellar',giver:'gil',reg:1,lv:5,type:'dfind',dg:'tollcellars',prop:'casket',what:'deed',n_:3,label:'Take the deed-box',
  offer:'“When the flour-store burned, the reeve’s deed-boxes went into the cellar with everything else. Mine was one of them, the deed to my farm. There’s my brother’s, and the widow Hay’s. Without them we’re only some people who happen to be standing there. The Tollmen have them down there with the rest of their takings. Three boxes. Please.”',prog:'“The deed-boxes are somewhere in the Flour Cellars, on the old road south of Malun. Three of them.”',
  end:'Javin opens the first box and reads his own name on the parchment inside, and his father’s above it. He sits down on the step. “Well,” he says. “Well, well. I’ll take the widow’s to her myself.”',coin:16,rep:['march',1]},
 g_greywatch:{n:'Men in Red and Black',giver:'brannoc',reg:1,lv:6,req:['roadwatch'],type:'clear',site:'greywatch',
  offer:'“The White Toll in the northern hills was ours. Javarin stone, Javarin men. Now there are Tollmen in it, in red and black, and they do not raid, and I like that less than if they did. They watch the roads, and they write down who goes by. Take it back. Every man of them, and their captain, Raudmil.”',prog:'“The White Toll is the old watch-post in the hills north of Malun. Clear it.”',
  end:'Latch turns the ledger over in his hands. It is names and dates and cargoes, very neatly written. “It says what each of them could spare,” he says. “Somebody has gone down the list and put a tick.” He shuts it. “I’ll see that the mayor gets this.”',coin:22,item:'w:q',rep:['march',1]},
 // ===== The Mirkwold (7–15)
 m_mudpot:{n:'One Enormous Pot',giver:'pell',reg:2,lv:8,type:'clear',site:'mudpot',
  offer:'“Vagils came down off the ridges and camped in the river-woods north of here. They rob my fish-traps, they rob my passengers, and last week they robbed my ferry, which I was standing on. They boil everything in one great pot. Clear the camp, and the big one, Purvik.”',prog:'“Cookpot Camp is in the river-woods north of Brastav. Clear it.”',
  end:'“Good,” says Keltin. “Anything in the pot?” You tell him that it was boots. He thinks about it for some time. “Any of them mine?” he says.',coin:22,rep:['wold',1]},
 m_charms:{n:'Curse-charms',giver:'marrow',reg:2,lv:9,type:'gather',site:'witchroot',prop:'charm',what:'charm',n_:4,label:'Cut down the curse-charm',
  offer:'“Three of our children have the sweating-sickness, and the wise-woman says it is a curse. I would have laughed at that once. There is a vagil camp south of the ford hung with charms of feather and tooth, and a witch-doctor there who curses villages for sport. Cut down four of her charms. Then we will see.”',prog:'“Burdock Camp is south of Brastav, in the deep wood. Cut down four of the charms that hang there.”',
  end:'The elder burns the charms on her own hearth, one by one, and the smoke goes up green. That night, she tells you later, the youngest child slept through till morning for the first time in a week.',coin:24,rep:['wold',1]},
 m_grubb:{n:'Mother Griba',giver:'marrow',reg:2,lv:10,req:['m_charms'],type:'leader',site:'witchroot',
  offer:'“The children are mending. But the witch-doctor will only hang new charms, and the next village may not have you. Her name is Mother Griba. End her.”',prog:'“Mother Griba leads Burdock Camp, south of Brastav.”',
  end:'“Mother Griba is dead,” Elder Seniuna says to the room, and the room breathes out. Little Uga, at the back, asks if she can see the body. She cannot.',coin:28,item:'draught',rep:['wold',1]},
 m_redhide:{n:'Crow-fletched',giver:'hadrian',reg:2,lv:9,type:'clear',site:'redhide',
  offer:'“Two of my ford-wardens have been shot this month. The arrows have crow feathers on them. They come from a camp of Tollmen, dug in among the ferns, where they can watch the ford and the wood road both. My men never heard a thing. I want them gone, and their captain, Ishkal, with them. Brastav does not pay a toll to arrows.”',prog:'“The Grey Hide is dug in among the ferns north of the ford. Clear it.”',
  end:'The reeve lays one of the arrows on his table and looks at it for a long time. “You would have heard that coming,” he says, “in another wood.” It is the nearest that he has ever come to saying it.',coin:24,rep:['wold',1]},
 m_orders:{n:'Sealed Orders',giver:'garrick',reg:2,lv:11,type:'gather',site:'thornwall',prop:'orders',what:'orders',n_:2,label:'Take the sealed orders',
  offer:'“The Tollmen put up a fort of sharpened logs on the wood road in a single month, below Papart. Men who build mean to stay. I want to know what for. Their commander keeps his orders in the fort, sealed with black wax. Bring me two of them.”',prog:'“The Hedge Toll is the log fort on the wood road below Papart. Two sealed orders.”',
  end:'Zingvil breaks the seals and reads, slowly, his lips moving. “Bread for a winter. Men for a winter.” He turns the paper over to see whether there is a name on it, and there is not. “They mean to sit on the long road and choke it, so that people will take to the short one. Not while I walk it.”',coin:26,rep:['wold',1]},
 m_thornwall:{n:'The Hedge Toll',giver:'garrick',reg:2,lv:12,req:['m_orders'],type:'clear',site:'thornwall',
  offer:'“A winter’s worth of men on my road. No. Pull the Hedge Toll down, every man in it, and Toll-commander Tarmin first if you can manage it. I’ll walk the road behind you.”',prog:'“The Hedge Toll is on the wood road below Papart. Clear it, and Toll-commander Tarmin.”',
  end:'Zingvil stands where the Hedge Toll’s gate was and looks down the road both ways. “Clear,” he says, and you hear how long he has been waiting to say it. “Thank you. The road thanks you, too, though it’ll never say so.”',coin:34,item:'w:q',rep:['wold',1]},
 m_treefeller:{n:'The Weeping Stumps',giver:'garrick',reg:2,lv:13,type:'leader',site:'splinter',
  offer:'“The Alkar built a stockade from the oldest trees in the wood, north of here. The stumps still weep sap. The one who felled them is called Rijuk Stumper, and he is proud of it. Kirvin the woodcutter wept when he saw the stumps, and Kirvin cuts trees for a living. Kill Rijuk.”',prog:'“Stumpwall is north of Papart. Rijuk Stumper leads it.”',
  end:'“Rijuk’s dead?” Zingvil nods slowly. “I’ll tell Kirvin. And the Elves. They’ll want to plant something where those trees stood. They’ll want to wait three hundred years for it to grow, too, but that’s Elves.”',coin:30,rep:['wold',1]},
 m_bonefire:{n:'Things They Dropped',giver:'faelin',reg:2,lv:14,type:'clear',site:'bonefire',
  offer:'“There are Alkar in the deep wood, north-east of the glade. They strip the bark off a tree, and they find that they do not want it, and they drop it and go and strip another. The Lady will not ask this of you. I will. Put out that fire of theirs, and Godak who keeps it.”',prog:'“The Heap burns in the deep wood north-east of Lakstin. Clear it.”',
  end:'Pempin goes to the place by himself, afterwards, and sits among the stripped trees until dusk. When he comes back he says, “There was a thrush there, on a stump. It has nothing to say yet. But it came.”',coin:34,rep:['elves',1]},
 m_eggs:{n:'Egg-sacs',giver:'rowan',reg:2,lv:10,type:'dfind',dg:'silkfall',prop:'eggsac',what:'eggsac',n_:4,label:'Burn the egg-sac',
  offer:'“There’s a cave in the south of the wood where the webs hang like grey rain. Every spring a new brood comes up out of it, and you do not hear them come. Go down, find the egg-sacs, and burn four of them. Take more torches than you think.”',prog:'“Hushweb Cave is in the south of the wood. Burn four of the egg-sacs down there.”',
  end:'Shermin sniffs your cloak and wrinkles her nose. “Burnt egg. Lovely.” Then, more quietly: “That’s four broods that won’t come up this spring. That’s a summer when I won’t lose a trapper.”',coin:26,rep:['wold',1]},
 m_silkfall:{n:'The Egg-mother',giver:'rowan',reg:2,lv:11,req:['m_eggs'],type:'dungeon',dg:'silkfall',
  offer:'“Burning the eggs buys a spring. Killing what lays them buys the rest of my life. Something very old spins at the bottom of that cave. The trappers call it the Egg-mother, and they say it was old when the trees were young. Go back down and kill it.”',prog:'“The Egg-mother is at the bottom of Hushweb Cave.”',
  end:'Shermin takes the great curved fang you bring her and weighs it in her hand. “I’ll make a knife of this,” she says. “A good one. And I’ll name it after you, so watch what you do with your life.”',coin:34,item:'w:q',rep:['wold',1]},
 m_gutterholt:{n:'The Under-root',giver:'wynn',reg:2,lv:13,req:['axes'],type:'dungeon',dg:'gutterholt',
  offer:'“The vagils who stole our axe-heads didn’t come from the ridges. They come up out of the ground, from tunnels they’ve dug into the hill south-west of the village and propped up with timber they stole from us. Their chief is a brute called Dantek. Go down and kill him, and maybe the rest will dig somewhere else.”',prog:'“The Under-root is dug into the hillside south-west of Karklin. Dantek is at the bottom.”',
  end:'Kirvin turns one of the stolen pit-props over in his hands: his own mark, cut into the oak. “That’s my best timber holding up their tunnels,” he says. “Well. It can hold up my roof again.”',coin:34,rep:['wold',1]},
 // ===== The Stonereach (13–20)
 s_flint:{n:'Knappers’ Camp',giver:'corin',reg:3,lv:13,type:'clear',site:'flintcamp',
  offer:'“Vagils knap flint among the boulders south-west of here, for arrowheads, and then they shoot their work at anything that comes close enough to see it. My dog came close enough. Clear the camp, and Titnag who runs it.”',prog:'“Knappers’ Camp is among the boulders south-west of Skaldun. Clear it.”',
  end:'Ozin scratches his dog’s ears; she has a new scar on her flank, and she is very proud of it. “Knappers’ Camp’s gone? Good. She’ll want to go and sniff where it was.”',coin:30,rep:['dwarves',1]},
 s_eagles:{n:'Blood Eagles',giver:'tobbe',reg:3,lv:14,type:'kill',k:['bloodeagle'],n_:6,area:[400,230],
  offer:'“Blood eagles. Great red things with a wingspan like a cart. They take my kids. Goat kids. Well. Mostly goat kids. Six of them, before they take a real one.”',prog:'“Blood eagles hunt over the fells round Skaldun. Six.”',
  end:'Svilpin counts the feathers you bring him and sticks the longest in his hat. “Six! The kids can go out on the high pasture again. And so can I.”',coin:30},
 s_shields:{n:'Shields on the Gate',giver:'garra',reg:3,lv:14,type:'gather',site:'crookback',prop:'shieldpost',what:'shield',n_:3,label:'Take down the shields',
  offer:'“The Alkar at Leanwall hang the shields of the travellers they kill on their gate. Some of those shields are Skaldun shields. My cousin’s is one; I’d know it anywhere, a black ram on red. Take three of them down and bring them home, so we can bury them properly.”',prog:'“Leanwall is beside the fell road north-west of Skaldun. Three of the shields hung there.”',
  end:'Audra lays the shields out on the long table in the hall, and the whole village comes to look. The black ram on red is the second one. She doesn’t say anything for a while. Then: “Thank you.”',coin:30,rep:['dwarves',1]},
 s_crookback:{n:'Kumpak',giver:'garra',reg:3,lv:15,req:['s_shields'],type:'leader',site:'crookback',
  offer:'“The Alkar who hung those shields is called Kumpak. He stops what passes on the fell road and keeps what he likes. He liked my cousin’s shield. Kill him.”',prog:'“Kumpak holds the stockade beside the fell road north-west of Skaldun.”',
  end:'Audra nods once. “Kumpak’s dead. Then my cousin can rest.” She pours you a cup of something that burns. “Drink. It’s what we do.”',coin:34,rep:['dwarves',1]},
 s_skullcleft:{n:'Slamsh’s Boasts',giver:'tobbe',reg:3,lv:15,type:'clear',site:'skullcleft',
  offer:'“There’s a vagil war-band on the spoil heaps north of here, with a pole hung with skulls. Each skull is a boast. Their lord is called Slamsh, and he boasts a great deal. Last week he boasted a goatherd’s skull, and I knew the goatherd. Clear them off, and Slamsh too.”',prog:'“The Spoil Heaps are in the fells north of Skaldun. Clear them, and Slamsh.”',
  end:'“The skull-pole’s down?” Svilpin takes his hat off and turns it round and round. “We’ll bring them home, the skulls, and bury them on the hill where the goats graze. Lenik would’ve liked that. He liked goats.”',coin:34,rep:['dwarves',1]},
 s_wolfmaw:{n:'Kennel Camp',giver:'corin',reg:3,lv:16,req:['swargs'],type:'clear',site:'wolfmaw',
  offer:'“The Vilkar you killed among my flocks came from somewhere. Alkar run with them, south of here among the stones, and the Vilkar sleep by their fires like dogs. Kennel Camp. Clear it, and the Alkar Nasrak Wolfmouth with it, and I’ll stop sleeping in my boots.”',prog:'“Kennel Camp is among the stones south of Skaldun. Clear it.”',
  end:'Ozin pulls off one boot, then the other, and puts his feet up on the hearth with a sigh that you can hear in the next valley. “That’s the Kennel done. I’m going to sleep for a week.”',coin:38,item:'draught',rep:['dwarves',1]},
 s_lamps:{n:'Lamps in the Dark',giver:'sigrun',reg:3,lv:15,type:'dfind',dg:'thunderdrip',prop:'lampstone',what:'lampstone',n_:3,label:'Take the lamp-stone',
  offer:'“There is a great wet cavern under the hills north of here. Drumwater, the old miners called it, for the noise of it falling in the dark. They left their lamp-stones down there when the Grobar came, stones that glow when you warm them in your hand. We need them back for the deep galleries. Three. Mind the Grobar.”',prog:'“Drumwater Cavern is in the hills north of Kujar. Three lamp-stones.”',
  end:'Urva cups a lamp-stone in her hands and blows on it, and it glows like a coal. “There. Three of these and we can open the north gallery again.” She grins. “Did you see the Grobar?”',coin:32,rep:['dwarves',1]},
 s_thunderdrip:{n:'Riedul',giver:'nori',reg:3,lv:16,type:'dungeon',dg:'thunderdrip',
  offer:'“Drumwater has a Grobar in it. Riedul, the vagils call him. They feed him and he guards them, and between the two of them our miners can’t go near the north seams. Go down and kill the Grobar, and the vagils will scatter like beetles.”',prog:'“Riedul is at the bottom of Drumwater Cavern, in the hills north of Kujar.”',
  end:'Uolin raps his knuckles on the stone of the camp wall. “The north seams! Grandfather worked those seams. There’s iron in there you could make a crown of.” He looks at you. “Not that I’d make a crown. A pick. A very good pick.”',coin:38,rep:['dwarves',1]},
 s_silence:{n:'Silence the Drum',giver:'sigrun',reg:3,lv:17,type:'gather',site:'blackdrum',prop:'wardrum',what:'drum',n_:1,label:'Slash the drum-skin',
  offer:'“The Alkar of the Wanting Drum beat it every night, and every night it comes up through the rock into the deepest galleries. Boom. Boom. Half my miners haven’t slept a night through since harvest. Go to their camp and slash the skin of that drum. Just that. Then we’ll talk about the rest.”',prog:'“The Wanting Drum is the Alkar war-camp south of Kujar. Slash the skin of their great drum.”',
  end:'That night the galleries are quiet, and the next morning half the camp oversleeps, and nobody minds. Urva finds you at breakfast. “I slept,” she says, amazed, as if telling you she had flown.',coin:34,rep:['dwarves',1]},
 s_drummaster:{n:'The Drummaster',giver:'sigrun',reg:3,lv:18,req:['s_silence'],type:'leader',site:'blackdrum',
  offer:'“They’ll stretch a new skin on that drum within the week. Their drummaster, Norok, does nothing else. So: no more Norok, no more drum. Will you?”',prog:'“Drummaster Norok leads the Wanting Drum, south of Kujar.”',
  end:'“Norok’s dead?” Urva lets out a breath. “Then that’s the last we’ll hear of that drum. I’ll have the smiths make you something. I know just the thing.”',coin:40,item:'w:q',rep:['dwarves',1]},
 s_minetags:{n:'The Lost Shift',giver:'fennick',reg:3,lv:18,req:['lode'],type:'dfind',dg:'deepdelve',prop:'tag',what:'minetag',n_:4,label:'Take the miner’s tag',
  offer:'“It was our mine, the hill-folk’s, before the Alkar took it. On the evening that they came the night shift had just gone down, and four of them never came up. That is how it got its name. Each of them wore a brass tag. I’d like to give the tags to their families. I was the shift-master. I owe them that.”',prog:'“The Long Shift is in the hills south of Skaldun. Four brass tags, somewhere below.”',
  end:'Kasin reads the four names aloud, slowly, in the order they went down the shaft that night. Then he puts the tags in his pocket and pats it. “I’ll walk round to the families tomorrow. Thank you. You’ve no idea.”',coin:36,rep:['dwarves',1]},
 s_deepdelve:{n:'The Long Shift',giver:'fennick',reg:3,lv:19,req:['s_minetags'],type:'dungeon',dg:'deepdelve',
  offer:'“The Alkar dig for iron down there now, and for anything else that they can get hold of. Their boss is called Zanduk Ironjaw, and he has people digging for him who did not ask to. Go down and take it back from him. Kill Zanduk.”',prog:'“Zanduk Ironjaw is at the bottom of the Long Shift, south of Skaldun.”',
  end:'Kasin goes to the mine-mouth himself, the next day, on two sticks, and stands looking down the shaft. When he comes back his eyes are red. “Smells the same,” he says. “Iron and lamp-oil and wet stone. Smells like being young.”',coin:44,rep:['dwarves',1]},
 s_quarry:{n:'The High Quarry',giver:'bram',reg:3,lv:19,type:'kill',k:['eguard','emage','ezerk','ecapt'],n_:8,area:[440,250],
  offer:'“Skaldun was built from the high quarry, every stone. Now there are Tollmen camped on the fells all round it, out of the Iron Toll, and they’ve taken the quarry for their walls. Eight of them, the ones with the tower shields, their mages, their berserkers, I don’t care which. Show them the fells have teeth.”',prog:'“The Tollmen hold the high fells round the Iron Toll, south-east of Skaldun. Eight.”',
  end:'Tasin picks a stone chip off your boot and turns it in the light. “That’s our stone. That’s Skaldun grey.” He puts it in his pocket. “Now for the fort.”',coin:40,rep:['dwarves',1]},
 s_irongate:{n:'The Iron Toll',giver:'bram',reg:3,lv:20,req:['s_quarry'],type:'clear',site:'irongate',
  offer:'“The Iron Toll is built of our stone. Timber and Skaldun grey. Their Toll-lord Skydan stands behind a tower shield and does not give ground. Take the fort, every man in it and Skydan last. Then we’ll take our quarry back, and our stone with it.”',prog:'“The Iron Toll is on the high fells south-east of Skaldun. Clear it, and Toll-lord Skydan.”',
  end:'Tasin comes up to the fort the next day with a cart and six men, and they start taking it apart, stone by stone, singing. “Waste not,” he says. “Skaldun could use a new wall.”',coin:48,item:'w:q',rep:['dwarves',1]},
 // ===== The Duskmoor (20–25)
 d_hallow:{n:'Lamp-oil for Sventak',giver:'aldous',reg:4,lv:20,type:'deliver',give:'lampoil',to:'ysmay',
  offer:'“Mother Rimta keeps a lamp lit beside the pale stone at Sventak, on the northern moor, and the dead will not pass it while it burns. She is running short of oil, and none of my lamplighters will go so far north. Take her this. Follow the old road north, and turn off where the heather turns grey.”',prog:'“Sventak is a ring of standing stones on the northern moor, north of here. Take Mother Rimta the lamp-oil.”',
  end:'Mother Rimta pours the oil into the lamp herself and trims the wick, and the flame climbs and steadies. “There,” she says. “Brother Zvakar is a good man. Tell him the stone is lit. And now that you are here, child, sit down. There is work.”',coin:20},
 d_spades:{n:'Spades in the Barrows',giver:'edda',reg:4,lv:20,type:'gather',site:'gravecamp',prop:'winch',what:'winch',n_:3,label:'Break the grave-winch',
  offer:'“There are men digging up the old barrows north of here, for the gold in them. They lower themselves in on winches. I bury the dead for a living. I won’t have them dug up for a living. They have enough trouble lying down as it is. Break three of those winches.”',prog:'“Spade Camp is in the turned ground north of Ziburin. Break three of their winches.”',
  end:'Duoba laughs when you tell her how the last winch went down, ropes and all, into the hole it was dug over. “Good. Let them climb out.”',coin:40,rep:['wardens',1]},
 d_diggers:{n:'Spade Camp',giver:'edda',reg:4,lv:21,req:['d_spades'],type:'clear',site:'gravecamp',
  offer:'“Broken winches will slow them. A cleared camp will stop them. Their master is a big brute called Digger Kastuv, who wears a dead lord’s rings on every finger. Clear the camp, and take the rings off him if you like; I’ll see them back in the ground.”',prog:'“Spade Camp is north of Ziburin. Clear it, and Digger Kastuv.”',
  end:'Duoba takes the rings from you one at a time and lays them in a little wooden box lined with moss. “Back where they belong,” she says, and shuts the lid gently.',coin:46,rep:['wardens',1]},
 d_standard:{n:'The Third Watch’s Standard',giver:'aldous',reg:4,lv:22,type:'gather',site:'deadlegion',prop:'standard',what:'standard',n_:1,label:'Pull down the standard',
  offer:'“There is a troop of soldiers south-east of here who died a long time ago and never broke camp. The Third Watch. They were told to hold the ford until morning. They still muster under their standard, every night at the turning of the watch. Captain Budvila thinks that without it they might lose their place, and sit down. I should like to find out. Bring it to me.”',prog:'“The Third Watch camps south-east of Ziburin. Bring back its standard.”',
  end:'Brother Zvakar unrolls the standard on the ground. Under the mould there is a silver lamp on a field of blue, and some words. He reads them twice. “<i>Until relieved</i>,” he says. “Oh, the poor souls.”',coin:44,rep:['wardens',1]},
 d_legion:{n:'The Third Watch',giver:'hask',reg:4,lv:23,req:['d_standard'],type:'clear',site:'deadlegion',
  offer:'“Zvakar says that they are ours. Then the kindest thing is to put them down, all of them, and their captain, Rytoj. I have stood on the lamp-line for forty nights and listened to them change the watch. They are always on time. I want them to be able to stop.”',prog:'“The Third Watch camps south-east of Ziburin. Clear it, and Captain Rytoj.”',
  end:'Sergeant Kietan takes off his helmet and stands bareheaded for a while, facing south-east. “It’s morning, lads,” he says, to nobody that you can see.',coin:50,item:'w:q',rep:['wardens',1]},
 d_lamps:{n:'The Nine Physicians',giver:'osgar',reg:4,lv:23,type:'dfind',dg:'ninefold',prop:'tablet',what:'nineseal',n_:3,label:'Take the name-stone',
  offer:'“Nine physicians were walled up in the crypt south-east of here, each of them behind a stone with his name on it. I kept the lamps there for forty years, until the night that they got up. The stones have been pulled down and thrown about. Bring me three of them, so that I can cut the letters again. They did their best for him. Some of it was dreadful, but it was their best.”',prog:'“The Physicians’ Crypt is the great barrow south-east of Ziburin. Three name-stones.”',
  end:'Lempin lays the three stones side by side and goes over the letters with his thumb. Under each name they have put what he tried. “<i>Warm milk</i>,” he reads. “<i>Counting. The long drop.</i>” He looks up. “The first of them is the Head Physician. I do not think that I will read you his.”',coin:46,rep:['wardens',1]},
 d_ninefold:{n:'The Head Physician',giver:'osgar',reg:4,lv:24,req:['d_lamps'],type:'dungeon',dg:'ninefold',
  offer:'“The Head Physician was put in first, and he lies least still. As long as he is up, the others go round with him. Go down to the bottom of the crypt, where his tomb is, and put him to rest. He will tell you that it cannot be done. He told the king so.”',prog:'“The Head Physician is at the bottom of the Physicians’ Crypt.”',
  end:'That night Lempin goes back to the crypt for the first time in a year and lights one lamp at the door. “He was a cruel man,” he says. “But he was tired as well.”',coin:56,rep:['wardens',1]},
 d_tallies:{n:'The Watch-book',giver:'tilda',reg:4,lv:20,type:'gather',site:'northwatch',prop:'ledger',what:'tally',n_:1,label:'Take the watch-book',
  offer:'“The Tollmen keep a fort on the old road north, the Night Toll. Their watchmaster writes down everybody who goes up to Speigar, and sees to it that fewer come back. I want that book. I want to know who they have counted, and who they were waiting for.”',prog:'“The Night Toll is on the old road north of Sventak. Bring back the watch-book.”',
  end:'Siaura turns the pages by lamplight. It is names and dates, and what people had with them. “They are looking for somebody with a lantern,” she says. “It says so here, four times.” She looks at yours. Then she shuts the book.',coin:40,rep:['wardens',1]},
 d_northwatch:{n:'The Night Toll',giver:'tilda',reg:4,lv:21,req:['d_tallies'],type:'clear',site:'northwatch',
  offer:'“Without their book they’ll start another. So: the fort. Every man in it, and Toll-watcher Nakvyn. The road north is ours to watch, not theirs.”',prog:'“The Night Toll is on the old road north of Sventak. Clear it, and Toll-watcher Nakvyn.”',
  end:'Siaura sends two wardens up to the empty fort to light a lamp on its wall. “Let travellers see a friendly light on the north road,” she says. “It has been a long while.”',coin:46,rep:['wardens',1]},
 d_hollowtower:{n:'The Wide-awake Tower',giver:'tilda',reg:4,lv:24,req:['d_northwatch'],type:'clear',site:'hollowtower',
  offer:'“There’s a broken tower at the far edge of the moor, east of here. The dead stand on the walls of it all night, looking out for the morning, and they take anybody with a lamp for it. I have lost three wardens on that wall. Clear it, and the Tower Sitter with it, and I’ll stop counting.”',prog:'“The Wide-awake Tower stands at the far eastern edge of the moor. Clear it, and the Tower Sitter.”',
  end:'Siaura writes three names in the margin of the captured watch-book, and draws a line under them. “There,” she says. “That account is closed.”',coin:56,item:'w:q',rep:['wardens',1]},
 d_ashes:{n:'Grave-ash',giver:'ysmay',reg:4,lv:22,type:'loot',what:'graveash',n_:6,from:['epriest','ezerk','ecapt','eguard'],ch:.5,area:[528,106],
  offer:'“The Grey Herald’s people burn grave-wood in their camp south of here, and they carry the ash about with them in pouches. They throw it on a barrow, and whoever is in there sneezes, and then he is up for the night. Bring me six pouches of it, child. I will put it on the pale stone, and we shall see what it wakes there.”',prog:'“The Grey Herald’s people carry grave-ash at their belts. Six pouches.”',
  end:'Mother Rimta scatters the grey ash over the pale stone, and it hisses like water on a hot iron, and is gone. She waits for a while with her head on one side. “Nothing,” she says. “It wakes nothing. Good.”',coin:44,rep:['wardens',1]},
 d_oreth:{n:'The Chantmaster',giver:'ysmay',reg:4,lv:23,req:['d_ashes'],type:'leader',site:'ashencamp',
  offer:'“Their chanting comes over on the wind at night, and every night it is louder. Chantmaster Giedor leads it, in the Chanters’ Camp south of here. He has a beautiful voice. I should like it to stop. Will you go and quiet him?”',prog:'“Chantmaster Giedor leads the Chanters’ Camp, south of Sventak.”',
  end:'That night the wind brings no chanting, and Mother Rimta sits by the pale stone and listens to the quiet as though it were music.',coin:50,rep:['wardens',1]},
 d_gnawed:{n:'Gnawed Names',giver:'ysmay',reg:4,lv:21,type:'dfind',dg:'ghoulmere',prop:'tablet',what:'nameplate',n_:3,label:'Take the grave-plate',
  offer:'“The dead of the northern moor carry things off into the caves under the hills. They have been taking the grave-plates, the little stones with the names on. I think that they like to have something to read. Three of those were mine, child, from before the wardens came. My mother’s, my sister’s and my husband’s. Bring them back.”',prog:'“The Yawning Caves are under the hills north-west of Sventak. Three grave-plates.”',
  end:'Mother Rimta lays the three plates in her lap and doesn’t speak for a long time. Then she wipes them clean with the hem of her robe, one after another, very gently. “Hello, my loves,” she says.',coin:42,rep:['wardens',1]},
 d_ghoulmere:{n:'Mother Grauza',giver:'lorcan',reg:4,lv:22,type:'dungeon',dg:'ghoulmere',
  offer:'“The Yawning Caves are where the dead of the northern moor go when they cannot walk any more, and there is something at the bottom that is older and hungrier than the rest. They call her Mother Grauza. I have heard her, from the cave-mouth. I would rather not hear her again. Go down and finish her.”',prog:'“Mother Grauza is at the bottom of the Yawning Caves, north-west of Sventak.”',
  end:'Rashtin writes it down in his book in a careful hand. <i>The Yawning Caves. Mother Grauza. Ended.</i> “A footnote in the history of the moor,” he says. “The best kind. The kind that ends.”',coin:50,rep:['wardens',1]},
 d_bones:{n:'What the Dead Are Building',giver:'lorcan',reg:4,lv:23,type:'gather',site:'bonepit',prop:'bonepile',what:'bonepile',n_:3,label:'Scatter the sorted bones',
  offer:'“The dead carry bones to a pit south-east of here and sort them out by size. Nobody knows what they are building. I would like to know, and I would rather that they did not finish. Go and scatter three of their heaps. And look, while you are there. Look at the shape of it.”',prog:'“The Rattle is south-east of Sventak. Scatter three of the sorted heaps.”',
  end:'You tell Rashtin what you saw: four posts, and a long frame between them, and a place at one end where the head would go. He puts down his pen. “It is a bed,” he says. “They are trying to make a bed.” He does not write that down.',coin:44,rep:['wardens',1]},
 d_bonepit:{n:'The Bone-sorter',giver:'lorcan',reg:4,lv:24,req:['d_bones'],type:'leader',site:'bonepit',
  offer:'“Somebody has charge of the carrying. The Bone-sorter, they call it. It will not let any of them stop until the thing is finished, and then it finds something wrong with it and has it all out again. Put an end to it, and let them sit down. I would put it in my history that you did. I would put it in large letters.”',prog:'“The Bone-sorter commands the Rattle, south-east of Sventak.”',
  end:'Rashtin shows you the page. Your name is there, in large letters, as promised. “For the scholars of a hundred years from now,” he says. “They will think you were very tall.”',coin:56,item:'w:q',rep:['wardens',1]},
 // ===== The Rimefells (25–31)
 r_icicles:{n:'Under the Icicles',giver:'ketil',reg:5,lv:26,type:'leader',site:'iciclecamp',
  offer:'“Frost vagils camp under an overhang of icicles on the eastern sled road, and drop them on whoever goes underneath. They dropped one on my lead dog. She lived, but she won’t run that road now, and nor will I. Their chief is a squealing little horror called Drebik. Kill him.”',prog:'“Rawfinger Camp is under the ice-cliffs north-east of Krosnin. Drebik leads it.”',
  end:'Rogin goes out to the kennels and tells his lead dog, in a low serious voice, that Drebik is dead. The dog wags her tail. Rogin comes back looking pleased. “She says thank you,” he says.',coin:50,rep:['dwarves',1]},
 r_bells:{n:'The Lost Team',giver:'ketil',reg:5,lv:27,type:'dfind',dg:'frozenthroat',prop:'bell',what:'sledbell',n_:3,label:'Take the sled-bells',
  offer:'“Last winter a sled went into a crack in the ice north of here, dogs and all, and the crack opened onto a cave: the Blue Throat. My brother was driving it. We never got him out. Each dog wore a strap of brass bells. Bring me three of the straps. I’d like to hang them at my door.”',prog:'“The Blue Throat is the ice-cave north of Krosnin. Three straps of sled-bells.”',
  end:'Rogin hangs the three straps of bells over his door, and every time the wind blows they ring, small and bright. “There,” he says. “Now he can find his way home.”',coin:50,rep:['dwarves',1]},
 r_throat:{n:'Gerkla',giver:'ketil',reg:5,lv:28,req:['r_bells'],type:'dungeon',dg:'frozenthroat',
  offer:'“There’s a Grobar at the bottom of the Blue Throat that has never once been warm. Gerkla, the frost vagils call it. It was down there when my brother’s team went in. Go and kill it.”',prog:'“Gerkla is at the bottom of the Blue Throat, north of Krosnin.”',
  end:'Rogin says nothing at all for a while. Then he gets up, takes down his brother’s whip from the wall, and goes out to harness the dogs. “Come on,” he says. “I’ll give you a ride. Fastest sled in Speigar.”',coin:58,item:'w:q',rep:['dwarves',1]},
 r_trolls:{n:'Frost Grobars on the Road',giver:'ketil',reg:5,lv:28,type:'kill',k:['frosttroll'],n_:3,area:[500,-150],
  offer:'“Frost Grobars have come down onto the snow roads north of here. They sit in the middle of the track, like boulders, and when a sled comes they stand up. Three of them. The road isn’t mine, but the dogs are.”',prog:'“Frost Grobars sit on the snow roads north of Krosnin. Three.”',
  end:'“Three!” Rogin whistles. “You’re a hard one. I’d buy you a drink, but Mother Puoda would only water it.”',coin:54,rep:['dwarves',1]},
 r_snowhollow:{n:'Nineteen Sledges',giver:'brynja',reg:5,lv:27,req:['frostwolves'],type:'clear',site:'snowhollow',
  offer:'“The snow wolves you killed came from a hollow south-east of here where the frost vagils have dug in, half buried, with tunnels between the tents. The wolves sleep in the drifts around it like hounds round a hearth. Clear it out, the vagils and their chief Zvarbik. Then I can cut ice without looking over my shoulder.”',prog:'“Sledge-thieves’ Camp is in a snow-filled hollow south-east of Krosnin. Clear it, and Zvarbik.”',
  end:'Ledina leans on her ice-pick and looks south-east, where the hollow was. “I’ll go and cut there tomorrow,” she says. “The ice in that hollow is the bluest in the fells. I’ve wanted it for years.”',coin:54,rep:['dwarves',1]},
 r_tolls:{n:'The Toll-chest',giver:'marta',reg:5,lv:29,type:'gather',site:'rimegate',prop:'tollbox',what:'tollbox',n_:1,label:'Take the toll-chest',
  offer:'“The supply carts from Kapalun come up the pass, and at the top of the pass is the Frozen Toll, and in the Frozen Toll are frost Alkar, and the frost Alkar take a toll. They took my whole spring order of salt. Salt! There’s a toll-chest in that fort with half of Krosnin’s money in it. Bring it back, and I’ll make you a stew you’ll remember on your deathbed.”',prog:'“The Frozen Toll is the ice-fort at the head of the pass south-west of Krosnin. Bring back the toll-chest.”',
  end:'Mother Puoda counts the coins out on her kitchen table, stack by stack, muttering. Then she ladles you a bowl of stew so thick the spoon stands up. It is, you have to admit, memorable.',coin:54,rep:['dwarves',1]},
 r_rimegate:{n:'The Frozen Toll',giver:'marta',reg:5,lv:30,req:['r_tolls'],type:'clear',site:'rimegate',
  offer:'“They’ll only take it again. So take the fort. Every Alkar in it, and Gate-chief Vartak who takes the toll. Then my salt can come up the pass like an honest salt should.”',prog:'“The Frozen Toll holds the head of the pass south-west of Krosnin. Clear it, and Gate-chief Vartak.”',
  end:'The first cart through the pass is Mother Puoda’s salt, and she meets it at the gate herself and kisses the carter on both cheeks. He looks alarmed. “Salt,” she says to you, beaming. “Proper salt.”',coin:62,item:'draught',rep:['dwarves',1]},
 r_warmwell:{n:'Smoked Fish for Siltver',giver:'marta',reg:5,lv:25,type:'deliver',give:'smokedfish',to:'eyvind',
  offer:'“There’s a camp at a hot spring in the north of the fells, Siltver, where the ice-cutters winter. Old Sulin keeps it. He can’t get my smoked fish down there with the roads as they are, and he says he dreams about it. Take him a side of it. Follow the west road north, towards the Ice Kitchens.”',prog:'“Siltver is the camp round the hot spring in the north of the fells, by the west road. Take Sulin the smoked fish.”',
  end:'Sulin unwraps the fish and smells it with his eyes shut. “Mother Puoda’s,” he says. “Nobody else smokes it like that.” He wraps it up again, very carefully. “Sit down. Get warm. And since you came all this way, I have a thing or two to ask you.”',coin:40},
 r_runners:{n:'Runners to Shalnak',giver:'dagny',reg:5,lv:27,type:'kill',k:['frostorc','frostshaman'],n_:8,area:[515,-190],
  offer:'“The frost Alkar at Baltnag Tower send runners to Shalnak whenever anything moves on the snow roads. Whenever I move. Eight runners less, and they’ll be too short-handed to send them. Kill eight frost Alkar, any eight.”',prog:'“Frost Alkar run between Baltnag Tower, east of Siltver, and the Blue Hands, to the south-west. Eight.”',
  end:'“Eight. Good.” Kirta tests the edge of her axe with her thumb. “Now they’ll have to choose between watching the roads and running to tell about it. They’re not clever enough for both.”',coin:52,rep:['dwarves',1]},
 r_whiteclaw:{n:'Baltnag Tower',giver:'dagny',reg:5,lv:28,req:['r_runners'],type:'clear',site:'whiteclaw',
  offer:'“Now the tower itself. Lashed pine and ice on a white ridge east of here, and Baltnaga on top of it watching. Take it down: every Alkar in it, and Baltnaga. Then I can cut the high tarns in peace.”',prog:'“Baltnag Tower stands on the white ridge east of Siltver. Clear it, and Baltnaga.”',
  end:'Kirta climbs the empty tower herself and stands at the top a long time, looking out over the fells. When she comes down she says: “You can see the high tarns from up there. All of them. Blue as eyes.” She grins. “I’m going to be rich.”',coin:58,rep:['dwarves',1]},
 r_rimeholt:{n:'The Ice Kitchens',giver:'dagny',reg:5,lv:30,type:'dungeon',dg:'rimeholt',
  offer:'“There are kitchens under the ice just north-east of here as big as a church. The Alkar have got into them, and something colder than they are tells them what to do. He has a steward’s chain round his neck, they say, and he keeps on asking whether it is time. I cut ice on top of his roof every day. I would like to stop wondering. Go down and find out, and put an end to it.”',prog:'“The Ice Kitchens are under the ice just north-east of Siltver. The Frozen Steward has charge of them.”',
  end:'“He asked you whether it was <i>time</i>?” Kirta shudders. “Time for what?” She hands you a cup of something steaming. “Drink. You’re blue.”',coin:64,item:'w:q',rep:['dwarves',1]},
 r_spears:{n:'Spears of Ice',giver:'eyvind',reg:5,lv:30,type:'gather',site:'frostfang',prop:'icespear',what:'icespear',n_:4,label:'Break the ice-spears',
  offer:'“The Blue Hands, south-west of here, is ringed with spears of ice. The frost Alkar sing over them and they never melt; they say the spears keep the camp’s courage. I’d like to see how brave they are without them. Break four.”',prog:'“The Blue Hands is south-west of Siltver. Break four of its ice-spears.”',
  end:'Sulin laughs, a big warm laugh like his spring. “Four! I heard the howl from here. That will have done their courage no good at all.”',coin:56,rep:['dwarves',1]},
 r_frostfang:{n:'Shalnak',giver:'eyvind',reg:5,lv:31,req:['r_spears'],type:'leader',site:'frostfang',
  offer:'“Now while their courage is low. Shalnak wears a bear’s skull for a helm and has killed more ice-cutters than winter has. He leads the greatest war-camp in the fells. Kill him, and the frost Alkar will be quarrelling about who leads them until spring.”',prog:'“Shalnak leads the Blue Hands, south-west of Siltver.”',
  end:'Sulin lifts the bear-skull helm you bring him and sets it on a post by the spring, where the steam curls round it. “Let it get warm for once,” he says. “Let everyone see it getting warm.”',coin:66,item:'w:q',rep:['dwarves',1]},
 r_tablets:{n:'Serve Cold',giver:'eyvind',reg:5,lv:29,type:'dfind',dg:'rimeholt',prop:'tablet',what:'tablet',n_:3,label:'Take the kitchen-tablet',
  offer:'“There are kitchens under the ice just north-east of here, from before. They had tablets of blue stone on the walls, very neatly cut, and the Alkar use them for doorsteps. Bring me three, and I’ll find somebody who can read them. I should like to know why my spring is warm.”',prog:'“The Ice Kitchens are under the ice just north-east of Siltver. Three tablets.”',
  end:'Sulin has them read to him beside the spring. <i>Too hot to cook. Cold soup. Cucumbers. Put the butter down the well.</i> He asks to have the first line again. “Too <i>what</i> to cook?” he says.',coin:56,rep:['dwarves',1]},
 r_cubs:{n:'The Living Bears',giver:'hrefna',reg:5,lv:28,type:'gather',site:'bearskin',prop:'cage',what:'cage',n_:3,label:'Break open the cage',
  offer:'“The frost Alkar at Skinners’ Camp, north of here, take snow bears for their hides. Some they bring in alive, and keep in cages until they want them. I hunt bears. I do not cage them. Break three cages open and let them go. They won’t thank you, so don’t wait about.”',prog:'“Skinners’ Camp is north of Siltver. Break open three of the cages.”',
  end:'Loka listens to your story about the third bear, and laughs till she has to sit down. “It chased you? Of course it chased you. You were the nearest thing that wasn’t a cage.”',coin:54,rep:['dwarves',1]},
 r_bearskin:{n:'Skinners’ Camp',giver:'hrefna',reg:5,lv:29,req:['r_cubs'],type:'clear',site:'bearskin',
  offer:'“They’ll only catch more. Clear the camp, every hunter in it, and Kailak the Skinner who leads them. I’ll take her hide-frames for firewood.”',prog:'“Skinners’ Camp is north of Siltver. Clear it, and Kailak the Skinner.”',
  end:'Loka burns the hide-frames on the spot, a great crackling bonfire you can see from Siltver. “There,” she says, warming her hands at it. “That’s the only fire those frames were ever good for.”',coin:60,rep:['dwarves',1]},
 r_icewraiths:{n:'Cold Lights',giver:'hrefna',reg:5,lv:29,type:'kill',k:['icewraith'],n_:6,area:[495,-215],
  offer:'“There are lights on the snow at night round the Ice Kitchens. Cold blue lights. Follow them and you freeze where you stand, and in the morning there’s a statue in the snow that used to be a hunter. Ice wraiths. Six of them, please. I keep losing friends.”',prog:'“Ice wraiths drift over the snow near the Ice Kitchens at night. Six.”',
  end:'“Six.” Loka lets out a breath that smokes in the cold. “Then six fewer statues in the snow next winter. Thank you.”',coin:56,rep:['dwarves',1]},
 // ===== The Sallowmire (31–37)
 w_knoll:{n:'Wicks for the Knoll',giver:'goodie',reg:6,lv:31,type:'deliver',give:'lampwicks',to:'turvy',
  offer:'“The peat-cutters on Durpin, out in the northern mire, keep a ring of lanterns lit round their camp, and they’ve run short of wicks. A lamp with no wick is worse than no lamp; it tells the bog where you are and gives you nothing for it. Take Old Velen these. Follow the middle plank-road north.”',prog:'“Durpin is the dry hump in the northern mire, east of the middle plank-road. Take Old Velen the wicks.”',
  end:'Old Velen counts the wicks twice and then once more, to be sure. “Goody Lydeka’s,” he says. “Best wicks in the mire. They burn blue in the fog.” He looks at you shrewdly. “You’re handy. Stay a bit. There’s work.”',coin:44},
 w_stilts:{n:'Stiltbreakers’ Camp',giver:'goodie',reg:6,lv:33,type:'clear',site:'stiltcamp',
  offer:'“Bog vagils live above the bog south-east of here, in huts on stilts, and everything they own is wet, including their tempers. Every night they come down the plank-roads and steal lamp-oil. Three of my lamps went dark last week. Clear the camp, and Old Dumblik who runs it.”',prog:'“Stiltbreakers’ Camp is south-east of Poliar, out over the bog. Clear it, and Old Dumblik.”',
  end:'Goody Lydeka relights the three dark lamps herself, standing on a box, and climbs down looking satisfied. “Every lamp in Poliar lit,” she says. “That doesn’t happen often.”',coin:62,rep:['march',1]},
 w_pots:{n:'Leech-pots',giver:'abel',reg:6,lv:31,type:'gather',site:'leechpot',prop:'leechpot',what:'leechpot',n_:4,label:'Smash the leech-pot',
  offer:'“Bog vagils farm leeches east of here, in pots and pits of black water. They set them on their prisoners. They set them on me. I had a leech the size of a shoe on my leg for three days. Smash four of their pots, and I’ll stop dreaming about it.”',prog:'“Leechjar Camp is east of Poliar. Smash four of the leech-pots.”',
  end:'Meldin shudders right down to his boots. “Smashed. Good. Don’t tell me what came out of them.” A pause. “Was it big?”',coin:58},
 w_leech:{n:'Mother Dyela',giver:'abel',reg:6,lv:32,req:['w_pots'],type:'leader',site:'leechpot',
  offer:'“The vagil who runs the leech-farm calls herself Mother Dyela, and she has a pot of her favourites she keeps for special guests. I was a special guest. Kill her, please.”',prog:'“Mother Dyela runs Leechjar Camp, east of Poliar.”',
  end:'Meldin takes a long breath and lets it out. “Right,” he says. “Right. Now I can go back to cutting reeds and never think about leeches again.” He thinks about leeches. “Nearly never.”',coin:62,rep:['march',1]},
 w_ooze:{n:'The Full One',giver:'abel',reg:6,lv:33,type:'dungeon',dg:'oozinghollow',
  offer:'“There’s a sink east of here where the bog drains away into the dark: the Soft Place. The giant slugs breed down there, and the biggest of them never comes up. The Full One. It eats the reed-beds from below, roots and all. Go down and kill it, before I have no reeds left to cut.”',prog:'“The Soft Place is the sink east of Poliar. The Full One is at the bottom.”',
  end:'Meldin looks at the slime on your boots, then at the slime on your cloak, then at the slime in your hair. “Bath-house is the second door on the left,” he says. “Then come back and I’ll pour you something.”',coin:66,item:'w:q',rep:['march',1]},
 w_drowned:{n:'The Crew Below',giver:'goodie',reg:6,lv:36,type:'clear',site:'drownedcamp',
  offer:'“There’s an island south-west of here where a company of soldiers camped long ago, and the mire rose in a single night and took them. They came back up with it. On foggy nights you can see their camp-fires. Green. Clear them out, and Captain Lydek who leads them. Let them lie down at last.”',prog:'“The Crew Below is on an island south-west of Poliar. Clear it, and Captain Lydek.”',
  end:'On the next foggy night Goody Lydeka stands at the end of the plank-road and looks south-west for a long time. No green fires. She nods, and goes back to her lamps.',coin:72,rep:['march',1]},
 w_mudwall:{n:'The Wet Wall',giver:'goodie',reg:6,lv:37,req:['w_stilts'],type:'clear',site:'mudwall',
  offer:'“The worst of the bog vagils hold a fort of packed mud and bog-oak west of here, with a bog Grobar chained at the gate, when they remember to chain it. They took my sister’s boat last month, and the Grobar ate her dog. Clear the Wet Wall: vagils, Grobar, and Purvok Wetwall who leads them.”',prog:'“The Wet Wall is the mud fort west of Poliar. Clear it, and Purvok Wetwall.”',
  end:'Goody Lydeka’s sister comes in from her boat to shake your hand. She is twice Goody’s size and has a grip like a mangle. “For the dog,” she says. “Mostly for the dog.”',coin:78,item:'w:q',rep:['march',1]},
 w_censers:{n:'The Holy Lamps',giver:'cuthwin',reg:6,lv:35,type:'dfind',dg:'drownedtemple',prop:'censer',what:'censer',n_:3,label:'Take the censer',
  offer:'“The temple of my order lies under the bog to the west, half full of black water. Zemir’s House. It was on a hill once. Our censers are still down there, the holy lamps that hung before the altar. I was the brother who trimmed them. Bring three of them up into the light. Please.”',prog:'“Zemir’s House lies under the mire west of Poliar. Three censers.”',
  end:'Brother Zemin polishes the first censer with his sleeve until the brass shows through the black, and then he lights it, and the smoke goes up sweet. He is crying, and doesn’t seem to mind. “Forty years,” he says.',coin:70,rep:['march',1]},
 w_temple:{n:'The Last Priest',giver:'cuthwin',reg:6,lv:36,req:['w_censers'],type:'dungeon',dg:'drownedtemple',
  offer:'“The temple’s last priest still keeps it, after his fashion. Brother Klampin. He was the head of my order. He was a good man once, and very kind to me when I was a boy. Go down, and give him the rest he has forgotten how to take.”',prog:'“High Brother Klampin keeps Zemir’s House, west of Poliar.”',
  end:'Brother Zemin sits with you through the evening, telling stories about Brother Klampin: his laugh, his terrible singing, the way he fed the herons. “That is the one I will remember,” he says at last. “That is the one that was real.”',coin:76,rep:['march',1]},
 w_turf:{n:'Stolen Turf',giver:'turvy',reg:6,lv:31,type:'loot',what:'peat',n_:6,from:['mudgob','mudwitch'],ch:.5,area:[402,-274],
  offer:'“Bog vagils steal our cut peat off the stacks, and then they sell it back to Poliar at twice the price. Twice! Our own peat! Every vagil round here has a turf or two stuffed down its jerkin. Bring me back six.”',prog:'“Bog vagils carry stolen turves. Six of them.”',
  end:'Old Velen sniffs a turf, nods, and stacks it on the pile with the others. “That’s ours. You can tell by the smell. Theirs smells of vagil.”',coin:56},
 w_peat:{n:'The Peat-thieves',giver:'turvy',reg:6,lv:32,req:['w_turf'],type:'clear',site:'peatthieves',
  offer:'“Their camp is north-east of the Knoll: a great heap of our turf with holes dug in it, and vagils living in the holes. Kurmik runs it. Peatcutter! He’s never cut a turf in his life. Clear the lot of them out.”',prog:'“Turf-thieves’ Camp is north-east of Durpin. Clear it, and Kurmik.”',
  end:'Old Velen goes out with three carts and spends the whole day bringing his turf home, singing. “Our peat,” he says to everyone he passes. “Our peat!”',coin:62,item:'draught'},
 w_spiders:{n:'Bog Spiders',giver:'turvy',reg:6,lv:34,type:'kill',k:['bogspider'],n_:8,area:[360,-230],
  offer:'“Bog spiders. They sit in the reed-beds with only their eyes above the water, like little shining stones, and when you bend to cut the reeds the stones blink. Eight of them, if you would. My cutters won’t go out.”',prog:'“Bog spiders lurk in the reed-beds round the Knoll. Eight.”',
  end:'“Eight!” Old Velen slaps the table. “I’ll tell the lads. They won’t believe me. They’ll go out anyway, to see.”',coin:64},
 w_whistles:{n:'Vagil Whistles',giver:'moll',reg:6,lv:33,type:'loot',what:'whistle',n_:5,from:['mudgob'],ch:.45,area:[354,-210],
  offer:'“The vagils at the Reed Toll whistle to each other across the water: three notes for a traveller, two for a boat, one long one for ‘come quick, it’s alone’. I want to learn their whistles, so I can hear them coming. Bring me five of the reed-whistles they carry.”',prog:'“Bog vagils carry reed-whistles. Five.”',
  end:'Klampa blows each whistle in turn, listening with her head on one side. Then she blows three short notes, very softly. Far out on the mire, something whistles back. She smiles a slow, unpleasant smile. “Got you,” she says.',coin:60},
 w_reedwatch:{n:'Spiegik',giver:'moll',reg:6,lv:34,req:['w_whistles'],type:'leader',site:'reedwatch',
  offer:'“The Reed Toll is the tall stilt-tower south-west of here. The vagil who whistles loudest there is called Spiegik, and he whistles travellers off the plank-roads into the deep water. Kill him. I’ll whistle you the way in.”',prog:'“Spiegik holds the Reed Toll, the stilt-tower south-west of Durpin.”',
  end:'Klampa blows one long note on a vagil whistle, out over the mire. Nothing answers. “The one long note means ‘come quick, it’s alone’,” she says. “Nobody came.” She tucks the whistle away. “Good.”',coin:66,rep:['march',1]},
 w_lamps:{n:'Lamps on the Bog',giver:'moll',reg:6,lv:33,type:'gather',prop:'boglamp',what:'boglit',n_:4,label:'Light the bog-lamp',pts:[[364,-260],[388,-250],[410,-226],[342,-230],[408,-196],[352,-286]],
  offer:'“There are old lamp-posts out on the bog round Durpin, from when we had more lamps than vagils. Most of them have gone out. A lit lamp out there means a way home in the fog. Light four for me.”',prog:'“Old bog-lamps stand out on the mire round Durpin. Light four.”',
  end:'That night Klampa takes you up onto the peat-stacks and shows you: four small lights out in the fog, steady, in a ring. “A way home,” she says. “Four of them.”',coin:58},
 w_witch:{n:'The Bog-witches',giver:'sedge',reg:6,lv:33,type:'kill',k:['mudwitch'],n_:6,area:[418,-166],
  offer:'“The bog vagils have witches of their own. Not good ones. They brew bog-fever in their pots and pour it into the reed-beds, and the cutters come home shaking. I am a witch too, so it is a matter of the profession. Six of them, please.”',prog:'“Bog witches brew fever in the vagil camps round the Knoll. Six.”',
  end:'Viksva sniffs the air, as though she can smell it. “Better already. Bog-fever has a smell, like rotten apples. Tonight, nothing.” She nods to you, one professional to another. “Thank you.”',coin:60},
 w_ghouls:{n:'Bog Ghouls',giver:'sedge',reg:6,lv:35,type:'kill',k:['bogghoul'],n_:8,area:[340,-240],
  offer:'“The drowned come up out of the deep water at night and crawl about the plank-roads, looking for what they lost. Bog ghouls. They don’t know what they lost. They’ll take you instead. Eight of them, and the plank-roads will be safer for a month.”',prog:'“Bog ghouls crawl out of the deep water round the Knoll. Eight.”',
  end:'Viksva crumbles something dry over a candle and says a few words in a language you don’t know. “For the drowned,” she says. “They were people once. It costs nothing to remember it.”',coin:68},
 // ===== The Grimweald (37–43)
 f_applegarth:{n:'Milda’s Recipe',giver:'marigold',reg:7,lv:37,type:'deliver',give:'cakerecipe',to:'cobble',
  offer:'“Grinda Blackacre keeps the last farm in the north of the wood. Juodar, they call it now. I send her my recipe for apple cake every month. They read every letter that goes through this wood, but not one of them has ever learned to read a recipe. Take it to her. Follow the west road north, and Juodar is the barricaded farm with the dead orchard. Don’t go as far as Fairword Hall.”',prog:'“Juodar is the barricaded farm with the dead orchard, in the north of the wood. Take Grinda Blackacre the recipe.”',
  end:'Grinda Blackacre reads the recipe with one finger under the words. “Four cups of flour: four men on the west road. A pinch of salt: the ford is watched.” She holds it in the candle until it catches. “I never could bake,” she says. “Now: sit. You’re here, and I need someone with a sword.”',coin:48},
 f_wares:{n:'Stolen Wares',giver:'pip',reg:7,lv:38,type:'loot',what:'ware',n_:6,from:['thief','cutthroat'],ch:.5,area:[280,-70],
  offer:'“The thieves stole everything we owned once, when I was small. Mother says it doesn’t matter. It mattered to me: my grandfather’s silver buttons, my mother’s good spoons. The thieves of the Market carry what they steal on them till it’s sold. Bring me back six things. Any six. It’s not about the buttons.”',prog:'“The wood’s thieves carry stolen wares. Six.”',
  end:'Nykin lays the six things out on the table: a ring, a cup, a pipe, a thimble, a buckle, a little silver spoon. He picks up the spoon. “Not ours,” he says. “But somebody’s.” He wraps them all up. “I’ll find out whose.”',coin:62,rep:['march',1]},
 f_market:{n:'The Name Market',giver:'pip',reg:7,lv:38,req:['f_wares'],type:'clear',site:'thievesmarket',
  offer:'“There’s a camp south-east of here where the thieves sell what they’ve stolen to anyone with coin. Spoons, mostly. And names. The Name Market. A man called Puoshin runs it, in a velvet coat, and he will tell you that he is a gentleman. Close it down. All of them, and him.”',prog:'“The Name Market is south-east of Pastog. Clear it, and Puoshin.”',
  end:'Nykin tries on Puoshin’s velvet coat, which is far too big for him, and twirls once. Then he takes it off, embarrassed. “I’ll sell it,” he says. “For the people who were robbed. Mother’ll know how.”',coin:66,rep:['march',1]},
 f_honey:{n:'Honey from the Deep',giver:'pip',reg:7,lv:38,type:'dfind',dg:'thornroot',prop:'comb',what:'honey',n_:3,label:'Take the honeycomb',
  offer:'“There are caves west of here under the roots of the wood where the great bears sleep the winter. Wild bees nest in the roots that hang down into them, and the honey down there is dark and strong as ale. Mother makes a cake of it once a year. This year we have none. Three combs, please. And mind the bears; they mind the honey.”',prog:'“The Tell-tale Caves are west of Pastog. Three honeycombs.”',
  end:'Milda cuts the first comb that evening, and the whole house smells of it, dark and sweet. Nykin brings you the first slice of cake. “Mother says you’re to have the corner,” he says. “The corner’s the best bit.”',coin:60,rep:['march',1]},
 f_boars:{n:'Thorn Boars',giver:'hal',reg:7,lv:37,type:'kill',k:['thornboar'],n_:6,area:[250,-130],
  offer:'“Thorn boars have been rooting up my hives. Great bristling things with spines down their backs like holly, and no fear of bees whatever. Six of them. I’ll pay in honey and in coin, and the honey’s worth more.”',prog:'“Thorn boars root through the woods round Pastog. Six.”',
  end:'Bitin gives you a jar of honey with the comb still in it, and the coin as well. “Six boars. My bees thank you. They won’t tell you so themselves; they’re not the thanking kind.”',coin:58},
 f_thornroot:{n:'Old Ershket',giver:'hal',reg:7,lv:39,type:'dungeon',dg:'thornroot',
  offer:'“The bears in the Tell-tale Caves are no trouble, mostly. But one of them is older than the trees above the cave, and it has woken early and hungry, and it is not the sleepy kind. Old Ershket. It killed two of my dogs. Go down and finish it.”',prog:'“Old Ershket sleeps at the bottom of the Tell-tale Caves, west of Pastog.”',
  end:'Bitin takes the great claw that you bring him and hangs it over his hives. “For luck,” he says. “And so the young bears know who to stay away from.”',coin:70,item:'w:q',rep:['march',1]},
 f_vault:{n:'The Box-keeper',giver:'hal',reg:7,lv:42,type:'dungeon',dg:'thievesvault',
  offer:'“East of Pastog there’s an old vault dug into the hill, where the thieves keep their best. Its keeper is called Rakta, and she has never lost a box. She has lost a great many people who came looking for one. Go down and spoil her record.”',prog:'“The Box Room is in the hillside east of Pastog. Rakta keeps it.”',
  end:'“Rakta is dead.” Bitin shakes his head slowly. “There’ll be thieves all over the wood tonight wondering where their money is. Good. Let them wonder.”',coin:78,rep:['march',1]},
 f_silver:{n:'The Pastog Silver',giver:'marigold',reg:7,lv:41,type:'dfind',dg:'thievesvault',prop:'silver',what:'silver',n_:3,label:'Take the silver',
  offer:'“When the thieves robbed this house, years ago, they took my mother’s silver: the cups, the plates, the great salt. Nykin has never forgotten it, bless him. It will be in the Box Room, in the hill east of here, with all their best. Bring three pieces home. I would like to see his face.”',prog:'“The Box Room is in the hillside east of Pastog. Three pieces of silver.”',
  end:'You don’t see Nykin’s face when Milda shows him; she sends you out of the room first. But you hear him through the door, and that’s enough.',coin:72,rep:['march',1]},
 f_ropes:{n:'Cut the Rope-walks',giver:'wilmot',reg:7,lv:40,type:'gather',site:'treehold',prop:'ropepost',what:'rope',n_:3,label:'Cut the rope-walk',
  offer:'“The Spyhole was a foresters’ lookout. I helped build it, with my sister. Now she holds it with outlaws, and their archers run along the rope-walks between the trees and shoot down at the road. Cut three of the rope-walks where they’re tied off. Then their archers will have to walk on the ground like the rest of us.”',prog:'“The Spyhole is the fort of platforms in the trees south-west of Pastog. Cut three rope-walks.”',
  end:'Girin coils a cut rope over his arm and looks at the knot. “I tied that,” he says. “Ten years ago. A good knot.” He drops it. “Wasted on her.”',coin:64,rep:['march',1]},
 f_treehold:{n:'The Spyhole',giver:'wilmot',reg:7,lv:41,req:['f_ropes'],type:'clear',site:'treehold',
  offer:'“My sister is Captain Akila. She holds the Spyhole. She’s robbed and killed on that road for six years, and I’ve been making excuses for her for five. No more excuses. Clear the Spyhole. All of them.” A pause. “All of them.”',prog:'“The Spyhole is south-west of Pastog. Clear it, and Captain Akila.”',
  end:'Girin listens to you without a word. When you are done he nods once and goes out into the woods alone. He comes back at dusk with his axe over his shoulder and earth on his hands. “I buried her by the Spyhole,” he says. “Under the trees we planted.”',coin:72,item:'w:q',rep:['march',1]},
 f_graves:{n:'Under the Leaves',giver:'cobble',reg:7,lv:41,type:'gather',site:'foxglove',prop:'gravemound',what:'grave',n_:3,label:'Mark the grave',
  offer:'“There’s a stockade in the trees south of here with a good fire in it. The last two travellers who saw that fire and went to it for company are buried beside it, under the leaves. More than two, I think. Find three of the graves and mark them, so their families can come for them. I’ll give you the markers.”',prog:'“Listeners’ Camp is in the trees south of Juodar. Mark three of the graves.”',
  end:'Grinda Blackacre writes the three places carefully in her book, with the date. “Their people will come,” she says. “Somebody always comes. It might take years, but somebody always comes.”',coin:66},
 f_foxglove:{n:'Listeners’ Camp',giver:'cobble',reg:7,lv:42,req:['f_graves'],type:'clear',site:'foxglove',
  offer:'“The man who leads them is called Shilkin, for his manners. They are very good manners. He kills the people he’s polite to. Clear the camp, and him with it. And pull that red rag off their gate while you’re there. I never want to see it on my road again.”',prog:'“Listeners’ Camp is south of Juodar. Clear it, and Shilkin.”',
  end:'Grinda Blackacre pours you a cup of her best cider and watches you drink it. “He sat where you’re sitting, once,” she says at last. “He thanked me for the cider.” She refills your cup. “Drink up.”',coin:76,item:'draught',rep:['march',1]},
 f_corvin:{n:'Who Sells Names',giver:'cobble',reg:7,lv:42,type:'leader',site:'highstone',
  offer:'“Lockstone Fort stands among the tallest stones in the wood, a long way north. Kovas keeps court there. Everybody pays him a share, and he knows what every one of them is called, and who told him. Kill him, and they’ll fall out over it like dogs over a bone.”',prog:'“Kovas keeps court at Lockstone Fort, in the far north of the wood.”',
  end:'“Kovas is dead?” Grinda sits down, hard. “Then I can sell my cider in the south again. Thirty years I’ve paid him his share. Thirty years!” She starts to laugh. “I’m going to be insufferable.”',coin:80,item:'w:q',rep:['march',1]},
 f_traps:{n:'Poachers’ Snares',giver:'hawthorn',reg:7,lv:37,type:'loot',what:'wire',n_:5,from:['poacher','outlaw'],ch:.5,area:[280,-162],
  offer:'“The poachers don’t hunt for food. They hunt for the fun of it, and they snare whatever walks: deer, boar, a forester last spring. They carry their snare-wire on them. Five coils. Every coil you take is a snare that doesn’t get set.”',prog:'“The wood’s poachers carry snare-wire. Five coils.”',
  end:'Gudob coils the wire neatly and puts it in his pack. “Good wire,” he says. “I’ll use it for something kinder.”',coin:62},
 f_poachers:{n:'Zharn',giver:'hawthorn',reg:7,lv:38,req:['f_traps'],type:'leader',site:'poacherglade',
  offer:'“The poachers camp in a glade east of here and hang their catch on frames. Deer, boar, and once, they say, a forester. That forester was my friend. Their chief is Zharn. Kill him.”',prog:'“Zharn leads the poachers in Keyhole Glade, east of Juodar.”',
  end:'Gudob takes the news without a word. Then he unstrings his bow, for the first time since you met him, and hangs it on a peg by the farmhouse door. “There,” he says. “Tonight I’m going to drink Grinda’s cider.”',coin:66,rep:['march',1]},
 f_wolves:{n:'Wolves of Tamsagir',giver:'hawthorn',reg:7,lv:37,type:'kill',k:['wealdwolf'],n_:8,area:[200,-230],
  offer:'“The wolves run in big packs this year. Too big. The poachers have killed off their deer, so they come for the sheep instead, and the shepherds. Thin them out. Eight.”',prog:'“Wolves run in packs through the northern woods. Eight.”',
  end:'“Eight. That’ll do for a while.” Gudob scratches his jaw. “When the poachers are gone the deer will come back, and then the wolves can go back to deer. That’s the way it should be.”',coin:62},
 f_cutthroats:{n:'Cutthroats',giver:'ned',reg:7,lv:40,type:'kill',k:['cutthroat'],n_:8,area:[228,-218],
  offer:'“I’m a ploughman. But the cutthroats from the camp east of here came through the farm last month, and now I’m learning a different trade. Eight of them. I’d come with you, but Grinda says someone has to mind the cows.”',prog:'“Cutthroats roam round their camp east of Juodar. Eight.”',
  end:'Vagor whistles. “Eight cutthroats.” He looks at his own big hands. “I’ve been practising with an axe on the woodpile. I don’t think I’m ready for cutthroats yet.”',coin:66},
 f_cutthroat:{n:'The Quiet Word',giver:'ned',reg:7,lv:41,req:['f_cutthroats'],type:'clear',site:'cutthroatcamp',
  offer:'“The worst of the wood’s outlaws camp east of here; the ones even other outlaws won’t drink with. They don’t take prisoners. Magda Stillwater leads them, and she took Grinda’s best cow. For the cow and for the rest of it: clear them out.”',prog:'“The Quiet Word is east of Juodar. Clear it, and Magda Stillwater.”',
  end:'Vagor goes down to the camp the next day with a halter, and comes back leading a very cross cow. Grinda cries. The cow does not.',coin:74,rep:['march',1]},
 // ===== The Blackreach (43–50)
 b_forward:{n:'Oil for Zarin',giver:'kit',reg:8,lv:44,type:'deliver',give:'oilcask',to:'idris',
  offer:'“The wardens keep a forward watch deep in Degesar: Zarin, in a hollow of the black rock between the Soot Toll and the White Coats. Their lamps need this oil, and I’ve run there twice this week and my legs won’t do it again till Thursday. Take it to Captain Algard. Go north past the Ash Diggings, then on north-west where the rock turns black. Run the last mile.”',prog:'“Zarin is in a hollow of the black rock, north-west of the Ash Diggings. Take Captain Algard the oil.”',
  end:'Captain Algard pours the oil into the middle brazier, and the green fire roars up as tall as a man. “Vievers sent you?” He looks you over. “Good. I can use you. Stay, and I’ll give you work that nobody will thank you for.”',coin:52},
 b_dral:{n:'Captain Drausmin’s Orders',giver:'branwen',reg:8,lv:44,type:'gather',site:'guardcamp',prop:'orders',what:'orders2',n_:2,label:'Take the orders',
  offer:'“The Black Coats drill in their camp north of the gate, rank on rank, as if there was a war on. Captain Drausmin keeps his orders in his tent. I should like to know who is still giving them. Bring me two, and I’ll read them by the green fire.”',prog:'“The Black Coats’ camp is north of Sargin. Two sets of Captain Drausmin’s orders.”',
  end:'Warden Knyga reads the first one, and then she lays the second beside it. “It is the same order,” she says. “<i>Nobody comes in.</i> They write it out fresh every morning. The date at the top is a thousand years old.”',coin:66,rep:['wardens',1]},
 b_guardcamp:{n:'The Black Coats',giver:'branwen',reg:8,lv:45,req:['b_dral'],type:'clear',site:'guardcamp',
  offer:'“Then nobody is going to tell them to stop. I have thought of walking over there and saying it myself. I do not think that they would take it from a warden. Clear the camp: the guard, the wraiths that stand in the ranks with them, and Captain Drausmin.”',prog:'“The Black Coats are north of Sargin. Clear the camp, and Captain Drausmin.”',
  end:'Warden Knyga writes a long line in the gate-book, then sands it and blows on it. “The first good page in a month,” she says, and turns it so you can see your name.',coin:76,rep:['wardens',1]},
 b_banners:{n:'Iron Banners',giver:'merrit',reg:8,lv:46,type:'gather',site:'ironmaw',prop:'warbanner',what:'banner',n_:3,label:'Pull down the iron banner',
  offer:'“The black Alkar at Gapemouth Camp, west of the gate, hang iron banners on spears round their camp. Good iron. Better than mine. Pull down three of them and bring them back, and I’ll beat them into something the wardens can use.”',prog:'“Gapemouth Camp is west of Sargin. Pull down three iron banners.”',
  end:'Zidina heats the first banner in her forge and folds it over and over, humming. “Alkar iron,” she says. “Best in the north. They steal it from somewhere. I’d love to know where.”',coin:72,rep:['wardens',1]},
 b_ironmaw:{n:'The Iron Jaw',giver:'merrit',reg:8,lv:47,req:['b_banners'],type:'leader',site:'ironmaw',
  offer:'“The chief at Gapemouth wears an iron jaw where his own was. Rijak. I’ve heard that he had it made by a smith whom he took prisoner, and when it was finished he ate the smith. With the jaw. Kill him, and bring me that jaw. I want to see the work.”',prog:'“Rijak Gapemouth leads Gapemouth Camp, west of Sargin.”',
  end:'Zidina turns the iron jaw over in her hands, looking at the joints and the rivets. “Good work,” she says quietly. “Very good work. Poor devil.” She puts it on the shelf over her forge, where she can see it.',coin:80,item:'w:q',rep:['wardens',1]},
 b_keys:{n:'Three Rings of Keys',giver:'branwen',reg:8,lv:47,type:'dfind',dg:'gloomhold',prop:'keys',what:'key',n_:3,label:'Take the keys',
  offer:'“There is a cellar under the fallen fortress west of here, and the Black Coats have kept it locked for a thousand years. They put wardens of ours down there too, the ones who asked about it. There will be three rings of keys, with a name on every tag. Bring them to me. I want to know whose pages I can close.”',prog:'“The Unburnt Cellar is under the fallen fortress west of Sargin. Three rings of keys.”',
  end:'Warden Knyga reads the tags on the key-rings one by one and finds each name in the gate-book, and draws a line under it, and writes beside it: “Here closed.” It takes a long time. She doesn’t hurry.',coin:76,rep:['wardens',1]},
 b_gloomhold:{n:'Warden Slapuk',giver:'merrit',reg:8,lv:48,type:'dungeon',dg:'gloomhold',
  offer:'“There’s still a man on the door down there. Slapuk. He was told that somebody had hidden something in that cellar, on the day when everything was to be burned, and that he was not to let it get about. He has not let it get about. Nobody who went down to ask him has come up. Go and take his keys off him.”',prog:'“Warden Slapuk keeps the Unburnt Cellar, west of Sargin.”',
  end:'Zidina takes the great key from you and drops it into her forge, and watches it go soft and lose its shape. “What was in there?” she says. You tell her. It was one empty shelf, with a round mark in the dust, about as big as a sack.',coin:86,rep:['wardens',1]},
 b_wargs:{n:'Shadow Vilkar',giver:'kit',reg:8,lv:45,type:'kill',k:['shadowwarg'],n_:6,area:[110,-160],
  offer:'“Shadow Vilkar hunt the road between here and Zarin. They run me down every time. I’m the fastest runner at the gate and they’re faster. Six of them, please. I’d like to run without looking back.”',prog:'“Shadow Vilkar hunt the black road north of Sargin. Six.”',
  end:'Vievers grins from ear to ear. “Six! I’ll run to Zarin tomorrow and I won’t look back once. Well. Maybe once.”',coin:72},
 b_trolls:{n:'Black Grobars',giver:'kit',reg:8,lv:46,type:'kill',k:['blacktroll'],n_:3,area:[98,-176],
  offer:'“The black Grobars at the Ash Diggings come up on to the road at night. One of them sat on a warden last week. Sat on him! Three Grobars, and the road will be safe for a while. Big ones count double. No they don’t. I just wanted to say it.”',prog:'“Black Grobars come up out of the Ash Diggings north of Sargin. Three.”',
  end:'Vievers stares at you. “Three black Grobars. You.” He shakes his head. “I’m going to tell everyone at the gate, and none of them will believe me.”',coin:74},
 b_blackkeep:{n:'The Soot Toll',giver:'idris',reg:8,lv:45,type:'clear',site:'blackkeep',
  offer:'“The Soot Toll is an iron tower of the Black Coats, on the spur east of here. It has no door on the ground. They go up by a ladder and pull it in after them. From the top they can see Zarin. I would rather they couldn’t. Clear it, and Commander Sostka.”',prog:'“The Soot Toll stands on a spur of black rock east of Zarin. Clear it, and Commander Sostka.”',
  end:'Captain Algard climbs his own tower and looks east for a long time. Then he climbs down. “Dark,” he says. “No lamp on the Soot Toll tonight. First time in my life.”',coin:76,rep:['wardens',1]},
 b_embers:{n:'Green Embers',giver:'maelis',reg:8,lv:45,type:'dfind',dg:'ashendeep',prop:'ember',what:'ember',n_:3,label:'Take the green ember',
  offer:'“There is a crack in the black rock south-east of here, lit green from below. The Warm Dark. It is still burning down there, from that day. It makes embers that do not go out. Bring me three. I will look into them, and see what she sees.”',prog:'“The Warm Dark is south-east of Zarin. Three green embers.”',
  end:'Regla holds an ember in her bare palm and looks into it for a long time. “It is a kitchen,” she says. “The window is open, and somebody has put a pie on the sill to cool. She looks at this all day long.” She closes her hand. “I had thought that it would be something terrible.”',coin:74,rep:['wardens',1]},
 b_ashendeep:{n:'Ziezir the Cinder-troll',giver:'maelis',reg:8,lv:46,req:['b_embers'],type:'dungeon',dg:'ashendeep',
  offer:'“At the bottom of the Warm Dark sits a Grobar who has been in the green fire for so long that he has caught. Ziezir. He feeds it. Kill him, and it will burn itself out. It ought to have been allowed to.”',prog:'“Ziezir the Cinder-troll sits at the bottom of the Warm Dark, south-east of Zarin.”',
  end:'Regla watches the ember in her hand dim, very slowly, from green to grey. She smiles for the first time since you have known her. “It cools,” she says.',coin:84,item:'w:q',rep:['wardens',1]},
 b_halward:{n:'Sir Baltram the Pale',giver:'maelis',reg:8,lv:48,type:'leader',site:'palecamp',
  offer:'“There is a knight with the White Coats, west of here, who has given up everything that he had for the queen. Sir Baltram. I knew him a long time ago, before he took that oath. He was kind, and he had a dreadful laugh. I believe that he gave that up first. Let him go.”',prog:'“Sir Baltram the Pale commands the White Coats, west of Zarin.”',
  end:'Regla takes the pale banner you bring her and folds it, slowly, and lays it in the green fire. It burns white. “Rest, Baltram,” she says. “You kept your word long enough.”',coin:86,rep:['wardens',1]},
 b_ashpit:{n:'The Empty Larder',giver:'garrow',reg:8,lv:47,type:'clear',site:'ashpit',
  offer:'“Black Alkar camp in a hollow of ash at the north edge of the land, north of here, with shadow Vilkar that sleep in the warm grey dust. Their chief Alkmur sends raiders up to us twice a week. Clear the Empty Larder and the raids will stop, and I can get some sleep.”',prog:'“The Empty Larder is north of Zarin, at the edge of the land. Clear it, and Alkmur.”',
  end:'Greitis lies down on his bedroll right there, in the middle of the camp, in his boots, and is asleep before you have finished telling him. Captain Algard steps over him. “Well done,” he says. “He’s been waiting a month to do that.”',coin:80,rep:['wardens',1]},
 b_signals:{n:'Signal Fires',giver:'idris',reg:8,lv:49,type:'gather',site:'cindertower',prop:'beacon',what:'beacon',n_:2,label:'Douse the beacon',
  offer:'“The Cinder Stack is on the sea-cliffs, south-west of here, and the black Alkar light fires on it at night. For ships, they say. There has not been a ship on this coast for a thousand years. I do not know what they think is coming, and I do not want it to find the way. Douse two of their beacons.”',prog:'“The Cinder Stack stands on the sea-cliffs south-west of Zarin. Douse two beacons.”',
  end:'That night, from the top of the tower at Zarin, you can see the sea, and there are no fires on the cliffs. A long way out there is one ship’s lantern. It turns, and turns, and goes away. Captain Algard says nothing for some time. “I had thought that they were making it up,” he says.',coin:84,rep:['wardens',1]},
 b_cindertower:{n:'The Cinder Stack',giver:'idris',reg:8,lv:50,req:['b_signals','b_blackkeep'],type:'clear',site:'cindertower',
  offer:'“They’ll light new ones. So: the stack itself. Every black Alkar in it, and Svilas the Burnt who holds it. It is the hardest fight in Degesar outside the queen’s own hall. I would not ask, if it did not matter.”',prog:'“The Cinder Stack stands on the sea-cliffs south-west of Zarin. Clear it, and Svilas the Burnt.”',
  end:'Captain Algard takes your hand in both of his. “The Cinder Stack is ours,” he says. “When we go up that black road we shall have nobody behind us.” He lets go. “Thank you. From all of us.”',coin:96,item:'w:q',rep:['wardens',2]}};
 for(const k in Q47)Q47[k].v47=1;Object.assign(QUESTS,Q47)}
/* v10.48: the tales of choice. cs: the tale; xp set here (they stand outside the side-quest pacing) */
{const XP=(lv,f)=>Math.round(xpNeedL(lv)*f/5)*5;const Q48={
/* ===== I. Wolves in Wool (the Greenmarch) ===== */
 cs1_a:{n:'Under a White Rag',giver:'shheal',reg:1,lv:5,type:'talk',to:'wat_p',parley:'fleecehollow',give:'feverherbs',cs:'r1',xp:XP(5,.25),coin:0,
  offer:'“Kirpin Shear kept the high flock at Avin once. Then came the hard winter when Kerdin shut the fold against the small herders, and Kirpin’s wife died of the cough out on the open downs. Now he steals Kerdin’s ewes, and the hollow north of here has the cough too. I have been sending herbs. If you go in with a sword, you will be killing sick men. Take this bundle in under a white rag, and talk to him.”',
  prog:'“Take the fever-herbs to Kirpin Shear in the hollow north of Avin. Go in under a white rag, and they will let you talk.”',
  end:'',choice:{ask:'Kirpin Shear takes the bundle and smells it. “Ramuna’s herbs. She always was soft-hearted.” He coughs into his fist for a long time. “So what are you, stranger? Kerdin’s knife, or Ramuna’s kindness? Say it plain.”',opts:[
  {k:'fold',tag:'Persuade',t:'Bring your people down to Avin. I will make Kerdin open the winter fold.',end:'Kirpin looks at you for a long while. “If you can make Kerdin open that gate, I will walk through it. If you cannot, we will be here, coughing.”',set:{r1:'fold'},next:'cs1_b',sum:'You promised Kirpin Shear that Kerdin would open the winter fold.'},
  {k:'exile',t:'Take the herbs and go. Leave Kerdin’s ewes in the hollow, and leave Javarin.',end:'“Leave Javarin.” Kirpin laughs until he coughs. “There is nothing left for us here anyway. Tell Ramuna thank you. Tell Kerdin nothing.” By evening the hollow is empty but for the ewes.',set:{r1:'exile'},calm:{fleecehollow:'empty'},coin:15,chron:'Sent Kirpin Shear and his people out of Javarin.',sum:'You sent Kirpin Shear and his people out of Javarin. The hollow stands empty.'},
  {k:'blood',tag:'Draw steel',t:'Kerdin pays for every one of you. No more talk.',end:'Kirpin drops the herbs in the mud. “Then come and earn it,” he says, and shouts for his people.',set:{r1:'blood'},rise:'fleecehollow',next:'cs1_c',xpm:.5,sum:'You drew steel on the sick men of the Black Fold.'}]}},
 cs1_b:{n:'The Winter Fold',giver:'shheal',reg:1,lv:5,type:'talk',to:'maddock',parley:'fleecehollow',auto:1,cs:'r1',xp:XP(5,.3),coin:0,
  offer:'',prog:'“Kirpin Shear’s people wait in the hollow. Speak with Kerdin at Avin about opening the winter fold.”',end:'',
  choice:{ask:'“Kirpin Shear? In my fold?” Kerdin goes red to the ears. “He has been stealing my ewes these three years. Why in the world would I open my gate to that thief?”',opts:[
  {k:'glad',tag:'Persuade',t:'Your fold stood half empty the winter his wife died. Open it now, and you get your ewes back and a shepherd who knows the high flock.',end:'Kerdin is quiet a long time. “Half empty,” he says at last. “It was. I have thought about that winter more than I would tell you.” He takes his crook from the wall. “Tell Kirpin to bring the ewes down himself.”',set:{r1m:'glad'},calm:{fleecehollow:'fold'},coin:25,chron:'Made peace between Kerdin and Kirpin Shear. The hollow became the Fleecers’ Fold.',sum:'Kerdin opened the winter fold of his own will. The hollow is the Fleecers’ Fold now.'},
  {k:'paid',tag:'Pay 30 pennies',cost:30,t:'Here are thirty pennies for the winter’s hay. Open the fold.',end:'Kerdin weighs the purse in his hand and puts it away. “For hay,” he says. “Mind, it is for the hay.” He does not look at you again.',set:{r1m:'paid'},calm:{fleecehollow:'fold'},coin:0,rep:['march',1],chron:'Paid Kerdin to open the winter fold to Kirpin Shear’s people.',sum:'You paid Kerdin to open the winter fold. The hollow is the Fleecers’ Fold now.'},
  {k:'sore',tag:'Threaten',t:'Open it, or the Mayor hears who shut it the winter Kirpin’s wife died.',end:'“You would not.” He looks at you and sees that you would. “Open it, then. Open the gate to every thief in Javarin.” He spits in the straw. “And do not come looking for work at Avin again.”',set:{r1m:'sore'},calm:{fleecehollow:'fold'},coin:0,norep:1,chron:'Made Kerdin open the winter fold by threatening him.',sum:'You threatened Kerdin into opening the winter fold. The hollow is the Fleecers’ Fold, and Kerdin wants nothing more to do with you.'}]}},
 cs1_c:{n:'Sick Men’s Blood',giver:'maddock',reg:1,lv:5,type:'clear',site:'fleecehollow',auto:1,cs:'r1',xp:XP(5,.25),coin:30,
  offer:'',prog:'“Finish what you started at the Black Fold, then come to me at Avin.”',
  end:'Kerdin counts the ewes as they come down off the downs, and counts coins into your hand. “Ramuna will not speak to me,” he says. “She has packed her herbs for Baltamur. Well. She always was soft.”',
  after:()=>{chSet('r1h','left');chron('Ramuna Tansy left Avin for Baltamur.');S.chl=S.chl||[];S.chl.push({s:'r1',t:'Ramuna Tansy left Avin for Baltamur rather than stay where sick men were killed.',d:dateStr()})}},
 cs1_f:{n:'Shearing Day',giver:'wat',reg:1,lv:6,type:'deliver',give:'fleece1',to:'hesk',cs:'r1',when:()=>ch('r1')==='fold'&&qDone('cs1_b'),xp:XP(6,.18),coin:18,
  offer:'“We have wool coming off our backs and no shears worth the name. Kardan the Smith in Baltamur makes the best. Take him this, the first fleece off the Fold, and see whether he will trade.”',
  prog:'“Take the Fold’s first fleece to Kardan the Smith in Baltamur.”',
  end:'Kardan turns the fleece over in his black hands. “Fine wool. I will take it for the shears, and the next three as well.” He grins. “Tell your shepherd he has a buyer in Baltamur.”'},
 cs1_x:{n:'Charcoal and Bells',giver:'wat_aw',reg:2,lv:9,type:'deliver',give:'ewebell',to:'maddock',cs:'r1',when:()=>ch('r1')==='exile',xp:XP(9,.15),coin:15,
  offer:'“I burn charcoal for Kirvin now. It is honest work, and filthy. When we left the hollow I took one thing of Kerdin’s: the bell off his old lead ewe. I could not leave it lying in the mud. Take it back to him, and tell him I am sorry about the ewes. Not about the rest.”',
  prog:'“Take the ewe’s bell back to Kerdin at Avin.”',
  end:'Kerdin turns the bell over and rings it once. Somewhere out on the downs a ewe lifts her head. “Sorry about the ewes,” he says. “Not about the rest. That sounds like Kirpin.” He hangs the bell on the gate.'},
 cs1_d:{n:'The Healer’s Road',giver:'ivy',reg:1,lv:6,type:'talk',to:'bryony_al',cs:'r1',when:()=>ch('r1h')==='left',xp:XP(6,.18),coin:0,
  offer:'“Ramuna is in Baltamur, and Avin has no healer. Two of my lambs have the cough, and Pa will not ask her back. He says that she chose. Will you ask her? Please?”',
  prog:'“Find Ramuna Tansy in Baltamur, and ask her to come back to Avin.”',end:'',
  choice:{ask:'Ramuna looks up from her mortar. “Smilga sent you? You. Of all the people in Javarin.” She goes on grinding. “Say what you came to say.”',opts:[
  {k:'pay',tag:'Pay 40 pennies',cost:40,t:'For herbs. For the next sick man, whoever he is. Come home, Ramuna.',end:'She takes the money as if it burns her. “For herbs,” she says. “Not for you.” But by the end of the week she is back at Avin, and Smilga’s lambs are coughing less.',set:{r1h:'back'},chron:'Brought Ramuna Tansy home to Avin.',sum:'Ramuna Tansy went home to Avin, for the lambs’ sake and not for yours.'},
  {k:'plead',tag:'Persuade',if:()=>repLv('march')>=1,t:'Avin has no healer. Smilga’s lambs will die of the very cough you came here to forget.',end:'Ramuna stops grinding. “Smilga’s lambs.” She closes her eyes. “All right. I will go back. Not for Kerdin, and not for you.” She packs her herbs that evening.',set:{r1h:'back'},chron:'Brought Ramuna Tansy home to Avin.',sum:'Ramuna Tansy went home to Avin for Smilga’s lambs.'},
  {k:'stay',t:'Stay, then. Baltamur has healers enough.',end:'“It does,” says Ramuna, and goes back to her grinding. She does not look up again.',set:{r1h:'stay'},sum:'Ramuna Tansy stayed in Baltamur. Avin has no healer.'}]}},
/* ===== II. The Deserter (the Mirkwold) ===== */
 cs2_a:{n:'The Woodshed',giver:'tamsin',reg:2,lv:11,type:'talk',to:'sefa',cs:'r2',xp:XP(11,.22),coin:0,
  offer:'“Please don’t tell Pa. There’s a lady in our woodshed. She has a red cloak and a hurt leg, and she says she ran away from the Grey Hide because they told her to burn our barns. She’s nice. She told me a story about the sea. Will you talk to her? Don’t bring the reeve.”',
  prog:'“Speak with the woman hiding in the woodshed at Karklin.”',end:'',
  choice:{ask:'“The child trusts you, so I will.” The woman in the red cloak keeps her hand near her knife. “I am called Begla. Two nights ago Toll-captain Ishkal told us to burn Karklin’s barns before the harvest was in, and I walked away instead. If the Tollmen find me, they hang me. If your reeve finds me, he hangs me. I know every post that they keep, and every hour that they change the watch.”',opts:[
  {k:'reeve',tag:'Persuade',t:'Then that is your way out. Tell the reeve what you know, and I will speak for you.',end:'Begla closes her eyes. “A reeve who hangs Tollmen on sight. All right. I have no better roads.”',set:{r2:'reeve'},next:'cs2_b',sum:'You promised Begla you would speak for her to Reeve Domant.'},
  {k:'elves',t:'Go south to Lakstin. The Lady of the Glade takes in strays. I will go ahead and ask her.',end:'“The Elves.” Begla almost smiles. “My mother told me they eat children. I suppose I will find out.”',set:{r2:'elves'},next:'cs2_e',sum:'You sent Begla south to ask the Aidari of Lakstin for shelter.'},
  {k:'ishar',tag:'Sell her',t:'Ishkal pays for deserters, I expect. More than the reeve would.',end:'Begla’s face does not change. “Yes,” she says. “She does.” She does not try to run. Her leg would not carry her far.',set:{r2:'ishar'},next:'cs2_i',sum:'You chose to sell Begla back to Toll-captain Ishkal.'}]}},
 cs2_b:{n:'The Reeve’s Justice',giver:'tamsin',reg:2,lv:11,type:'talk',to:'hadrian',auto:1,cs:'r2',xp:XP(11,.2),coin:0,
  offer:'',prog:'“Speak with Reeve Domant in Brastav about Begla.”',end:'',
  choice:{ask:'“One of Ishkal’s rangers in Karklin, and you want me to listen to her?” The reeve’s pen stops. “I have hanged six of her kind this year. Give me a reason not to make it seven.”',opts:[
  {k:'pardon',tag:'Persuade',t:'She walked away rather than burn Karklin. Pardon her, and she gives you every post and hour the Grey Hide keeps.',end:'Domant taps the pen against his teeth. “Every post and every hour.” He writes something short. “A pardon. If her rota is false, I hang you both.”',set:{r2s:'pardon'},next:'cs2_c',chron:'Won Begla the deserter a pardon from Reeve Domant.',sum:'Reeve Domant pardoned Begla for the Grey Hide’s watch-rota. She rides with the ford riders now.'},
  {k:'hang',t:'She took their white money. Do as the law says.',end:'“The law says rope.” Domant rings for his sergeant. “We will have her rota first, of course. A hanging can wait an hour.”',set:{r2s:'hanged'},next:'cs2_c',chron:'Gave Begla the deserter to the reeve’s rope.',sum:'You let Reeve Domant hang Begla, after taking what she knew.'}]}},
 cs2_c:{n:'Every Post and Every Hour',giver:'hadrian',reg:2,lv:12,type:'clear',site:'redhide',auto:1,cs:'r2',xp:XP(12,.3),coin:40,
  offer:'',prog:'“With Begla’s rota, strike the Grey Hide while its watch changes, then report to Reeve Domant in Brastav.”',
  end:'Domant reads your report twice. “The Grey Hide is ash. Good.” He signs an order without looking up. “The ford riders will see to it that nobody camps there again.”',
  after:()=>siteCalm('redhide','burnt')},
 cs2_e:{n:'South to the Glade',giver:'tamsin',reg:2,lv:11,type:'talk',to:'ilyria',auto:1,cs:'r2',xp:XP(11,.2),coin:0,
  offer:'',prog:'“Ask Lady Lakstina at Lakstin, south of Brastav, to give Begla shelter.”',end:'',
  choice:{ask:'“A ranger of the Tollmen, asking shelter of the glade.” Lady Lakstina considers you with her grey eyes. “We have no love for the Grey Hide. But a deserter brings her hunters behind her. What will you give the glade for this?”',opts:[
  {k:'word',tag:'Persuade',t:'My word that she keeps your peace. And my sword, when her hunters come.',end:'“Your word, then, and your sword.” Lakstina inclines her head. “She may come. Strazdin will meet her at the edge of the trees.”',set:{r2e:'sworn'},chron:'Found Begla the deserter a place among the Aidari of Lakstin.',sum:'Lady Lakstina took Begla in on your word, and your sword.'},
  {k:'gift',tag:'Give 60 pennies',cost:60,t:'Sixty pennies for her keep, until she can earn her own.',end:'Lakstina lets the purse lie on the table between you. “The Glade does not sell its shelter,” she says. “But I will keep this for her.”',set:{r2e:'paid'},chron:'Found Begla the deserter a place among the Aidari of Lakstin.',sum:'Lady Lakstina took Begla in, and kept your silver for her.'}]}},
 cs2_h:{n:'Hunters in Red',giver:'sefa_eg',reg:2,lv:12,type:'slay',foe:'vashti',cs:'r2',when:()=>ch('r2')==='elves'&&qDone('cs2_e'),xp:XP(12,.25),coin:35,item:'w:elfblade',
  offer:'“Ishkal has sent hunters after me. Their captain is Raudila Redhand, who taught me to shoot. They wait on the road north of the Glade for me to come out. I would rather not come out. You gave your word to the Lady. Will you keep it?”',
  prog:'“Raudila Redhand and her hunters wait on the road north of Lakstin. Deal with them, then come back to Begla.”',
  end:'Begla takes Raudila’s red cloak-pin and drops it in the stream. “She taught me to shoot,” she says. “That is all I will remember about her.”'},
 cs2_i:{n:'The Price of a Deserter',giver:'ishar_p',reg:2,lv:11,type:'talk',to:'ishar_p',parley:'redhide',auto:1,cs:'r2',xp:XP(11,.2),coin:90,
  offer:'',prog:'“Take word to Toll-captain Ishkal at the Grey Hide, north of Brastav, that you have her deserter.”',
  end:'Ishkal counts out the silver without a word, and two of her rangers walk past you towards Karklin. “She will be dealt with,” says Ishkal. “And the barns, of course. Orders are orders.”',
  after:()=>{chSet('r2s','sold');S.chl=S.chl||[];S.chl.push({s:'r2',t:'Ishkal paid you for Begla. Her rangers took Begla from the woodshed.',d:dateStr()})}},
 cs2_r:{n:'Barns Burning',giver:'wynn',reg:2,lv:12,type:'slay',foe:'orren',cs:'r2',when:()=>ch('r2s')==='sold',xp:XP(12,.22),coin:30,
  offer:'“The Grey Hide came last night with torches. Two barns gone, and they will be back for the rest. Folk say a traveller sold them a girl for silver. I don’t suppose you know anything about that.”',
  prog:'“Torch-captain Deglin and his raiders are by the barns of Karklin. Stop them, then go to Kirvin.”',
  end:'Kirvin leans on his axe and looks at what is left of the barns. “We will build them again,” he says. “We always do.” Behind him, Little Uga will not look at you.'},
/* ===== III. Flintnose’s Bargain (the Stonereach) ===== */
 cs3_a:{n:'The Arrowhead Trade',giver:'garra',reg:3,lv:16,type:'leader',site:'flintcamp',cs:'r3',xp:XP(16,.35),coin:30,
  offer:'“Ozin wants Knappers’ Camp burned to the ground, and I can’t say I blame him. But those vagils knap the finest arrowheads in the fells, and Gelzin at Kujar says he would sooner buy from vagils than bury dwarves. Go to the camp south-west of here. Beat Titnag until he is ready to talk; vagils respect nothing else. Then decide what he is worth.”',
  prog:'“Beat Titnag at Knappers’ Camp until he gives in, and decide what to do with him. Then come back to me.”',end:'',
  yield:{ask:'“Enough! Enough! Titnag knows when he is beaten.” The vagil throws his knife in the dirt. “Titnag makes the sharp stones. Big-folk want sharp stones? Titnag sells. Big-folk want Titnag dead? Then no more sharp stones, ever.”',opts:[
  {k:'trade',deed:'spare',tag:'Spare',t:'You will trade with Kujar, and you will leave Ozin’s goats alone. Swear it on your knife.',end:'“A vagil market in my fells.” Audra rubs her eyes. “Gelzin will be pleased. Ozin will not. I am going to need a stronger ale.”',set:{r3:'trade'},calm:{flintcamp:'market'},chron:'Spared Titnag and made Knappers’ Camp a vagil market.',sum:'You spared Titnag, and Knappers’ Camp became a vagil market selling arrowheads to Kujar.'},
  {k:'exile',deed:'spare',tag:'Spare',t:'Take your people over the mountains. If I see you in the fells again, I will not stop.',end:'“Gone over the mountains, are they?” Audra nods slowly. “Somebody else’s vagils now. That suits me.”',set:{r3:'exile'},calm:{flintcamp:'empty'},chron:'Sent Titnag and his vagils over the mountains.',sum:'You sent Titnag and his vagils over the mountains. Knappers’ Camp stands empty.'},
  {k:'kill',deed:'kill',t:'Ozin’s goats were worth more than your stones.',end:'“Dead, then.” Audra sighs. “Ozin will buy you a drink. Gelzin will not.”',set:{r3:'kill'},sum:'You killed Titnag.'}]}},
 cs3_t:{n:'Missing Goats',giver:'corin',reg:3,lv:17,type:'talk',to:'flintnose',cs:'r3',when:()=>ch('r3')==='trade'&&qDone('cs3_a'),xp:XP(17,.18),coin:0,
  offer:'“Eleven goats gone off the high pasture in three nights, and a vagil market an hour’s walk away. You made that market. You go and ask your friend where my goats are.”',
  prog:'“Ask Titnag at the Flint Market about Ozin’s missing goats.”',end:'',
  choice:{ask:'“Goats? Titnag has sharp stones, not goats!” The vagil hops from foot to foot. “Vagils smelled Vilkar on the high pasture. Big Vilkar. Kennel Vilkar, with an old grey mother. Titnag swears it on his knife.”',opts:[
  {k:'trust',t:'I believe you. Show me where you smelled them.',end:'Titnag grins with every one of his teeth. “Big-folk is clever. Vilkar come up on the high pasture at night, south of the village. Titnag would not go there.”',set:{r3b:'trust'},next:'cs3_w',sum:'You believed Titnag about the goats, and went after the Vilkar.'},
  {k:'break',tag:'Draw steel',t:'Goats do not vanish. Your truce is over.',end:'Titnag stares at you, then screams for his people. The market is a war-camp again before you can blink.',set:{r3b:'break'},uncalm:['flintcamp'],rise:'flintcamp',next:'cs3_r',sum:'You broke the truce with the Flint Market over Ozin’s goats.'}]}},
 cs3_w:{n:'Vilkar-sign on the Pasture',giver:'corin',reg:3,lv:17,type:'slay',foe:'grizzle',auto:1,cs:'r3',xp:XP(17,.25),coin:30,
  offer:'',prog:'“Find the old Vilkar-mother on the high pasture south of Skaldun, kill her, and show Ozin.”',
  end:'Ozin looks at the Vilkar’s ear you lay on his table, and then at you. “Vilkar,” he says. “Well. The vagil was right.” He does not sound happy about it, but he pays.'},
 cs3_r:{n:'The War-camp Again',giver:'corin',reg:3,lv:17,type:'clear',site:'flintcamp',auto:1,cs:'r3',xp:XP(17,.22),coin:30,
  offer:'',prog:'“Clear Knappers’ Camp, then go to Ozin in Skaldun.”',
  end:'Ozin nods. “Better,” he says. He does not ask about the goats again, and the goats do not come back.'},
 cs3_k:{n:'Arrows for Kujar',giver:'thrain',reg:3,lv:17,type:'gather',site:'flintcamp',prop:'stores',what:'flintsack',label:'Take a sack of flint',n_:3,cs:'r3',when:()=>ch('r3')==='kill'&&qDone('cs3_a'),xp:XP(17,.2),coin:25,
  offer:'“You killed the only vagil in the fells who could knap a decent arrowhead. Now my lads shoot nails. The flint is still in his camp. Bring me three sacks of it, and Kalvis will learn to knap it himself, curse him.”',
  prog:'“Bring three sacks of flint from Knappers’ Camp to Gelzin in Kujar.”',
  end:'Gelzin tips the flint onto the bench. “Kalvis! Here is your new trade.” At the back of the forge, Kalvis swears in the old tongue of the dwarves for a good long while.'},
/* ===== IV. Until Relieved (the Duskmoor) ===== */
 cs4_a:{n:'Until Relieved',giver:'lorcan',reg:4,lv:22,type:'talk',to:'morwen',cs:'r4',xp:XP(22,.22),coin:0,
  offer:'“I have found their orders in the old rolls. <i>Hold the ford until morning. You will be relieved.</i> Nobody ever went. They are still holding it. A writ of relief, sealed by a warden-captain, might let them lay down their arms. Captain Budvila at Ziburin could sign one. Persuading her is another matter.”',
  prog:'“Ask Warden-Captain Budvila at Ziburin for a writ of relief for the Third Watch.”',end:'',
  choice:{ask:'“A writ of relief, for the dead?” Budvila puts down her cup. “The wardens do not bargain with them. We lay them down, and we go on laying them down until they stay down.”',opts:[
  {k:'writ',tag:'Persuade',t:'They kept their oath when nobody kept faith with them. A writ costs you ink.',end:'Budvila is silent for long enough that the lamp gutters. Then she takes a sheet and writes, in a hard, clear hand: <i>The Third Watch is relieved. It is morning. Go home.</i> She seals it. “If this works, I want to know.”',set:{r4:'writ'},next:'cs4_b',sum:'Warden-Captain Budvila signed a writ of relief for the Third Watch.'},
  {k:'bind',t:'Then let Mother Rimta bind them to guard the stones. Dead soldiers make good wardens.',end:'“Rimta’s old binding.” Budvila’s mouth tightens. “She will do it if you ask her. I will not watch.”',set:{r4:'bind'},next:'cs4_y',sum:'You chose to have Mother Rimta bind the Third Watch to guard Sventak.'},
  {k:'burn',t:'You are right. Give me salt and fire, and I will lay them down.',end:'“Salt and fire.” Budvila nods once. “Sergeant Kietan will give you both.”',set:{r4:'burn'},next:'cs4_f',sum:'You took salt and fire to the Third Watch.'}]}},
 cs4_b:{n:'The Writ',giver:'morwen',reg:4,lv:22,type:'talk',to:'morrow_p',parley:'deadlegion',give:'writ4',auto:1,cs:'r4',xp:XP(22,.3),coin:0,item:'w:elfblade',
  offer:'',prog:'“Take the writ of relief to Captain Rytoj at the Third Watch, south-east of Ziburin. Go openly, and the dead will hear you.”',end:'',
  choice:{ask:'The dead captain reads the writ for a long time. “Relieved,” he says. His voice is dust and wind. “We have held this ford for three hundred winters. Who sends this? Is it morning?”',opts:[
  {k:'truth',t:'Warden-captain Budvila of Ziburin. It has been morning for some time. She is sorry.',end:'“Late.” Something like a laugh rattles in Rytoj’s chest. “Late is not never.” He holds out his sword to you, hilt first. Then one by one his soldiers lay down their spears and are gone, until only the spears remain.',set:{r4z:'rest'},calm:{deadlegion:'rest'},chron:'Brought the Third Watch of the Ford its writ of relief. The dead went home.',sum:'The Third Watch laid down its arms and went home. Rytoj gave you his sword.'},
  {k:'lie',tag:'Lie',t:'The king you served. He sends his thanks.',end:'“The king remembered.” Rytoj stands straighter than a dead man should, and gives you his sword. “Then we go gladly.” His soldiers lay down their spears and are gone, and you are left with a lie and a quiet ford.',set:{r4z:'rest'},calm:{deadlegion:'rest'},chron:'Told the Third Watch of the Ford that its king had relieved it. The dead went home.',sum:'You told the Third Watch its king had relieved it. They went home, and Rytoj gave you his sword.'}]}},
 cs4_n:{n:'Names on the Stones',giver:'lorcan',reg:4,lv:23,type:'deliver',give:'rolls4',to:'edda',cs:'r4',when:()=>calmOf('deadlegion')==='rest',xp:XP(23,.15),coin:20,
  offer:'“They have gone, and I would have their names stay. Here is the roll: three hundred and four of them. Take it to Duoba at Ziburin. She cuts the barrow-stones, and she owes me a favour.”',
  prog:'“Take the roll of the Third Watch of the Ford to Duoba the gravedigger at Ziburin.”',
  end:'Duoba runs her thumb down the roll. “Three hundred and four names,” she says. “I will carve them small.”'},
 cs4_y:{n:'Rimta’s Lamp',giver:'morwen',reg:4,lv:22,type:'talk',to:'ysmay',auto:1,cs:'r4',xp:XP(22,.15),coin:0,
  offer:'',prog:'“Ask Mother Rimta at Sventak for the binding.”',
  end:'Rimta takes down a lamp of old green glass and fills it from a jar she keeps apart. “A binding is a cruelty that keeps the living safe,” she says. “Carry it lit into their camp. Say what they will guard. They will hear it.”',
  after:()=>{qStart(QUESTS.cs4_z);render();save()}},
 cs4_z:{n:'Bound to the Stones',giver:'ysmay',reg:4,lv:22,type:'talk',to:'morrow_p',parley:'deadlegion',give:'bindlamp',auto:1,cs:'r4',xp:XP(22,.3),coin:30,
  offer:'',prog:'“Carry Rimta’s lamp into the Third Watch’s camp and bind them to Sventak.”',end:'',
  choice:{ask:'Rytoj’s dead eyes find the green lamp. “I know that light,” he says. “That is a binding. Three hundred winters at the ford, and now you come with a chain.” He does not raise his sword. “Well? Say it.”',opts:[
  {k:'bind',t:'Your company guards Sventak now. You will keep the dead off the living, as you kept the ford.',end:'The lamp flares green-white. Rytoj’s soldiers turn as one and march north, toward the stones, and do not look back. Rytoj goes last. “Three hundred years,” he says. “And now for ever.”',set:{r4z:'bound'},calm:{deadlegion:'empty'},chron:'Bound the Third Watch of the Ford to guard Sventak.',sum:'You bound the Third Watch to guard Sventak. They stand at the stones now, and Rytoj with them.'},
  {k:'free',t:'No. Go home, captain. You are relieved.',end:'You blow out the lamp. Rytoj looks at you a long time. “Relieved,” he says, “by a stranger with a lamp.” His soldiers lay down their spears and are gone. Rimta will not thank you for her lamp.',set:{r4z:'rest'},calm:{deadlegion:'rest'},chron:'Let the Third Watch of the Ford go home instead of binding it.',sum:'You could not do it. You let the Third Watch go home instead of binding it.'}]}},
 cs4_g:{n:'The Captain at the Stones',giver:'morrow_hs',reg:4,lv:24,type:'talk',to:'ysmay',cs:'r4',when:()=>ch('r4z')==='bound',xp:XP(24,.2),coin:0,
  offer:'“We keep the stones, as you said we would. The dead do not pass.” Rytoj’s voice is quieter than it was. “I ask one thing. Ask Rimta to let me go. Only me. The others are content, or say they are.”',
  prog:'“Ask Mother Rimta to release Captain Rytoj from the binding.”',end:'',
  choice:{ask:'Rimta hears you out with her hands folded. “If I loose one, I loose them all,” she says. “That is how a binding is made. The stones go back to having one old woman and a lamp. Choose.”',opts:[
  {k:'free',t:'Loose them all. They have done enough.',end:'Rimta pours the green oil out on the ground. At the edge of the stones, three hundred and four soldiers lay down their spears, and are gone. “There,” she says. “Now I will need more lamp-oil.”',set:{r4z:'rest'},calm:{deadlegion:'rest'},chron:'Asked Mother Rimta to release the Third Watch of the Ford, and she did.',sum:'You had the binding lifted. The Third Watch went home at last, and Sventak has its old woman and its lamp again.'},
  {k:'keep',t:'Then they stay. The living need them more.',end:'Rimta nods. “That is the answer I would have given,” she says. “I do not like it any better from you.” Out at the stones, Rytoj does not turn round.',set:{r4z:'bound',r4g:'kept'},sum:'You left the Third Watch bound to the stones. Rytoj did not ask again.'}]}},
 cs4_f:{n:'Salt and Fire',giver:'hask',reg:4,lv:22,type:'clear',site:'deadlegion',auto:1,cs:'r4',xp:XP(22,.3),coin:35,
  offer:'',prog:'“Burn the Third Watch with Kietan’s salt and fire, then go back to Sergeant Kietan at Ziburin.”',
  end:'Kietan nods. “Salt in their mouths and fire in their bones. They will be back, mind. They always are.” He is right. By the next evening they are changing the watch again.'},
 cs4_s:{n:'They Always Come Back',giver:'lorcan',reg:4,lv:24,type:'talk',to:'morwen',cs:'r4',when:()=>ch('r4')==='burn'&&qDone('cs4_f')&&!ch('r4z'),xp:XP(24,.15),coin:0,
  offer:'“You burned them. They are back at the ford, as Kietan said they would be. Will you go to Captain Budvila once more? She has heard what happened. She may have changed her mind about the writ.”',
  prog:'“Ask Warden-Captain Budvila at Ziburin for the writ of relief after all.”',
  end:'Budvila has the writ ready, sealed, on the corner of her table. “I was wrong,” she says. “Do not make me say it twice.”',
  after:()=>{chSet('r4','writ');qStart(QUESTS.cs4_b);render();save()}},
/* ===== V. Ulka’s Son (the Rimefells) ===== */
 cs5_a:{n:'The Ice-house',giver:'hald',reg:5,lv:28,type:'talk',to:'urzhak',cs:'r5',xp:XP(28,.2),coin:0,
  offer:'“Rogin caught himself a frost Alkar pup on the sled road and chained him in the ice-house. Means to trade him back to his mother for the sleds she took. His mother is Baltnaga. You do not trade with Baltnaga. You kill her, or you make her a promise and keep it. Go and hear what the pup has to say before Rogin does something clever.”',
  prog:'“Speak with the frost Alkar prisoner in Krosnin’s ice-house.”',end:'',
  choice:{ask:'“My mother will burn this place for me,” says the young Alkar, rattling his chain. “Or she will make peace for me. She has not decided. Neither have you, small-face. Which do you want?”',opts:[
  {k:'free',t:'Peace. I will take you back to her myself.',end:'Alkuz looks at you for a long time. “Then you will need Rogin’s key,” he says. “He wears it round his neck, and he likes it there.”',set:{r5:'free'},next:'cs5_b',sum:'You promised Alkuz you would take him back to his mother.'},
  {k:'keep',t:'You are worth more to Rogin than to me. Sit tight.',end:'“Then tell my mother where I am,” says Alkuz, and turns his face to the wall.',set:{r5:'keep'},next:'cs5_k',sum:'You left Alkuz in Rogin’s ice-house.'},
  {k:'trap',tag:'Lie',t:'Tell your mother to come for you alone, to the Ice-stair. I will bring you there.',end:'Alkuz grins. “Alone? She will come alone if I ask. She trusts me.” He does not see your face.',set:{r5:'trap'},next:'cs5_t',sum:'You used Alkuz to draw his mother into a trap.'}]}},
 cs5_b:{n:'Rogin’s Key',giver:'hald',reg:5,lv:28,type:'talk',to:'ketil',auto:1,cs:'r5',xp:XP(28,.15),coin:0,
  offer:'',prog:'“Get the key to the ice-house from Rogin Sledger.”',end:'',
  choice:{ask:'“The key? To my Alkar?” Rogin laughs, then stops laughing. “She took four sleds and two dogs, that Baltnaga. The pup is all I have to trade. Why would I give him to you?”',opts:[
  {k:'agreed',tag:'Persuade',t:'Because Baltnaga gives back your sleds if her son comes home whole, and burns Krosnin if he does not.',end:'Rogin rubs his beard. “Four sleds,” he says. “And the dogs. Tell her the dogs.” He pulls the key over his head.',set:{r5k:'agreed'},next:'cs5_m'},
  {k:'paid',tag:'Pay 120 pennies',cost:120,t:'Then I will buy him. A hundred and twenty pennies, for four sleds.',end:'Rogin counts the coins twice. “Done. And if she brings the sleds back anyway, I keep both.”',set:{r5k:'paid'},next:'cs5_m'},
  {k:'stolen',tag:'Burglar',if:()=>S.call==='burglar',t:'(Lift the key from his neck while he talks.)',end:'Rogin is still telling you about the dogs when the key leaves his neck. He will notice tonight. By then the ice-house will be empty.',set:{r5k:'stolen'},next:'cs5_m',sum:'You stole Rogin’s key while he talked.'}]}},
 cs5_m:{n:'The Ice-stair',giver:'hald',reg:5,lv:28,type:'talk',to:'ulka_p',auto:1,cs:'r5',xp:XP(28,.35),coin:0,
  offer:'',prog:'“Bring Alkuz to the Ice-stair, north of Krosnin, where Baltnaga waits.”',end:'',
  choice:{ask:'A frost Alkar as tall as a door, with a white bear’s claw on a thong at her throat. She pulls her son to her side and looks you over. “So. The small-face keeps promises.” Her voice is like ice breaking. “Shalnak marches on Siltver at the next dark of the moon. He wants Baltnag with him. What do you want from Baltnaga?”',opts:[
  {k:'truce',tag:'Persuade',t:'Stay out of Shalnak’s war. Give Rogin back his sleds. And trade, instead of raiding.',end:'“Trade.” Baltnaga tastes the word. “Furs for salt. Meat for iron. Baltnaga can do this.” She drops a bear’s claw on a thong into your hand. “Show this at Baltnag, and they will not shoot.”',set:{r5m:'truce',r5u:'freed'},calm:{whiteclaw:'truce'},chron:'Made a truce with Baltnaga.',sum:'Baltnaga kept out of Shalnak’s war. Baltnag Tower is at truce, and trades furs now.'},
  {k:'warn',t:'Just tell me where Shalnak will strike. That is all I need from you.',end:'“At the well, in the dark of the moon, from the west.” Baltnaga turns her back on you. “Baltnaga owes you nothing more.”',set:{r5m:'warn',r5u:'freed'},sum:'Baltnaga told you where Shalnak would strike, and took her son home. Baltnag owes you nothing.'}]}},
 cs5_h:{n:'The Dark of the Moon',giver:'eyvind',reg:5,lv:29,type:'slay',foe:'gorm',cs:'r5',when:()=>!!ch('r5m'),xp:XP(29,.28),coin:50,item:'w:elfblade',
  offer:'“You say Shalnak’s war-band comes in the dark of the moon, from the west. Tonight is the dark of the moon. His war-leader is Stingak, and he will come at the well first. Stand with us.”',
  prog:'“Stingak’s war-band comes at Siltver from the west. Stop it, then speak with Sulin.”',
  end:'Sulin counts his people twice, and gets the same number both times. “We would have lost the well,” he says. “Whoever warned you, thank them for us.”'},
 cs5_k:{n:'Baltnag’s Answer',giver:'ketil',reg:5,lv:29,type:'slay',foe:'ulka_r',auto:1,cs:'r5',xp:XP(29,.3),coin:45,
  offer:'',prog:'“Baltnaga has come for her son. Meet her at the north edge of Krosnin.”',end:'',
  yield:{ask:'Baltnaga goes down on one knee in the snow, bleeding from a dozen places. “Kill me, then, small-face,” she says. “Or give me my son.”',opts:[
  {k:'kill',deed:'kill',t:'Your son stays. So do you.',end:'Rogin looks at Baltnaga’s claw necklace on his table. “Her people will want revenge,” he says. “Well. They wanted it before.”',set:{r5u:'kept'},chron:'Killed Baltnaga at Krosnin’s edge.',sum:'You killed Baltnaga when she came for her son. Alkuz is still in the ice-house.'},
  {k:'give',deed:'spare',t:'Take him and go. Do not come back to Krosnin.',end:'“You gave her the pup?” Rogin throws up his hands. “My sleds! My dogs!” But that night, four sleds come back down the north road with nobody driving them.',set:{r5u:'freed'},calm:{whiteclaw:'empty'},chron:'Gave Baltnaga her son, and the frost Alkar left Baltnag Tower.',sum:'You gave Baltnaga her son. The frost Alkar left Baltnag Tower, and Rogin’s sleds came home.'}]}},
 cs5_t:{n:'Alone at the Ice-stair',giver:'ketil',reg:5,lv:28,type:'slay',foe:'ulka_t',auto:1,cs:'r5',xp:XP(28,.35),coin:80,
  offer:'',prog:'“Baltnaga comes to the Ice-stair, north of Krosnin, for her son. Be there first. Then go to Rogin.”',
  end:'Rogin gives you half of what Baltnaga’s claw is worth to the dwarves, and keeps the pup to sell to somebody else. Old Saltin will not drink with you after this.',
  after:()=>{chSet('r5u','gone');chron('Killed Baltnaga at the Ice-stair, in a trap baited with her son.');S.chl=S.chl||[];S.chl.push({s:'r5',t:'You killed Baltnaga at the Ice-stair. Rogin sold Alkuz on, and Old Saltin will have nothing more to do with you.',d:dateStr()})}},
/* ===== VI. The Drowned Captain (the Sallowmire) ===== */
 cs6_a:{n:'A Lamp for the Captain',giver:'goodie',reg:6,lv:34,type:'talk',to:'pike_p',parley:'drownedcamp',give:'lamp6',cs:'r6',xp:XP(34,.25),coin:0,
  offer:'“They say that Captain Lydek still wears a captain’s sash under the weed. That is my name. My Butvil was a captain. He led his company on to that island on the night that the water came up. Take him my lamp. He made it for me the year that we were wed. If it is him, he will know it. Ask him to come home.”',
  prog:'“Take Goody Lydeka’s lamp to Captain Lydek at the Crew Below, south-west of Poliar. Carry it lit, and the drowned will let you pass.”',end:'',
  choice:{ask:'The thing in the water holds the lamp very close to what is left of its face. “Mara’s lamp.” The voice bubbles. “I made this.” A long silence. “Tell her that I cannot come out of the water. The bog holds us. Tell her to come to me instead. It is cold, but we would be together.”',opts:[
  {k:'truth',t:'I will tell her what you said, and let her choose.',end:'The Captain lets go of the lamp. “Tell her,” he says, and sinks.',set:{r6:'truth'},next:'cs6_b',sum:'You promised Captain Lydek you would tell Goody Lydeka what he said.'},
  {k:'lie',tag:'Lie',t:'I will tell her you are at peace, and that she should not wait.',end:'The Captain is quiet. Then: “Yes. Tell her that.” He keeps the lamp.',set:{r6:'lie'},next:'cs6_l',sum:'You chose to tell Goody Lydeka that her husband was at peace.'},
  {k:'bell',t:'There is another way. Brother Zemin says the temple’s bell holds the drowned here.',end:'“The bell.” The weed-hung head turns towards the west, where the temple lies under the water. “Rung backwards, it lets us sleep. Rung forwards, it makes us rise. The priest rang it forwards.”',set:{r6:'bell'},next:'cs6_r',sum:'You went after the drowned temple’s bell, to let the Captain sleep.'}]}},
 cs6_b:{n:'Mara’s Choice',giver:'goodie',reg:6,lv:34,type:'talk',to:'goodie',auto:1,cs:'r6',xp:XP(34,.2),coin:0,
  offer:'',prog:'“Tell Goody Lydeka in Poliar what Captain Lydek said.”',end:'',
  choice:{ask:'Goody listens without a word. When you have finished, she takes her shawl from the hook. “Then I will go to him,” she says. “Thirty years I have lit lamps for a man who could not see them.”',opts:[
  {k:'went',t:'(Let her go.)',end:'She kisses your cheek, which you did not expect, and walks out along the plank-road with no lamp at all. In the morning the fog lies thinner over the Crew Below, and nobody lights the lamps of Poliar.',set:{r6:'went'},calm:{drownedcamp:'rest'},chron:'Goody Lydeka walked into the mire to her drowned husband.',sum:'Goody Lydeka went into the mire to her husband. The Crew Below is quiet, and Poliar’s lamps are dark.'},
  {k:'stayed',tag:'Persuade',t:'Do not go. He is not your Butvil any more. Butvil would not ask you to drown.',end:'Goody stands with her hand on the door a long time. Then she hangs the shawl back on its hook. “No,” she says. “He would not.” She lights the evening lamps as usual. Her hands shake.',set:{r6:'stayed'},sum:'You stopped Goody Lydeka from walking into the mire. Captain Lydek still haunts his camp.'}]}},
 cs6_l:{n:'What Goody Was Told',giver:'goodie',reg:6,lv:34,type:'talk',to:'goodie',auto:1,cs:'r6',xp:XP(34,.15),coin:20,
  offer:'',prog:'“Tell Goody Lydeka in Poliar that her husband is at peace.”',
  end:'“At peace,” says Goody. “Thirty years I waited to hear that.” She lights the evening lamps anyway. Some habits do not drown.'},
 cs6_r:{n:'The Drowned Bell',giver:'cuthwin',reg:6,lv:35,type:'dfind',dg:'drownedtemple',prop:'bell',what:'drownbell',label:'Take the drowned bell',n_:1,cs:'r6',when:()=>['lie','stayed'].includes(ch('r6')),xp:XP(35,.3),coin:30,
  offer:'“They come back up because of our bell. It was rung on the night that the town went down, to call everybody home, and nobody has ever told them that they can stop coming. It hangs in Zemir’s House, under the water west of Poliar. Bring it to me, and we will ring it backwards at their camp. Then the Captain can sleep, and Goody need never know.”',
  prog:'“Find the drowned bell in Zemir’s House, west of Poliar, and bring it to Brother Zemin.”',
  end:'Zemin turns the green bell over in his hands and cleans the clapper with his sleeve. “Backwards,” he says. “Strike it at the rim, from the outside in. I will show you.”',
  after:()=>{qStart(QUESTS.cs6_s);render();save()}},
 cs6_s:{n:'Rung Backwards',giver:'cuthwin',reg:6,lv:35,type:'gather',site:'drownedcamp',prop:'bell',what:'bellrung',label:'Ring the bell backwards',n_:1,auto:1,cs:'r6',xp:XP(35,.3),coin:40,
  offer:'',prog:'“Hang the drowned bell at the Crew Below and ring it backwards. Then go back to Brother Zemin.”',
  end:'“They are sleeping,” says Zemin. “I heard it from here: the bell, and then nothing at all.” Across the plank-road, Goody Lydeka stands at her door with a lamp, looking south-west, and does not know why she is crying.',
  after:()=>{siteCalm('drownedcamp','rest');chSet('r6','rung');chron('Rang the drowned bell backwards. Captain Lydek and his company sleep.');S.chl=S.chl||[];S.chl.push({s:'r6',t:'You rang the drowned bell backwards. The Captain and his company sleep, and Goody Lydeka still lights the lamps.',d:dateStr()})}},
/* ===== VII. Corvin’s Ledger (the Grimweald) ===== */
 cs7_a:{n:'The Dandy’s Offer',giver:'hawthorn',reg:7,lv:40,type:'talk',to:'dandy_p',parley:'thievesmarket',cs:'r7',xp:XP(40,.2),coin:0,
  offer:'“Puoshin wants out. He has offered me Kovas’s ledger, every name that has been bought and sold in this wood, in return for a pardon. I will not set foot in that market. You go. He will let you in if you go openly.”',
  prog:'“Go openly to the Name Market, south-east of here, and collect Kovas’s ledger from Puoshin.”',
  end:'Puoshin pushes a fat black book across the table. “Kovas’s own. Who buys, who sells, who owes. Every name in the wood that is worth hanging.” He smiles. “Page eleven will interest you. Tell your ranger that I am off to see the sea.”',
  after:()=>{gain('ledger7');qStart(QUESTS.cs7_b);render();save()}},
 cs7_b:{n:'Page Eleven',giver:'hawthorn',reg:7,lv:40,type:'talk',to:'hawthorn',auto:1,cs:'r7',xp:XP(40,.3),coin:60,
  offer:'',prog:'“Page eleven, in Kovas’s neat hand: <i>Nykin Threedoors, of Pastog. Sells the house’s stores to the market. Owes forty crowns.</i> Take the ledger to Ranger Gudob at Juodar.”',end:'',
  choice:{ask:'“You have it?” Gudob holds out his hand. Behind him, the door of the lock-up stands open, waiting for whoever the ledger names.',opts:[
  {k:'truth',t:'All of it. Every page.',end:'Gudob reads as far as page eleven and stops. “Nykin Threedoors,” he says quietly. “Milda’s boy.” He closes the ledger. “The law is the law. I will be gentle with him.”',set:{r7:'truth'},calm:{thievesmarket:'empty'},now:()=>lose('ledger7'),chron:'Gave Ranger Gudob the whole of Kovas’s ledger.',sum:'You gave Gudob the whole ledger. The Name Market was broken up, and Nykin Threedoors was taken to the lock-up.'},
  {k:'torn',tag:'Tear out a page',t:'(Tear out page eleven first.) Here. All that matters.',end:'Gudob does not count the pages. “This will break the market,” he says. “Every name in it.” Page eleven sits in your pocket like a coal.',set:{r7:'torn'},calm:{thievesmarket:'empty'},now:()=>lose('ledger7'),chron:'Gave Ranger Gudob Kovas’s ledger, less one page.',sum:'You tore Nykin’s page out before Gudob saw it. The market was broken up, and Nykin is safe, for now.'},
  {k:'keep',tag:'Keep it',t:'I have changed my mind. The ledger stays with me.',end:'Gudob’s hand stays where it is for a moment, then drops. “Then you are no friend of mine,” he says, and turns his back.',set:{r7:'keep'},coin:0,norep:1,next:'cs7_c',sum:'You kept Kovas’s ledger from Ranger Gudob.'}]}},
 cs7_c:{n:'Kovas’s Price',giver:'corvin_p',reg:7,lv:41,type:'talk',to:'corvin_p',parley:'highstone',auto:1,cs:'r7',xp:XP(41,.2),coin:220,
  offer:'',prog:'“Take the ledger to Kovas at Lockstone Fort, in the far north of the wood. Go openly, and he will see you.”',
  end:'Kovas turns the pages with one gloved finger, and pays you in old crowns, heavy and honest. “That will have been Puoshin,” he says. “I shall have a word with him.” By morning Puoshin is floating in the stream, and the market is open as usual.',
  after:()=>{lose('ledger7');chSet('r7c','sold');chron('Sold Kovas’s ledger back to the Lord of Names.');S.chl=S.chl||[];S.chl.push({s:'r7',t:'You sold the ledger back to Kovas. Puoshin was found in the stream, and the market is open as usual.',d:dateStr()})}},
 cs7_t:{n:'Visiting Hours',giver:'marigold',reg:7,lv:41,type:'deliver',give:'basket7',to:'pip_cell',cs:'r7',when:()=>ch('r7')==='truth',xp:XP(41,.15),coin:20,
  offer:'“They have my Nykin in the rangers’ lock-up at Juodar. Gudob says a season, maybe two. Would you take him this? Bread, his good socks, and a letter he will pretend not to read.”',
  prog:'“Take Milda’s basket to Nykin in the lock-up at Juodar.”',
  end:'Nykin eats the bread first and reads the letter twice. “Tell Mum I am sorry,” he says. “Tell her I owed Kovas forty crowns, and I was frightened.” He folds the letter very small. “No. Just tell her I am sorry.”'},
 cs7_p:{n:'Kovas’s Collectors',giver:'pip',reg:7,lv:41,type:'slay',foe:'tam',cs:'r7',when:()=>ch('r7')==='torn',xp:XP(41,.25),coin:40,
  offer:'“The market is broken, and Kovas still wants his forty crowns. His collectors are camped in the trees north of the house. They have told me what happens on the third day. Today is the second day.”',
  prog:'“Smiling Juokin and his collectors wait in the trees north of Pastog. Deal with them, then come back to Nykin.”',
  end:'Nykin watches the collectors’ fire die. “I am going to tell Mum,” he says. “All of it, before somebody else does.” He goes inside, and the shouting starts, and then the crying, and then, much later, the laughing.',
  after:()=>chSet('r7p','told')},
 cs7_s:{n:'Forty Crowns',giver:'marigold',reg:7,lv:41,type:'talk',to:'pip',cs:'r7',when:()=>ch('r7')==='keep'&&qDone('cs7_c'),xp:XP(41,.15),coin:0,
  offer:'“Nykin is not himself. He jumps when the door goes, and the stores keep coming up short, and he will not tell me why. He might tell you. You have a way of finding things out.”',
  prog:'“Find out what is troubling Nykin Threedoors at Pastog.”',end:'',
  choice:{ask:'Nykin will not meet your eye. “Kovas says I still owe him,” he says at last. “Forty crowns, and now a favour too: a parcel to carry, whenever he asks, no questions. You know how it is with Kovas. You sold him that book.”',opts:[
  {k:'pay',tag:'Pay 80 pennies',cost:80,t:'Here. Pay him off, and never deal with him again.',end:'Nykin stares at the coins. “Why would you?” he asks, and then, before you can answer: “Thank you.” He goes up to Lockstone the next morning with your money, and comes back lighter.',set:{r7s:'freed'},sum:'You paid off Nykin’s debt to Kovas.'},
  {k:'tell',tag:'Persuade',t:'Tell your mother. All of it. Kovas only owns you while it is a secret.',end:'Nykin goes very white. Then he goes to find his mother. The shouting goes on a long time.',set:{r7s:'told'},sum:'You talked Nykin into telling his mother about Kovas.'},
  {k:'owned',t:'Then carry his parcels. It is no business of mine.',end:'Nykin nods as if he expected nothing else. After that the stores at Pastog are always a little short.',set:{r7s:'owned'},sum:'You left Nykin in Kovas’s pocket.'}]}},
/* ===== VIII. A White Flag (the Blackreach) ===== */
 cs8_a:{n:'A White Flag',giver:'branwen',reg:8,lv:46,type:'talk',to:'dral_p',parley:'guardcamp',cs:'r8',xp:XP(46,.22),coin:0,
  offer:'“There is a white flag on a spear at the Black Coats’ camp, north of the gate. Captain Drausmin wants to talk. Captain Liuta says that it is a trick. Captain Algard at Zarin says that it is the best chance we have had in a thousand years. Somebody has to walk up to that flag, and it had better be somebody whom they have no reason to know.”',
  prog:'“Walk up to the white flag at the Black Coats’ camp, north of Sargin, and hear what Captain Drausmin has to say.”',end:'',
  choice:{ask:'A grey-haired man in black iron, with a soldier’s tired eyes. “We were told to stand here until she said. My father was told it, and his. She has not said anything for a thousand years, and nobody has been paid since my grandfather’s time. Give my company the wardens’ pardon, and this camp flies your banner tomorrow. Refuse, and we go back to killing you, and you to killing us.” He rubs his face. “Your choice, stranger. I am too tired to make it.”',opts:[
  {k:'pardon',tag:'Persuade',t:'You will have your pardon. I will carry your terms to the captains myself.',end:'Drausmin nods slowly. “Liuta will say no. Algard will say yes. Pick the one who matters.”',set:{r8:'pardon'},next:'cs8_b',sum:'You promised Captain Drausmin the Wardens’ pardon.'},
  {k:'war',tag:'Draw steel',t:'No pardon. You burned Zarin’s first walls. You can burn in turn.',end:'Drausmin sighs and draws his sword. “I told them it would come to this.”',set:{r8:'war'},rise:'guardcamp',next:'cs8_w',xpm:.5,sum:'You refused Captain Drausmin’s offer and fought his company.'},
  {k:'knife',tag:'Lie',t:'You have it. Sleep easy tonight, captain.',end:'Drausmin looks at you a moment too long. Then he nods. “Tonight, then. Mine is the tent with the lamp.”',set:{r8:'knife'},next:'cs8_n',sum:'You lied to Captain Drausmin, and went back for him in the night.'}]}},
 cs8_b:{n:'The Captains',giver:'branwen',reg:8,lv:46,type:'talk',to:'ysolde',parley:'guardcamp',auto:1,cs:'r8',xp:XP(46,.3),coin:0,
  offer:'',prog:'“Take Captain Drausmin’s terms to Warden-captain Liuta at Sargin.”',end:'',
  choice:{ask:'“A pardon for the Black Coats.” Liuta does not raise her voice; she never has to. “They burned Zarin’s first walls. They hanged our scouts from them. And you want me to let them fly our banner?”',opts:[
  {k:'ysolde',tag:'Persuade',t:'Fifty swords that know the queen’s roads, on our side of the wall. Hang them later if they lie.',end:'Liuta looks at the gate-book a long time. Then she signs. “Fifty swords,” she says. “If one of them turns, I will hang all fifty, and I will start with you.”',set:{r8b:'ysolde'},calm:{guardcamp:'watch'},coin:60,chron:'Brought Captain Drausmin’s company over to the Wardens.',sum:'Liuta pardoned Drausmin’s company. The Black Coats’ camp flies the wardens’ banner now, as Drausmin’s Watch.'},
  {k:'idris',tag:'Go to Algard',t:'Then Captain Algard will sign it at Zarin, and you can argue with him.',end:'“Algard.” Liuta’s face goes very still. “Yes, he would. Go, then. And do not come back to my gate asking favours.”',set:{r8b:'idris'},calm:{guardcamp:'watch'},norep:1,rep:['wardens',1],chron:'Went over Warden-captain Liuta’s head to win Drausmin’s company its pardon.',sum:'You went over Liuta’s head to Algard. Drausmin’s company changed sides, and Liuta has not forgiven you.'},
  {k:'refuse',t:'You are right. No pardon.',end:'“Good.” Liuta does not smile. “Then we finish it.”',set:{r8:'war'},next:'cs8_w',sum:'You took Liuta’s side. Drausmin’s company fought to the end.'}]}},
 cs8_w:{n:'No Quarter',giver:'ysolde',reg:8,lv:46,type:'clear',site:'guardcamp',auto:1,cs:'r8',xp:XP(46,.3),coin:60,
  offer:'',prog:'“Clear the Black Coats’ camp, then report to Warden-captain Liuta at Sargin.”',
  end:'Liuta writes Drausmin’s name in the gate-book, under the dead. “He asked for a pardon,” she says. “I will give him that much.”'},
 cs8_n:{n:'The Tent with the Lamp',giver:'ysolde',reg:8,lv:46,type:'slay',foe:'dral_k',parley:'guardcamp',auto:1,cs:'r8',xp:XP(46,.35),coin:90,
  offer:'',prog:'“Go back to the Black Coats’ camp in the night, to the tent with the lamp, and kill Captain Drausmin. Then report to Warden-captain Liuta.”',
  end:'Liuta does not ask how. “The company has scattered,” she says. “Leaderless, they are bandits, not soldiers.” She pays you well. At Zarin, Algard will not say your name.',
  after:()=>{siteCalm('guardcamp','empty');chron('Killed Captain Drausmin in his tent under a white flag.');S.chl=S.chl||[];S.chl.push({s:'r8',t:'You killed Drausmin under his own white flag. His company scattered into the hills, and Algard will not speak to you.',d:dateStr()})}},
 cs8_d:{n:'Bandits in Black',giver:'kit',reg:8,lv:47,type:'kill',k:['blackguard'],n_:6,area:[120,-140],cs:'r8',when:()=>ch('r8')==='knife'&&qDone('cs8_n'),xp:XP(47,.2),coin:40,
  offer:'“Drausmin’s men did not go home when he died. They went into the hills and started robbing our carts. Six of them hit the supply road yesterday. Somebody made bandits of them. Somebody can unmake them.”',
  prog:'“Defeat six of Drausmin’s scattered men in black, in the hills north of Sargin.”',
  end:'Vievers counts the black badges that you bring back. “Six,” he says. “That leaves about forty.” He does not smile.'},
 cs8_f:{n:'The Queen’s Answer',giver:'dral',reg:8,lv:47,type:'slay',foe:'ashmaw',cs:'r8',when:()=>calmOf('guardcamp')==='watch',xp:XP(47,.28),coin:60,item:'w:elfblade',
  offer:'“The queen has sent her answer. It is Ashmaw the Collector, with black Alkar at his back, to take our heads to the throne. They are coming down on the Watch from the north. Stand with us, and the captains at Sargin will know that we meant it.”',
  prog:'“Ashmaw the Collector and his black Alkar come down on Drausmin’s Watch from the north. Stop them, then speak with Captain Drausmin.”',
  end:'Drausmin wipes his sword on the dead Alkar’s cloak. “She will send more,” he says. “Let her. It is the first time in my life that she has sent anything.”'}
};for(const k in Q48){Q48[k].v48=1;Object.assign(QUESTS,{[k]:Q48[k]})}}
for(const k in QUESTS){const q=QUESTS[k];q.id=k;q.cnt=q.n_||1;q.min=q.min||Math.max(1,q.lv-2)}
/* Pacing. Each Epic book carries half the experience between its first and last level; a region's side quests together carry half of its levels,
   so doing about half of them gives a quarter; kills of foes at your level give the last quarter (about 15-20 kills a level).
   Books V-VIII carry the North the same way.
   Within a book or region, a quest's share grows with its level; bosses count 1.6, talk, deliver and visit errands 0.6. */
{const BK={1:[1,7],2:[7,14],3:[14,20],4:[20,25],5:[25,31],6:[31,37],7:[37,43],8:[43,50]},RG={1:[1,7],2:[7,14],3:[14,20],4:[20,25],5:[25,31],6:[31,37],7:[37,43],8:[43,50]},
  wq=q=>(q.type==='boss'?1.6:q.type==='dungeon'?2.2:q.type==='clear'?1.8:q.type==='leader'?1.4:q.type==='dfind'?1.3:q.type==='gather'&&q.site?1.2:q.type==='talk'||q.type==='deliver'||q.type==='visit'?.6:1)*xpNeedL(q.lv),ep={},sd={};
 for(const k in QUESTS){const q=QUESTS[k];if(q.ep)(ep[q.ep[0]]=ep[q.ep[0]]||[]).push(q);else if(RG[q.reg]&&!q.auto&&!q.cs)(sd[q.reg]=sd[q.reg]||[]).push(q)}
 const deal=(L_,share,r)=>{const need=XPT(r[1])-XPT(r[0]),W=L_.reduce((a,q)=>a+wq(q),0);L_.forEach(q=>q.xp=Math.max(10,Math.round(share*need*wq(q)/W/5)*5))};
 for(const b in ep)deal(ep[b],.5,BK[b]);for(const r in sd)deal(sd[r],.5,RG[r]);
 for(const k in QUESTS){const q=QUESTS[k];if(!q.xp)q.xp=Math.round(xpNeedL(q.lv)*.2/5)*5}}
const SHOP={
 aldmere:[['kingsfoil',4],['draught',12],['torch',2],['w:shortsword',20],['w:sword',38],['a:1',25],['a:2',45],['shield',20],['banner',24],['w:great',50]],
 hollowbrook:[['kingsfoil',3],['pipeleaf',3],['torch',2]],
 brackenford:[['draught',14],['w:axe',40],['w:wsword',90],['a:2',55],['w:great',60]],
 ashwillow:[['kingsfoil',4],['pipeleaf',3]],
 greystead:[['draught',16],['kingsfoil',5],['w:daxe',110]],
 hammerfall:[['draught',18],['a:3',140,'dwarves',2],['w:gaxe',160,'dwarves',2],['w:dsword',220,'dwarves',4]],
 lanternwatch:[['draught',20],['torch',3],['w:elfblade',260]]};
const STARTS={
 aldmere:{n:'The gates of Baltamur',d:'The white city of Javarin, on the morning after the harvest.',h:6,w:'clear',o:'You wake in the grass under the wall of Baltamur, because the gate was shut when you got here. Somebody has moved your lantern out of the wind, and it is still burning. Inside the wall there is not one chimney with any smoke coming out of it, and nobody is saying anything.'},
 hollowbrook:{n:'A mill village',d:'Malun, by the brook, in the morning.',h:8,w:'cloud',o:'You wake in a hay-loft above the mill at Malun, with the wheel creaking below and a cat asleep on your chest. The miller paid you in bread for a day’s work yesterday. Today the road is your own.'},
 shepherd:{n:'A shepherds’ camp',d:'Avin, on the southern downs.',h:7,w:'mist',o:'Sheep. You wake to sheep, a great many of them, and the shepherds’ dogs sniffing your boots. You came in out of the mist last night and they gave you a place by the fire without asking your name.'},
 wardens:{n:'The edge of Javarin',d:'Sargel, at evening.',h:18,w:'drizzle',o:'You come awake under the wardens’ tower, wrapped in your cloak against the drizzle. East, across the river, Senigir is a black wall in the dusk. A warden on the tower nods down at you. “Rest while you can,” she says. She does not look as if she had.'}};
/* ---------- QUEST LOGIC ---------- */
const QW={bgold:'blank white coins',glowcap:'glowcaps',trap:'traps reset',ore:'pieces of star-iron',gravering:'grave-rings',silverleaf:'silverleaf',lamb:'lambs',tools:'stolen tools',axehead:'axe-heads',silk:'hanks of silk',moonpetal:'night-flowers',stonebloom:'stonebloom',pick:'tireless picks',lit:'lamp-stones lit',smithring:'aldermen’s rings',blackwax:'lists sealed in black wax',circlet:'iron circlets'};
Object.assign(ITEMS,{feverherbs:{n:'Fever-herbs',d:'Ramuna Tansy’s bundle for the sick of the Black Fold.',quest:1},fleece1:{n:'The Fold’s first fleece',d:'Thick, greasy and warm, off a ewe of the Fleecers’ Fold.',quest:1},
 ewebell:{n:'Kerdin’s ewe-bell',d:'A dented brass bell off a lead ewe, with a worn leather strap.',quest:1},writ4:{n:'Writ of relief',d:'Sealed by Warden-captain Budvila. <i>The Third Watch is relieved. It is morning. Go home.</i>',quest:1},
 bindlamp:{n:'Rimta’s binding-lamp',d:'Old green glass, burning with a light that is not quite fire.',quest:1},rolls4:{n:'The roll of the Third Watch',d:'Three hundred and four names, in faded ink.',quest:1},
 lamp6:{n:'Goody Lydeka’s lamp',d:'A small brass lamp, much mended, made by a captain for his wife.',quest:1},ledger7:{n:'Kovas’s ledger',d:'A fat black book of names, in a small neat hand.',quest:1},
 basket7:{n:'A basket for Nykin',d:'Bread, a pair of good socks, and a letter.',quest:1}});
Object.assign(QW,{flintsack:'sacks of flint',drownbell:'drowned bell',bellrung:'bell'});
/* the camps’ names, as they stand after a choice */
const CALMN={fleecehollow:{fold:'Fleecers’ Fold',empty:'The Black Fold (empty)'},redhide:{burnt:'The Grey Hide (burnt)'},flintcamp:{market:'Flint Market',empty:'Knappers’ Camp (empty)'},
 deadlegion:{rest:'The Third Watch (relieved)',empty:'The Third Watch (gone)'},whiteclaw:{truce:'Baltnag Tower (at truce)',empty:'Baltnag Tower (empty)'},drownedcamp:{rest:'The Crew Below (at rest)'},
 thievesmarket:{empty:'The Name Market (broken)'},guardcamp:{watch:'Drausmin’s Watch',empty:'The Black Coats’ Camp (empty)'}};
/* words at the hand-in of an older quest whose camp a choice settled */
const PEACE={g_fleece:'Kerdin scratches his head. “No fleecers in the hollow, and no fighting either. I asked for it cleared, and cleared it is.” He pays you all the same.',
 s_flint:'Ozin hears what became of Knappers’ Camp and says a great many things you will not repeat. Then he pays you, because he said he would.',
 d_legion:'Kietan listens with his arms folded. “Gone from the ford,” he says. “Well. That is one way to clear a camp.” He pays you.',
 r_whiteclaw:'Kirta frowns. “No Alkar at Baltnag?” She pays you anyway. “If it holds, it is worth more than a dead one.”',
 w_drowned:'“The drowned are sleeping,” you are told. “Whatever you did, it was enough.” You are paid all the same.',
 f_market:'“The market is broken up,” you are told, “and you had a hand in it.” You are paid what was promised.',
 b_guardcamp:'Knyga writes in the gate-book for a long time. “The Black Coats’ camp is settled, after a fashion,” she says. “I will count that as cleared.” She pays you.'};
/* the named foes of the tales: who, of what kind, where they wait, and while what is true */
const CSF={
 vashti:{n:'Raudila Redhand',base:'erang',foe:'east',reg:2,lv:12,at:[266,284],esc:['erang','erang'],when:()=>qOn('cs2_h'),where:'on the road north of Lakstin'},
 orren:{n:'Torch-captain Deglin',base:'eraid',foe:'east',reg:2,lv:12,at:[262,102],esc:['eraid','erang','eraid'],when:()=>qOn('cs2_r'),where:'by the barns of Karklin'},
 grizzle:{n:'Old Grizzle',base:'warg',foe:'beast',reg:3,lv:17,at:[380,236],esc:['warg','warg'],kit:null,sc:1.25,when:()=>qOn('cs3_w'),where:'on the high pasture south of Skaldun'},
 gorm:{n:'Stingak',base:'frostorc',foe:'frost',reg:5,lv:29,at:[474,-189],esc:['frostorc','frostorc','frostshaman'],when:()=>qOn('cs5_h'),where:'at the west edge of Siltver'},
 ulka_r:{n:'Baltnaga',base:'frostorc',foe:'frost',reg:5,lv:29,at:[521,-90],esc:['frostorc','frostorc'],fem:1,when:()=>qOn('cs5_k'),where:'at the north edge of Krosnin'},
 ulka_t:{n:'Baltnaga',base:'frostorc',foe:'frost',reg:5,lv:29,at:[540,-150],esc:[],fem:1,when:()=>qOn('cs5_t'),where:'at the Ice-stair'},
 tam:{n:'Smiling Juokin',base:'cutthroat',foe:'weald',reg:7,lv:41,at:[234,-112],esc:['cutthroat','thief'],when:()=>qOn('cs7_p'),where:'in the trees north of Pastog'},
 dral_k:{n:'Captain Drausmin',base:'lead:guardcamp',foe:'black',reg:8,lv:46,at:[132,-128],esc:[],when:()=>qOn('cs8_n'),where:'in his tent at the Black Coats’ camp'},
 ashmaw:{n:'Ashmaw the Collector',base:'blackorc',foe:'blackorc',reg:8,lv:47,at:[130,-142],esc:['blackorc','blackorc','blackorcarch'],when:()=>qOn('cs8_f'),where:'north of Drausmin’s Watch'}};
/* the tales, for the journal and the deed */
const CSTORY=[
 {k:'r1',n:'Wolves in Wool',reg:1,start:'cs1_a',end:()=>ch('r1')==='exile'||qDone('cs1_b')||qDone('cs1_c')},
 {k:'r2',n:'The Deserter',reg:2,start:'cs2_a',end:()=>qDone('cs2_c')||qDone('cs2_e')||qDone('cs2_i')},
 {k:'r3',n:'Titnag’s Bargain',reg:3,start:'cs3_a',end:()=>qDone('cs3_a')},
 {k:'r4',n:'Until Relieved',reg:4,start:'cs4_a',end:()=>!!ch('r4z')},
 {k:'r5',n:'Baltnaga’s Son',reg:5,start:'cs5_a',end:()=>qDone('cs5_m')||qDone('cs5_k')||qDone('cs5_t')},
 {k:'r6',n:'The Captain’s Lamp',reg:6,start:'cs6_a',end:()=>qDone('cs6_b')||qDone('cs6_l')||qDone('cs6_s')},
 {k:'r7',n:'Kovas’s Ledger',reg:7,start:'cs7_a',end:()=>qDone('cs7_b')&&(ch('r7')!=='keep'||qDone('cs7_c'))},
 {k:'r8',n:'A White Flag',reg:8,start:'cs8_a',end:()=>qDone('cs8_b')&&ch('r8')!=='war'||qDone('cs8_w')||qDone('cs8_n')}];

Object.assign(QW,{cargo:'crates of Jurgin’s cargo',deed:'deed-boxes',charm:'curse-charms',orders:'sealed orders',eggsac:'egg-sacs',shield:'travellers’ shields',lampstone:'lamp-stones',drum:'war-drums',minetag:'miners’ tags',winch:'grave-winches',standard:'standards',nineseal:'name-stones',tally:'watch-books',graveash:'pouches of grave-ash',nameplate:'grave-plates',bonepile:'heaps of sorted bones',
 sledbell:'straps of sled-bells',tollbox:'toll-chests',icespear:'ice-spears',cage:'cages',tablet:'kitchen-tablets',leechpot:'leech-pots',censer:'censers',peat:'turves of stolen peat',whistle:'reed-whistles',boglit:'lamps lit',ware:'stolen wares',honey:'honeycombs',silver:'pieces of the Pastog silver',rope:'rope-walks',grave:'graves',wire:'coils of snare-wire',orders2:'sets of orders',banner:'iron banners',key:'rings of keys',ember:'green embers',beacon:'beacons'});
Object.assign(ITEMS,{lampoil:{n:'Jar of lamp-oil',d:'For the lamp beside the pale stone at Sventak.'},smokedfish:{n:'Side of smoked fish',d:'Mother Puoda’s, for old Sulin at Siltver. It smells wonderful.'},lampwicks:{n:'Bundle of lamp-wicks',d:'Goody Lydeka’s best, for the lanterns on Durpin.'},cakerecipe:{n:'Milda’s recipe',d:'For apple-cake. Folded very small, and sealed with honey.'},oilcask:{n:'Cask of lamp-oil',d:'For the lamps at Zarin.'}});
/* v10.51: every delivery's parcel is a quest item: it cannot be dropped or sold, and a full pack does not leave it behind; a save whose delivery
   lost its parcel (a full pack when the quest was taken, or dropped) gets it back on loading */
for(const id in QUESTS){const q=QUESTS[id];if(q.give&&ITEMS[q.give])ITEMS[q.give].quest=1}
function migrateDeliver(){for(const id in QUESTS){const q=QUESTS[id];if(q.type==='deliver'&&q.give&&ITEMS[q.give]&&qOn(id)&&!has(q.give))S.inv[q.give]=1}}
const qs=id=>S.q[id]||null,qOn=id=>qs(id)&&qs(id).st==='on',qDone=id=>qs(id)&&qs(id).st==='done';
function qReady(q){const s=qs(q.id);if(!s||s.st!=='on')return false;if(q.type==='deliver'||q.type==='talk')return false;if(q.type==='visit')return !!s.seen;if(q.type==='boss')return !!S.f['boss_'+q.lair];return s.c>=q.cnt}
function qAvail(q){return !q.auto&&!qs(q.id)&&(q.req||[]).every(qDone)&&(!q.when||!!q.when())&&!qGone(q)}
function qProg(q){const s=qs(q.id);if(!s)return '';if(q.type==='kill'||q.type==='loot'||q.type==='gather'||q.type==='dfind')return ` (${Math.min(s.c,q.cnt)}/${q.cnt})`;if(q.type==='clear'||q.type==='dungeon')return s.c>=q.cnt?' (cleared)':'';if(q.type==='leader')return s.c>=q.cnt?' (slain)':'';if(q.type==='slay')return s.c>=q.cnt?' (done)':'';if(q.type==='visit')return s.seen?' (seen)':'';if(q.type==='boss')return S.f['boss_'+q.lair]?' (slain)':'';return ''}
const ROMN=['','I','II','III','IV','V','VI','VII','VIII'],EPB=8,epTag=q=>q.ep?`Epic · Book ${ROMN[q.ep[0]]}, Chapter ${q.ep[1]}`:'';
function qStart(q){S.q[q.id]={st:'on',c:0};if((q.type==='clear'||q.type==='leader')&&W3.siteReset)W3.siteReset(q.site);if(q.type==='dungeon'&&S.dgb)delete S.dgb[q.dg];setTimeout(()=>W3.propUpd&&W3.propUpd(),0);if(q.give)gain(q.give);SFX.quest();toast(q.ep?`<span class="epq">${epTag(q)}: ${EPIC.books[q.ep[0]]}</span><br>${q.n}`:`New quest: ${q.n}<br><span style="font-size:14px">${REGN[q.reg].n} · level ${q.lv}</span>`,'quest');chron((q.ep?'Epic: ':'Took up: ')+q.n+'.');pinsGet();S.pinOff=0;if(!S.pins.includes(q.id)){if(S.pins.length<PINMAX)S.pins.push(q.id);else if(q.ep){const k=S.pins.findIndex(x=>!QUESTS[x].ep);if(k>=0){const d=S.pins.splice(k,1)[0];S.pins.push(q.id);note(`No longer following ${QUESTS[d].n}: the Epic takes its place.`)}}}}
function qFinish(q,who){const s=S.q[q.id];s.st='done';if(Array.isArray(S.pins))S.pins=S.pins.filter(x=>x!==q.id);setTimeout(()=>W3.propUpd&&W3.propUpd(),0);SFX.quest();gainXP(q.xp);if(q.coin)S.coin+=q.coin;let qi=q.item;if(qi&&/^[wa]:/.test(qi)){const rr={'w:wsword':2,'w:elfblade':3,'w:dsword':3,'w:kingsblade':4}[qi]||2;qi=gearFor(Math.min(LVMAX,Math.max(q.lv||1,S.lvl)),rr,CLSGT(S.call).filter(t=>GT[t].slot==='wpn'))}if(qi){if(qi==='cloak'&&S.v1030){const id=newGear('cloak',Math.max(1,S.lvl),1);Object.assign(S.gear[id.slice(2)],{stl:1,n:'Hunter’s Cloak',d:'#5a6a4c'});qi=id;gain(qi)}else if(qi==='cloak'&&!S.cloak)S.cloak='cloak';else gain(qi)}const qf=facOf(q.giver),qr=qf?repQ(q):0;if(qf)gainRep(qf,qr);if(q.rep)rep(q.rep[0],q.rep[1]);
 if(q.give&&has(q.give))lose(q.give);speak(who,S.q[q.id]&&S.q[q.id].peace?(PEACE[q.id]||PEACE0):q.end);if(q.after)setTimeout(q.after,700);
 toast(`${q.ep?'<span class="epq">'+epTag(q)+'</span><br>':'Quest complete: '}${q.n}<br><span style="font-size:14px">+${q.xp} experience${qr?` · +${qr} standing with the ${FAC[qf]}`:''}${q.coin?' · +'+q.coin+' pennies':''}${qi?' · '+itName(qi):''}</span>`,'quest');chron(q.n+' — done.');
 if(q.ep){const rest=Object.values(QUESTS).filter(o=>o.ep&&o.ep[0]===q.ep[0]&&!qDone(o.id));if(!rest.length)setTimeout(()=>toast(`<span class="epq">${q.ep[0]<EPB?'Book '+ROMN[q.ep[0]]+' complete':'The Epic is complete'}</span><br>${q.ep[0]<EPB?EPIC.books[q.ep[0]]:EPIC.n}`,'quest'),2600)}}
function qcToast(q,s,pre){const done=s.c>=q.cnt;if(!done&&q.cnt>1&&pinsGet().includes(q.id))return;toast(`${pre||''}${q.n}: ${Math.min(s.c,q.cnt)}/${q.cnt}`+(done?` · return to ${NPC[qRet(q)].n}`:''),done?'quest':'note','qc:'+q.id)}
/* v10.52: a kill counts for a quest that asks for the foe's own kind (a bog spider, a cutthroat) as well as for the kind it counts as (a spider, an outlaw) */
function qCount(type,key,reg,raw){for(const id in S.q){const s=S.q[id],q=QUESTS[id];if(!q||s.st!=='on'||q.type!==type||s.c>=q.cnt)continue;
 if((type==='clear'||type==='leader')&&q.site===key){s.c++;qcToast(q,s)}
 if(type==='dungeon'&&q.dg===key){s.c++;qcToast(q,s)}
 if(type==='slay'&&q.foe===key){s.c++;qcToast(q,s)}
 if(type==='kill'&&(q.k.includes(key)||(raw&&q.k.includes(raw)))&&q.reg===reg){s.c++;qcToast(q,s)}
 if(type==='loot'&&(q.from.includes(key)||(raw&&q.from.includes(raw)))&&q.reg===reg&&Math.random()<q.ch){s.c++;qcToast(q,s,`You find ${q.what==='silk'?'a hank of silk':'one of the '+QW[q.what]}. `)}}}
/* ---------- v10.48: tales of choice ----------
   Eight tales, one in each land, where what you say and what you do decides how they end. Choices are kept in S.ch, and the world follows
   them: people move, leave or die (an NPC's on() says whether they are there; heir takes in their quests), camps go quiet or turn friendly
   (S.calm, with their own names in CALMN), later quests open or close (a quest's when(), an NPC's refuse()), and people remember
   (an NPC's linesIf). A choice is made in talk (a quest's choice, at the person it ends with), or in deeds (a quest's yield: a leader or a
   named foe beaten low gives up, and you spare them or finish them), or by breaking a parley (rise: the camp turns out at once). */
const ch=k=>S&&S.ch?S.ch[k]:undefined,calmOf=k=>S&&S.calm?S.calm[k]:undefined;
function chSet(k,v){S.ch=S.ch||{};S.ch[k]=v}
const npcOn=N=>!N||!N.on||!!N.on();
function npcLines(N){if(N&&N.linesIf)for(const c of N.linesIf)if(c[0]())return c[1];return N.lines}
/* who a finished quest goes back to: its giver, or whoever has taken in the giver's business */
function qRet(q){let r=q.ret||q.giver;const N=NPC[r];if(N&&!npcOn(N)&&N.heir)r=N.heir;return r}
/* a camp whose garrison stays away: at peace, or a parley in hand */
function siteHeld(k){if(!S)return false;if(S.calm&&S.calm[k])return true;for(const id in S.q){const q=QUESTS[id];if(q&&q.parley===k&&S.q[id].st==='on')return true}return false}
const CALMF={fold:1,market:1,truce:1,watch:1},CALML={fold:'a shepherds’ fold',market:'a goblin market',truce:'at truce',watch:'a Warden outpost',empty:'abandoned',burnt:'burnt out',rest:'at rest'};
function csApply(){if(typeof CALMN==='undefined')return;for(const k in CALMN){const l=LOC[k];if(!l)continue;l.n0=l.n0||l.n;const st=S&&S.calm&&S.calm[k];l.n=st&&CALMN[k][st]||l.n0}}
function siteCalm(k,st){S.calm=S.calm||{};S.calm[k]=st;csApply();if(W3.siteHush)W3.siteHush(k);
 for(const id in S.q){const q=QUESTS[id],s=S.q[id];if(!q||q.cs||s.st!=='on'||!(q.type==='clear'||q.type==='leader')||q.site!==k||s.c>=q.cnt)continue;
  s.c=q.cnt;s.peace=1;toast(`${q.n}: ${LOC[k].n0||LOC[k].n} will trouble nobody now. Return to ${NPC[qRet(q)].n}.`,'quest','qc:'+id)}
 setTimeout(()=>W3.propUpd&&W3.propUpd(),0)}
function siteUncalm(k){if(S.calm)delete S.calm[k];csApply();setTimeout(()=>W3.propUpd&&W3.propUpd(),0)}
/* a named foe of a tale is dealt with once its quest has its count, and does not come back while the quest waits to be handed in */
function csfDone(id){for(const q in S.q){const Q=QUESTS[q];if(Q&&Q.type==='slay'&&Q.foe===id&&S.q[q].st==='on'&&S.q[q].c>=Q.cnt)return true}return false}
/* a quest that can no longer be had, because of a choice: its camp is at peace, or its giver is gone or will not deal with you */
function qGone(q){if(qs(q.id))return false;if((q.type==='clear'||q.type==='leader')&&S.calm&&S.calm[q.site])return true;const N=NPC[q.giver];return !!N&&(!npcOn(N)||!!(N.refuse&&N.refuse()))}
const PEACE0='“Quiet out there now, one way or another. That is what I asked for.” You are paid all the same.';

/* the choosing: the quest dialog, with the replies you can give */
{const st=document.createElement('style');st.textContent='.qch .chtag{font-style:normal;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#c9a35a;margin-right:5px}.qch .qdo button[data-ch]{text-align:left}';document.head.appendChild(st)}
let CHD=null;
function chDlg(o){CHD=o;W3.pause(true);let d=$('#qdlg');if(!d){d=document.createElement('div');d.id='qdlg';document.body.appendChild(d)}
 const ops=o.opts.filter(x=>(!x.if||x.if())&&(!x.cost||S.coin>=x.cost));CHD.ops=ops;
 d.innerHTML=`<div class="qd qch"><div class="qdh"><b>${o.who}</b><span>${o.sub||''}</span></div><div class="qdt" id="qdt"><p class="qsay">${o.say}</p></div><div class="qdo" id="qdo">${ops.map((x,i)=>`<button data-ch="${i}"><i>${i+1}</i>${x.tag?`<em class="chtag">${x.tag}</em>`:''}${/^\(/.test(x.t)?x.t:'“'+x.t+'”'}</button>`).join('')}</div></div>`;
 d.classList.add('on');d.querySelectorAll('[data-ch]').forEach(b=>b.onclick=()=>chPick(+b.dataset.ch));SFX.pick&&SFX.pick()}
function chPick(i){const o=CHD;if(!o)return;const x=o.ops[i];if(!x)return;CHD=null;const d=$('#qdlg');if(d){d.classList.remove('on');d.innerHTML=''}if(!bookOpen)W3.pause(false);
 logL(`<b>You:</b> ${/^\(/.test(x.t)?x.t:'“'+x.t+'”'}`,'');try{o.fn(x)}catch(e){console.warn(e)}render();save();if(W3.npcUpd)setTimeout(()=>W3.npcUpd(),60)}
addEventListener('keydown',e=>{if(!CHD)return;const n=+e.key;if(n>=1&&n<=CHD.ops.length){e.preventDefault();chPick(n-1)}},true);

/* what a choice does at once: flags, camps, the chronicle, the price */
function chApply(q,x){chSet(q.id,x.k);if(x.set)for(const k in x.set)chSet(k,x.set[k]);if(x.cost)S.coin=Math.max(0,S.coin-x.cost);
 if(x.calm)for(const k in x.calm)siteCalm(k,x.calm[k]);if(x.uncalm)for(const k of x.uncalm)siteUncalm(k);if(x.chron)chron(x.chron);
 if(x.sum){S.chl=S.chl||[];S.chl.push({s:q.cs,t:x.sum,d:dateStr()})}if(x.now)try{x.now()}catch(e){console.warn(e)}}
/* finishing a quest the way the choice ends it: its words, its rewards; then whatever follows */
function chFinish(q,who,x){const o=Object.assign({},q,{end:x.end||q.end,coin:x.coin!==undefined?x.coin:q.coin,item:x.item!==undefined?x.item:q.item,rep:x.rep||q.rep,
  xp:Math.max(5,Math.round((q.xp||0)*(x.xpm===undefined?1:x.xpm)/5)*5),giver:x.norep?'__none':q.giver});
 qFinish(o,who);if(x.after)setTimeout(x.after,700);if(x.next&&QUESTS[x.next]&&!qs(x.next))setTimeout(()=>{qStart(QUESTS[x.next]);render();save()},900);
 if(x.rise&&W3.siteRise)setTimeout(()=>W3.siteRise(x.rise),400)}
/* the option already chosen during a quest (a yield), for its hand-in words and rewards */
function chOpt(q){const k=S.ch&&S.ch[q.id];if(k===undefined)return null;const L=(q.yield&&q.yield.opts)||(q.choice&&q.choice.opts)||[];return L.find(x=>x.k===k)||null}
/* handing in or speaking at the end of a quest: ask first if the quest ends in a choice */
function qHand(q,k){if(q.choice&&!(S.ch&&S.ch[q.id]!==undefined)){const N=NPC[k];S.met[k]=1;
  return chDlg({who:N.n,sub:q.n,say:q.choice.ask,opts:q.choice.opts,fn:x=>{chApply(q,x);chFinish(q,k,x)}})}
 const x=chOpt(q);if(x)return chFinish(q,k,x);qFinish(q,k)}
/* a leader or a named foe beaten low gives up, while a quest wants a choice about them */
function qYieldQ(tag){for(const id in S.q){const q=QUESTS[id],s=S.q[id];if(!q||!q.yield||s.st!=='on'||s.c>=q.cnt||(S.ch&&S.ch[id]!==undefined))continue;
  if((q.type==='leader'&&tag==='ld:'+q.site)||(q.type==='slay'&&tag==='cs:'+q.foe))return q}return null}
function qYieldCk(tag){return !!qYieldQ(tag)}
function qYield(tag,e,nm){const q=qYieldQ(tag);if(!q){W3.yieldEnd(e,'kill');return}
 chDlg({who:nm,sub:q.n,say:q.yield.ask,opts:q.yield.opts,fn:x=>{chApply(q,x);const s=S.q[q.id];
  if(x.deed==='spare'){W3.yieldEnd(e,'spare');if(s.c<q.cnt){s.c=q.cnt;qcToast(q,s)}}else W3.yieldEnd(e,'kill')}})}
/* tales in the journal: what you chose, and how things stand */
function csDrawn(){if(typeof CSTORY==='undefined')return '';const L=CSTORY.filter(t=>qs(t.start));if(!L.length)return '<div class="mini">None yet. Some people in each land have troubles with more than one way out.</div>';
 return L.map(t=>{const lines=(S.chl||[]).filter(c=>c.s===t.k).map(c=>`<br><span class="mini">${c.t}</span>`).join('');const done=t.end();
  return `<div class="row"><span><b>${t.n}</b> <span class="mini">· ${REGN[t.reg].n}${done?' · settled':''}</span>${lines||'<br><span class="mini">Begun, and not yet decided.</span>'}</span></div>`}).join('')}

/* v11.26: the quests by whom they are taken to, handed in to and given by, in the order they stand in the list (for a look at everyone at once) */
function npcQx(){const X={to:{},ret:{},giv:{}},add=(m,k,q)=>{const a=m[k];if(a)a.push(q);else m[k]=[q]};for(const id in QUESTS){const q=QUESTS[id];if(q.to)add(X.to,q.to,q);add(X.ret,qRet(q),q);add(X.giv,q.giver,q)}return X}
function npcAct(k,X){const N=NPC[k],A=X?null:Object.values(QUESTS),to=X?X.to[k]||[]:A,rt=X?X.ret[k]||[]:A,gv=X?X.giv[k]||[]:A;
 for(const q of to)if(q.type==='deliver'&&q.to===k&&qOn(q.id))return['q',()=>qHand(q,k),!!q.ep,'in'];
 for(const q of to)if(q.type==='talk'&&q.to===k&&qOn(q.id))return['q',()=>qHand(q,k),!!q.ep,'in'];
 for(const q of rt)if(qRet(q)===k&&qReady(q))return['q',()=>qHand(q,k),!!q.ep,'in'];
 const av=gv.filter(q=>q.giver===k&&qAvail(q)).sort((a,b)=>(b.ep?1:0)-(a.ep?1:0)||a.lv-b.lv);
 for(const q of av){if(S.lvl<q.min){if(q===av[av.length-1]||!av.some(o=>S.lvl>=o.min))return['c',()=>speak(k,`${pick(npcLines(N))}<br><i>(${N.n.split(' ').slice(-1)[0]} has ${q.ep?'part of the Epic':'work'} for someone of level ${q.min} or more.)</i>`),!!q.ep,'low'];continue}return['q',()=>qOffer(k,q),!!q.ep,'new']}
 for(const q of gv)if(q.giver===k&&qOn(q.id))return['c',()=>speak(k,q.prog)];
 return['c',()=>speak(k,pick(npcLines(N)))]}

/* v10.22: a quest is offered in conversation: the giver tells the tale, and you choose what to say — take it on, ask more about the task,
   ask what it pays, or say not now (the quest stays on offer). */
const FOEN={bear:'bears',blackguard:'Black Coats',boar:'boars',bogghoul:'drowned',frostgob:'frost vagils',frostorc:'frost Alkar',ghoul:'restless dead',gobarcher:'vagil archers',gobchief:'vagil chiefs',goblin:'vagils',gravewraith:'burnt dead',outlaw:'outlaws',shade:'sleepless shades',sicklefly:'sickle-flies',slug:'bog-slugs',snowwolf:'snow-wolves',spear:'Tollmen',spider:'Voragh',troll:'Grobars',warg:'Vilkar',wight:'lords of the mounds',wolf:'wolves',wolfL:'wolf-leaders'};
Object.assign(FOEN,{bloodeagle:'blood eagles',eguard:'toll-guards',emage:'toll-mages',ezerk:'toll-breakers',ecapt:'toll-captains',epriest:'toll-chanters',frosttroll:'frost Grobars',frostshaman:'frost Alkar shamans',icewraith:'ice wraiths',mudgob:'bog vagils',mudwitch:'bog witches',bogspider:'bog spiders',thornboar:'thorn boars',wealdwolf:'wood wolves',cutthroat:'cutthroats',thief:'thieves',poacher:'poachers',shadowwarg:'shadow Vilkar',blacktroll:'black Grobars',blackorc:'black Alkar'});

const fList=a=>{const w=[...new Set((a||[]).map(k=>FOEN[k]||k))];return w.length>1?w.slice(0,-1).join(', ')+' or '+w[w.length-1]:w[0]||'foes'};
function qGoal(q){const NN=k=>NPC[k]?NPC[k].n:'them',W=k=>{const I=k&&IT(k);if(!I)return 'what was taken';const n=I.n.replace(/^(the|a|an) /i,'');return /^[A-Z][a-z]+ /.test(n)&&!/^[A-Z][a-z]+'s /.test(n)?n[0].toLowerCase()+n.slice(1):n},n=q.cnt||q.n_||1;
 switch(q.type){case'deliver':return `Take the ${W(q.give)} to ${NN(q.to)}.`;case'talk':return `Speak with ${NN(q.to)}.`;
  case'visit':return `Go to ${LOC[q.at]?LOC[q.at].n:'the place'} and see it for yourself, then come back.`;
  case'kill':return `Defeat ${n} ${fList(q.k)}.`;case'loot':return `Recover ${n} ${QW[q.what]||W(q.what||q.item)} from ${fList(q.from)}.`;
  case'gather':return `${q.label||'Gather what is needed'}${q.site&&LOC[q.site]?' in '+LOC[q.site].n:''}${n>1?': '+n+' in all':''}.`;
  case'clear':{const L_=LOC[q.site],S_=SITES[q.site];return `Clear ${L_?L_.n:'the camp'}: every group in it, and ${S_?S_.lead:'its leader'}.`}
  case'leader':{const L_=LOC[q.site],S_=SITES[q.site];return `Kill ${S_?S_.lead:'the leader'}, who holds ${L_?L_.n:'the camp'}.`}
  case'dungeon':{const D_=LOC[q.dg];return `Go down into ${D_?D_.n:'the deep places'} and kill ${D_&&D_.boss?D_.boss:'whatever rules there'}.`}
  case'dfind':{const D_=LOC[q.dg];return `${q.label||'Find what was lost'} in ${D_?D_.n:'the deep places'}${n>1?': '+n+' in all':''}.`}
  case'slay':{const F=CSF[q.foe];return `${q.label||'Deal with '+(F?F.n:'them')}${F&&F.where?' '+F.where:''}.`}
  case'boss':{const L=LAIRS[q.lair];return `Find and defeat ${L&&L.n?L.n:'their leader'}${L&&L.at&&LOC[L.at]?' at '+LOC[L.at].n:''}.`}}
 return ''}
function qRewards(q){const o=[`${q.xp} experience`];if(q.coin)o.push(`${q.coin} silver pennies`);
 if(q.item){const it=/^w:/.test(q.item)?'a weapon for your calling':q.item==='cloak'?'a hunter\u2019s cloak':(IT(q.item)||{}).n;if(it)o.push(it)}
 const f=facOf(q.giver);if(f)o.push(`standing with the ${FAC[f].replace(/^the /i,'')}`);if(q.rep&&FAC[q.rep[0]]&&q.rep[0]!==f)o.push(`standing with the ${FAC[q.rep[0]]}`);return o}
const QNO=['“As you like. I will be here if you change your mind.”','“Another time, then. It will keep — for a while.”','“I understand. Not every road is yours to walk today.”','“Very well. Come back if you find the time.”'],
 QMORE=['“There is more to it than that, I suppose. Listen.”','“Here is what I know.”','“Gladly. Hear the rest of it.”'],QPAY=['“I would not ask for nothing.”','“The work is worth paying for, and I will pay.”','“You will not go unrewarded.”'];
let QOP=null;
function qOffer(k,q){const N=NPC[k];S.met[k]=1;QOP={k,q,asked:{}};W3.pause(true);
 let d=$('#qdlg');if(!d){d=document.createElement('div');d.id='qdlg';document.body.appendChild(d)}
 d.innerHTML=`<div class="qd"><div class="qdh"><b>${N.n}</b><span>${q.ep?`<em class="epq">${epTag(q)}</em> · `:''}${q.n} · level ${q.lv}${S.lvl<q.lv-2?' <i class="need">(hard for you)</i>':''}</span></div><div class="qdt" id="qdt"><p class="qsay">${q.offer}</p></div><div class="qdo" id="qdo"></div></div>`;
 d.classList.add('on');qOpts();SFX.pick&&SFX.pick()}
function qOpts(){const O=QOP,o=$('#qdo');if(!O||!o)return;const L=[['acc','I will do it.'],...(O.asked.more?[]:[['more','Tell me more about it.']]),...(O.asked.pay?[]:[['pay','What is in it for me?']]),['no','Not now.']];
 o.innerHTML=L.map(([k,t],i)=>`<button data-qo="${k}"><i>${i+1}</i>“${t}”</button>`).join('');o.querySelectorAll('[data-qo]').forEach(b=>b.onclick=()=>qPick(b.dataset.qo))}
function qSay(h,you){const t=$('#qdt');t.insertAdjacentHTML('beforeend',(you?`<p class="qyou">“${you}”</p>`:'')+h);t.scrollTop=t.scrollHeight}
function qPick(w){const O=QOP;if(!O)return;const{k,q}=O;
 if(w==='more'){O.asked.more=1;const a=pick(QMORE),b=(q.prog||'').trim();qSay(`<p class="qsay">${/^“/.test(b)?a.replace(/”$/,'')+' '+b.slice(1):a+' '+b}</p><p class="qgoal"><b>The task:</b> ${qGoal(q)}<br><b>Where:</b> ${q.reg&&REGN[q.reg]?REGN[q.reg].n:'nearby'}${q.req&&q.ep?' · part of the Epic':''}</p>`,'Tell me more about it.');qOpts()}
 else if(w==='pay'){O.asked.pay=1;qSay(`<p class="qsay">${pick(QPAY)}</p><p class="qgoal"><b>Rewards:</b> ${qRewards(q).join(' · ')}</p>`,'What is in it for me?');qOpts()}
 else if(w==='acc'){qClose();logL(`<b>${NPC[k].n}:</b> ${q.offer}`,'');qStart(q);render();save()}
 else{const t=pick(QNO);qClose();speak(k,t);render()}}
function qClose(){const d=$('#qdlg');if(d){d.classList.remove('on');d.innerHTML=''}QOP=null;if(!bookOpen)W3.pause(false)}
addEventListener('keydown',e=>{if(!QOP)return;const b=[...document.querySelectorAll('#qdo [data-qo]')];const n=+e.key;if(n>=1&&n<=b.length){e.preventDefault();b[n-1].click()}else if(e.key==='Escape'){e.preventDefault();qPick('no')}},true);
let talkAt=0,talkK=null;
function talk(k){if(fading)return;const now=Date.now();if(k===talkK&&now-talkAt<900)return;talkK=k;talkAt=now;npcAct(k)[1]();render();save()}
function npcBtn(k){const N=NPC[k],t=trOf(N);if(t==='stable')return[window.LRH?'Stables':'Ride',()=>openStable(k)];if(t==='skirm')return['Valour goods',()=>openSkShop(k)];if(t==='qm')return['Standing goods',()=>openRepShop(N.rshop)];if(t==='vault')return['Vault',()=>openVault(k)];if(t==='craft')return['Crafts',()=>openCraft('master')];if(t)return[TRADE[t].btn,()=>openTrade(k)];
 if(N.heal&&S.hp<S.hpMax){const c=Math.max(3,Math.round(REGN[LOC[N.at].reg].lo*1.5));return[`Be healed (${c}p)`,()=>{if(S.coin<c)return toast(`${c} pennies, and you have not got them.`,'note');S.coin-=c;S.hp=S.hpMax;speak(k,'Clean, bind, scold, in that order. You feel a good deal better for all three.');render()}]}
 return null}
/* ---------- a trader's window (v10.4.7): a Buy tab and a Sell tab, the goods in a grid, and one button that buys or sells what you picked ---------- */
let trTab='buy',trSel=null,trN=1;
/* v10.4.8 buyback: the last BBMAX things you sold, to any trader, wait here at the price you were paid. Gear keeps its exact numbers. */
const BBMAX=15;
function bbAdd(id,n,v,G){if(!n)return;S.bb=S.bb||[];S.bbN=S.bbN||0;
 if(G)S.bb.unshift({k:++S.bbN,g:G,n:1,v});
 else{const i=S.bb.findIndex(e=>!e.g&&e.id===id);let e;if(i>=0){e=S.bb.splice(i,1)[0];e.n+=n;e.v=v}else e={k:++S.bbN,id,n,v};S.bb.unshift(e)}
 if(S.bb.length>BBMAX)S.bb.length=BBMAX}
function openTrade(k){bookOpen=true;W3.pause(true);$('#shop').classList.remove('hid');trTab='buy';trSel=null;trN=1;drawTrade(k,1)}
function trStock(k){S.stock=S.stock||{};const N=NPC[k],L_=LOC[N.at],R=REGN[L_.reg||1],lv=Math.max(R.lo,Math.min(R.hi,S.lvl));let st=S.stock[k];
 if(!st||st.d!==day()||st.c!==S.call||st.lv!==lv||st.v!==3){st=S.stock[k]={d:day(),c:S.call,lv,v:3};
  if(N.tr==='arm')st.g=CLSGT(S.call).map(t=>({t,lv,rar:0}));
  if(N.tr==='jewel'){st.jw=[];for(let i=0;i<5;i++)st.jw.push({t:pick(['ear','ring','ring','neck',...(Math.random()<.3?['h_'+S.call]:[])]),lv,rar:Math.random()<.12?2:Math.random()<.45?1:0})}}
 if(N.tr==='arm'&&L_.fac&&repLv(L_.fac)>=3&&!st.al){st.al=1;st.ally={t:pick(CLSGT(S.call)),lv:Math.max(1,Math.min(LVMAX,S.lvl)),rar:3}}
 return{st,R,lv,L_}}
const chestPrice=lv=>{const ts=CLSGT(S.call);return Math.round(ts.reduce((a,t)=>a+genGear(t,lv,0).val*3,0)/ts.length*2.4)};
/* the trade's badge, the same as the one over the trader's head */
const TRCOL={arm:['#5a6e86','#2a3444'],prov:['#a07a3a','#4a3416'],heal:['#3f9a4a','#163a1c'],jewel:['#8a4ab0','#341848'],vault:['#b08a20','#4a3808'],craft:['#c0642a','#4a2208'],qm:['#a83a32','#3a1210']};
const TRGL={arm:['M26 66 L88 66 L106 58 L104 72 L84 74 L78 82 L88 96 L38 96 L48 82 L42 74 L28 74Z','M44 30 L72 30 L72 44 L44 44Z','M56 44 L62 44 L62 62 L56 62Z'],
 prov:['M42 50 C26 70 32 102 64 102 C96 102 102 70 86 50Z','M48 50 L80 50 L74 38 L54 38Z','M54 38 C50 24 60 22 64 30 C68 22 78 24 74 38Z'],
 heal:['M54 28 L74 28 L74 54 L100 54 L100 74 L74 74 L74 100 L54 100 L54 74 L28 74 L28 54 L54 54Z'],
 jewel:['M34 50 L48 32 L80 32 L94 50 L64 100Z'],craft:['M30 92 L74 48 L82 56 L38 100Z','M64 24 L104 40 L96 58 L80 46 L70 52 L60 36Z'],qm:['M40 24 L46 24 L46 104 L40 104Z','M46 28 L98 28 L86 48 L98 68 L46 68Z'],
 vault:['M60 58 L104 58 L104 70 L98 70 L98 82 L88 82 L88 70 L82 70 L82 78 L74 78 L74 70 L60 70Z']};
function trBadge(t){const[c1,c2]=TRCOL[t]||TRCOL.qm,id='trg_'+t;let g=(TRGL[t]||[]).map(d=>`<path d="${d}"/>`).join('');
 if(t==='jewel')g+='<path d="M34 50 L94 50 M48 32 L56 50 L64 100 L72 50 L80 32" fill="none"/>';
 if(t==='vault')g='<circle cx="44" cy="64" r="17" fill="none" stroke="#1a120a" stroke-width="13"/><circle cx="44" cy="64" r="17" fill="none" stroke="#fff6e0" stroke-width="7"/>'+g;
 return `<svg class="trbadge" viewBox="0 0 128 128" aria-hidden="true"><defs><radialGradient id="${id}" cx="44%" cy="38%" r="56%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs><circle cx="64" cy="64" r="56" fill="url(#${id})" stroke="#1a120a" stroke-width="9"/><circle cx="64" cy="64" r="56" fill="none" stroke="#f0d9a0" stroke-width="5"/><g fill="#fff6e0" stroke="#1a120a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${g}</g></svg>`}
function drawTrade(k,top){const N=NPC[k],T_=TRADE[N.tr],{st,R,lv,L_}=trStock(k),fac=L_.fac,r=fac?repLv(fac):0,mul=(1-REPD[r])*(1-sk('speech')*.04),coinI=icon('coin');
 const secs=[],sec=(t,note)=>secs.push({t,note,c:[]}),add=o=>secs[secs.length-1].c.push(o),room=id=>!!(id&&S.inv[id])||Object.keys(S.inv).length<BAGMAX;
 const gI=G=>{const D=GTJ(G.t)||{};return{_g:G,gear:1,jw:G.jw,slot:D.slot,two:D.two,gt:G.t}};
 if(trTab==='buy'){
  const buyG=(key,g,gone,lab)=>{const G=genGear(g.t,g.lv,g.rar),p=Math.max(1,Math.round(G.val*3*mul));
   add({key,n:(lab||'')+G.n,sub:`Level ${g.lv}${g.rar?' · '+(['','Fine','Rare','Epic','Legendary'][g.rar]||''):''}`,det:gearStat(G),cmp:()=>cmpLine(gI(G)),p,ic:iico('g:',G),col:RARC[g.rar],dc:RARD[g.rar],one:1,
    go:()=>{if(!room())return toast('Your pack is full.','note');S.coin-=p;S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;S.gear[S.gearN]=G;gain('g:'+S.gearN);gone()}})};
  const buy=(id,p,sub)=>{const I=ITEMS[id];if(!I)return;p=Math.max(1,Math.round(p*mul));
   add({key:id,n:I.n,sub:sub||(I.lv>1?'Level '+I.lv:''),det:I.d||'',p,ic:iico(id,I),col:I.pc||RARC[I.rar||0],dc:RARD[I.rar||0],have:S.inv[id]||0,
    go:n=>{if(!room(id))return toast('Your pack is full.','note');S.coin-=p*n;gain(id,n)}})};
  if(N.tr==='arm'){sec('Arms and armour',`For a ${CALL[S.call].n}, level ${lv}. Plain forge-work: every piece is Common, with its base numbers and nothing more.`);
   st.g.forEach((g,i)=>{if(g)buyG('g'+i,g,()=>st.g[i]=null)});
   const t=potTier(lv);buy('x:chest'+t,chestPrice(lv),'One random piece, Common to Legendary');
   if(st.ally)buyG('ally',st.ally,()=>st.ally=null,'Ally’s offer: ')}
  if(N.tr==='prov'){sec('Crafting supplies',S.craft?`For a ${CRAFTN(S.craft)}: ${CRAFTS[S.craft].sup}.`:'Each craft needs a few things the land will not give you. Crafting opens at level 5, in Baltamur’s crafting hall.');
   Object.keys(SUPPLY).sort((a,b)=>(SUPPLY[b][1]===S.craft)-(SUPPLY[a][1]===S.craft)).forEach(s=>buy('m:'+s,ITEMS['m:'+s].val*2,CRAFTN(SUPPLY[s][1])));
   sec('Provisions');(L_.reg>=2?['f:bread','f:honey','f:stew','f:cheese']:['f:bread','f:honey']).concat(['pipeleaf']).forEach(id=>buy(id,id==='pipeleaf'?3:ITEMS[id].val*2))}
  if(N.tr==='heal'){sec('Healing');const c=Math.max(3,Math.round(R.lo*1.5)),hurt=S.hp<S.hpMax;
   add({key:'heal',n:hurt?'Be healed':'You are whole',sub:hurt?'All your Health back':'Nothing to mend',det:hurt?`You have ${S.hp*10} of ${S.hpMax*10} Health.`:'You have all your Health.',p:c,ic:icon('heart'),col:'#3f9a3a',one:1,btn:'Be healed',dis:!hurt,
    go:()=>{S.coin-=c;S.hp=S.hpMax;speak(k,'Clean, bind, scold, in that order. You feel a good deal better for all three.')}});
   sec('Tonics and draughts','Healing Tonics are plain and cheap; a Scholar’s brewed Health Potions are stronger. Cleansing Draughts end poison, burning and fear.');
   const pt=potTier(R.hi);for(let i=1;i<=pt;i++)buy('p:t'+i,ITEMS['p:t'+i].val*2);for(let i=1;i<=pt;i++)buy('p:c'+i,ITEMS['p:c'+i].val*2);buy('kingsfoil',4)}
  if(N.tr==='jewel'){sec('Jewellery',`Level ${lv}. Rings, earrings and necklaces; now and then a charm for a ${CALL[S.call].n}.`);st.jw.forEach((g,i)=>{if(g)buyG('j'+i,g,()=>st.jw[i]=null)})}}
 const ks=Object.keys(S.inv).filter(id=>{const I=IT(id);return I&&I.val&&!I.quest}).sort((a,b)=>KORD(a)-KORD(b)),jv=ks.reduce((a,id)=>a+(IT(id).junk?Math.round(IT(id).val*ST.sellMul)*S.inv[id]:0),0);
 if(trTab==='sell'){sec(`Your pack · ${Object.keys(S.inv).length}/${BAGMAX}`,ks.length?`What you wear is not for sale. The last ${BBMAX} things you sell wait under Buyback, in case you change your mind.`:'');
  ks.forEach(id=>{const I=IT(id),v=Math.round(I.val*ST.sellMul),g=id.startsWith('g:');
   add({key:'s:'+id,n:I.n,sub:I.junk?'Junk':I.lv?'Level '+I.lv:'',det:g?gearStat(I._g):(I.d||''),cmp:g?()=>cmpLine(I):null,p:v,sell:1,have:S.inv[id],ic:iico(id,I),col:I.pc||RARC[I.rar||0],dc:RARD[I.rar||0],one:g||S.inv[id]<2,
    go:n=>{n=Math.min(n,S.inv[id]||0);if(!n)return;const G=g?S.gear[id.slice(2)]:null;lose(id,n);if(g)delete S.gear[id.slice(2)];S.coin+=v*n;bbAdd(id,n,v,G);if(S.quick===id&&!has(id))S.quick=null}})})}
 if(trTab==='bb'){sec('Things you sold',(S.bb||[]).length?`The last ${BBMAX} things you sold, to any trader. Buy them back for what you were paid.`:'');
  (S.bb||[]).forEach(e=>{const G=e.g,I=G?null:IT(e.id);if(!G&&!I)return;
   add({key:'b:'+e.k,n:G?G.n:I.n,sub:G?`Level ${G.lv}`:I.junk?'Junk':I.lv>1?'Level '+I.lv:'',det:G?gearStat(G):(I.d||''),cmp:G?()=>cmpLine(gI(G)):null,p:e.v,have:e.n,bb:1,btn:'Buy back',
    ic:G?iico('g:',G):iico(e.id,I),col:G?RARC[G.rar||0]:(I.pc||RARC[I.rar||0]),dc:G?RARD[G.rar||0]:RARD[I.rar||0],one:!!G||e.n<2,
    go:n=>{n=Math.min(n,e.n);if(!n||S.coin<e.v*n)return;if(!room(G?null:e.id))return toast('Your pack is full.','note');S.coin-=e.v*n;
     if(G){S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;S.gear[S.gearN]=G;gain('g:'+S.gearN)}else gain(e.id,n);e.n-=n;if(e.n<=0)S.bb.splice(S.bb.indexOf(e),1)}})})}
 const all=secs.flatMap(x=>x.c),sel=all.find(c=>c.key===trSel)||null;if(!sel)trSel=null;
 const qmax=!sel||sel.one?1:sel.sell?sel.have:sel.bb?Math.max(1,Math.min(sel.have,Math.floor(S.coin/sel.p))):Math.max(1,Math.min(20,Math.floor(S.coin/sel.p)));trN=Math.max(1,Math.min(trN,qmax));
 const price=(p,plus)=>`<span class="trp">${coinI}${plus?'+':''}${p}</span>`;
 let h=`<div class="trwin"><div class="trhd">${trBadge(N.tr)}<div class="trti"><h3>${N.n}</h3><small>${T_.n} · ${LOC[N.at].n}</small></div><span id="shopx" role="button" aria-label="Close">×</span></div>
 <div class="trtabs" role="tablist"><button data-tab="buy" role="tab" class="${trTab==='buy'?'on':''}">Buy</button><button data-tab="sell" role="tab" class="${trTab==='sell'?'on':''}">Sell${ks.length?`<i>${ks.length}</i>`:''}</button><button data-tab="bb" role="tab" class="${trTab==='bb'?'on':''}">Buyback${(S.bb||[]).length?`<i>${S.bb.length}</i>`:''}</button></div>
 <div class="trmain"><div class="trbody"><div class="trmoney"><span>Your money</span><b>${coinI}${S.coin}</b>${fac?`<span class="trrep">${FAC[fac]}: ${REPL[r]}${r?` · ${Math.round(REPD[r]*100)}% off`:''}</span>`:''}</div>`;
 if(trTab==='sell'&&jv)h+=`<button class="c trjunk" id="selljunk">Sell all junk · +${jv}p</button>`;
 for(const x of secs){h+=`<h4 class="trsec">${x.t}</h4>${x.note?`<div class="trnote">${x.note}</div>`:''}<div class="trgrid">`;
  for(const c of x.c){const dear=!c.sell&&S.coin<c.p;h+=`<button class="trc${c.key===trSel?' on':''}${dear?' dear':''}${c.dis?' off':''}" data-k="${escH(c.key)}"><span class="tric" style="color:${c.col||'inherit'}">${c.ic}${c.have>1?`<em>${c.have}</em>`:''}</span><span class="trtx"><b${c.dc&&c.dc!=='inherit'?` style="color:${c.dc}"`:''}>${c.n}</b>${c.sub?`<small>${c.sub}</small>`:''}${price(c.p,c.sell)}</span></button>`}
  if(!x.c.length)h+=`<p class="trnone">${trTab==='sell'?'You carry nothing a trader wants.':trTab==='bb'?'Nothing sold yet. What you sell to any trader waits here, and you can buy it back for what you were paid.':'Nothing left today. Come back tomorrow.'}</p>`;h+='</div>'}
 h+='</div><div class="trft">';
 if(sel){const n=trN,tot=sel.p*n,can=sel.sell||(S.coin>=tot&&!sel.dis);
  h+=`<div class="trsel"><span class="tric" style="color:${sel.col||'inherit'}">${sel.ic}</span><div><b${sel.dc&&sel.dc!=='inherit'?` style="color:${sel.dc}"`:''}>${sel.n}</b><small>${sel.det||sel.sub||''}</small>${sel.cmp?sel.cmp():''}</div></div><div class="trgo">`;
  if(qmax>1)h+=`<div class="trq"><button id="trqm" aria-label="One fewer"${n<=1?' disabled':''}>−</button><span>${n}</span><button id="trqp" aria-label="One more"${n>=qmax?' disabled':''}>+</button></div>`;
  h+=`<button id="trdo"${can?'':' disabled'}>${sel.dis?sel.n:!can?'Not enough coin':`${sel.sell?'Sell':sel.btn||'Buy'} · ${price(tot,sel.sell)}`}</button></div>`;
  if(sel.sell&&qmax>1)h+=`<button id="trall">Sell all ${sel.have} · ${price(sel.p*sel.have,1)}</button>`}/* v10.84: the whole stack in one tap */
 else h+=`<div class="trhint">${trTab==='buy'?'Tap something to see it closer, then buy it here.':trTab==='bb'?((S.bb||[]).length?'Tap something you sold to buy it back.':'Things you sell will wait here.'):ks.length?'Tap something from your pack to sell it.':'Your pack holds nothing to sell.'}</div>`;
 h+='</div></div></div>';
 const el=$('#shop'),ob=el.querySelector('.trbody'),y0=top||!ob?0:ob.scrollTop;el.innerHTML=h;const nb=el.querySelector('.trbody');if(nb)nb.scrollTop=y0;
 $('#shopx').onclick=closeBook;
 el.querySelectorAll('.trtabs button').forEach(b=>b.onclick=()=>{if(trTab===b.dataset.tab)return;trTab=b.dataset.tab;trSel=null;trN=1;SFX.pick&&SFX.pick();drawTrade(k,1)});
 el.querySelectorAll('.trc').forEach(b=>b.onclick=()=>{const kk=b.dataset.k;if(trSel!==kk){trSel=kk;trN=1}drawTrade(k)});
 if($('#trqm'))$('#trqm').onclick=()=>{trN--;drawTrade(k)};if($('#trqp'))$('#trqp').onclick=()=>{trN++;drawTrade(k)};
 if($('#trdo'))$('#trdo').onclick=()=>{if(!sel)return;sel.go(trN);SFX.coin();render();save();trN=1;drawTrade(k)};
 if($('#trall'))$('#trall').onclick=()=>{if(!sel||!sel.sell)return;sel.go(sel.have);SFX.coin();render();save();trN=1;drawTrade(k)};
 if($('#selljunk'))$('#selljunk').onclick=()=>{for(const id of Object.keys(S.inv)){const I=IT(id);if(I&&I.junk){const v=Math.round(I.val*ST.sellMul);S.coin+=v*S.inv[id];bbAdd(id,S.inv[id],v,null);delete S.inv[id]}}if(trSel&&!S.inv[trSel.slice(2)])trSel=null;SFX.coin();render();save();drawTrade(k)}}

/* followed quests: up to three, all shown at once (screen, map, minimap). A new quest is followed when there is room; a new Epic chapter always is
   (it takes the place of the oldest side quest). Until you choose, the newest is followed; once you stop following everything, nothing is (S.pinOff). */
const PINMAX=3;
function pinsGet(){if(!Array.isArray(S.pins))S.pins=S.pin?[S.pin]:[];const ok=id=>QUESTS[id]&&qOn(id);S.pins=S.pins.filter(ok).slice(0,PINMAX);if(S.pins.length||S.pinOff)return S.pins;const on=Object.keys(S.q).filter(ok);return on.length?[on[on.length-1]]:[]}
function pinToggle(id){const was=pinsGet().slice();if(!S.pins.length&&!S.pinOff)S.pins=was;const i=S.pins.indexOf(id);if(i>=0){S.pins.splice(i,1);S.pinOff=S.pins.length?0:1;return}S.pinOff=0;S.pins.push(id);if(S.pins.length>PINMAX){const d=S.pins.shift();toast(`No longer following ${QUESTS[d].n}. You can follow three quests at once.`,'note')}}
function objOf(id){const q=QUESTS[id],sq=S.q[id],t=/^(kill|loot|gather|dfind)$/.test(q.type)&&q.cnt>1&&sq&&sq.st==='on'&&(sq.c||0)<q.cnt?`${q.n} ${sq.c||0}/${q.cnt}`:q.n,ep=!!q.ep,X=o=>Object.assign(o,{t,ep,qid:id});
 if(q.type==='deliver'||q.type==='talk')return X({k:'npc',id:q.to});if(qReady(q))return X({k:'npc',id:qRet(q)});
 if(q.type==='visit')return X({k:'loc',id:q.at});if(q.type==='boss'){const Lr=LAIRS[q.lair];return X(Lr.pt?{k:'pt',x:Lr.pt[0],y:Lr.pt[1],reg:q.reg,r:60}:{k:'loc',id:Lr.at})}
 if(q.type==='clear'||q.type==='leader')return X({k:'loc',id:q.site});if(q.type==='dungeon'||q.type==='dfind')return X({k:'loc',id:q.dg});
 if(q.type==='slay'&&CSF[q.foe])return X({k:'pt',x:CSF[q.foe].at[0],y:CSF[q.foe].at[1],reg:q.reg,r:45});if(q.type==='gather')return X({k:'qprop',id});
 const R=REGN[q.reg],A=q.area||[(R.x0+R.x1)/2,200];return X({k:'pt',x:A[0],y:A[1],reg:q.reg})}
/* v11.15 (DT): tracked deeds: up to two zone slayer deeds, shown in the tracker and on the map with the grounds where their kind roams */
const DT={ON:!/[?&]dtrk=0/.test(location.search),MAX:2,COL:['#b4471f','#2f6f9a','#7a3f8f'],show:null};const DAC={};
function dFind(id){const m=/^z(\d)_[sa]_(.+)$/.exec(id||'');if(!m)return null;return zDeeds(+m[1]).find(D=>D.id===id)||null}
function dtrGet(){if(!DT.ON)return[];S.dtr=(S.dtr||[]).filter(id=>{const D=dFind(id);return D&&!(S.dd&&S.dd[id])}).slice(0,DT.MAX);return S.dtr}
function dtrToggle(id){const L=dtrGet(),i=L.indexOf(id);if(i>=0){L.splice(i,1);return false}L.push(id);if(L.length>DT.MAX){const o=dFind(L.shift());if(o)toast(`No longer tracking ${o.n}. You can track two deeds at once.`,'note')}return true}
function dAreas(D){if(!DAC[D.id]){const t=D.t;DAC[D.id]=W3.deedAreas?W3.deedAreas(D.reg,(k,u)=>SLOF[u.as||k]===t||SLOF[k]===t):[]}return DAC[D.id]}
const dShort=D=>D.n.replace(/ of the .*$/,'');
let DOC=null,DOT=0;function dObjs(){const L=dtrGet();if(!L.length)return[];const nw=Date.now();if(DOC&&nw-DOT<1500&&DOC.k===L.join())return DOC.v;const me=W3.me?W3.me():{x:S.px,z:S.pz},mx=me.x/6+300,my=me.z/6+200;
 const v=L.map(id=>{const D=dFind(id);const A=dAreas(D);if(!A.length)return null;let b=A[0],bd=1e9;for(const a of A){const d=Math.hypot(a.x-mx,a.y-my)-a.r;if(d<bd){bd=d;b=a}}const n=dNeed(D),c=Math.min(n,D.prog()|0);
  return{k:'pt',x:b.x,y:b.y,r:b.r*6,t:`${dShort(D)} · ${c} / ${n}`,ep:false,dd:1,qid:'d:'+id}}).filter(Boolean);DOC={k:L.join(),v};DOT=nw;return v}
function objectives(){return pinsGet().map(objOf).concat(dObjs())}
function objective(){return objectives()[0]||null}
function entered(id){S.loc=id;if(id!=='wild'){const first=!S.known[id];S.known[id]=1;const L_=LOC[id];if(first){toast(`<b>${L_.n}</b>${L_.site?' · '+(S.calm&&S.calm[id]?CALML[S.calm[id]]:siteLabel(id)):L_.dg?' · '+dgLabel(id):''}`,(L_.site&&!(S.calm&&S.calm[id]))||L_.dg?'danger':'','loc');note(`<b>${L_.n}</b> · ${L_.d}`);chron('Came to '+L_.n+'.')}
  for(const qid in S.q){const q=QUESTS[qid];if(q.type==='visit'&&q.at===id&&S.q[qid].st==='on'&&!S.q[qid].seen){S.q[qid].seen=1;toast(`${q.n}: you have seen it. Go back to ${NPC[q.giver].n}.`,'quest','qc:'+qid)}}}render()}
function enteredRegion(n){if(!n||S.reg===n)return;const was=S.reg;S.reg=n;if(WXN[n]||WXN[was])pickWx(WXN[n]||WXS[season()]);const R=REGN[n];toast(`<b>${R.n}</b> <span class="tsub">· levels ${R.lo}–${R.hi}</span>`,'quest','reg');if(S.lvl<R.lo-1)setTimeout(()=>toast('The creatures here are stronger than you. Go carefully.','danger','reg2'),2600)}
/* things in the world */
function qInJ(id){const q=QUESTS[id];if(!q||!qOn(id))return false;if(!q.ep)return true;const cur=Object.values(QUESTS).filter(x=>x.ep).sort((a,b)=>a.ep[0]-b.ep[0]||a.ep[1]-b.ep[1]).find(x=>!qDone(x.id));return !!cur&&cur.id===id}
function propOK(p){if(p.kind==='skclue')return !p.found;if(p.kind==='sbox'&&S.calm&&S.calm[p.id.slice(5)])return false;if(p.kind==='cstall'){const st_=S.calm&&S.calm[p.site];return !!(st_&&CALMF[st_])&&npcOn(NPC[p.tr])}if(p.kind==='dghoard'&&!p.open)return false;if(p.kind==='startchest')return !(S.f&&S.f.kit0)&&(S.lvl||1)<=5;const d=S.props[p.id];if(p.kind==='node')return !!S.craft&&S.craft===p.craft&&(d===undefined||day()-d>=1);if(p.q){return qInJ(p.q)&&d===undefined&&S.q[p.q].c<QUESTS[p.q].cnt}if(d===undefined)return true;return day()-d>=(p.kind==='berry'?2:p.kind==='chest'||p.kind==='barrel'||p.kind==='sbox'||p.kind==='dgchest'||p.kind==='dghoard'?2:3)}
function gatherNode(p){if(S.craft!==p.craft)return;if(crRank()<p.tier)return toast(`Only a ${CRANK[p.tier-1]} ${CRAFTN(S.craft)} can work this. You are ${/^[AEIOU]/.test(CRANK[crRank()-1])?'an':'a'} ${CRANK[crRank()-1]}: craft more to rise.`,'note');
 if(!has(p.mat)&&Object.keys(S.inv).length>=BAGMAX)return toast('Your pack is full.','note');SFX.pick();S.props[p.id]=day();const n=1+(Math.random()<.4?1:0),was=crRank();gain(p.mat,n);sxGather(p);S.cx=(S.cx||0)+(p.tier>=crRank()?3:1);
 toast(`${ITEMS[p.mat].n} +${n}<br><span style="font-size:14px">${S.cx} craft experience</span>`,'good');if(crRank()>was)crRankUp();render();save()}
function gather(p){if(p.kind==='node')return gatherNode(p);SFX.pick();S.props[p.id]=day();const k=p.kind;
 if(p.q){const q=QUESTS[p.q],s=S.q[p.q];S.props[p.id]=1e9;s.c++;qcToast(q,s)}
 else if(k==='foil'){gain('kingsfoil');note('Small white flowers, long dark leaves, a scent like a clean wind. Summerleaf.');toast('Summerleaf +1','good','gath')}
 else if(k==='startchest'){openKit0();return}
 else if(k==='sbox'){const lv=W3.lvAt(p.x,p.z),got=lootRoll(lv,{gear:1,gear2:.35,boost:18,minRar:1,pot:.8,food:.3,junk:0}),c=3+lv*2;S.coin+=c;lootToast(got,'In the strongbox');toast(`${c} pennies.`,'note')}
 else if(k==='dgchest'||k==='dghoard'){const lv=p.lv||S.lvl,h=k==='dghoard',G_=S.dg=S.dg||{},R_=G_[p.dg]=G_[p.dg]||{},first=h&&!R_.h;
  const got=lootRoll(lv,h?(first?{gear:1,gear2:1,boost:75,minRar:3,pot:1,food:.5,junk:0}:{gear:1,gear2:.6,boost:40,minRar:2,pot:1,food:.5,junk:0}):{gear:1,gear2:.4,boost:20,minRar:1,pot:.8,food:.3,junk:0}),c=(h?14:5)+lv*(h?4:2);
  if(h)R_.h=(R_.h||0)+1;S.coin+=c;sxChest(got);lootToast(got,h?'In the hoard':'In the chest');toast(`${c} pennies.`,'note')}
 else if(k==='chest'||k==='barrel'){const lv=W3.lvAt(p.x,p.z),ch=k==='chest',got=cacheLoot(lv,ch);if(ch)sxChest(got);lootToast(got,ch?'In the chest':'In the barrel');if(!got.length&&!got.full)toast(ch?'The chest is empty; someone was here first.':'Nothing but old straw.','note')}
 else if(k==='berry'){const n=Math.round((4+S.lvl/2+(S.trait==='knife'?2:0)+(S.call==='ranger'?1:0))*ST.healMul);S.hp=Math.min(S.hpMax,S.hp+n);note(pick(['Late blackberries and hazelnuts.','Sloes, and mushrooms you are sure of.','Crab-apples, sharp and good.']));toast(`+${n*10} Health`,'good','heal')}
 render();save()}
function trig(n){}
function siteCleared(id){const s=SITES[id];if(!s)return;S.sc=S.sc||{};S.sc[id]=S.t;S.known[id]=1;const lv=s.lv,dm=lv>=S.lvl?Math.min(1.3,1+(lv-S.lvl)*.1):Math.max(.25,1-(S.lvl-lv)*.15),
 xp=Math.max(1,Math.round(xpNeedL(lv)*.08*dm*(s.kind==='outpost'?1.25:1))),c=4+lv*3;gainXP(xp);S.coin+=c;
 toast(`<b>${s.n}</b> is cleared.<br>${xp} experience · ${c} pennies`,'quest');chron(`Cleared ${s.n}.`);try{qCount('clear',id,s.reg)}catch(e){}render();save()}
function foeKilled(k,tag,cleared,reg,lv,boss,xj,raw){
 {S.dk=S.dk||{};const fm=W3.fam(k);S.dk[fm]=(S.dk[fm]||0)+1;if(!boss)zKill(k,reg)}
 killRep(reg,lv,k,boss);{const kf=boss?.15:.014,dm=lv>=S.lvl?Math.min(1.3,1+(lv-S.lvl)*.1):Math.max(.25,1-(S.lvl-lv)*.15);gainXP(Math.max(1,Math.round(xpNeedL(lv)*kf*dm)))}
 qCount('kill',k,reg,raw);qCount('loot',k,reg,raw);
 const coin=n=>{S.coin+=n;toast(`${n} pennies.`,'note')};
 if(boss){S.f['boss_'+boss]=1;S.bk=S.bk||{};S.bk[boss]=S.t;const L_=LAIRS[boss],Q_=QUESTS[L_.q];chron(`Slew ${L_.n}.`);toast(`${L_.n} is dead.`+(Q_&&qOn(L_.q)?`<br>Return to ${NPC[Q_.ret||Q_.giver].n}.`:''),'quest');coin(10*lv);
  setTimeout(()=>lootToast(lootRoll(lv,L_.best?{gear:1,gear2:1,boost:75,minRar:3,pot:1,food:.5,junk:0}:{gear:1,gear2:.6,boost:40,minRar:2,pot:1,food:.5,junk:0}).concat(sxBoss(boss)),'Spoils of '+L_.n),900);render();save();return}
 const r=Math.random(),tier=reg||1,ldr=typeof tag==='string'&&tag.slice(0,3)==='ld:',lead=ldr||k==='wolfL'||k==='gobchief'||k==='troll'||k==='bear',got=[];
 if(typeof tag==='string'&&tag.slice(0,3)==='cs:')qCount('slay',tag.slice(3),reg);
 if(ldr){const s_=SITES[tag.slice(3)];if(s_)chron(`Slew ${s_.lead} of ${s_.n}.`);coin(6+lv*2);qCount('leader',tag.slice(3),reg)}
 if((k==='wolf'||k==='wolfL')&&r<.22&&gain('pelt'))got.push('pelt');if(k==='warg'&&r<.3&&gain('fang'))got.push('fang');if(k==='bear'&&r<.75&&gain('claw'))got.push('claw');
 if(k==='spider'&&r<.26&&gain('silk'))got.push('silk');if((k==='goblin'||k==='gobarcher'||k==='gobchief')&&r<.19&&gain('trinket'))got.push('trinket');if((k==='ghoul'||k==='wight'||k==='shade')&&r<.15&&gain('gold'))got.push('gold');
 if(k==='boar')coin(3+tier*2);if(k==='spear')coin(2+rnd(4));if(k==='gobchief')coin(8+tier*4);if(k==='troll')coin(15+rnd(15));
 if(S.craft==='forester'&&['wolf','wolfL','warg','bear','boar','snowwolf','shadowwarg'].includes(k)&&Math.random()<.4&&gain('m:hide'+matTier(reg||1)))got.push('m:hide'+matTier(reg||1));
 const LOOT0=/[?&]loot=0/.test(location.search);if(LOOT0){const bx=reg===8?1.6:reg>4?1.25:1;got.push(...lootRoll(lv,{gear:(ldr?.55:lead?.22:.065)*bx,boost:(ldr?22:lead?10:0)+(reg===8?25:reg>4?8:0),pot:.1,food:.05,junk:.33,jk:xj||JTAB[k]}))}
 else{/* v11.15: foes drop less, and plain things: Common and now and then Uncommon; a camp leader up to Rare. Better from bosses, quests and crafting */
  const bx=reg===8?1.2:reg>4?1.1:1;got.push(...lootRoll(lv,ldr?{gear:.45,cap:2,up:[.75,.33],jw:.35,pot:.07,food:.05,junk:.25,jk:xj||JTAB[k]}:lead?{gear:.12,cap:1,up:[.5],jw:.25,pot:.07,food:.05,junk:.25,jk:xj||JTAB[k]}:{gear:.035*bx,cap:1,up:[.25],jw:.15,pot:.07,food:.05,junk:.25,jk:xj||JTAB[k]}))}/* v10.83: a quarter fewer arms, armour and junk from foes */lootToast(got);
 render();save()}
function fallen(){
 if(fading||W3.falling&&W3.falling())return;
 /* v11.13: beaten in a skirmish: the fight is lost, nothing else */
 if(W3.skrOn&&W3.skrOn()&&W3.mp&&W3.mp.skMates&&W3.mp.skMates()>0){const go=()=>{if(fading)return;skRise()};if(W3.fall&&W3.fall(go))return;go();return}
  if(W3.skrOn&&W3.skrOn()){const go=()=>{if(fading)return;skrLost()};if(W3.fall&&W3.fall(go))return;go();return}
 if(S.trait==='penny'&&S.f.penny!==day()){S.f.penny=day();S.hp=3;toast('The penny turns in your pocket. Somehow, you are still standing.','good');render();return}
 /* v10.91: the hero falls first; the world fades once he lies still, and he gets up where he wakes */
 const go=()=>{if(fading)return;W3.foeClear();const to=W3.nearHaven();let lost=0;
 fade('The world tilts, and goes away.',()=>{advance(1440-(S.t%1440)+480);S.hp=Math.ceil(S.hpMax/2);lost=Math.ceil(S.coin/4);S.coin-=lost;S.loc=to;S.known[to]=1;W3.teleport(to);if(W3.wake)W3.wake();chron('Fell, and was carried to '+LOC[to].n+'.')},
  ()=>toast(`You wake at ${LOC[to].n}. A day gone, and your purse lighter by ${lost} pennies.`,''))};
 if(W3.fall&&W3.fall(go))return;go()}
/* ---------- MAP & JOURNAL ---------- */
let mapSel=null;
/* ---------- the world map: an inked, hand-drawn chart ---------- */
const MAPUP={webbed:1},MAPINK='#3b2a18',MAPPAPER='#e6d6ad';const MLB=[];
const MPL={c:null,w:{}};
function mapPlan(QS){/* a place's name goes below its mark, or above, or beside it: wherever it covers least; the lands' own names look for open ground near the top of the land; then everything looks again, now that the others have settled */
 const F=[],T=[],I=[],c=MPL.c||(MPL.c=document.createElement('canvas').getContext('2d')),wd=(t,big)=>{const k=(big?'c':'')+t;if(MPL.w[k])return MPL.w[k];c.font=(big?'11.5px':'9px')+" 'IM Fell English SC',Georgia,serif";return MPL.w[k]=c.measureText(t).width+(big?t.length*.46:0)+3},
  lap=(b,o,gx,gy)=>{const ix=Math.min(b[2],o[2])-Math.max(b[0],o[0])+(gx||0),iy=Math.min(b[3],o[3])-Math.max(b[1],o[1])+(gy||0);return ix>0&&iy>0?ix*iy:0};
 F.push([536,328,576,368,2],[18,366,80,385,2]);
 for(const id in LOC){const L_=LOC[id];if(id==='wild')continue;const kn=S.known[id],lair=L_.kind==='lair';if((L_.site||L_.dg)&&!kn)continue;if(lair&&!kn&&!Object.keys(LAIRS).some(b=>LAIRS[b].at===id&&qOn(LAIRS[b].q)))continue;
  const big=L_.kind==='city',x=L_.x,y=L_.y,h=big?11:8.5,e=big?14:9.5;I.push([x-e,y-e,x+e,y+e]);F.push([x-h,y-h,x+h,y+(big?7:7.5),2.4,id]);if(QS[id]){const cx=x+(big?14:11),cy=y-(big?12:9);F.push([cx-6,cy-7,cx+6,cy+7,2])}
  const t=kn||!lair?L_.n:'?',w=wd(t,big);T.push({id,x,y,big,fs:big?11.5:9,w,b:null,p:null,d:[x-w/2,y+8,x+w/2,y+(big?18:17)]})}
 const key=T.map(t=>t.id+(t.w|0)).join()+'|'+Object.keys(QS).join();if(key===MPL.k&&MPL.o)return MPL.o;MPL.k=key;/* nothing new on the map: as it was */
 T.sort((a,b)=>(b.big-a.big)||(b.w-a.w));const G=[];MPL.t={};
 const titles=n=>{G.length=0;for(let r=1;r<=8;r++){const R=REGN[r],r0=R.north?-322:r===3?80:36,c0=(R.x0+R.x1)/2,w=R.n.replace('The ','').length*11.2+4;let bs=1e9,bt=[c0,r0];
   for(let dy=0;dy<=(r===3?40:124);dy+=4)for(const dx of[0,-8,8,-16,16,-24,24,-32,32]){const cx=c0+dx,ry=r0+dy;if(cx-w/2<Math.max(14,R.x0-6)||cx+w/2>Math.min(586,R.x1+6))continue;let v=dy*.42+Math.abs(dx)*.4;
    for(const b of[[cx-w/2,ry-10,cx+w/2,ry+1.5],[cx-23,ry+1.5,cx+23,ry+11]]){for(const o of I){const a=lap(b,o);if(a)v+=a*.8+4}for(const t of T){const a=lap(b,n?t.b:t.d,2,0);if(a)v+=a*(n?.8:.45)}}if(v<bs){bs=v;bt=[cx,ry]}}
   MPL.t[r]=bt;const[cx,ry]=bt;G.push([cx-w/2,ry-10,cx+w/2,ry+2],[cx-23,ry+2,cx+23,ry+11])}},
 pick=t=>{const{x,y,w,fs}=t,dn=t.big?16:15,up=t.big?-13:-11,sd=t.big?14:11,C=[[x,y+dn,'middle',0],[x,y+up,'middle',3]];
  for(const s of[10,20,30])for(const d of[-1,1])C.push([x+d*s,y+dn,'middle',2+s*.22],[x+d*s,y+up,'middle',5+s*.22]);
  C.push([x+sd,y+3,'start',6],[x-sd,y+3,'end',6],[x+sd,y+9,'start',8],[x-sd,y+9,'end',8],[x+sd,y-4,'start',9],[x-sd,y-4,'end',9],[x,y+dn+8,'middle',16],[x,y+up-8,'middle',18]);
  let bs=1e9;for(const c of C){let cx=c[0];const cy=Math.min(389,Math.max(-338,c[1])),a=c[2],x0=a==='middle'?cx-w/2:a==='start'?cx:cx-w,sh=x0<10?10-x0:x0+w>590?590-x0-w:0;if(Math.abs(sh)>w*.45)continue;cx+=sh;const b=[x0+sh,cy-fs*.78,x0+sh+w,cy+fs*.24];let v=c[3];
   for(const o of F){const q=lap(b,o);if(q)v+=q*o[4]*(o[5]===t.id?.7:1)}for(const o of G){const q=lap(b,o);if(q)v+=q*1.6}
   for(const o of T){if(o===t||!o.b)continue;const q=lap(b,o.b,6,.6);if(q)v+=(q+4)*3}
   if(v<bs){bs=v;t.b=b;t.p=[cx,cy,a]}}};
 for(let n=0;n<3;n++){titles(n);for(let k=0;k<(n?2:3);k++)for(const t of T)pick(t)}
 const O={};for(const t of T)O[t.id]=t;return O}
function mapLab(id,L_,big,txt){const pl_=MPL.o&&MPL.o[id];if(pl_&&pl_.p){MLB.push(pl_.b,[L_.x-8,L_.y-8,L_.x+8,L_.y+8]);return pl_.p}const fs=big?11.5:9,w=String(txt).length*fs*.56+3,x=L_.x,y=L_.y;
 const fit=(cx,a)=>a==='middle'?Math.min(596-w/2,Math.max(4+w/2,cx)):a==='start'?Math.min(596-w,Math.max(4,cx)):Math.min(596,Math.max(4+w,cx));
 const box=(cx,cy,a)=>{const x0=a==='middle'?cx-w/2:a==='start'?cx:cx-w;return[x0,cy-fs*.8,x0+w,cy+fs*.25]};
 const ov=b=>{let s=0;for(const o of MLB){const ix=Math.min(b[2],o[2])-Math.max(b[0],o[0]),iy=Math.min(b[3],o[3])-Math.max(b[1],o[1]);if(ix>0&&iy>0)s+=ix*iy}return s};
 let pick=[x,y+(MAPUP[id]?-13:big?15:13),'middle'];
 if(L_.site){let bs=1e9;for(const c of[[x,y+13,'middle'],[x,y-11,'middle'],[x+11,y+3,'start'],[x-11,y+3,'end'],[x,y+22,'middle'],[x,y-20,'middle']]){const cc=[fit(c[0],c[2]),Math.min(393,Math.max(-346,c[1])),c[2]],v=ov(box(cc[0],cc[1],cc[2]));if(v<bs){bs=v;pick=cc;if(!v)break}}}
 MLB.push(box(pick[0],pick[1],pick[2]),[x-8,y-8,x+8,y+8]);return pick}
function mapRng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const mapRiverX=y=>192+6*Math.sin(y*.03)+3*Math.sin(y*.071+1);
const MAPRIDGES=[[[333,58],[378,40],[420,52],[474,40]],[[342,346],[390,364],[432,344],[474,362]]];
/* small inked glyphs, drawn at x,y (y is the foot of the glyph) */
const MG={
 mtn:(x,y,s)=>{const w=6.5*s,h=9*s;return`<path d="M${x-w} ${y}L${x-w*.25} ${y-h}L${x+w*.15} ${y-h*.7}L${x+w*.4} ${y-h*.88}L${x+w} ${y}" fill="${MAPPAPER}" stroke="${MAPINK}" stroke-width=".9" stroke-linejoin="round"/><path d="M${x-w*.25} ${y-h}L${x+w*.05} ${y-h*.45}L${x-w*.05} ${y-h*.2}M${x+w*.4} ${y-h*.88}L${x+w*.6} ${y-h*.4}" fill="none" stroke="${MAPINK}" stroke-width=".55"/><path d="M${x+w*.15} ${y-h*.55}l${w*.3} ${h*.5}M${x+w*.35} ${y-h*.55}l${w*.3} ${h*.5}" stroke="${MAPINK}" stroke-width=".4" opacity=".7"/>`},
 pine:(x,y,s)=>`<path d="M${x} ${y-8*s}L${x+3.2*s} ${y-2*s}L${x+1.4*s} ${y-2.4*s}L${x+3.8*s} ${y}L${x-3.8*s} ${y}L${x-1.4*s} ${y-2.4*s}L${x-3.2*s} ${y-2*s}Z" fill="#5d7a48" stroke="${MAPINK}" stroke-width=".6" stroke-linejoin="round"/><path d="M${x} ${y}v${1.6*s}" stroke="${MAPINK}" stroke-width=".7"/>`,
 oak:(x,y,s)=>`<path d="M${x} ${y}v-${3*s}" stroke="${MAPINK}" stroke-width=".8"/><path d="M${x-3.6*s} ${y-3.4*s}q-1-3.4 2-4.2q1.6-2.6 3.4-.4q3-.6 2.4 2.8q1.4 2.4-1.6 2.6q-2.4 1.6-6.2-.8z" fill="#7f9a52" stroke="${MAPINK}" stroke-width=".6"/>`,
 tuft:(x,y)=>`<path d="M${x-3} ${y}q1-2.5 1.2-3.4M${x} ${y}v-3.6M${x+3} ${y}q-1-2.5-1.2-3.4" fill="none" stroke="${MAPINK}" stroke-width=".55" opacity=".6"/>`,
 rock:(x,y,s)=>`<path d="M${x-3.5*s} ${y}l${1*s} ${-3*s}l${2.6*s} ${-1.2*s}l${2.6*s} ${1.6*s}l${.8*s} ${2.6*s}z" fill="#c9bd98" stroke="${MAPINK}" stroke-width=".6"/><path d="M${x+.2*s} ${y-4*s}l${.6*s} ${4*s}" stroke="${MAPINK}" stroke-width=".4"/>`,
 hill:(x,y,s)=>`<path d="M${x-6*s} ${y}q${6*s} ${-7*s} ${12*s} 0" fill="none" stroke="${MAPINK}" stroke-width=".7"/><path d="M${x+1*s} ${y-3*s}l${1.4*s} ${2.6*s}M${x+3*s} ${y-2*s}l${1.2*s} ${1.8*s}" stroke="${MAPINK}" stroke-width=".45" opacity=".7"/>`,
 barrow:(x,y)=>`<path d="M${x-5} ${y}q5-5.5 10 0z" fill="#b9b49a" stroke="${MAPINK}" stroke-width=".6"/><path d="M${x-.5} ${y-2.6}v-2.4m-1 .9h2" stroke="${MAPINK}" stroke-width=".5"/>`,
 dead:(x,y)=>`<path d="M${x} ${y}v-7m0 2.6l-2.4-2.2m2.4 .6l2-2.4m-2 4.6l2.6-1.4" fill="none" stroke="${MAPINK}" stroke-width=".7" stroke-linecap="round"/>`,
 marsh:(x,y)=>`<path d="M${x-4} ${y}h8M${x-2.5} ${y+1.6}h5M${x-1} ${y}v-3M${x+1.4} ${y}v-2.2" stroke="#4a5a52" stroke-width=".5"/>`,
 spine:(x,y,s)=>`<path d="M${x} ${y-8*s}L${x+3.2*s} ${y-2*s}L${x+1.4*s} ${y-2.4*s}L${x+3.8*s} ${y}L${x-3.8*s} ${y}L${x-1.4*s} ${y-2.4*s}L${x-3.2*s} ${y-2*s}Z" fill="#dfe6e6" stroke="${MAPINK}" stroke-width=".6" stroke-linejoin="round"/>`,
 brock:(x,y,s)=>`<path d="M${x-3.5*s} ${y}l${1*s} ${-3*s}l${1.2*s} ${-3.2*s}l${1.6*s} ${2.6*s}l${2.4*s} ${.4*s}l${.8*s} ${3.2*s}z" fill="#5a5450" stroke="${MAPINK}" stroke-width=".6"/>`,
 pool:(x,y)=>`<ellipse cx="${x}" cy="${y-1}" rx="4.2" ry="1.8" fill="#8a9a5a" stroke="#4a5a32" stroke-width=".5"/>`
};
/* place icons */
const PI={
 city:(x,y,c)=>`<g transform="translate(${x} ${y})"><path d="M-9 4V-3h2v-2h2v2h2v-2h2v2h2v-2h2v2h2V4z" fill="#efe2bf" stroke="${MAPINK}" stroke-width=".9"/><path d="M-12 4V-6h5V4M7 4V-6h5V4" fill="#efe2bf" stroke="${MAPINK}" stroke-width=".9"/><path d="M-12.6 -6L-9.5 -10.5L-6.4 -6zM6.4 -6L9.5 -10.5L12.6 -6z" fill="#9c3a22" stroke="${MAPINK}" stroke-width=".8"/><path d="M-2 4v-4q2-2.4 4 0v4" fill="${MAPINK}"/><path d="M0 -5V-14" stroke="${MAPINK}" stroke-width=".8"/><path d="M0 -14l5 1.6-5 1.6z" fill="${c||'#a8321e'}"/><path d="M-10.5 -2.5h2M8.5 -2.5h2" stroke="${MAPINK}" stroke-width=".8"/></g>`,
 village:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-8 3v-5h7v5z" fill="#efe2bf" stroke="${MAPINK}" stroke-width=".8"/><path d="M-9.2 -2L-4.5 -6.6L.2 -2z" fill="#8a4a2a" stroke="${MAPINK}" stroke-width=".8"/><path d="M0 3V-3h8v6z" fill="#efe2bf" stroke="${MAPINK}" stroke-width=".8"/><path d="M-1.2 -3L4 -8.4L9.2 -3z" fill="#a0602e" stroke="${MAPINK}" stroke-width=".8"/><path d="M3 3V0h2v3M-5.2 3V.6h1.4V3" fill="${MAPINK}"/><path d="M6.4 -6.6v-2.6" stroke="${MAPINK}" stroke-width="1.2"/></g>`,
 camp:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-8 3L0 -7L8 3z" fill="#d9c79a" stroke="${MAPINK}" stroke-width=".9" stroke-linejoin="round"/><path d="M0 -7L-2.4 3M0 -7l2.4 10" stroke="${MAPINK}" stroke-width=".6"/><path d="M-1.6 3L0 -2.6L1.6 3z" fill="${MAPINK}"/><path d="M0 -7v-4.4" stroke="${MAPINK}" stroke-width=".7"/><path d="M0 -11.4l4 1.3-4 1.3z" fill="#4a6a3a"/><path d="M-11 3.6h22" stroke="${MAPINK}" stroke-width=".6"/></g>`,
 ecamp:(x,y)=>`<g transform="translate(${x} ${y})"><circle r="9.4" fill="#7a1e12" fill-opacity=".16" stroke="#7a1e12" stroke-width=".7" stroke-dasharray="2 1.6"/><path d="M-7 3.4L0 -6L7 3.4z" fill="#5a3626" stroke="${MAPINK}" stroke-width=".9" stroke-linejoin="round"/><path d="M-1.5 3.4L0 -1.6L1.5 3.4z" fill="${MAPINK}"/><path d="M0 -6v-4.2" stroke="${MAPINK}" stroke-width=".7"/><path d="M0 -10.2l4.2 1.3-4.2 1.3z" fill="#a8321e"/></g>`,
 outpost:(x,y)=>`<g transform="translate(${x} ${y})"><circle r="9.4" fill="#7a1e12" fill-opacity=".16" stroke="#7a1e12" stroke-width=".7" stroke-dasharray="2 1.6"/><path d="M-3.6 4V-4.4h7.2V4z" fill="#5a4a3a" stroke="${MAPINK}" stroke-width=".9"/><path d="M-4.8 -4.4V-7h1.6v1.2h1.6V-7h1.6v1.2h1.6V-7h1.6v1.2h1.6V-7h1.6v2.6z" fill="#5a4a3a" stroke="${MAPINK}" stroke-width=".7"/><path d="M-1 4V1.4h2V4z" fill="${MAPINK}"/><path d="M0 -7v-4" stroke="${MAPINK}" stroke-width=".7"/><path d="M0 -11l4.2 1.3-4.2 1.3z" fill="#a8321e"/></g>`,
 cave:(x,y)=>`<g transform="translate(${x} ${y})"><circle r="9.4" fill="#3a2a1e" fill-opacity=".18" stroke="#5a3a22" stroke-width=".7" stroke-dasharray="2 1.6"/><path d="M-8 4C-7 -2.5 -3.6 -6.5 0 -6.5S7 -2.5 8 4Z" fill="#a89a80" stroke="${MAPINK}" stroke-width=".9"/><path d="M-3.6 4C-3.3 .2 -1.8 -2 0 -2S3.3 .2 3.6 4Z" fill="${MAPINK}"/></g>`,
 delve:(x,y)=>`<g transform="translate(${x} ${y})"><circle r="9.4" fill="#3a2a1e" fill-opacity=".18" stroke="#5a3a22" stroke-width=".7" stroke-dasharray="2 1.6"/><path d="M-6 4.4V-2.4A6 6 0 0 1 6 -2.4V4.4Z" fill="#c8bca0" stroke="${MAPINK}" stroke-width=".9"/><path d="M-3.4 4.4V-1.6A3.4 3.4 0 0 1 3.4 -1.6V4.4Z" fill="${MAPINK}"/><path d="M-3.4 2.2h6.8M-3.4 .4h6.8" stroke="#8a7a5a" stroke-width=".7"/></g>`,
 lair:(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-6 -6L6 6M6 -6L-6 6" stroke="#7a1e12" stroke-width="2" stroke-linecap="round"/><path d="M-6.4 2.4l2.8 2.8M3.6 -5.2l2.8 2.8M6.4 2.4l-2.8 2.8M-3.6 -5.2l-2.8 2.8" stroke="${MAPINK}" stroke-width="1.4" stroke-linecap="round"/><circle r="9" fill="none" stroke="#7a1e12" stroke-width=".7" stroke-dasharray="2 1.6"/></g>`,
 quest:(x,y,epic)=>`<g transform="translate(${x} ${y})"><path d="M0 -6.4c3.6 0 5.4 1.8 5.4 4.6c0 3.4-3 5.2-5.4 7.4c-2.4-2.2-5.4-4-5.4-7.4c0-2.8 1.8-4.6 5.4-4.6z" fill="${epic?'#3d72c4':'#d8a72a'}" stroke="${MAPINK}" stroke-width=".8"/><path d="M0 -3.6v3.6" stroke="#fff8e0" stroke-width="1.5" stroke-linecap="round"/><circle cy="2.2" r=".85" fill="#fff8e0"/></g>`,
 goal:(x,y,ep)=>`<g transform="translate(${x} ${y})"><circle r="7" fill="none" stroke="${ep?'#3d72c4':'#c48a10'}" stroke-width="1.2" stroke-dasharray="2.2 1.6"><animate attributeName="r" values="6;9;6" dur="2.2s" repeatCount="indefinite"/></circle><path d="M0 -5.6l4 5.6-4 5.6-4-5.6z" fill="${ep?'#58aeff':'#ffd24a'}" stroke="${ep?'#0e2a4a':'#3a2a00'}" stroke-width=".9"/></g>`,
 me:(x,y,deg)=>`<g transform="translate(${x} ${y})"><circle r="9" fill="#c8321a" opacity=".18"><animate attributeName="r" values="7;12;7" dur="1.8s" repeatCount="indefinite"/></circle><g transform="rotate(${deg})"><path d="M0 -12L0 -17" stroke="#c8321a" stroke-width="1" stroke-dasharray="1.6 1.4"/><path d="M0 -9L6 6L0 2.6L-6 6z" fill="#c8321a" stroke="#fff8e8" stroke-width="1.5" stroke-linejoin="round"/></g></g>`
};
function mapQuestSpots(){const out={};for(const k in NPC){const a=npcAct(k);if(a[0]!=='q')continue;const at=NPC[k].at;out[at]=out[at]||{n:0,ep:false};out[at].n++;if(a[2])out[at].ep=true}return out}
function mapTerrain(){if(mapTerrain.c)return mapTerrain.c;
 const R=mapRng(907),pl=Object.values(LOC).filter(l=>l.x!==undefined).map(l=>[l.x,l.y]),road=EDGES.map(([a,b])=>[LOC[a],LOC[b]]),
  segD=(px,py,A,B)=>{const dx=B.x-A.x,dy=B.y-A.y,t=Math.max(0,Math.min(1,((px-A.x)*dx+(py-A.y)*dy)/(dx*dx+dy*dy)));return Math.hypot(px-A.x-dx*t,py-A.y-dy*t)},
  free=(x,y,r)=>pl.every(p=>Math.hypot(p[0]-x,p[1]-y)>r)&&road.every(([A,B])=>segD(x,y,A,B)>5)&&Math.abs(x-mapRiverX(y))>7;
 const G=[];// [y, svg]
 // mountain walls: north, south and east edges, and the two Stonereach ridges
 for(let x=20;x<590;x+=9+R()*5){const ps=EDGES.some(e=>e[3]&&e[3].some(v=>Math.abs(v[0]-x)<7&&Math.abs(v[1])<12));if(!ps)G.push([8+R()*4,MG.mtn(x,8+R()*5,.8+R()*.4)]);G.push([396,MG.mtn(x+R()*4,397,.8+R()*.4)]);G.push([-340,MG.mtn(x+R()*4,-340+R()*4,.8+R()*.4)])}
 for(let y=-330;y<392;y+=10+R()*5)G.push([y,MG.mtn(592+R()*4,y,.9+R()*.4)]);
 // the North: ridges between its zones, with gaps where the roads pass
 for(const[rx,k]of[[445,'mtn'],[300,'hill'],[150,'brock']])for(let y=-326;y<-14;y+=11+R()*4){if(EDGES.some(e=>e[3]&&e[3].some(v=>Math.abs(v[0]-rx)<9&&Math.abs(v[1]-y)<13)))continue;const x=rx+(R()-.5)*6;G.push([y,MG[k](x,y,1+R()*.4)])}
 for(let i=0;i<1100;i++){const x=20+R()*566,y=-326+R()*306;if(!free(x,y,14))continue;if([445,300,150].some(rx=>Math.abs(x-rx)<10))continue;const v=R();
  if(x>=445){if(v<.16)G.push([y,MG.spine(x,y,.9+R()*.3)]);else if(v<.22)G.push([y,MG.rock(x,y,.9)])}
  else if(x>=300){if(v<.1)G.push([y,MG.pool(x,y)]);else if(v<.18)G.push([y,MG.marsh(x,y)]);else if(v<.24)G.push([y,MG.dead(x,y)])}
  else if(x>=150){if(v<.30)G.push([y,MG.oak(x,y,.9+R()*.3)]);else if(v<.60)G.push([y,MG.pine(x,y,.9+R()*.3)]);else if(v<.66)G.push([y,MG.dead(x,y)])}
  else{if(v<.12)G.push([y,MG.brock(x,y,.9+R()*.5)]);else if(v<.16)G.push([y,MG.dead(x,y)])}}
 for(const rd of MAPRIDGES)for(let i=0;i<rd.length-1;i++){const[a,b]=[rd[i],rd[i+1]];for(let t=0;t<1;t+=.17){const x=a[0]+(b[0]-a[0])*t+(R()-.5)*6,y=a[1]+(b[1]-a[1])*t+(R()-.5)*8+6;G.push([y,MG.mtn(x,y,1.1+R()*.5)])}}
 // scatter by region
 for(let i=0;i<1400;i++){const x=16+R()*570,y=34+R()*350,reg=x<170?1:x<330?2:x<470?3:4;if(!free(x,y,reg===2?15:17))continue;if(y<54||reg===3&&y>66&&y<94&&Math.abs(x-400)<48)continue;const v=R();
  if(MAPRIDGES.some(rd=>rd.some(p=>Math.hypot(p[0]-x,p[1]-y)<22)))continue;
  if(reg===1){if(v<.07)G.push([y,MG.oak(x,y,.9)]);else if(v<.2)G.push([y,MG.tuft(x,y)]);else if(v<.24)G.push([y,MG.hill(x,y,1)])}
  else if(reg===2){if(v<.34)G.push([y,MG.pine(x,y,.9+R()*.4)]);else if(v<.5)G.push([y,MG.oak(x,y,.8+R()*.3)])}
  else if(reg===3){if(v<.07)G.push([y,MG.rock(x,y,.9+R()*.4)]);else if(v<.12)G.push([y,MG.hill(x,y,1.2)]);else if(v<.17)G.push([y,MG.tuft(x,y)])}
  else{if(v<.05)G.push([y,MG.barrow(x,y)]);else if(v<.1)G.push([y,MG.dead(x,y)]);else if(v<.16)G.push([y,MG.marsh(x,y)])}}
 G.sort((a,b)=>a[0]-b[0]);
 // river (double inked line), sea and coast
 let rv='';for(let y=0;y<=400;y+=8)rv+=(y?'L':'M')+mapRiverX(y).toFixed(1)+' '+y;
 let cs='M0 -360';for(let y=-360;y<=400;y+=10)cs+=`L${(12+2.5*Math.sin(y*.11)+1.5*Math.sin(y*.37)).toFixed(1)} ${y}`;cs+='L0 400Z';
 let waves='';for(let y=-350;y<392;y+=22)waves+=`<path d="M2 ${y}q2 -2.2 4 0t4 0" fill="none" stroke="#3f5e66" stroke-width=".6"/>`;
 const roads=EDGES.map(([a,b,k,via],i)=>{const A=LOC[a],B=LOC[b],mx=(A.x+B.x)/2,my=(A.y+B.y)/2,dx=B.x-A.x,dy=B.y-A.y,L_=Math.hypot(dx,dy),o=(i%2?1:-1)*L_*.07;
   const d=via?`M${A.x} ${A.y}`+via.map(v=>`L${v[0]} ${v[1]}`).join('')+`L${B.x} ${B.y}`:`M${A.x} ${A.y}Q${(mx-dy/L_*o).toFixed(1)} ${(my+dx/L_*o).toFixed(1)} ${B.x} ${B.y}`;if(via&&k!=='old'&&k!=='track')k='road';
   return k==='road'?`<path d="${d}" fill="none" stroke="#efe2bf" stroke-width="3.6" opacity=".7"/><path d="${d}" fill="none" stroke="#6a4a28" stroke-width="1.5"/>`:`<path d="${d}" fill="none" stroke="#7c6a4a" stroke-width="1.2" stroke-dasharray="${k==='old'?'1 3':'4 2.6'}" stroke-linecap="round"/>`}).join('');
 return mapTerrain.c={glyphs:G.map(g=>g[1]).join(''),river:rv,coast:cs,waves,roads}}
/* v10.7 the map page: the map, the place you tapped, then the minimap key and the map key as drop-downs (open at first) */
const MOPEN={mm:1,mk:1};
function drawMap(){
const T_=mapTerrain(),RC=['','#8fb060','#4f7a3e','#b4a46e','#7c7680','#e8eef0','#7a8250','#2e4a2a','#3a3634'],me=W3.me?W3.me():null,QS_=mapQuestSpots();try{MPL.o=mapPlan(QS_)}catch(e){MPL.o=MPL.t=null}
 let s=`<svg id="map" viewBox="0 -360 600 760" xmlns="http://www.w3.org/2000/svg"><defs>
 <filter id="mpaper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .3  0 0 0 0 .16  0 0 0 -.9 .52"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <filter id="mrough"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="2"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
 <filter id="msoft"><feGaussianBlur stdDeviation="7"/></filter>
 <radialGradient id="mvig" cx=".5" cy=".5" r=".72"><stop offset=".62" stop-color="#5a3a14" stop-opacity="0"/><stop offset="1" stop-color="#5a3a14" stop-opacity=".55"/></radialGradient>
 <pattern id="mhatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v4" stroke="#3f5e66" stroke-width=".5" opacity=".5"/></pattern></defs>
 <rect y="-360" width="600" height="760" fill="${MAPPAPER}"/><rect y="-360" width="600" height="760" fill="#000" filter="url(#mpaper)"/>`;
 s+='<g filter="url(#msoft)">';for(let r=1;r<=8;r++){const R=REGN[r];s+=`<rect x="${R.x0+4}" y="${R.north?-336:22}" width="${R.x1-R.x0-8}" height="${R.north?318:356}" fill="${RC[r]}" opacity=".34"/>`}s+='</g>';
 s+=`<g filter="url(#mrough)"><path d="${T_.coast}" fill="#8fa7a4"/><path d="${T_.coast}" fill="url(#mhatch)"/><path d="${T_.coast.replace(/^M0 0/,'M0 0').replace(/L0 400Z$/,'')}" fill="none" stroke="${MAPINK}" stroke-width="1"/>${T_.waves}
  <path d="${T_.river}" fill="none" stroke="#7b9aa0" stroke-width="4.2"/><path d="${T_.river}" fill="none" stroke="${MAPINK}" stroke-width="5.4" opacity=".55"/><path d="${T_.river}" fill="none" stroke="#9cb6b6" stroke-width="3.4"/>`;
 for(let r=2;r<=4;r++)s+=`<path d="M${REGN[r].x0} 30V372" stroke="${MAPINK}" stroke-width=".7" stroke-dasharray="1.2 3.4" opacity=".55"/>`;
 s+=T_.roads+T_.glyphs+'</g>';
 for(let r=1;r<=8;r++){const R=REGN[r];const[rx,ry]=MPL.t&&MPL.t[r]||[(R.x0+R.x1)/2,R.north?-322:r===3?80:36];s+=`<text class="reg" x="${rx}" y="${ry}" text-anchor="middle">${R.n.replace('The ','').toUpperCase()}</text><text class="regl" x="${rx}" y="${ry+9}" text-anchor="middle">levels ${R.lo}–${R.hi}</text>`}
 // v11.15 (DT): where the tracked deeds' foes roam (and the one asked for from the Deeds page)
 if(DT.ON){const ids=dtrGet().slice();if(DT.show&&!ids.includes(DT.show))ids.push(DT.show);ids.forEach((id,i)=>{const D=dFind(id);if(!D)return;const A=dAreas(D);if(!A.length)return;const col=DT.COL[i%3],fid='dto'+i;
  s+=`<defs><filter id="${fid}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="4.6" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 15 -5.2" result="m"/><feMorphology in="m" operator="erode" radius=".9" result="e"/><feComposite in="m" in2="e" operator="out" result="ring"/><feFlood flood-color="${col}" flood-opacity=".3"/><feComposite in2="m" operator="in" result="fill"/><feFlood flood-color="${col}" flood-opacity=".9"/><feComposite in2="ring" operator="in" result="line"/><feMerge><feMergeNode in="fill"/><feMergeNode in="line"/></feMerge></filter></defs>`;
  const cs=A.map(a=>a.pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="7.5"/>`).join('')).join('');
  s+=`<g class="dta" filter="url(#${fid})">${cs}</g>`;
  const big=A.slice().sort((p,q)=>q.pts.length-p.pts.length)[0];s+=`<text class="dtl" x="${big.x.toFixed(1)}" y="${(big.y+3).toFixed(1)}" text-anchor="middle" fill="${col}">${SLT[D.t][1]}</text>`});if(DT.show&&!bookOpen)DT.show=null}
 // places
 MLB.length=0;for(const id in LOC){const L_=LOC[id];if(id==='wild')continue;const kn=S.known[id],lair=L_.kind==='lair';if((L_.site||L_.dg)&&!kn)continue;if(lair&&!kn&&!Object.keys(LAIRS).some(b=>LAIRS[b].at===id&&qOn(LAIRS[b].q)))continue;
  const k=lair?'lair':L_.kind,sel=mapSel===id,big=k==='city';
  s+=`<g data-l="${id}" class="mpl${kn?'':' unk'}" style="cursor:pointer"><circle cx="${L_.x}" cy="${L_.y}" r="15" fill="transparent"/>${sel?`<circle cx="${L_.x}" cy="${L_.y}" r="15" fill="none" stroke="#c48a10" stroke-width="1.3" stroke-dasharray="3 2"/>`:''}${L_.site&&(siteDown(id)||(S.calm&&S.calm[id]&&!CALMF[S.calm[id]]))?'<g opacity=".42">'+PI[k](L_.x,L_.y)+'</g>':PI[k](L_.x,L_.y)}${(()=>{const q=mapLab(id,L_,big,kn||!lair?L_.n:'?');return `<text class="${big?'cty':''}" x="${q[0]}" y="${q[1]}" text-anchor="${q[2]}">${kn||!lair?L_.n:'?'}</text>`})()}${QS_[id]?PI.quest(L_.x+(big?14:11),L_.y-(big?12:9),QS_[id].ep):''}</g>`}
 for(const b in LAIRS){const Lr=LAIRS[b];if(!Lr.pt||!((qOn(Lr.q)&&!S.f['boss_'+b])||(Lr.after&&qDone(Lr.q))))continue;const[x,y]=Lr.pt;s+=PI.lair(x,y)+`<text x="${x}" y="${y+16}" text-anchor="middle">${Lr.pn}</text>`}
 for(const L of LMK){if(L.k!=='new'||L.mx===undefined||!(S.lm&&S.lm[L.id]))continue;const x=Math.round(L.mx*10)/10,y=Math.round(L.my*10)/10;s+=`<g class="mlm"><path d="M${x} ${y-3.4}l3.4 3.4-3.4 3.4-3.4-3.4z" fill="${MAPPAPER}" stroke="${MAPINK}" stroke-width=".9"/><circle cx="${x}" cy="${y}" r="1" fill="${MAPINK}"/><text x="${x}" y="${y+11}" text-anchor="middle" class="lmk">${lmName(L)}</text></g>`}
 // v10.53 the names of the open country, faint, set where they clear the places and their names
 {let a_='';for(let r=1;r<=8;r++){const R=REGN[r],[cx,ry]=MPL.t&&MPL.t[r]||[(R.x0+R.x1)/2,R.north?-322:r===3?80:36],w=R.n.replace('The ','').length*11.8+6;MLB.push([cx-w/2,ry-11,cx+w/2,ry+12])}
  MLB.push([536,328,576,368],[18,366,80,385],[0,-3,600,13.5],[0,387,600,400],[0,-351,600,-336],[584,-360,600,400],[0,-360,14,400]);// the zones' titles, the compass, the scale, the mountain walls and the sea
  for(const id in QS_){const L_=LOC[id];if(!L_||L_.x===undefined)continue;const big=L_.kind==='city',cx=L_.x+(big?14:11),cy=L_.y-(big?12:9);MLB.push([cx-6.5,cy-7.5,cx+6.5,cy+7])}// quest pins
  for(const b in LAIRS){const Lr=LAIRS[b];if(!Lr.pt||!((qOn(Lr.q)&&!S.f['boss_'+b])||(Lr.after&&qDone(Lr.q))))continue;const[x,y]=Lr.pt,w=Lr.pn.length*5+3;MLB.push([x-9,y-9,x+9,y+9],[x-w/2,y+9,x+w/2,y+18])}
  for(const L of LMK){if(L.k!=='new'||L.mx===undefined||!(S.lm&&S.lm[L.id]))continue;const w=lmName(L).length*3.3+3;MLB.push([L.mx-4,L.my-4,L.mx+4,L.my+4],[L.mx-w/2,L.my+5,L.mx+w/2,L.my+13])}
  const CAND=[];for(const dy of[0,-9,9,-17,17,-26,26,34])for(const dx of[0,-12,12,-24,24])CAND.push([dx,dy]);CAND.sort((p,q)=>Math.hypot(p[0]*.6,p[1])-Math.hypot(q[0]*.6,q[1]));
  for(const A_ of AREAS){const w=A_[0].length*3.6+4;let best=null,bs=1e9;
  for(const[dx,dy]of CAND){const x=Math.min(583-w/2,Math.max(15+w/2,A_[1]+dx)),y=A_[2]+dy;if(areaAt(x,y-2)!==AREAS.indexOf(A_)&&(dx||dy))continue;const b=[x-w/2,y-6.5,x+w/2,y+2];let v=0;
   for(const o of MLB){const ix=Math.min(b[2],o[2])-Math.max(b[0],o[0]),iy=Math.min(b[3],o[3])-Math.max(b[1],o[1]);if(ix>0&&iy>0)v+=ix*iy}if(v<bs){bs=v;best=[x,y,b];if(!v)break}}
  MLB.push(best[2]);a_+=`<text class="area" x="${best[0]}" y="${best[1]}" text-anchor="middle">${A_[0]}</text>`}s+=a_}
 objectives().forEach((o,i)=>{let ox,oy;if(o.k==='npc'){const n=NPC[o.id];ox=LOC[n.at].x;oy=LOC[n.at].y}else if(o.k==='loc'){ox=LOC[o.id].x;oy=LOC[o.id].y}else if(o.k==='pt'){ox=o.x;oy=o.y}else if(o.k==='qprop'&&W3.qpropMap){const m=W3.qpropMap(o.id);if(m){ox=m[0];oy=m[1]}}
  if(ox!==undefined)s+=PI.goal(ox+i*5,oy-20,o.ep)});
 // compass rose and scale
 s+=`<g transform="translate(556 348)" filter="url(#mrough)"><circle r="17" fill="${MAPPAPER}" fill-opacity=".8" stroke="${MAPINK}" stroke-width=".8"/><circle r="13" fill="none" stroke="${MAPINK}" stroke-width=".4"/><path d="M0 -15L3 0L0 15L-3 0z" fill="${MAPINK}"/><path d="M-15 0L0 2.4L15 0L0 -2.4z" fill="${MAPPAPER}" stroke="${MAPINK}" stroke-width=".6"/><path d="M0 -15L3 0H-3z" fill="#a8321e"/><text class="cmp" y="-20" text-anchor="middle">N</text></g>`;
 s+=`<g transform="translate(24 380)"><path d="M0 0h50" stroke="${MAPINK}" stroke-width="1.6"/><path d="M0 0h12.5M25 0h12.5" stroke="${MAPPAPER}" stroke-width=".8"/><path d="M0 -3v6M50 -3v6M25 -2v4" stroke="${MAPINK}" stroke-width=".8"/><text class="regl" x="25" y="-5" text-anchor="middle">${50*MSC} metres</text></g>`;
 // you, facing your way
 if(S.px!==undefined){const px_=me?me.x:S.px,pz_=me?me.z:S.pz,f=me?me.f:0;s+=PI.me(px_/MSC+300,pz_/MSC+200,(Math.atan2(Math.sin(f),-Math.cos(f))*180/Math.PI).toFixed(1))}
 s+=`<rect y="-360" width="600" height="760" fill="url(#mvig)" pointer-events="none"/><rect x="3" y="-357" width="594" height="754" fill="none" stroke="${MAPINK}" stroke-width="1.6" filter="url(#mrough)" pointer-events="none"/><rect x="6.5" y="-353.5" width="587" height="747" fill="none" stroke="${MAPINK}" stroke-width=".5" pointer-events="none"/></svg>`;
 const lg=(svg,t)=>`<span class="lgi"><svg viewBox="-13 -13 26 26">${svg}</svg>${t}</span>`;
 const mapKey=`<div class="maplegend">${lg(PI.city(0,2),'City')}${lg(PI.village(0,2),'Village')}${lg(PI.camp(0,3),'Camp')}${lg(PI.lair(0,0),'Lair or boss')}${lg(PI.ecamp(0,2),'Enemy camp')}${lg(PI.outpost(0,2),'Enemy outpost')}${lg(PI.cave(0,2),'Cave')}${lg(PI.delve(0,2),'Dungeon')}${lg(PI.quest(0,0,false),'Quest to take or hand in')}${lg(PI.quest(0,0,true),'Epic quest')}${lg('<path d="M0 -5.6l4 5.6-4 5.6-4-5.6z" fill="#58aeff" stroke="#0e2a4a" stroke-width=".9"/>','Followed Epic quest')}${lg('<path d="M0 -5.6l4 5.6-4 5.6-4-5.6z" fill="#ffd24a" stroke="#3a2a00" stroke-width=".9"/>','Followed side quest')}${lg('<path d="M0 -9L6 6L0 2.6L-6 6z" fill="#c8321a" stroke="#fff8e8" stroke-width="1.5"/>','You, and the way you face')}${lg('<path d="M-11 0h22" stroke="#6a4a28" stroke-width="1.8"/>','Road')}${lg('<path d="M-11 0h22" stroke="#7c6a4a" stroke-width="1.4" stroke-dasharray="4 2.6"/>','Track')}</div>`;
 let info=`<p class="mini mapnote">${S.px!==undefined?`You are at <b>${hereName()}</b>${REGN[S.reg]?', in '+REGN[S.reg].n.replace(/^The /,'the '):''}. `:''}Tap a place to read about it. In play, tap the minimap to come here.</p>`;
 if(mapSel){const L_=LOC[mapSel],qn=QS_[mapSel];info+=`<div class="card"><h3>${L_.n}</h3><div class="mini">${({city:'City',village:'Village',camp:'Camp',lair:'Lair',ecamp:'Enemy camp',outpost:'Enemy outpost',cave:'Cave',delve:'Dungeon'}[L_.kind]||'Place')} · ${REGN[L_.reg].n} · levels ${REGN[L_.reg].lo}–${REGN[L_.reg].hi}</div><div>${S.known[mapSel]?L_.d:'You have heard the name, but never set foot there.'}</div>${qn?`<div class="mini" style="margin-top:4px;color:${qn.ep?'#8ab8ff':'#e2b84a'}">${qn.n===1?'Someone':qn.n+' people'} here ${qn.n===1?'has':'have'} ${qn.ep?'the Epic or other work':'work'} for you.</div>`:''}${S.known[mapSel]?'<div class="mini" style="margin-top:4px">'+Object.keys(NPC).filter(k=>NPC[k].at===mapSel).map(k=>NPC[k].n).join(' · ')+'</div>':''}${(()=>{const t=[...new Set(Object.values(NPC).filter(N=>N.at===mapSel).map(trOf).filter(Boolean))];return t.length?`<div class="mini maptr">${t.map(x=>`<span class="trtag tr-${x}">${TRADE[x].n}</span>`).join('')}</div>`:''})()}</div>`}
 const MKI={mk:'<path d="M4 5.5l5-2 6 2 5-2v15l-5 2-6-2-5 2z"/><path d="M9 3.5v15M15 5.5v15"/>',mm:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6.6l3 8.2-3-1.8-3 1.8z"/>'},
  key=(k,t,sub,body)=>`<details class="setm" data-mk="${k}"${MOPEN[k]?' open':''}><summary><i class="seti"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${MKI[k]}</svg></i><span class="sett"><b>${t}</b><small>${sub}</small></span></summary><div class="setb">${body}</div></details>`;
 info+=`<div class="setmenu mapkeys">${key('mm','Minimap key','What each mark on the minimap means',W3.mmLegend?W3.mmLegend():'')}${key('mk','Map key','Places, quests and roads on this map',mapKey)}</div>`;
 $('#v-map').innerHTML=`<div id="mapwrap">${s}</div>${info}`;{const w=$('#mapwrap'),sc=w.scrollWidth/600;if(S.px!==undefined&&w.scrollWidth>w.clientWidth)w.scrollLeft=((me?me.x:S.px)/MSC+300)*sc-w.clientWidth/2;if(S.pz!==undefined&&w.scrollHeight>w.clientHeight)w.scrollTop=((me?me.z:S.pz)/MSC+560)*sc-w.clientHeight/2}
 document.querySelectorAll('#map g[data-l]').forEach(g=>g.onclick=()=>{mapSel=g.dataset.l;drawMap()});
 document.querySelectorAll('#v-map details[data-mk]').forEach(d=>d.addEventListener('toggle',()=>{MOPEN[d.dataset.mk]=d.open?1:0}))}
/* v10.5 the Journal (Quests): each part is a drop-down, so the page reads as a short list. The Epic shows its current chapter even when closed. */
const QOPEN={side:1},QICO={epic:'<circle cx="12" cy="9.6" r="5.6"/><path d="M12 6.3l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3z"/><path d="M8.7 14.3L7.2 21l4.8-2.3 4.8 2.3-1.5-6.7"/>'};
function epicParts(){const eps=Object.values(QUESTS).filter(q=>q.ep).sort((a,b)=>a.ep[0]-b.ep[0]||a.ep[1]-b.ep[1]);const cur=eps.find(q=>!qDone(q.id));
 let h=`<div class="mini">${cur&&cur.ep[0]>4?EPIC.d2:EPIC.d}</div>`;
 if(cur){const on=qOn(cur.id),rdy=qReady(cur),g=NPC[cur.giver];h+=`<div class="row qrow" data-q="${on?cur.id:''}" style="margin-top:6px"><span><span class="mini">${epTag(cur)} · ${EPIC.books[cur.ep[0]]}</span><br><b>${cur.n}</b>${qProg(cur)}${on&&pinsGet().includes(cur.id)?' <span class="mini">· followed</span>':''}<br><span class="mini">${on?(rdy?'Done: return to '+NPC[cur.ret||cur.giver].n+'.':(cur.type==='deliver'||cur.type==='talk')?'Speak with '+NPC[cur.to].n+'.':cur.prog.replace(/[“”]/g,'')):S.lvl<cur.min?'Ready for you at level '+cur.min+'. Speak with '+g.n+', '+LOC[g.at].n+'.':'Speak with '+g.n+', '+LOC[g.at].n+'.'}</span></span><span class="mini" style="white-space:nowrap">Lv ${cur.lv}</span></div>`}
 else h+='<div class="row"><span><b>The Epic is complete.</b><br><span class="mini">Eight lands have back what was theirs. There are eight more, and the way there is the long one. The road is yours.</span></span></div>';
 h+='<div class="mini" style="margin-top:6px">';for(let b=1;b<=EPB;b++){const bq=eps.filter(q=>q.ep[0]===b),d=bq.filter(q=>qDone(q.id)).length;h+=`Book ${ROMN[b]}: ${EPIC.books[b]} · ${d}/${bq.length}${b<EPB?'<br>':''}`}
 h+='</div><div class="mini" style="margin-top:6px">Follow it when you choose. The world is open, and the Epic will wait for you.</div>';
 return{sub:cur?`${epTag(cur)} · ${cur.n}`:'The Epic is complete',body:h}}
function drawQuests(){
 const on=Object.keys(S.q).filter(id=>S.q[id].st==='on'&&!QUESTS[id].ep),dn=Object.keys(S.q).filter(id=>S.q[id].st==='done'&&!QUESTS[id].ep),E=epicParts();
 const sec=(k,ic,t,sub,body,cls)=>`<details class="setm qsec${cls?' '+cls:''}" data-qs="${k}"${QOPEN[k]?' open':''}><summary><i class="seti"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ic}</svg></i><span class="sett"><b>${t}</b><small>${sub}</small></span></summary><div class="setb">${body}</div></details>`;
 let side=on.length?on.map(id=>{const q=QUESTS[id],ready=qReady(q),pin=pinsGet().includes(id);return `<div class="row qrow" data-q="${id}"><span><b>${q.n}</b>${qProg(q)}${pin?' <span class="mini">· followed</span>':''}<br><span class="mini">${ready?'Done: return to '+NPC[qRet(q)].n+'.':q.type==='deliver'?'Take it to '+NPC[q.to].n+'.':q.type==='talk'?'Speak with '+NPC[q.to].n+'.':q.prog.replace(/[“”]/g,'')}</span></span><span class="mini" style="white-space:nowrap">Lv ${q.lv}</span>${qShareable(q)&&W3.mp&&W3.mp.pt&&W3.mp.pt()?`<button class="qshr" data-qs="${id}">Share</button>`:''}</div>`}).join('')+'<div class="mini" style="margin-top:4px">Tap a quest to follow it with the gold marker.</div>':'<div class="mini">None. People with work for you carry a gold mark; the Epic’s people carry a blue one.</div>';
 if(dn.length)side+=`<div class="mini" style="margin-top:6px">Done (${dn.length}): ${dn.map(id=>QUESTS[id].n).join(' · ')}</div>`;
 let regs='';for(let r=1;r<=8;r++){const R=REGN[r],tot=Object.values(QUESTS).filter(q=>q.reg===r&&!q.ep&&!q.cs&&!qGone(q)).length,d=Object.values(QUESTS).filter(q=>q.reg===r&&!q.ep&&!q.cs&&qDone(q.id)).length;regs+=`<div class="row"><span>${R.n}<br><span class="mini">${R.d}</span></span><span style="white-space:nowrap">${R.lo}–${R.hi}<br><span class="mini">${d}/${tot} side quests</span></span></div>`}
 const h=`<div class="mini qfol" style="margin:0 0 8px">Tap a quest to follow it or stop following it. Up to three show on your screen, the map and the minimap: blue for the Epic, gold for side quests.</div><div class="setmenu">`
  +sec('epic',QICO.epic,EPIC.n,E.sub,E.body,'qepic')+sec('side',PNI.quests,'Side quests',`${on.length} in hand${dn.length?' · '+dn.length+' done':''}`,side)+sec('tales',PNI.quests,'Choices','Tales where you decided how things ended',csDrawn())+sec('regs',PNI.map,'The regions','Eight lands, levels 1–50',regs)+'</div>';
 $('#v-quests').innerHTML=h;
 document.querySelectorAll('#v-quests details.qsec').forEach(d=>d.ontoggle=()=>{QOPEN[d.dataset.qs]=d.open});
 document.querySelectorAll('#v-quests .qrow').forEach(r=>r.onclick=()=>{if(r.dataset.q){pinToggle(r.dataset.q);drawQuests();W3.objNow&&W3.objNow()}})
 document.querySelectorAll('#v-quests .qshr').forEach(b=>b.onclick=ev=>{ev.stopPropagation();if(W3.mp&&W3.mp.shareQ(b.dataset.qs)){b.disabled=true;b.textContent='Shared';toast('Shared with your party.','note')}})}
function drawRep(){let h='';
 h+='<div class="card"><h3>Standing</h3><div class="mini" style="margin-bottom:4px">Earned from quests given by each people, and a little for every foe slain in their lands. Four levels: Known, Friend, Ally, Kindred.</div>';
 for(const f in FAC){const l=repLv(f),x=(S.rx&&S.rx[f])||0,nx=l<4?REPT[l+1]:REPT[4],pc=l<4?(x-REPT[l])/(nx-REPT[l])*100:100;
  h+=`<div class="repr"><div class="reph"><span>${FAC[f]}</span><b class="rl${l}">${REPL[l]}</b></div><div class="repb"><i style="width:${pc.toFixed(1)}%"></i><span>${l<4?`${x} / ${nx} · next: ${REPL[l+1]}`:'Kindred · highest standing'}</span></div><div class="repd">${[1,2,3,4].map(i=>`<i class="${l>=i?'on':''}">${REPL[i]}</i>`).join('')}</div>${l?`<div class="mini">${REPP[l]}</div>`:''}${(()=>{const q=Object.values(NPC).find(n=>n.rshop===f);return q?`<div class="mini">Standing goods: ${q.n}, ${LOC[q.at].n}</div>`:''})()}</div>`}
 h+='</div><div class="card"><h3>People you know</h3>';const met=Object.keys(S.met);
 h+=met.length?met.map(k=>`<div class="row"><span>${NPC[k].n}<br><span class="mini">${NPC[k].r}</span></span><span>${LOC[NPC[k].at].n}</span></div>`).join(''):'<div class="mini">You know no one here yet.</div>';
 h+='</div>';$('#v-rep').innerHTML=h}
function drawBio(){const K=CALL[S.call],A=ANC[S.anc];
 let h=`<div class="card"><h3>${S.name}</h3><div>Level ${S.lvl} · ${A.n} · ${K.n}${curPath()?' · '+curPath().n+' path':''}</div></div><div class="card"><h3>${A.n} · ${K.n}</h3><div>${A.perk}</div><div class="mini" style="margin-top:4px">${K.gear}</div><div class="mini">Skills: ${skList().filter(q=>skHas(q.id)).map(q=>q.n+' (rank '+S.rk[q.id]+')').join(', ')||'none learned yet'}</div></div>`;
 h+='<div class="card"><h3>Lately</h3>'+(S.log.length?S.log.slice(-8).reverse().map(c=>`<div class="row"><span>${c[0]}</span></div>`).join(''):'<div class="mini">Nothing yet.</div>')+'</div><div class="card"><h3>Chronicle</h3>'+(S.chron.length?S.chron.slice().reverse().map(c=>`<div class="row"><span>${c}</span></div>`).join(''):'<div class="mini">Your tale is still to be written.</div>')+'</div>';
 $('#v-bio').innerHTML=h}
/* v10.5 Settings: a plain menu. Sound, Video and Controls each open as a drop-down (one at a time); Save and return; Delete, which opens to ask first. */
const SETI={hud:'<rect x="2.8" y="6" width="18.4" height="12" rx="2"/><circle cx="17.6" cy="14.6" r="1.3"/><circle cx="14" cy="14.6" r="1.3"/><circle cx="17.6" cy="11" r="1.3"/><path d="M5.4 9h5M5.4 11.4h3.4"/>',snd:'<path d="M4 9.5h3.6L12 5.6v12.8l-4.4-3.9H4z"/><path d="M15.6 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>',
 vid:'<rect x="3" y="5" width="18" height="12.5" rx="1.6"/><path d="M8.5 20.5h7M12 17.5v3"/><path d="M6.5 14l3.4-3.6 2.6 2.4 2.2-2 2.8 3.2"/>',
 ctl:'<rect x="2.8" y="7.5" width="18.4" height="10" rx="5"/><path d="M7.4 10.6v3.8M5.5 12.5h3.8"/><circle cx="15.6" cy="11.2" r=".9"/><circle cx="17.8" cy="13.6" r=".9"/>',
 save:'<path d="M5 4h11.5L19 6.5V20H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
 del:'<path d="M5 7h14M10 7V4.6h4V7M7 7l.9 13h8.2L17 7"/><path d="M10.4 10.5v6.5M13.6 10.5v6.5"/>'};
function drawOpts(){
 const ic=k=>`<i class="seti"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${SETI[k]}</svg></i>`,
  row=(k,t,sub,body,cls)=>`<details class="setm${cls?' '+cls:''}" data-d="${k}"${JOPEN[k]?' open':''}><summary>${ic(k)}<span class="sett"><b>${t}</b><small>${sub}</small></span></summary><div class="setb">${body}</div></details>`;
 const h=`<div class="setmenu">`+row('snd','Sound','Music, effects and surroundings',soundHTML())+row('hud','Screen','Where your bars, skills and map stand',hudHTML())+row('vid','Video','Quality, detail and frame rate',videoHTML())+row('ctl','Controls','Touch, keys and buttons',controlsHTML())
  +`<button class="setm setact" id="tomenu">${ic('save')}<span class="sett"><b>Save and exit</b><small>Back to the main menu; pick up again from Characters</small></span></button>`
  +row('del',`Delete ${escH(S.name)}`,'Remove this character for good',`<p class="setwarn">${escH(S.name)} and the whole journey will be lost for good. This cannot be undone.</p><button class="c setdelgo" id="newtale">Delete ${escH(S.name)} for good</button>`,'setdel')+`</div>`;
 const VJ=$('#v-opts');VJ.innerHTML=h;VJ.querySelectorAll('[data-hud]').forEach(b=>b.onclick=()=>{hudStyle(+b.dataset.hud);VJ.querySelectorAll('[data-hud]').forEach(o=>o.classList.toggle('on',o===b))});soundBind(VJ);videoBind(VJ,()=>drawOpts());
 {const ob=$('#o_buzz'),ou=$('#o_upok');if(ob)ob.onchange=()=>{try{localStorage.setItem('lr_buzz',ob.checked?'1':'0')}catch(e){}if(ob.checked)W3.buzz&&W3.buzz(20)};
  if(ou)ou.onchange=()=>{try{localStorage.setItem('lr_upok',ou.checked?'1':'0')}catch(e){}document.documentElement.classList.toggle('upok',ou.checked);window.mobSync&&mobSync()}}
 VJ.querySelectorAll('details.setm').forEach(d=>d.ontoggle=()=>{if(d.dataset.d!=='del')JOPEN[d.dataset.d]=d.open;if(d.open)VJ.querySelectorAll('details.setm[open]').forEach(o=>{if(o!==d)o.open=false})});
 $('#tomenu').onclick=()=>{save();location.reload()};
 $('#newtale').onclick=()=>{deleteSlot(CUR);location.reload()}}
const JOPEN={};
/* unspent skill points: after a level-up, until the Skills page is opened, a reminder comes back now and then (never mid-fight) */
let spNagAt=0,spNagT=null;
function spNagHide(){const e=$('#spnag');if(e)e.classList.add('hid');clearTimeout(spNagT)}
function spNagShow(){const e=$('#spnag');if(!e)return;const n=S.sp,w=n===1?'point':'points';e.innerHTML=`You have ${n} skill ${w} to spend<small>${S.path?'Tap to open your Skills':'Tap to choose your path and spend them'}</small>`;e.classList.remove('hid');e.onclick=()=>{spNagHide();openBook('skills')};clearTimeout(spNagT);spNagT=setTimeout(spNagHide,9000)}
setInterval(()=>{if(!S||!S.spNag||typeof W3==='undefined'||!W3.dbg)return;if(!(S.sp>0)){S.spNag=0;spNagHide();return}const st=W3.dbg.st();if(!st.running||st.paused||bookOpen)return;if(document.getElementById('hud').classList.contains('fight'))return;if(Date.now()<spNagAt)return;spNagAt=Date.now()+90000;spNagShow()},1000);
setInterval(()=>{if(!S||typeof W3==='undefined'||!W3.dbg)return;S.fb=S.fb||{};const st=W3.dbg.st();if(!st.running||st.paused)return;let ch=false;for(const k in S.fb){if(S.fb[k][0]>0){S.fb[k][0]--;if(S.fb[k][0]<=0){delete S.fb[k];ch=true;note('A meal’s warmth wears off.')}}}
 for(const k in S.sb||{}){if(S.sb[k][0]>0){S.sb[k][0]--;if(S.sb[k][0]<=0){delete S.sb[k];ch=true;note('A battle scroll’s virtue fades.')}}}if(ch){recalc();render()}fedHud()},1000);
function hudCam(){try{const v=document.createElement('div');v.style.cssText='position:fixed;visibility:hidden;left:env(safe-area-inset-left,0px);right:env(safe-area-inset-right,0px)';document.body.appendChild(v);const l=v.offsetLeft,r=innerWidth-l-v.offsetWidth;v.remove();const a=screen.orientation&&screen.orientation.angle!==undefined?screen.orientation.angle:window.orientation;document.documentElement.classList.toggle('camr',innerWidth>innerHeight&&l>20&&r>20&&(a===270||a===-90))}catch(e){}}
addEventListener('DOMContentLoaded',hudCam);addEventListener('resize',()=>setTimeout(hudCam,80));
/* v11.48: the HUD's layouts. 0 Classic, 1 Crest, 2 Corner, 3 Bar, 4 Quiet; kept on this device */
const HUDS=[['Crest','You low in the middle, skills in two rows'],['Corner','You upper left, skills in two rows'],['Bar','Bars low in the middle, square skills in two rows'],['Quiet','A compass instead of the map; what you do not need fades'],['Classic','The first one, with bigger buttons']];
function hudNo(){let n=2;try{const v=localStorage.getItem('lr_hud2');if(v!==null)n=+v}catch(e){}return n>=0&&n<=4?n:2}
function hudStyle(n){if(n===undefined)n=hudNo();else try{localStorage.setItem('lr_hud2',n)}catch(e){}const c=document.documentElement.classList;c.toggle('hc',n>0);for(let i=1;i<5;i++)c.toggle('h'+i,n===i);c.remove('rst');for(const k of['menu','obj','toast']){const e=document.getElementById(k);if(e)e.style.removeProperty('top')}document.documentElement.style.removeProperty('--mt');hudLayout()}
function hudPic(n){const r=(x,y,w,h,c,o)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${c||'#e9d9ae'}" opacity="${o||.9}"/>`,d=(x,y,q,c)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="none" stroke="${c||'#e9d9ae'}" stroke-width="1.1"/>`,fan=[0,1,2,3,4].map(i=>[0,1].map(j=>d(62.5+i*6+(i?1.6:0),35.5+j*6.4,2.5)).join('')).join(''),map=d(84,9,6,'#9fc47e'),me=r(33.5,41.6,12,2.2,'#86b552')+r(50.5,41.6,12,2.2,'#6a9fdb');
 return`<svg viewBox="0 0 96 48" class="hdp"><rect x=".5" y=".5" width="95" height="47" rx="5" fill="#2b2c22" stroke="#77694a"/>${n===1?fan+map+me+d(48,42.6,3):n===2?fan+map+d(8,8,3.4)+r(13,5.4,17,2.2,'#86b552')+r(13,9,14,1.8,'#6a9fdb'):n===3?[0,1,2,3,4].map(i=>[0,1].map(j=>`<rect x="${62+i*6.2}" y="${33+j*6.2}" width="5" height="5" rx="1.2" fill="none" stroke="#e9d9ae" stroke-width="1"/>`).join('')).join('')+map+r(35,39,22,2.4,'#86b552')+r(35,43,18,1.8,'#6a9fdb'):n===4?`<g opacity=".6">${fan}</g>`+r(32,5,32,.8)+[36,44,52,60].map(x=>r(x,3.2,1,4)).join('')+r(38,42,20,1.6,'#86b552')+r(41,45,14,1.1,'#6a9fdb'):[[84,40,5],[84,28,4],[74,31,4],[70,40,4],[84,18,3.6],[72,21,3.6],[62,31,3.6],[61,41,3.6]].map(q=>d(...q)).join('')+map+r(4,4,22,7,'#1a1610',.9)+r(6,5.6,17,1.8,'#5fc04a')+r(6,8.2,14,1.6,'#4d8fe0')+r(28,4,22,7,'#1a1610',.9)}</svg>`}
function hudHTML(){const c=hudNo();return`<div class="hdps">${HUDS.map((h,i)=>{const n=i===4?0:i+1;return`<button type="button" class="hdpb${n===c?' on':''}" data-hud="${n}">${hudPic(n||5)}<b>${h[0]}</b><small>${h[1]}</small></button>`}).join('')}</div>`}
document.addEventListener('DOMContentLoaded',()=>hudStyle());
function hudLayout(){if(document.documentElement.classList.contains('hc'))return;const f=document.getElementById('frames'),m=document.getElementById('menu');if(!f||!m)return;const r=f.getBoundingClientRect(),top=Math.round(r.bottom+6),o=document.getElementById('obj'),t=document.getElementById('toast');
 m.style.setProperty('top',top+'px','important');document.documentElement.style.setProperty('--mt',top+'px');if(o)o.style.setProperty('top',(top+Math.max(0,Math.round((40-(o.offsetHeight||24))/2)))+'px','important');if(t){let y=top+Math.max(46,(o&&o.style.display!=='none'?o.offsetHeight+10:0));if(innerWidth>innerHeight&&o){const q=o.getBoundingClientRect(),z=t.getBoundingClientRect();if(!q.width||q.right+8<z.left)y=top}t.style.setProperty('top',y+'px','important')}}
addEventListener('DOMContentLoaded',()=>{const f=document.getElementById('frames'),o=document.getElementById('obj');if(window.ResizeObserver){const ro=new ResizeObserver(hudLayout);if(f)ro.observe(f);if(o)ro.observe(o)}addEventListener('resize',hudLayout);hudLayout()});
function fedHud(){const el=document.getElementById('fedhud');if(!el)return;const f=S&&S.fb||{},b=S&&S.sb||{},ic={hp:'heart',run:'wing',dmg:'sword',def:'shield'},a=Object.keys(f).filter(k=>f[k][0]>0),c=Object.keys(b).filter(k=>b[k][0]>0);const hk=a.map(k=>k+Math.ceil(f[k][0]/60)).join()+'|'+c.map(k=>k+Math.ceil(b[k][0]/60)).join();if(el._k===hk)return;el._k=hk;el.innerHTML=a.map(k=>`<span title="${k}">${icon(ic[k])}<b>${Math.ceil(f[k][0]/60)}m</b></span>`).join('')+c.map(k=>`<span class="sbh sb-${k}" title="${SCROLLS[k][0]}">${icon('scroll')}<b>${Math.ceil(b[k][0]/60)}m</b></span>`).join('')}

function migrateQuests(){if(S.v4)return;S.v4=1;const old=S.q||{};S.q={};for(const id in old)if(QUESTS[id]&&!QUESTS[id].ep&&!['roadwatch'].includes(id))S.q[id]=old[id];if(old.roadwatch)S.q.roadwatch=old.roadwatch;
 const dn=id=>old[id]&&old[id].st==='done',book=dn('hollowking')?4:dn('gorgath')?3:dn('skethra')?2:dn('varek')?1:0;
 for(const id in QUESTS){const q=QUESTS[id];if(q.ep&&(q.ep[0]<book||(book===4&&q.ep[0]<=4)))S.q[id]={st:'done',c:q.cnt};if(q.ep&&q.ep[0]===book&&book<4)S.q[id]={st:'done',c:q.cnt}}
 for(const k of['token','riderseal','warnstone','seals'])if(S.inv)delete S.inv[k];if(S.inv&&S.inv.letter&&!qOn('letter'))delete S.inv.letter;S.pin=null;
 setTimeout(()=>toast('<span class="epq">Epic</span><br>The tale has been rewritten. Look for people with a blue mark to follow the Epic, or go where you please.','quest'),3200)}
/* v9.44: Fairspeech, Vaelmor and Morvane became Epic chapters, so drop their old side quests and any earlier kill of them */
function migrateNorth(){if(S.v9e)return;S.v9e=1;for(const id in S.q)if(!QUESTS[id])delete S.q[id];if(Array.isArray(S.pins))S.pins=S.pins.filter(x=>QUESTS[x]);if(S.pin&&!QUESTS[S.pin])S.pin=null;
 for(const b of['fairspeech','vaelmor','morvane'])if(!qDone(LAIRS[b].q)){delete S.f['boss_'+b];if(S.bk)delete S.bk[b]}}
function migrateWorld(){if(S.v3)return;S.v3=1;S.q={};S.task={};S.rum=[];S.known={};S.f={};S.kill={};S.props={};S.met={};S.pin=null;S.reg=0;
 S.rep={march:0,wold:0,elves:0,dwarves:0,wardens:0};delete S.threat;for(const k of ['satchel','cask','bundle','pack','leaf'])delete S.inv[k];
 const st=S.lvl>=20?'lanternwatch':S.lvl>=13?'greystead':S.lvl>=7?'brackenford':'aldmere';S.loc=st;S.known[st]=1;delete S.px;delete S.pz;
 setTimeout(()=>toast('The world has changed. You stand in '+LOC[st].n+', in '+REGN[LOC[st].reg].n.replace('The ','the ')+'.','quest'),1500)}
/* ---------- STATE HELPERS ---------- */
const day=(t=S.t)=>Math.floor(t/1440)+1,hour=()=>Math.floor(S.t/60)%24;
const isNight=()=>hour()>=20||hour()<5;
function phase(){const h=hour();return h<5?'Night':h<7?'Dawn':h<11?'Morning':h<14?'Midday':h<17?'Afternoon':h<19?'Dusk':h<22?'Evening':'Night'}
const ML=[30,31,30,31,31,28,31,30,31,30,31,31],MN=['September','October','November','December','January','February','March','April','May','June','July','August'];
function monthIx(){let d=day()+20,m=0;while(d>=ML[m%12]){d-=ML[m%12];m++}return [m%12,d+1]}
function dateStr(){const [m,d]=monthIx();const o=d%10===1&&d!==11?'st':d%10===2&&d!==12?'nd':d%10===3&&d!==13?'rd':'th';return `${d}${o} of ${MN[m]}`}
const season=()=>{const m=monthIx()[0];return m<3?0:m<6?1:m<9?2:3};
const has=(i,n=1)=>(S.inv[i]||0)>=n;
function lose(i,n=1){S.inv[i]=Math.max(0,(S.inv[i]||0)-n);if(!S.inv[i])delete S.inv[i]}
function hope(n){}
const morMax=()=>0;
function shadow(n){}
/* ---------- reputation: four levels of standing with each people, earned with its own experience ---------- */
const REPL=['Stranger','Known','Friend','Ally','Kindred'],REPT=[0,200,600,1200,2000],REPD=[0,.05,.1,.15,.2];
const REPP=['','Its traders sell to you 5% cheaper.','Traders 10% cheaper, and a free bed at its inns.','Traders 15% cheaper, and each day its traders keep back a piece of Epic gear for you.','Traders 20% cheaper, and a Legendary gift from its people.'];
const REPG={1:['march'],2:['wold','elves'],3:['dwarves'],4:['wardens'],5:['dwarves'],6:[],7:['march'],8:['wardens']};
const repLv=f=>{const x=(S.rx&&S.rx[f])||0;let l=0;while(l<4&&x>=REPT[l+1])l++;return l};
const facOf=k=>{const n=NPC[k];return n&&LOC[n.at]&&LOC[n.at].fac||null};
const repQ=q=>Math.round(q.ep?120+6*(q.lv||1):80+5*(q.lv||1));
function gainRep(f,n,quiet){if(!f||!FAC[f]||!(n>0))return;S.rx=S.rx||{};const was=repLv(f);S.rx[f]=Math.min(REPT[4],(S.rx[f]||0)+n);const now=repLv(f);S.rep[f]=now;
 if(now>was){SFX.level();chron(`Became ${REPL[now]} to the ${FAC[f]}.`);toast(`Standing: ${REPL[now]}<br><span style="font-size:14px">${FAC[f]}<br>${REPP[now]}${(()=>{const q=Object.values(NPC).find(n=>n.rshop===f);return q?`<br>New ${REPL[now]} goods with ${q.n}, ${LOC[q.at].n}.`:''})()}</span>`,'quest');if(now===4)repGift(f)}}
function repGift(f){S.f.gift=S.f.gift||{};if(S.f.gift[f])return;S.f.gift[f]=1;const id=gearFor(Math.max(1,S.lvl),4);if(gain(id))setTimeout(()=>lootToast([id],'A gift from the '+FAC[f]),1500)}
function rep(f,n){if(n>0)gainRep(f,n*40)}
function killRep(reg,lv,k,boss){const L_=REGG_REP[reg]||[],n=boss?60:2+Math.floor((lv||1)/4);for(const f of L_)gainRep(f,f==='elves'&&/spider|queen|skethra/.test(k)?n*2:n,1)}
const REGG_REP=REPG;
function migrateRep(){if(S.v8)return;S.v8=1;S.rx={};for(const id in S.q)if(S.q[id].st==='done'&&QUESTS[id]){const q=QUESTS[id],f=facOf(q.giver);if(f)S.rx[f]=(S.rx[f]||0)+repQ(q);if(q.rep&&q.rep[1]>0)S.rx[q.rep[0]]=(S.rx[q.rep[0]]||0)+q.rep[1]*40}
 for(const f in FAC){const old=(S.rep&&S.rep[f])||0,m=old>=4?REPT[3]:old>=2?REPT[2]:old>=1?REPT[1]:0;S.rx[f]=Math.min(REPT[4],Math.max(S.rx[f]||0,m))}S.rep=S.rep||{};for(const f in FAC){S.rep[f]=repLv(f);if(S.rep[f]>=4){S.f.gift=S.f.gift||{};S.f.gift[f]=1}}}
const repW=v=>REPL[clamp(v,0,4)];
function chron(t){S.chron.push(`${dateStr()} — ${t}`)}
function check(k,tn,bonus=0){
 let m=sk(k)*2+bonus;if(S.fat>=90)m-=2;else if(S.fat>=70)m-=1;
 let ok=d6()+d6()+m>=tn,luck=false;
 if(!ok&&S.trait==='penny'&&S.f.penny!==day()){S.f.penny=day();ok=d6()+d6()+m>=tn;luck=ok}
 say(`${SKN[k]} — ${ok?(luck?'the penny turns in your pocket, and it comes right':'it serves you well'):'it is not enough'}.`,'roll');return ok}

/* ---------- TIME & WEATHER ---------- */
const WXN={3:{cloud:4,clear:3,mist:1,drizzle:1},4:{cloud:4,mist:4,drizzle:2,clear:2,rain:1},5:{snow:6,cloud:3,clear:2,mist:1,storm:1},6:{mist:5,drizzle:3,cloud:3,rain:2,clear:1},7:{clear:6,cloud:2,drizzle:1},8:{cloud:4,mist:3,storm:2,clear:1}};
function pickWx(w){let tot=0;for(const k in w)tot+=w[k];let r=Math.random()*tot;for(const k in w){r-=w[k];if(r<=0){S.weather=k;return}}}
function rollWeather(){if(Math.random()<.45)return;pickWx(WXN[S.reg]||WXS[season()])}
function advance(min){
 const d0=day();S.t+=Math.round(min);

 S.wT-=min;while(S.wT<=0){rollWeather();S.wT+=200+rnd(280)}
 for(let d=d0;d<day();d++)newDay()}
function newDay(){
 const base={greenway:3,chetwood:2,downs:3,hills:3,marsh:1,forest:1};
 if(S.f.truce||S.f.raided||S.f.broken)base.greenway=0;if(S.f.wolvesDone)base.chetwood=1;if(S.f.barrowDone)base.downs=1;if(S.f.cairnDone)base.hills=1;
 
 S.f.sang=0;S.f.study=0;S.f.scout=0}

/* ---------- UI ---------- */
function say(h,cls){logL(h,cls);if(cls!=='head')toast(h,cls)}
function head(t){}
function bar(l,v,max,col,txt){return `<div class="m">${l} <b>${txt||Math.max(0,Math.round(v))+'/'+max}</b><div class="bar"><i style="width:${clamp(v/max*100,0,100)}%;background:${col}"></i></div></div>`}
function render(){fedHud();
 if(!S)return;const h=hour(),ph_=(h>=20||h<5)?'night':(h>=17||h<7)?'dusk':'day';
 /* only what has changed is written: a blow taken mid-fight redraws the health bar, not the whole page's styles */
 const sT=(q,v)=>{const e=$(q);if(e&&e.textContent!==String(v))e.textContent=v},sW=(q,v)=>{const e=$(q);if(e&&e.style.width!==v)e.style.width=v};
 if(document.body.dataset.ph!==ph_)document.body.dataset.ph=ph_;
 sT('#hloc',hereName());sT('#hdate',`${document.documentElement.classList.contains('hc')?'':dateStr()+'\n'}${phase()} · ${LOC[S.loc]&&LOC[S.loc].dg&&typeof W3!=='undefined'&&W3.inDeep&&W3.inDeep()?'Below ground':WX[S.weather].n}`+(S.trait==='knee'&&S.wT<180?' · knee aches':''));
 sT('#pfname',S.name);sT('#pflv',S.lvl);sW('#chp',clamp(S.hp/S.hpMax*100,0,100)+'%');sT('#chpt',Math.max(0,Math.round(S.hp*10))+' / '+Math.round(S.hpMax*10));sW('#pfxp',clamp(S.xp/xpNeed()*100,0,100)+'%');quickLabel();
  if(bookOpen){const on=document.querySelector('nav button.on').dataset.v;if(on==='map')drawMap();if(on==='pack')drawPack();if(on==='quests')drawQuests();if(on==='rep')drawRep();if(on==='bio')drawBio();if(on==='opts')drawOpts();if(on==='skills')drawSkills();if(on==='craft')drawCraft();if(on==='deeds')drawDeeds();if(on==='virt')drawVirt();if(on==='char')drawChar();if(on==='ward'&&window.LRW)LRW.draw();if(on==='lore'&&window.LRL)LRL.draw()}
 {const n=S.sp||0;for(const b of [$('#bchar'),$('#bmenu'),$('#pdsk')])if(b){b.dataset.n=n||'';b.classList.toggle('glow',n>0)}}}
document.querySelectorAll('#book nav button').forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(window.LRW)LRW.shut();document.querySelectorAll('#book nav button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v));$('#bktt').textContent=b.textContent;$('#bkback').classList.toggle('hid',v==='char'||v==='opts');$('#book').classList.toggle('wide',v==='char'||v==='map'||v==='skills'||v==='craft'||v==='deeds'||v==='virt'||v==='ward'||v==='lore');$('#book').classList.toggle('lrp',v==='lore');$('#book').classList.toggle('skp',v==='skills'||v==='craft'||v==='deeds'||v==='virt'||v==='ward');$('#book').classList.toggle('wdp',v==='ward');$('#views').scrollTop=0;render()});$('#bkback').onclick=()=>openBook('char');
$('#bmenu').onclick=e=>{e.stopPropagation();try{skMenuUpd()}catch(x){}$('#mlist').classList.toggle('hid')};addEventListener('pointerdown',e=>{if(!e.target.closest('#menu'))$('#mlist').classList.add('hid')});$('#bookx').onclick=()=>closeBook();$('#bqk').addEventListener('pointerdown',e=>{e.preventDefault();quickUse()});addEventListener('keydown',e=>{if(e.key.toLowerCase()==='q'&&S&&!bookOpen&&!fading)quickUse()});
function goTale(){closeBook()}
/* v10.23 mobile-first: a phone is a phone (html.mob), it plays on its side;
   the first tap in play asks for the whole screen and, where the phone allows, holds it sideways */
const MOB=(navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<=900)||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
function mobInit(){const H=document.documentElement;if(MOB)H.classList.add('mob');try{if(localStorage.getItem('lr_upok')==='1')H.classList.add('upok')}catch(e){}
 const port=()=>matchMedia('(orientation:portrait)').matches,hud=$('#hud');let held=false,asked=false;
 const sync=()=>{const play=!hud.classList.contains('hid');H.classList.toggle('play',play);const block=MOB&&play&&port()&&!H.classList.contains('upok');
  if(block&&!held){held=true;W3.pause(true)}else if(!block&&held){held=false;if(!bookOpen&&!QOP)W3.pause(false)}};
 new MutationObserver(sync).observe(hud,{attributes:true,attributeFilter:['class']});addEventListener('resize',()=>setTimeout(sync,60));matchMedia('(orientation:portrait)').addEventListener('change',()=>setTimeout(sync,60));
 $('#rotok').onclick=()=>{H.classList.add('upok');try{localStorage.setItem('lr_upok','1')}catch(e){}sync()};
 window.mobSync=sync;
 if(MOB)addEventListener('pointerdown',()=>{if(asked||hud.classList.contains('hid'))return;asked=true;const d=document.documentElement;
  try{const p=d.requestFullscreen?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen?d.webkitRequestFullscreen():null;
   const lock=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}};if(p&&p.then)p.then(lock).catch(()=>{});else lock()}catch(e){}},true)}
/* ---------- character slots: up to seven tales, one per slot (v10.4.5: seven, so there is room for one of each class) ---------- */
const SLOTN=9,SK=i=>KEY+'_s'+i;let CUR=0;
function slotMeta(){try{return JSON.parse(localStorage.getItem(KEY+'_meta'))||{last:null}}catch(e){return{last:null}}}
function setMeta(m){try{localStorage.setItem(KEY+'_meta',JSON.stringify(m))}catch(e){}}
function loadSlot(i){try{const s=localStorage.getItem(SK(i));return s?JSON.parse(s):null}catch(e){return null}}
function slotsAll(){return Array.from({length:SLOTN},(_,i)=>loadSlot(i))}
function freeSlot(){const a=slotsAll();const i=a.findIndex(x=>!x);return i}
try{const old=localStorage.getItem(KEY);if(old&&!localStorage.getItem(SK(0))){localStorage.setItem(SK(0),old);localStorage.removeItem(KEY);setMeta({last:0})}}catch(e){}
function save(){try{S.savedAt=Date.now();localStorage.setItem(SK(CUR),JSON.stringify(S));const m=slotMeta();if(m.last!==CUR){m.last=CUR;setMeta(m)}}catch(e){}}
function load(){const m=slotMeta();return m.last!=null?loadSlot(m.last):null}
function deleteSlot(i){try{localStorage.removeItem(SK(i))}catch(e){}const m=slotMeta();if(m.last===i){const a=slotsAll();const j=a.findIndex(x=>x);m.last=j<0?null:j;setMeta(m)}}
const KIT={captain:['sword1','banner'],guardian:['sword1','shield'],ranger:['bow','sword1','sword1'],loremaster:['staff','tome'],minstrel:['lute','lshield'],burglar:['dagger','dagger','mkey'],warden:['spear','tshield','javs'],runekeeper:['runes'],champion:['sword1','sword1']};
/* v10.3: what each calling starts the road in, a piece for each place (the chest piece first) */
const WKIT={champion:['cuir','pauld','greav','sabat','gaunt','hbelt','cloak'],runekeeper:['coat','circ','wraps','sash','trews','shoes','cloak'],captain:['tabard','greav','sabat','gaunt','hbelt','cloak'],guardian:['cuir','pauld','greav','sabat','gaunt','hbelt','cloak'],warden:['cuir','furm','greav','sabat','gaunt','hbelt','cloak'],
 ranger:['jerk','hood','spaul','glove','mbelt','breech','boots','cloak'],burglar:['jerk','hood','glove','mbelt','breech','boots','cloak'],loremaster:['robe','mantle','wraps','sash','trews','shoes','cloak'],minstrel:['coat','fhat','wraps','sash','trews','boots','cloak']};
/* v10.4.6: the starting chest by the gate. Very basic gear (level 1, common): the plainest set of the calling's own weight of armour
   (heavy for Captains, Guardians and Wardens; medium for Rangers and Burglars; light for Lore-masters and Minstrels), and one piece more for the path chosen */
const KIT0={champion:['cuir','greav','sabat','gaunt','hbelt'],runekeeper:['coat','trews','shoes','wraps','sash'],captain:['tabard','greav','sabat','gaunt','hbelt'],guardian:['cuir','greav','sabat','gaunt','hbelt'],warden:['cuir','greav','sabat','gaunt','hbelt'],
 ranger:['jerk','breech','boots','glove','mbelt'],burglar:['jerk','breech','boots','glove','mbelt'],loremaster:['robe','trews','shoes','wraps','sash'],minstrel:['coat','trews','shoes','wraps','sash']};
const KIT0P={cbleed:{t:'pauld',why:'pauldrons, for one who fights at the front with a blade in each hand'},
 cstorm:{t:'axe2',alt:1,why:'a great axe, if you would rather swing that than your greatsword'},
 leader:{t:'cloak',set:{n:'Captain’s Cloak'},why:'a cloak in the colours of your house, for one who leads'},
 warlord:{t:'pauld',why:'pauldrons, for one who fights at the front'},
 defender:{t:'helm',why:'a helm, for one who holds the line'},
 breaker:{t:'axe2',alt:1,why:'a great axe, if you would rather swing that than your greatsword'},
 spear:{t:'furm',why:'a fur mantle, for one who stands toe to toe'},
 javelin:{t:'helm',why:'a helm, for one who throws from the front rank'},
 marksman:{t:'hood',why:'an archer’s hood'},
 trapper:{t:'cloak',set:{stl:1,n:'Hunter’s Cloak',d:'#5a6a4c'},why:'a hunter’s cloak, to lie unseen beside your traps (Stealth +1)'},
 shadow:{t:'cloak',set:{stl:1,n:'Shadow Cloak',d:'#2a2a32'},why:'a cloak as dark as the shadows you hide in (Stealth +1)'},
 trick:{t:'hood',why:'a hood with a mask, for a trickster’s face'},
 elements:{t:'circ',why:'a circlet, to gather your will for fire, frost and light'},
 beasts:{t:'mantle',why:'a mantle against the weather of the wild places'},
 warsong:{t:'fhat',why:'a feathered hat, a singer’s mark'},
 lifesong:{t:'mantle',why:'a mantle, for a singer of healing airs'},storm:{t:'circ',why:'a circlet, to keep the mind clear when the lightning comes'},flame:{t:'mantle',why:'a mantle against the heat of your own fires'}};
function openKit0(){S.f=S.f||{};if(S.f.kit0)return;const P=KIT0P[S.path]||null,got=[],lost=[];
 for(const t of (KIT0[S.call]||[]).concat(P?[P.t]:[])){const id=newGear(t,1,0),g=S.gear[id.slice(2)];if(P&&t===P.t&&P.set)Object.assign(g,P.set);if(gain(id))got.push(id);else{delete S.gear[id.slice(2)];lost.push(t)}}
 S.f.kit0=1;SFX.pick();save();
 const el=$('#intro'),alt=P&&P.alt?got.find(id=>(S.gear[id.slice(2)]||{}).t===P.t):null;W3.pause(true);
 el.innerHTML=`<div><h2>A chest by the gate</h2><p>Someone has left a chest by the wall with your name chalked on the lid. Inside is gear for the road: plain, and not new, but sound.</p>
  <ul class="kit0">${got.map(id=>`<li>${itName(id,1)}</li>`).join('')}</ul>${P&&curPath()?`<p class="mini">For the path of the ${curPath().n}: ${P.why}.</p>`:''}${lost.length?`<p class="mini">Your pack is full: ${lost.length} piece${lost.length>1?'s':''} stayed in the chest.</p>`:''}
  <p class="mini">It all goes into your Pack. Put it on now, or later from the Pack.</p>
  <button class="c" id="kitwear">Put it all on</button> <button class="c" id="kitlater">Leave it in my Pack</button></div>`;
 el.classList.remove('hid');
 const close=()=>{el.classList.add('hid');W3.pause(false);render();save()};
 $('#kitlater').onclick=close;
 $('#kitwear').onclick=()=>{S.eq=S.eq||{};for(const id of got){if(id===alt||!has(id))continue;const I=IT(id);if(!I||canUse(I))continue;const sl=slotFor(I);if(S.eq[sl])continue;lose(id);S.eq[sl]=id}
  syncEquip();W3.look();recalc();SFX.pick();close();toast(alt?'You put on the armour. The great axe is in your Pack, if you want it.':'You put on the new gear.','good')}}
/* v10.4.4: every class starts in plain brown clothes with no armour; armour comes from loot, crafting and traders */
function startKit(lv=1,rar=0){for(const t of (S.path==='breaker'||S.path==='cstorm'?['sword2']:KIT[S.call])){const id=newGear(t,lv,rar);let sl=GT[t].slot;if(sl==='wpn'&&S.eq.wpn&&DUAL(S.call))sl='off';S.eq[sl]=id}}
/* v9.50: Rangers carry the bow in its own place and two one-handed swords; old Rangers are given the swords */
function migrateDual(){if(S.v950)return;S.v950=1;if(S.call!=='ranger'||!S.eq)return;const w=EQ('wpn');if(w&&GT[w.t]&&GT[w.t].slot==='rng'){S.eq.rng=S.eq.wpn;S.eq.wpn=null}
 for(const k of Object.keys(S.gear||{})){const g=S.gear[k];if(g&&(g.t==='bow'||g.t==='xbow')&&S.eq.wpn==='g:'+k){S.eq.rng='g:'+k;S.eq.wpn=null}}
 if(!S.eq.wpn&&!S.eq.off){const lv=Math.max(1,S.lvl);S.eq.wpn=newGear('sword1',lv,0);S.eq.off=newGear('sword1',lv,0);setTimeout(()=>toast(`Rangers fight with two blades now. You have been given two level ${lv} swords, and your bow has a place of its own.`,'quest'),3000)}}
/* v10.15: Wardens carry javelins of their own, apart from the spear. Bows and javelins are given the damage they were meant to carry */
function migrateJavs(){if(S.v1015)return;S.v1015=1;S.eq=S.eq||{};S.gear=S.gear||{};
 for(const k of Object.keys(S.gear)){const g=S.gear[k],G=g&&GT[g.t];if(G&&G.ranged&&G.slot==='rng'&&g.b===undefined)g.b=Math.round(G.base*(1+(g.lv||1)*.12)*(RARM[g.rar||0]||1)*10)/10}
 if(S.call==='warden'&&!S.eq.rng){const w=EQ('wpn'),lv=w?w.lv:Math.max(1,S.lvl||1);S.eq.rng=newGear('javs',lv,0);setTimeout(()=>toast(`Wardens carry javelins now, apart from the spear: a level ${lv} sheaf rides on your back, for foes beyond the spear’s reach.`,'quest'),3200)}}
/* v10.26: Minstrels carry a light shield, Captains may; Burglars hide when they choose (the Hide skill) and throw knives by themselves */
/* v10.42: every Minstrel may hire a mercenary; those who already have the level for it are given the skill */
/* v10.44: the zones grew 1.5x each way (a map unit is 6 m, was 4) */
function migrate1044(){if(S.v1044)return;S.v1044=1;if(S.px===undefined||S.pz===undefined)return;const ox=S.px,oz=S.pz,RD={city:95,village:62,camp:40,lair:55};let best=null,bd=1e9;
 for(const k in LOC){const l=LOC[k];if(l.x===undefined||!l.kind)continue;const lx=(l.x-300)*4,lz=(l.y-200)*4,d=Math.hypot(ox-lx,oz-lz);if(d<(RD[l.kind]||40)+25&&d<bd){bd=d;best=[l,lx,lz]}}
 if(best){S.px=(best[0].x-300)*MSC+(ox-best[1]);S.pz=(best[0].y-200)*MSC+(oz-best[2])}else{S.px=ox*MSC/4;S.pz=oz*MSC/4}}
function migrate1042(){if(S.v1042)return;S.v1042=1;if(S.call!=='minstrel'||!S.path)return;const q=skList().find(s=>s.id==='merc');if(!q||S.lvl<q.lv||S.rk.merc)return;S.rk.merc=1;barPut('merc');
 setTimeout(()=>toast(`Minstrels may hire a mercenary now: ${q.n} is on your bar, learned for free.${S.path==='lifesong'?' A Life-singer’s mercenary is the stronger, and new skills to drive it on open on your path.':''}`,'quest'),3600)}
function migrate1026(){if(S.v1026)return;S.v1026=1;S.eq=S.eq||{};S.gear=S.gear||{};const lv=Math.max(1,S.lvl||1);let msg='';
 if(S.call==='minstrel'&&!S.eq.off){S.eq.off=newGear('lshield',lv,0);msg='Minstrels fight sword-and-shield up close now: a level '+lv+' light shield is on your arm, and new sword-and-shield skills open on your path.'}
 if(S.call==='captain'){const id=newGear('lshield',lv,0);if(!gain(id))delete S.gear[id.slice(2)];else msg='Captains may carry a light shield with a one-handed weapon, in place of the banner: there is one in your Pack.'}
 if(S.call==='burglar'&&S.path){S.rk.bg_hide=1;barPut('bg_hide');msg='You no longer slip into hiding by yourself: the Hide skill is on your bar, free. Out of reach, you throw knives by yourself.'}
 if(msg)setTimeout(()=>toast(msg,'quest'),3400)}
function migrateGear(){if(S.v6)return;S.gear={};S.gearN=0;S.eq={};const ob=(WPN[S.wpn]||{b:0}).b,lv=Math.max(1,S.lvl);
 for(const t of KIT[S.call].concat(S.arm?WKIT[S.call]:[])){const G=GT[t];if(G.wt&&!S.arm)continue;if(G.slot==='off'&&t!=='tome'&&!S.shield&&!S.banner)continue;S.eq[G.slot]=newGear(t,lv,G.slot==='wpn'?(ob>=5?2:ob>=3?1:0):S.arm>=3?1:0)}
 let v=0;for(const k of Object.keys(S.inv))if(/^[wa]:/.test(k)||k==='shield'||k==='banner'){v+=(ITEMS[k]&&ITEMS[k].val||5)*S.inv[k];delete S.inv[k]}if(v)S.coin+=v;
 S.v6=1;syncEquip();recalc();setTimeout(()=>toast(`Arms and armour have changed. Your gear has been reforged as level ${lv} pieces fit for a ${CALL[S.call].n}${v?`, and the old pieces in your pack sold for ${v} pennies`:''}.`,'quest'),2500)}
function playSlot(i){const s=loadSlot(i);if(!s)return;CUR=i;S=s;AREAI=-1;S.kill=S.kill||{};S.props=S.props||{};S.lvl=S.lvl||1;S.xp=S.xp||0;migrateSkills();migrateTree();migratePaths();migrateSk21();migrateGear();migrateDual();migratePieces();migrateJavs();migrate1026();migrate1042();migrate1044();migrate1081();migrate1082();migrateDeliver();barMig16();migrate1118();syncEquip();recalc();migrateWorld();migrateQuests();migrateNorth();migrateRep();setTimeout(crQuestCheck,4000);if(window.LRH)setTimeout(LRH.quest,9000);S.cloak=S.cloak||null;S.quick=S.quick||Object.keys(S.inv).find(k=>ITEMS[k]&&ITEMS[k].use)||null;const m=slotMeta();m.last=i;setMeta(m);enter();render()}
const charLookSrc=s=>({anc:s.anc,call:s.call,wpn:s.wpn,shield:s.shield,smsh:s.smsh,banner:s.banner,javs:s.javs,arm:s.arm,look:s.look,tint:s.tint,eqv:s.eqv});
function charLook(s){return W3.lookOf(charLookSrc(s))}
/* v10.3: armour comes apart into pieces. The one body armour becomes a set of pieces at its level and rarity; the old cloak becomes a cloak for the back */
function migratePieces(){if(S.v1030)return;S.v1030=1;S.eq=S.eq||{};S.gear=S.gear||{};const a=EQ('arm'),lv=a?a.lv:Math.max(1,S.lvl||1),rar=a?a.rar:0;
 if(S.eq.arm){delete S.gear[S.eq.arm.slice(2)];S.eq.arm=null}delete S.eq.arm;
 for(const t of WKIT[S.call]||[]){const sl=GT[t].slot;if(!S.eq[sl])S.eq[sl]=newGear(t,lv,t==='cloak'?0:rar)}
 if(S.cloak){const c=S.gear[S.eq.back.slice(2)];if(c){Object.assign(c,{stl:1,n:'Hunter’s Cloak',d:'#5a6a4c',rar:Math.max(1,c.rar||0)})}S.cloak=null}
 for(const k of Object.keys(S.inv||{})){if(k==='cloak'){const n=S.inv.cloak;delete S.inv.cloak;for(let i=0;i<n;i++){const id=newGear('cloak',Math.max(1,S.lvl),1);Object.assign(S.gear[id.slice(2)],{stl:1,n:'Hunter’s Cloak',d:'#5a6a4c'});S.inv[id]=1}continue}
  const g=k.startsWith('g:')&&S.gear[k.slice(2)];if(g&&(g.t==='harm'||g.t==='larm')){const t=(WKIT[S.call]||['jerk'])[0],n=genGear(t,g.lv,g.rar);S.gear[k.slice(2)]=n}}
 S.rstock=null;syncEquip();recalc();setTimeout(()=>toast('Armour is worn in pieces now: head, shoulders, chest, hands, belt, legs, feet and back, and each piece shows on you. Your armour has been made into a full set at its own level.','quest'),2800)}
function slotLine(s){return `Level ${s.lvl||1} ${ANC[s.anc]?ANC[s.anc].n:''} ${CALL[s.call]?CALL[s.call].n:''}`}
function agoStr(t){if(!t)return'';const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'}
/* ---------- settings panels, shared by the main menu and the Journal ---------- */
const VOLN=[['master','All sound','Everything at once'],['music','Music','The score for exploring, towns, night and battle'],['sfx','Effects','Blows, footsteps, skills, chimes'],['amb','Surroundings','Wind, rain, thunder and wildlife']];
function soundHTML(){const v=SFX.vol(),w=SFX.war?SFX.war():true;return VOLN.map(([k,n,d])=>`<div class="setrow"><label>${n}<span class="sv" data-sv="${k}">${Math.round(v[k]*100)}%</span><small>${d}</small></label><input type="range" min="0" max="100" step="5" value="${Math.round(v[k]*100)}" data-vol="${k}"></div>`).join('')+`<p class="mini">Slide to 0 to silence one part. You hear a short sample as you let go.</p>`+`<div class="setrow"><label>Combat music<small>${w?'A battle theme when a fight starts':'Off: the land’s own music keeps playing through fights'}</small></label><div class="seg"><button data-war="1" class="${w?'on':''}">On</button><button data-war="0" class="${w?'':'on'}">Off</button></div></div><p class="mini">Music: Celtic Whispers, Spirits of the Greenwood, Traversing the White Peaks, Frost, Celtic Ambiance, Chased by Wolves and Battle of the Creek by Alexander Nakarada (creatorchords.com), Night Town by Angus Macnaughton and Dark Lands by Alexandr Zhelanov, under CC BY 4.0; Peaceful Place, Time to Buy a New Sword, Mystery Forest and Fantasy Armies by Alexandr Zhelanov (soundcloud.com/alexandr-zhelanov), under CC BY 3.0; Tavern Loop One, Bonfire and Village Ambiance by Alexander Nakarada (creatorchords.com), The Medieval Banquet, Rum ’n The Barrel, Fiddle De Dee, Through The Woods, Frosty Forest and Pagan Cross by Shane Ivers (silvermansound.com), and Master of the Feast by Kevin MacLeod (incompetech.com), under CC BY 4.0; Enchanted Festival by Matthew Pablo (matthewpablo.com) and medieval town by syncopika, under CC BY 3.0; Minstrel Dance, The Old Tower Inn, King’s Feast, The Bard’s Tale, Harvest Season and Exploration by RandomMind (CC0); Behind the Sword, The Great Battle, Adventure, Adventure Awaits, Pathfinder, Roaming One, Midsummer Magic, The Streets of Prague, Blacksmith, Lively Tavern, Tavern Tales, One Bard Band, Tam Lin, Celtic Atmosphere, Wintersong and Woods of Imagination by Alexander Nakarada, Passage of Arms, The Fall of Heroes, Staldorn Suite, The Witch Trial and The Paladin’s Underworld by Shane Ivers, and Achaidh Cheide, Teller of the Tales, Skye Cuillin, Thatched Villagers and Suonatore di Liuto by Kevin MacLeod, under CC BY 4.0 (added in v11.22); Battle, Market Day, Rejoicing, Rising Moon and Lament for a Warrior’s Soul by RandomMind (CC0, added in v11.22). Each was trimmed, levelled and re-encoded; the level-up, quest and preview cues are short cuts from them. The Minstrel’s lute is real lute and mandolin recordings (CC0). Full credits and links are in LICENSE-music.txt and LICENSE-sfx.txt.</p>`}
function soundBind(root){root.querySelectorAll('[data-war]').forEach(b=>b.onclick=()=>{if(SFX.setWar)SFX.setWar(b.dataset.war==='1');root.querySelectorAll('[data-war]').forEach(x=>x.classList.toggle('on',x===b));const sm=b.closest('.setrow').querySelector('small');if(sm)sm.textContent=b.dataset.war==='1'?'A battle theme when a fight starts':'Off: the land’s own music keeps playing through fights'});root.querySelectorAll('[data-vol]').forEach(r=>{r.oninput=()=>{SFX.setVol(r.dataset.vol,r.value/100);root.querySelector(`[data-sv=${r.dataset.vol}]`).textContent=r.value+'%'};r.onchange=()=>SFX.sample(r.dataset.vol)})}
function videoHTML(){const g=W3.gfx(),seg=(k,opts,cur)=>`<div class="seg wrap">${opts.map(([v,n])=>`<button data-gk="${k}" data-gv="${v}" class="${cur===v?'on':''}">${n}</button>`).join('')}</div>`,
 pre=W3.gfxPre();
 return `<div class="setrow"><label>Overall<small>${pre<0?'Custom mix of the settings below':pre?'Full detail':'Faster on older phones'}</small></label>${seg('preset',[[1,'High'],[0,'Low']],pre)}</div>
 <div class="setrow"><label>Surface detail<small>Stone, timber, cloth and mail patterns; detailed trees further out</small></label>${seg('q',[[1,'On'],[0,'Off']],g.q)}</div>
 <div class="setrow"><label>Shadows</label>${seg('shadows',[[1,'On'],[0,'Off']],g.shadows)}</div>
 <div class="setrow"><label>Glow and sun shafts<small>Soft glow on bright light and beams through the trees at dawn and dusk</small></label>${seg('post',[[1,'On'],[0,'Off']],g.post===0?0:1)}</div>
 <div class="setrow"><label>Sharpness<small>How many pixels are drawn; lower is faster</small></label>${seg('res',[[0,'Fastest'],[1,'Fast'],[2,'Balanced'],[3,'Sharp']],g.res)}</div>
 <div class="setrow"><label>Grass</label>${seg('grass',[[0,'Off'],[1,'Sparse'],[2,'Normal'],[3,'Lush']],g.grass)}</div>
 <div class="setrow"><label>Lower by itself when slow<small>Steps the settings down, least visible first, if the game stays under 30 frames a second</small></label>${seg('auto',[[1,'On'],[0,'Off']],g.auto)}</div>
 <div class="setrow"><label>Show frame rate<small>A small counter at the top of the screen; red when under 30</small></label>${seg('fps',[[1,'On'],[0,'Off']],g.fps?1:0)}</div>
 ${S&&S.name?`<p class="mini">Running at about ${W3.fps()} frames a second.</p>`:''}`}
function videoBind(root,redraw){root.querySelectorAll('[data-gk]').forEach(b=>b.onclick=()=>{W3.setGfx(b.dataset.gk,+b.dataset.gv);redraw()})}
function controlsHTML(){const t=(h,rows)=>`<h4 class="ctlh">${h}</h4><table class="ctltab">${rows.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
 const lsg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},tg=(id,lab,on)=>`<label class="mobt"><input type="checkbox" id="${id}"${on?' checked':''}><span>${lab}</span></label>`;
 return (MOB?`<h4 class="ctlh">Phone</h4><div class="mobts">${tg('o_buzz','Vibrate on hits and skills',lsg('lr_buzz')!=='0')}${tg('o_upok','Allow playing upright (the phone held tall)',lsg('lr_upok')==='1')}</div>`:'')+
  t('Touch',[['Move','Put your left thumb down anywhere on the left of the screen: the stick appears under it. Push lightly to walk, fully to run.'],['Look around','Drag with your right thumb. Pinch with two fingers to zoom.'],['Choose a target','Tap an enemy.'],['Menu','The book button at upper left opens the menu: Character, Map, Settings. Pack, Skills and Quests are reached from Character.'],['Attack','Automatic: stand still near an enemy and you strike or shoot. Moving stops it.'],['Skills','The round buttons at lower right, up to ten. New ones open on your path as you level.'],['Quick item','The green button beside the skills uses your quick-slot item.'],['Talk, trade, gather','A button appears when you are close to someone or something.']])+
  t('Keyboard and mouse',[['W A S D or arrows','Move'],['Mouse drag','Look around'],['Mouse wheel','Zoom the camera'],['1 to 9, 0','Use a skill on the bar (E or I also uses the first)'],['Q','Use the quick-slot item'],['F','Talk, gather or use'],['G','Second action (trade, be healed)']])+
  t('In a fight',[['Target','The nearest enemy after you is chosen for you and marked with a red ring.'],['Parry and block','Happen by themselves now and then.'],['Getting away','Run: most enemies give up if you get far enough.']])}

/* ---------- OPEN-WORLD PLAY ---------- */
let toastT=0,toastAt=0,hAcc=0,spentWarn=-999,fading=false;
const T=(k,v)=>v===undefined?S.task[k]:(S.task[k]=v),R_=f=>S.rep[f]||0;
/* v10.4.9 pop-up text: small, each message fades in and out on its own, gone sooner; the same words never show twice at once (a message with a key
   replaces the last one with that key); colour and flavour go only to the log (Biography, "Lately"). At most three at a time; tap one to dismiss it. */
const TMAX=3,TDUR={speak:[2400,34,8000],quest:[3000,20,5000],danger:[2600,22,4200],good:[1800,20,3400],note:[1800,20,3200],'':[2000,20,3600]};
function toast(h,cls,key){cls=cls||'';if(cls==='roll')return;const t=$('#toast');if(!t)return;
 const n=h.replace(/<[^>]+>/g,'').length,[a,b,c]=TDUR[cls]||TDUR[''],dur=Math.min(c,a+n*b),live=[...t.children].filter(e=>!e.classList.contains('out'));
 let el=live.find(e=>key?e.dataset.k===key:e.dataset.h===h);
 if(el){if(el.dataset.h!==h){el.innerHTML=h;el.dataset.h=h;el.className='tm '+cls}}
 else{el=document.createElement('div');el.className='tm '+cls;el.innerHTML=h;el.dataset.h=h;if(key)el.dataset.k=key;t.appendChild(el);if(live.length>=TMAX)tmOut(live[0])}
 window.TGZX=1;clearTimeout(el._t);el._t=setTimeout(()=>tmOut(el),dur)}
function tmOut(el){if(!el||el.classList.contains('out'))return;window.TGZX=1;clearTimeout(el._t);el.classList.add('out');setTimeout(()=>el.remove(),560)}
function toastBusy(){return!!document.querySelector('#toast .tm:not(.out)')}
$('#toast').onclick=e=>tmOut(e.target.closest('.tm'));
function logL(h,cls){if(!S||!S.log)return;const L=S.log,last=L[L.length-1];if(last&&last[0]===h)return;L.push([h,cls||'']);if(L.length>40)L.shift()}
function note(h){logL(h,'note')}
function speak(k,t){S.met[k]=1;logL(`<b>${NPC[k].n}:</b> ${t}`,'');toast(`<b class="who">${NPC[k].n}</b>${t}`,'speak','sp:'+k)}
function openBook(v){if(v==='journal')v='quests';if(v!=='map'&&typeof DT!=='undefined')DT.show=null;$('#mlist').classList.add('hid');bookOpen=true;W3.pause(true);$('#book').classList.remove('hid');document.querySelector(`nav button[data-v=${v}]`).click()}
function closeBook(){if(window.LRW)LRW.shut();W3.charOff();bookOpen=false;craftAt=null;W3.pause(false);$('#book').classList.add('hid');$('#shop').classList.add('hid')}
function fade(text,mid,after,hold){fading=true;W3.pause(true);const f=$('#fade');f.innerHTML=`<p>${text}</p>`;f.classList.add('on');setTimeout(()=>{mid();render();if(hold)return;f.classList.remove('on');setTimeout(()=>{fading=false;W3.pause(false);save();if(after)after()},900)},1700)}
function checkEnd(){
 if(false){W3.foeClear();chron('Lost to the Shadow.');deleteSlot(CUR);
  fade('It does not come as a blow. It comes as a weariness, and a not-caring, and one grey morning there is no road you wish to walk. What becomes of you after is not told in any tale of Dovaine.',()=>{const b=document.createElement('button');b.className='c';b.textContent='Begin another tale';b.onclick=()=>location.reload();$('#fade').appendChild(b)},null,true);return true}
 if(S.hp<=0){fallen();return true}return false}
function doSleep(kind,hrs){
 const wet=['rain','storm','snow','drizzle'].includes(S.weather);advance(hrs*60);
 if(kind==='inn'){S.fat=0;S.hp=Math.min(S.hpMax,S.hp+8);hope(6)}else if(kind==='safe'){S.fat=Math.max(0,S.fat-70);S.hp=Math.min(S.hpMax,S.hp+4);hope(2)}else{S.fat=Math.max(0,S.fat-(wet?35:55));S.hp=Math.min(S.hpMax,S.hp+(wet?1:2));hope(wet?-2:1)}
 if(S.trait==='pipe'&&kind==='inn')S.hp=S.hpMax;if(S.shadow>0&&kind!=='camp')S.shadow=Math.max(0,S.shadow-2)}
let skNaming=null;
function campRest(){if(fading||$('#campm'))return;W3.pause(true);const m=document.createElement('div');m.id='campm';const mn=S.t%1440,opt=[['Dawn',360],['Midday',720],['Dusk',1110],['Midnight',0]],gap=o=>{let d=(o[1]-mn+1440)%1440;if(d<45)d+=1440;return d};
 m.innerHTML=`<div class="cbox"><h3>Rest by the fire</h3><p>The fire is warm and the night is wide. Sleep until…</p>${opt.map((o,i)=>`<button class="c" data-i="${i}">${o[0]}<small>${Math.round(gap(o)/60)} h</small></button>`).join('')}<button class="c no" data-i="-1">Not now</button></div>`;
 document.body.appendChild(m);m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;m.remove();if(i<0){W3.pause(false);return}const o=opt[i];
  fade(`You bank the fire, roll yourself in your cloak and sleep. When you wake it is ${o[0].toLowerCase()}.`,()=>{doSleep('safe',gap(o)/60);S.hp=S.hpMax;S.fat=0;chron&&0})}}
function innSleep(id){const I=LOC[id].inn,fr=LOC[id].fac&&repLv(LOC[id].fac)>=2,free=fr||(S.f.freeBed&&id==='lantern');if(fading)return;if(!free&&S.coin<I.bed)return toast(`A bed is ${I.bed} pennies, and you have not got them.`,'note');
 fade('A hot supper, and a bed with a roof over it. You sleep like a stone at the bottom of a well.',()=>{if(fr){}else if(free)S.f.freeBed=0;else S.coin-=I.bed;S.hung=0;doSleep('inn',8)})}
function walked(min,kind){
 const w=WX[S.weather];
 advance(min);hAcc+=min;if(hAcc>=60){hAcc-=60;hourly(kind)}
 if(S.hp<=0){checkEnd();return}
 render();if(S.t%30<min)save()}
function hourly(kind){}
/* trade */
/* ---------- standing quartermasters: one for each people; goods unlock at Known, Friend, Ally and Kindred, each tier stronger than the last ---------- */
const FADJ={march:'Field-warden’s',wold:'Ford-crafted',elves:'Lakstin',dwarves:'Kujar',wardens:'Lamp-blessed'};
const FTH={march:{at:'vit',jm:'hp',d:'Javarin work: it lends Vitality and Health.'},wold:{at:'agi',jm:'cd',d:'Work of the ford-folk: it lends Agility and quickens your skills.'},elves:{at:'wil',jm:'pw',d:'Elven work: it lends Will and Power.'},dwarves:{at:'mig',jm:'vit',d:'Dwarf work: it lends Might and Vitality.'},wardens:{at:'vit',jm:'res',d:'Wardens’ work: blessed against the dead, it helps you resist harm.'}};
const RSTIER=[null,{n:'Known',rar:1,pm:1,boost:1},{n:'Friend',rar:2,pm:1.25,boost:1.1},{n:'Ally',rar:3,pm:1.55,boost:1.2},{n:'Kindred',rar:4,pm:2,boost:1.35}];
function rsTypes(){const k=S.path==='breaker'?['sword2']:KIT[S.call],w=k[0],W_=WKIT[S.call],a=W_[0],o=k.find(t=>GT[t].slot==='off')||null;
 const P=sl=>CLSGT(S.call).find(x=>GT[x].wt&&GT[x].slot===sl)||a;return{1:[['jw','ring'],['gear',w],['gear',P('feet')],['pots']],2:[['jw','ear'],['gear',a],['gear',P('hands')],o?['gear',o]:['jw','neck']],3:[['gear',w],['jw','neck'],['gear',P('legs')],['gear',P('head')]],4:[['gear',w],['jw','h_'+S.call],['gear',a],['gear',P('sh')],['jw','ring']]}}
function rsMake(f,tier,t){const T=RSTIER[tier],F=FTH[f],lv=Math.max(1,Math.min(LVMAX,S.lvl)),G=genGear(t,lv,T.rar);
 if(G.jw){G.mods=G.mods.map(([k,v])=>[k,Math.round(v*T.boost)]);const ex=G.mods.find(m=>m[0]===F.jm);const ev=Math.round(jmodV(F.jm,lv,T.rar)*T.boost*(tier>=3?1.2:1));if(ex)ex[1]=Math.round(ex[1]+ev*.5);else G.mods.push([F.jm,ev])}
 else facBoost(G,f,tier);
 {const m=/^([^,]+), (.*)$/.exec(G.n),leg=m?m[1]:tier===4?pick(LEGN):'',base=(m?m[2]:G.n).replace(/^Fine /,'');G.n=(leg?leg+', ':'')+FADJ[f]+' '+base}G.fac=f;G.val=Math.round(G.val*T.pm);return G}
function rsStock(f){S.rstock=S.rstock||{};let st=S.rstock[f];const T=rsTypes();
 if(!st||st.lv!==S.lvl||st.c!==S.call||st.p!==S.path){st=S.rstock[f]={lv:S.lvl,c:S.call,p:S.path,o:{}};for(let tier=1;tier<=4;tier++)st.o[tier]=T[tier].map(x=>x[0]==='pots'?{pots:1}:{G:rsMake(f,tier,x[1])})}
 delete st.sets;delete st.mk;return st}
function openRepShop(f){bookOpen=true;W3.pause(true);$('#shop').classList.remove('hid');drawRepShop(f)}
function drawRepShop(f){const st=rsStock(f),r=repLv(f),x=(S.rx&&S.rx[f])||0,nx=r<4?REPT[r+1]:0,mul=(1-REPD[r])*(1-sk('speech')*.04),acts=[],QM=Object.values(NPC).find(n=>n.rshop===f);
 let h=`<div class="shophd"><h3>${QM?QM.n:'Quartermaster'}</h3><span>${S.coin} silver pennies</span><span id="shopx" role="button">×</span></div>
 <div class="card rsc"><div class="reph"><span>${FAC[f]}</span><b class="rl${r}">${REPL[r]}</b></div><div class="repb"><i style="width:${r<4?((x-REPT[r])/(nx-REPT[r])*100).toFixed(1):100}%"></i><span>${r<4?`${x} / ${nx} · next: ${REPL[r+1]}`:'Kindred · highest standing'}</span></div><div class="mini">${FTH[f].d} Goods unlock as your standing grows; the higher the standing, the finer the goods. Prices ${r?Math.round(REPD[r]*100)+'% off for your standing':'at full rate'}.</div></div>`;
 const tile=(name,sub,fn,dis,col,ic,dc,lock)=>{const wd=wdEye(ic);h+=`${wd?'<div class="wd-tw">':''}<button class="tile${lock?' rlock':''}" data-i="${acts.length}" ${dis?'disabled':''}>${ic?`<span class="tic" style="color:${col||'inherit'}">${Array.isArray(ic)?iico(ic[0],ic[1]):icon(ic)}</span>`:''}<b style="${dc?'color:'+dc:''}">${name}</b><small>${sub}</small></button>${wd?wd+'</div>':''}`;acts.push(fn)};
 for(let tier=1;tier<=4;tier++){const T=RSTIER[tier],open=r>=tier;h+=`<h3 class="sellh rsh${open?'':' locked'}">${open?'':'🔒 '}${T.n}${open?'':` <span class="mini">· needs ${T.n} standing</span>`}</h3><div class="tiles">`;
  st.o[tier].forEach((o,i)=>{if(o.pots){const id='p:h'+potTier(S.lvl),I=ITEMS[id],p=Math.max(1,Math.round(I.val*2*5*.8*mul));tile(`${I.n} ×5`,open?`${p}p · a crate from the stores`:`Needs ${T.n}`,()=>{gain(id,5)},!open||S.coin<p,I.pc,[id,I],null,!open);acts[acts.length-1]=(fn=>()=>{S.coin-=p;fn()})(acts[acts.length-1]);return}
   const G=o.G,p=Math.max(1,Math.round(G.val*3*mul)),stat=gearStat(G);
   tile(G.n,open?`${p}p · level ${G.lv} · ${stat}`:`Needs ${T.n} standing · ${stat}`,()=>{if(Object.keys(S.inv).length>=BAGMAX)return toast('Your pack is full.','note');S.coin-=p;S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;S.gear[S.gearN]=G;gain('g:'+S.gearN);st.o[tier][i]={G:rsMake(f,tier,G.t)};toast(`Bought: ${G.n}`,'good')},!open||S.coin<p,RARC[G.rar],['g:',G],RARD[G.rar],!open)});h+='</div>'}
 sxShop(f,r,mul,tile,s_=>{h+=s_});
 const el=$('#shop');el.innerHTML=h;$('#shopx').onclick=closeBook;sxDetWire(el);el.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{acts[+b.dataset.i]();SFX.coin();render();save();drawRepShop(f)})}
function openShop(m){bookOpen=true;W3.pause(true);$('#shop').classList.remove('hid');drawShop(m)}
function shopStock(m){S.stock=S.stock||{};const L_=Object.values(LOC).find(l=>l.market===m)||LOC.aldmere,R=REGN[L_.reg||1];let st=S.stock[m];
 if(!st||st.d!==day()||st.c!==S.call||st.v!==2){const g=[],ts=CLSGT(S.call);for(let i=0;i<4;i++){const lv=Math.max(1,Math.min(LVMAX,Math.min(S.lvl+2,R.lo+rnd(R.hi-R.lo+1))));g.push({t:pick(ts),lv,rar:Math.random()<.15?2:Math.random()<.45?1:0})}const jw=[];for(let i=0;i<3;i++){const lv=Math.max(1,Math.min(LVMAX,Math.min(S.lvl+2,R.lo+rnd(R.hi-R.lo+1))));jw.push({t:pick(['ear','ring','ring','neck',...(Math.random()<.3?['h_'+S.call]:[])]),lv,rar:Math.random()<.12?2:Math.random()<.45?1:0})}st=S.stock[m]={d:day(),c:S.call,g,jw,v:2}}
 if(L_.fac&&repLv(L_.fac)>=3&&!st.g.some(x=>x&&x.ally)&&!st.al){st.al=1;st.g.unshift({t:pick(CLSGT(S.call)),lv:Math.max(1,Math.min(LVMAX,S.lvl)),rar:3,ally:1})}
 const pt=potTier(R.hi);return{R,gear:st.g,jw:st.jw,pots:['h','p','c'].flatMap(k=>[...Array(pt)].map((_,i)=>'p:'+k+(i+1))),food:L_.reg>=2?['f:bread','f:honey','f:stew','f:cheese']:['f:bread','f:honey']}}
function drawShop(m){
 const fac=(Object.values(LOC).find(l=>l.market===m)||{}).fac,r=fac?repLv(fac):0,mul=(1-REPD[r])*(1-sk('speech')*.04),acts=[],ST_=shopStock(m);
 let h=`<div class="shophd"><h3>Trade</h3><span>${S.coin} silver pennies</span><span id="shopx" role="button">×</span></div>${fac?`<div class="mini repsh">${FAC[fac]}: <b>${REPL[r]}</b>${r?` · ${Math.round(REPD[r]*100)}% off`:' · no discount yet'}</div>`:''}`;
 const tile=(name,sub,fn,dis,col,ic,dc)=>{const wd=wdEye(ic);h+=`${wd?'<div class="wd-tw">':''}<button class="tile" data-i="${acts.length}" ${dis?'disabled':''}>${ic?`<span class="tic" style="color:${col||'inherit'}">${Array.isArray(ic)?iico(ic[0],ic[1]):icon(ic)}</span>`:''}<b style="${dc?'color:'+dc:''}">${name}</b><small>${sub}</small></button>${wd?wd+'</div>':''}`;acts.push(fn)};
 h+=`<h3 class="sellh">Arms and armour for a ${CALL[S.call].n}</h3><div class="tiles">`;
 ST_.gear.forEach((g,i)=>{if(!g)return;const G=genGear(g.t,g.lv,g.rar),p=Math.max(1,Math.round(G.val*3*mul));tile((g.ally?'Ally’s offer: ':'')+G.n,`${p}p · level ${g.lv} · ${gearStat(G)}`,()=>{if(Object.keys(S.inv).length>=BAGMAX)return toast('Your pack is full.','note');S.coin-=p;S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;S.gear[S.gearN]=G;gain('g:'+S.gearN);ST_.gear[i]=null},S.coin<p,RARC[g.rar],['g:',G],RARD[g.rar])});
 h+=`</div><h3 class="sellh">Jewellery</h3><div class="tiles">`;(ST_.jw||[]).forEach((g,i)=>{if(!g)return;const G=genGear(g.t,g.lv,g.rar),p=Math.max(1,Math.round(G.val*3*mul));tile(G.n,`${p}p · level ${g.lv} · ${gearStat(G)}`,()=>{if(Object.keys(S.inv).length>=BAGMAX)return toast('Your pack is full.','note');S.coin-=p;S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;S.gear[S.gearN]=G;gain('g:'+S.gearN);ST_.jw[i]=null},S.coin<p,RARC[g.rar],['g:',G],RARD[g.rar])});
 h+=`</div><h3 class="sellh">Potions and food</h3><div class="tiles">`;
 [...ST_.pots,...ST_.food,...(SHOP[m]||[]).map(x=>x[0]).filter(id=>ITEMS[id]&&!/^[wa]:|^(shield|banner)$/.test(id))].forEach(id=>{const I=ITEMS[id],base=(SHOP[m]||[]).find(x=>x[0]===id),p=Math.max(1,Math.round((base?base[1]:I.val*2)*mul));
  tile(I.n,`${p}p${I.lv>1?' · level '+I.lv:''}${has(id)?' · have '+S.inv[id]:''}`,()=>{S.coin-=p;gain(id)},S.coin<p,I.pc||RARC[I.rar||0],[id,I],RARD[I.rar||0])});
 h+='</div><h3 class="sellh">Sell</h3>';const ks=Object.keys(S.inv).filter(k=>{const I=IT(k);return I&&I.val&&!I.quest}).sort((a,b)=>KORD(a)-KORD(b));
 const jv=ks.reduce((a,k)=>a+(IT(k).junk?Math.round(IT(k).val*ST.sellMul)*S.inv[k]:0),0);
 if(jv){h+=`<button class="c" id="selljunk">Sell all junk · +${jv}p</button>`}
 h+='<div class="tiles">';ks.forEach(k=>{const I=IT(k),v=Math.round(I.val*ST.sellMul);tile(I.n,`+${v}p${S.inv[k]>1?' · have '+S.inv[k]:''}${I.lv?' · level '+I.lv:''}`,()=>{const G=k.startsWith('g:')?S.gear[k.slice(2)]:null;lose(k);if(G)delete S.gear[k.slice(2)];S.coin+=v;bbAdd(k,1,v,G);if(S.quick===k&&!has(k))S.quick=null},false,I.pc||RARC[I.rar||0],[k,I],RARD[I.rar||0])});
 if(!ks.length)h+='<p class="mini">You carry nothing a trader wants.</p>';h+='</div>';
 const el=$('#shop');el.innerHTML=h;$('#shopx').onclick=closeBook;el.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{acts[+b.dataset.i]();SFX.coin();render();save();drawShop(m)});
 if($('#selljunk'))$('#selljunk').onclick=()=>{for(const k of ks)if(IT(k).junk){const v=Math.round(IT(k).val*ST.sellMul);S.coin+=v*S.inv[k];bbAdd(k,S.inv[k],v,null);delete S.inv[k]}SFX.coin();render();save();drawShop(m)}}
/* ---------- CREATION ---------- */
const C={step:0,name:'',anc:null,call:null,trait:null,start:null};
const CSTEPS=['Race','Appearance','Class','Name'];
/* v11.27: a race's own default (defLook) stands for the colours its hero was drawn in, and is offered first; so the same shades in these lists are written one digit off */
const SKINS=['#f1d3bc','#e6bf9f','#ecd8c5','#d9a983','#c48d66','#a8704c','#8a5638','#6b4029','#4e2d1d'],HAIRS=['#1c1714','#2a2018','#3a2a21','#4a3020','#6a3a21','#7a4a2b','#a05a30','#c08a50','#d8b860','#e0d091','#a8a29a','#efefe8'],EYES=['#4a7ab0','#7a8591','#4a7a4a','#7a6a3a','#5a3a23','#2a1a12','#b08030','#7a5aa0'];
const HSN=[['crop','Cropped'],['short','Short'],['long','Long and loose'],['braid','Braided'],['tail','Tied back'],['top','Topknot'],['mohawk','Shaved sides'],['bald','Shaven']],BSN=[[0,'None'],[1,'Stubble'],[2,'Short'],[3,'Full'],[4,'Long and braided']],PNN=[[null,'None'],['band','Red band'],['woad','Woad stripes'],['dark','Dark eyes'],['ash','Ash marks']],SCN=[[null,'None'],['brow','Brow'],['cheek','Cheek'],['eye','Across the eye']];
C.anc='man';C.look=null;C.tab='body';C.sure=false;
const ETN=[['round','Round'],['almond','Almond'],['narrow','Narrow'],['hooded','Hooded'],['wide','Wide-set']],BRN=[['straight','Straight'],['arched','Arched'],['heavy','Heavy'],['thin','Thin'],['angled','Fierce'],['none','Faint']],NSN=[['straight','Straight'],['small','Small'],['broad','Broad'],['hooked','Hooked'],['long','Long'],['button','Button']],MON=[['neutral','Even'],['thin','Thin'],['full','Full'],['wide','Wide'],['smile','Smiling'],['stern','Stern']],HDN=[['oval','Oval'],['round','Round'],['square','Square'],['long','Long'],['heart','Heart']];
const BODYP={slender:['Slender',{bw:.9,sh:.93,ws:.92,hp:.95,ms:.88}],average:['Average',{bw:1,sh:1,ws:1,hp:1,ms:1}],athletic:['Athletic',{bw:1,sh:1.08,ws:.94,hp:.98,ms:1.12}],broad:['Broad',{bw:1.08,sh:1.12,ws:1.05,hp:1.04,ms:1.15}],heavy:['Heavy',{bw:1.1,sh:1.04,ws:1.22,hp:1.1,ms:1.04}]};
const PKO={hs:()=>HSN,bs:()=>BSN,paint:()=>PNN,scar:()=>SCN,eyeT:()=>ETN,brow:()=>BRN,noseT:()=>NSN,mouth:()=>MON,headT:()=>HDN};
function cLook(){if(!C.look)C.look=W3.defLook(C.anc,false);return C.look}
/* the head's choices (look.hd): hair h, beard b, eyes e, brows w, nose n, mouth m, jaw j, cheeks c, ears r, paint p and its colour q, scar s. One from before v11.29 is given what
   is nearest to the picks it was made with */
function cHead(){const L=cLook();L.hd=W3.hrPicks(C.anc,L.fem,L.hd||W3.hrOld(C.anc,L));return L.hd}
const PAINTC=['#8c2c22','#2f5078','#211c1c','#ddd6c6','#2f5c3c','#ecc458','#5a3a78'];
const cFaceNow=()=>{const h=cHead(),F=W3.HRF[cLook().fem?'f':'m'];return F.findIndex(f=>['e','w','n','m','j','c'].every(k=>(f[1][k]||'')===h[k]))};
function cPreview(){const K=CALL[C.call],showGear=C.step>=3&&C.call;W3.preview(W3.lookOf({anc:C.anc,call:showGear?C.call:null,wpn:K&&(C.path==='breaker'||C.path==='cstorm'?'great':K.wpn),dual:C.call==='champion'&&C.path!=='cstorm',shield:K&&C.path!=='breaker'&&(K.shield||C.call==='minstrel'),smsh:K&&C.call==='minstrel',bigsh:K&&C.call==='warden',banner:K&&K.banner,arm:K?K.arm:1,look:cLook(),eqv:{}}),C.step!==2||C.tab==='body'?'body':C.tab==='hair'?'face':'near',C.step===3)}
function cRandom(){const L=cLook(),D=W3.defLook(C.anc,L.fem),pk=(a,d)=>rnd(4)?a[rnd(a.length)]:d;Object.assign(L,{skin:pk(SKINS,D.skin),hair:pk(HAIRS,D.hair),eye:pk(EYES,D.eye),ht:.94+Math.random()*.12,hw:.94+Math.random()*.12,headT:pk(HDN,[D.headT])[0]},BODYP[pk(Object.keys(BODYP),'average')][1]);
 const h=cHead(),O=W3.HRO,F=W3.HRF[L.fem?'f':'m'],any=a=>a[rnd(a.length)][0],own=C.anc==='man'||C.anc==='dwarf';h.h=rnd(6)?any(L.fem?O.hf:O.hm):'own';if(!L.fem)h.b=own&&!rnd(5)?'own':C.anc==='elf'&&rnd(4)?'none':any(O.b);Object.assign(h,{e:'',w:'',n:'',m:'',j:'',c:''},F[rnd(F.length)][1]);for(const k of['e','w','n','m'])if(!rnd(3))h[k]=any(O[k]);h.r=rnd(5)?'':any(O.r);h.p=rnd(4)?'':any(O.p);h.q=rnd(2)?'':PAINTC[rnd(PAINTC.length)];h.s=rnd(4)?'':any(O.s)}
/* ---------- the main menu: Continue, Characters, Sound, Video, Controls ---------- */
const MICO={chars:'<path d="M9 9a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 9zm-5.6 9c0-3.4 2.5-6 5.6-6s5.6 2.6 5.6 6M16.5 8.6a2.6 2.6 0 1 0-.9-5M18.2 12.3c1.5.7 2.4 2.8 2.4 5.2"/>',snd:'<path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',vid:'<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M8 21h8M12 17v4M7 13l3-3 2.5 2.5L15 10l2 2"/>',ctl:'<rect x="2.5" y="7" width="19" height="10" rx="5"/><path d="M7 10v4M5 12h4M15.5 11h.01M18 13h.01"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
const micon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${MICO[k]}</svg>`;
C.menu='main';C.sel=null;C.del=false;
/* v10.4.2: the title page is drawn first and needs no 3D; the 3D preview comes after the page, and a failure there shows a note instead of an empty screen */
const BOOT=window.LRBOOT||{V:'10.30',note:'',step(){},done(){},ready(){},watch(){},safe:()=>0,setSafe(){},safeHTML:()=>''};
const TITLEHEAD=(()=>{const h=document.querySelector('#startin .thead');return h?h.outerHTML:'<header class="thead"><h1 class="ttitle">The Long Road North</h1></header>'})();
const escH=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const w3get=()=>{try{return typeof W3!=='undefined'?W3:null}catch(e){return null}};
function artOn(on,sub){const s=$('#start');if(s){s.classList.toggle('art',!!on);s.classList.toggle('sub',!!(on&&sub))}}
function pvOff(){const w=w3get();if(w&&w.previewOff)try{w.previewOff()}catch(e){}}
function pvSafe(f,what){try{BOOT.step('preview',what||'');f();BOOT.watch()}catch(e){BOOT.done();const msg=(e&&e.message)||String(e);
  const P=document.querySelector('#cpanel .cbody');if(P&&!P.querySelector('.pverr'))P.insertAdjacentHTML('afterbegin',`<p class="pverr">The 3D view could not be drawn here (${escH(msg)}). Your characters are safe. If this keeps happening, try safe mode on the title page.</p>`);
  if(window.LRERR)LRERR('preview: '+msg+(e&&e.stack?' | '+String(e.stack).split('\n').slice(1,3).join(' ').replace(/https?:\/\/[^\s)]*\//g,''):''))}}
function startFail(e){const msg=(e&&e.message)||String(e);
  if(window.LRERR)LRERR('start: '+msg+(e&&e.stack?' | '+String(e.stack).split('\n').slice(1,3).join(' ').replace(/https?:\/\/[^\s)]*\//g,''):''));
  const d=document.createElement('div');d.className='sfail';d.innerHTML=`<div><h3>The world could not be drawn</h3><p>${escH(msg)}</p><p>Safe mode uses plainer graphics and often helps on phones. Your character is saved.</p><button class="tcont" data-safe="+"><span class="tc1">Restart in safe mode</span></button></div>`;document.body.appendChild(d)}
function menuHead(t,sub){return`<div class="chead"><span class="cstep">${sub||'Main menu'}</span><h2>${t}</h2></div>`}
/* v11.52 (CY): a hero carried from one place to another as one piece of text: from the game inside Claude to the app, or from an old phone to a new one. Nothing leaves the phone by itself: the player copies the text and pastes it where the hero is wanted */
const CY={msg:'',txt:'',who:'',at:-1,
 b64:u=>{let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)},
 u8:s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u},
 pipe:async(u,q)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(q)).arrayBuffer()),
 sum:s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h>>>0).toString(36)},
 /* words only, no marks a page could take for its own */
 clean(o,d=0){if(typeof o==='string')return o.replace(/[<>]/g,'').slice(0,4000);if(!o||typeof o!=='object'||d>14)return o;if(Array.isArray(o))return o.map(x=>CY.clean(x,d+1));const r={};for(const k of Object.keys(o))if(k!=='__proto__'&&k!=='constructor'&&!/[<>"'&]/.test(k))r[k]=CY.clean(o[k],d+1);return r},
 async out(i){const x=slotsAll()[i];if(!x)return null;const h=[x],sh=null;
  let u=new TextEncoder().encode(JSON.stringify({v:1,g:BOOT.V||'',h,sh})),k='0';if(window.CompressionStream)try{u=await CY.pipe(u,new CompressionStream('deflate-raw'));k='1'}catch(e){}const b=CY.b64(u);return{n:h.length,who:String(x.name||''),t:`LRNHEROES.${k}.${b}.${CY.sum(b)}.END`}},
 async read(t){const m=/LRNHEROES\.([01])\.([A-Za-z0-9+/=]+)\.([a-z0-9]{1,8})\.END/.exec(String(t).replace(/\s+/g,''));if(!m)throw Error('There is no hero in that text. Copy all of it, from LRNHEROES to END.');if(CY.sum(m[2])!==m[3])throw Error('Part of the text is missing. Copy it again, all of it.');
  let u=CY.u8(m[2]);if(m[1]==='1'){if(!window.DecompressionStream)throw Error('This browser is too old to open the text.');u=await CY.pipe(u,new DecompressionStream('deflate-raw'))}const o=JSON.parse(new TextDecoder().decode(u));if(!o||o.v!==1||!Array.isArray(o.h))throw Error('That text comes from another version of the game.');
  return{h:o.h.filter(x=>x&&typeof x==='object'&&CALL[x.call]&&ANC[x.anc]&&typeof x.name==='string'&&x.lvl>=1).map(x=>CY.clean(x)),sh:o.sh&&o.sh.it?CY.clean(o.sh):null}},
 async in(t){const o=await CY.read(t),all=slotsAll(),same=(a,b)=>a&&b&&a.name===b.name&&a.call===b.call&&a.anc===b.anc;let add=0,upd=0,had=0,no=0;const nm=o.h.length===1?o.h[0].name:'';CY.at=-1;
  for(const x of o.h){let i=all.findIndex(y=>same(y,x));if(i>=0){if((x.savedAt||0)<=(all[i].savedAt||0)){had++;CY.at=i;continue}upd++}else{i=all.findIndex(y=>!y);if(i<0){no++;continue}add++}try{localStorage.setItem(SK(i),JSON.stringify(x))}catch(e){throw Error('There is no room left on this phone.')}all[i]=x;CY.at=i}
  let sh=0;if(o.sh)try{const c=JSON.parse(localStorage.getItem(SHK)||'null');if(!c||!c.it||!Object.keys(c.it).length){localStorage.setItem(SHK,JSON.stringify(o.sh));sh=1}}catch(e){}
  const w=(n,a,b)=>n===1?a:b.replace('#',n);if(nm)return add?nm+' is here.':upd?nm+' was here already, from earlier, and is brought up to date.':had?nm+' is here already.':'There is no free slot for '+nm+'. All nine are taken.';
  return[add?w(add,'One hero came over.','# heroes came over.'):'',upd?w(upd,'One was brought up to date.','# were brought up to date.'):'',had?w(had,'One was here already.','# were here already.'):'',no?w(no,'One found no free slot.','# found no free slot.'):'',sh?'The shared storage came too.':''].filter(Boolean).join(' ')||'Nobody was in it.'},
 async copy(t,el){try{el.focus();el.select();el.setSelectionRange(0,t.length);if(document.execCommand('copy'))return true}catch(e){}try{await navigator.clipboard.writeText(t);return true}catch(e){return false}},
 page(){const o=C.cy==='out',n=escH(CY.who);return`<div class="cbody cyb"><p class="cys" id="cym" role="status">${escH(CY.msg)}</p>${o?`<p>This is ${n} as one piece of text: level, gear, bags, quests and looks. Copy it, open the other game (the app, or another phone), and there choose Characters, then <b>Bring a hero in</b>. ${n} stays here as well.</p><textarea id="cyt" readonly rows="5" spellcheck="false">${CY.txt}</textarea>`:`<p>Paste the text that was copied in the other game. The heroes who are here already stay as they are.</p><textarea id="cyt" rows="5" spellcheck="false" placeholder="LRNHEROES…END"></textarea>`}</div>`},
 bind(){const q=id=>document.getElementById(id),t=q('cyt'),say=m=>{CY.msg=m;q('cym').textContent=m};
  if(q('cygo'))q('cygo').onclick=async()=>{if(C.cy==='out'){const ok=await CY.copy(CY.txt,t);say(ok?'Copied. Now paste it in the other game.':'Hold your finger on the text, choose Select all, then Copy.');if(ok)q('cygo').textContent='Copied';const y=q('cym');if(y.scrollIntoView)y.parentNode.scrollTop=0;return}
   try{if(!t.value.trim()&&navigator.clipboard&&navigator.clipboard.readText)try{t.value=await navigator.clipboard.readText()}catch(e){}if(!t.value.trim()){say('Hold your finger on the box and choose Paste.');return}const m=await CY.in(t.value);C.cy=null;if(CY.at>=0)C.sel=CY.at;CY.msg=m;drawMenu()}catch(e){say(e.message||'That did not work.')}}}};
function drawMenu(){
 const el=$('#startin'),m=C.menu,all=slotsAll(),n=all.filter(Boolean).length,meta=slotMeta(),last=meta.last!=null&&all[meta.last]?meta.last:all.findIndex(Boolean);
 const back=`<button id="mback">Back</button>`;let html='',foot='';
 artOn(m!=='chars',m!=='main');
 if(m==='main'){const L_=last>=0?all[last]:null;
  let cont='';
  try{cont=L_?`<button class="tcont" id="mcont"><span class="tc1">Continue as ${escH(L_.name)}</span><small>${slotLine(L_)}${LOC[L_.loc]?' · '+placeName(L_.loc,L_.px,L_.pz):''}</small></button>`
    :`<button class="tcont" id="mnew"><span class="tc1">Begin a new tale</span><small>Create your first character</small></button>`}
  catch(e){cont=`<button class="tcont" id="mnew"><span class="tc1">Begin a new tale</span></button>`}
  html=`<div class="tmain">${TITLEHEAD}<div class="tlow"><p class="tplace"></p><div class="tcard">${BOOT.note?`<p class="tnote">${escH(BOOT.note)}</p>`:''}${cont}<div class="tgrid">
   <button data-m="chars">${micon('chars')}<span>Characters<small>${n} of ${SLOTN}</small></span></button>
   <button data-m="snd">${micon('snd')}<span>Sound<small>Music, effects</small></span></button>
   <button data-m="vid">${micon('vid')}<span>Video<small>Quality, detail</small></span></button>
   <button data-m="ctl">${micon('ctl')}<span>Controls<small>Touch, keys</small></span></button>
  </div></div><div class="tfoot"><span>v${BOOT.V||'10.30'}</span>${BOOT.safeHTML()}</div></div></div>`}
 else if(m==='chars'&&C.cy){html=menuHead(C.cy==='out'?'Take '+escH(CY.who)+' along':'Bring a hero in','Your characters')+CY.page();foot=back+`<button id="cygo" class="go">${C.cy==='out'?'Copy':'Paste and add'}</button>`}
 else if(m==='chars'){if(C.sel===null)C.sel=last>=0?last:0;const sel=all[C.sel],have={};all.forEach(x=>{if(x)have[x.call]=(have[x.call]||[]).concat(x.name)});
  html=menuHead('Your characters',`${n} of ${SLOTN} slots used`)+`<div class="cbody">${CY.msg?`<p class="cys" role="status">${escH(CY.msg)}</p>`:''}<div class="cyr">${sel?`<button id="cyout">Take ${escH(sel.name)} along</button>`:''}<button id="cyin">Bring a hero in</button></div>`+all.map((x,i)=>x?`<button class="cslot${C.sel===i?' sel':''}" data-slot="${i}"><span class="sn">${x.name}</span><span class="sl">${slotLine(x)}</span><span class="sp">${LOC[x.loc]?placeName(x.loc,x.px,x.pz):''}${x.savedAt?' · played '+agoStr(x.savedAt):''}</span></button>`:`<button class="cslot empty${C.sel===i?' sel':''}" data-slot="${i}">${micon('plus')}<span class="sn">Empty slot</span><span class="sl">${C.sel===i?'Create a new character here':'Tap to choose'}</span></button>`).join('')+
   `<div class="clsrow">${Object.keys(CALL).map(k=>`<span class="${have[k]?'on':''}" title="${have[k]?have[k].join(', '):'No one yet'}">${CALL[k].n}${have[k]?' ✓':''}</span>`).join('')}</div><p class="mini">Nine slots, one for each class if you like: the classes you already play are ticked.</p></div>`;
  foot=back+(sel?`<button id="mdel" class="${C.del?'warn':''}">${C.del?'Tap again to delete':'Delete'}</button><button id="mlook">Looks</button><button id="mplay" class="go">Play</button>`:`<button id="mcreate" class="go">New character</button>`)}
 else{const T_={snd:['Sound',soundHTML()],vid:['Video',videoHTML()],ctl:['Controls',controlsHTML()]}[m];html=menuHead(T_[0])+`<div class="cbody">${T_[1]}</div>`;foot=back}
 el.innerHTML=m==='main'?html:`<div id="cpanel" class="menu">${html}${foot?`<div class="cfoot">${foot}</div>`:''}</div>${m==='chars'&&!C.cy&&all[C.sel]?'<div class="hint">⇆ Drag to turn</div>':''}`;
 /* the 3D view only on the Characters page, and only after the page itself is on screen */
 if(m==='chars'&&!C.cy){const sel=all[C.sel];if(sel)pvSafe(()=>W3.preview(charLook(sel),'body',false),escH(sel.name)+' · '+slotLine(sel));else pvSafe(()=>{cPreview();W3.previewHide()},'an empty slot')}
 else{pvOff();if(m==='main'&&last>=0){const w=w3get();if(w&&w.heroFor)w.heroFor(charLookSrc(all[last]))}}
 const q=id=>document.getElementById(id),P=el;
 P.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{C.menu=b.dataset.m;C.del=false;drawMenu()});
 if(q('mback'))q('mback').onclick=()=>{CY.msg='';if(C.cy){C.cy=null;drawMenu();return}C.menu='main';C.del=false;drawMenu()};
 if(q('cyin'))q('cyin').onclick=()=>{C.cy='in';CY.msg='';drawMenu()};if(q('cyout'))q('cyout').onclick=async()=>{const o=await CY.out(C.sel);if(!o)return;CY.txt=o.t;CY.who=o.who;CY.msg=Math.max(1,Math.round(o.t.length/1024))+' KB of text';C.cy='out';drawMenu()};if(C.cy&&m==='chars')CY.bind();
 if(q('mcont'))q('mcont').onclick=()=>playSlot(last);
 const newChar=i=>{if(i<0)return;Object.assign(C,{slot:i,step:1,name:'',anc:'man',call:null,path:null,trait:null,start:null,look:null,tab:'body',sure:false,edit:null});drawCreate()};
 if(q('mnew'))q('mnew').onclick=()=>newChar(freeSlot());
 if(q('mcreate'))q('mcreate').onclick=()=>newChar(C.sel);
 if(q('mplay'))q('mplay').onclick=()=>playSlot(C.sel);
 if(q('mlook'))q('mlook').onclick=()=>{const x=all[C.sel];if(!x)return;C.del=false;Object.assign(C,{edit:C.sel,step:2,anc:x.anc,call:null,path:null,name:x.name,tab:'hair',sure:false,look:Object.assign(W3.defLook(x.anc,!!(x.look&&x.look.fem)),JSON.parse(JSON.stringify(x.look||{})))});drawCreate();el.querySelector('.cbody').scrollTop=0};
 if(q('mdel'))q('mdel').onclick=()=>{if(!C.del){C.del=true;drawMenu();return}deleteSlot(C.sel);C.del=false;drawMenu()};
 P.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{C.sel=+b.dataset.slot;C.del=false;drawMenu()});
 if(m==='snd')soundBind(P);if(m==='vid')videoBind(P,drawMenu);
 BOOT.ready()}
function drawCreate(){
 if(C.step===0){drawMenu();return}
 artOn(false);
 const el=$('#startin'),s=C.step,old=el.querySelector('.cbody'),sc=old?old.scrollTop:0,L=cLook();let body='',foot='';
 /* dwarves are made male only (one dwarf body) */
 if(C.anc==='dwarf'&&L.fem){const d=W3.defLook('dwarf',false);L.fem=false;L.hs=d.hs;L.bs=d.bs;delete L.hd}
 const sexSeg=()=>`<div class="ctl"><label>Body</label><div class="seg"><button data-fem="0" class="${L.fem?'':'on'}">Male</button>${C.anc==='dwarf'?'':`<button data-fem="1" class="${L.fem?'on':''}">Female</button>`}</div></div>`;
 const list=(obj,key,extra,after)=>Object.keys(obj).map(k=>`<button class="ropt${C[key]===k?' sel':''}" data-k="${k}">${obj[k].n}</button>${C[key]===k?`<div class="rdesc">${obj[k].d}${extra?`<em>${extra(obj[k],k)}</em>`:''}${after?after(k):''}</div>`:''}`).join('');
 const mods=id=>{const m=AMOD[id]||{},o=ANC[id]||CALL[id];return Object.keys(m).map(k=>ATTR[k][0]+' '+(m[k]>0?'+':'−')+Math.abs(m[k]*10)).join(' · ')};
 const pick=(lab,key,opts)=>{const i=Math.max(0,opts.findIndex(o=>o[0]===L[key]));return `<div class="ctl"><label>${lab}</label><div class="pick"><button data-pk="${key}" data-d="-1">◀</button><span>${opts[i][1]}</span><button data-pk="${key}" data-d="1">▶</button></div></div>`};
 const sw=(lab,key,cols)=>`<div class="ctl"><label>${lab}</label><div class="sw">${[W3.defLook(C.anc,L.fem)[key],...cols].map((c,i)=>`<button data-sw="${key}" data-c="${c}" style="background:${i?c:W3.heroTone(C.anc,L.fem,key)||c}" class="${L[key]===c?'sel':''}"${i?'':' title="As drawn"'}></button>`).join('')}</div></div>`;
 const rng=(lab,key,a,b,lo,hi)=>`<div class="ctl rg"><label>${lab}</label><div class="rgw"><span class="rl">${lo}</span><input type="range" data-rg="${key}" min="${a}" max="${b}" step=".005" value="${L[key]}"><span class="rl">${hi}</span></div></div>`;
 if(s===0){drawMenu();return}
 if(s===1)body=sexSeg()+list(ANC,'anc',(o,k)=>mods(k)+' · Health '+o.hp*10+'<br>'+o.perk);
 if(s===2){body=`<div class="tabs">${[['body','Body'],['hair','Hair'],['face','Face'],['marks','Marks']].map(t=>`<button data-tab="${t[0]}" class="${C.tab===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>`;
  if(C.tab==='body'){const bp=Object.keys(BODYP).find(k=>Object.entries(BODYP[k][1]).every(([f,v])=>Math.abs((L[f]||1)-v)<.004));
   body+=sexSeg()+sw('Skin',"skin",SKINS)+
   `<div class="ctl"><label>Body shape</label><div class="seg wrap">${Object.keys(BODYP).map(k=>`<button data-bp="${k}" class="${bp===k?'on':''}">${BODYP[k][0]}</button>`).join('')}</div></div>`+
   rng('Height','ht',.92,1.08,'Short','Tall')+rng('Build','bw',.86,1.16,'Lean','Stout')+rng('Shoulders','sh',.88,1.15,'Narrow','Broad')+rng('Waist','ws',.86,1.26,'Slim','Thick')+rng('Hips','hp',.88,1.15,'Narrow','Wide')+rng('Muscle','ms',.84,1.2,'Wiry','Brawny')}
  const hd=C.tab==='body'?null:cHead(),O=W3.HRO,chips=(lab,k,opts,now)=>`<div class="ctl"><label>${lab}</label><div class="seg wrap hc">${opts.map(o=>`<button data-hd="${k}" data-v="${o[0]}" class="${(now===undefined?hd[k]:now)===o[0]?'on':''}">${o[1]}</button>`).join('')}</div></div>`,
   step=(lab,k)=>{const i=Math.max(0,O[k].findIndex(o=>o[0]===hd[k]));return`<div class="ctl one"><label>${lab}</label><div class="pick"><button data-hs="${k}" data-d="-1">◀</button><span>${O[k][i][1]}</span><button data-hs="${k}" data-d="1">▶</button></div></div>`};
  if(C.tab==='hair')body+=chips('Hairstyle','h',L.fem?O.hf:O.hm)+(L.fem?'':chips('Beard','b',(C.anc==='man'||C.anc==='dwarf'?[['own','As drawn']]:[]).concat(O.b)))+sw('Hair colour','hair',HAIRS);
  if(C.tab==='face')body+=chips('Ready-made face','F',W3.HRF[L.fem?'f':'m'].map((f,i)=>[''+i,f[0]]),''+cFaceNow())+step('Eyes','e')+step('Brows','w')+step('Nose','n')+step('Mouth','m')+step('Jaw and chin','j')+step('Cheeks','c')+step('Ears','r')+pick('Head shape','headT',HDN).replace('class="ctl"','class="ctl one"')+rng('Face width','hw',.9,1.1,'Narrow','Wide')+sw('Eye colour','eye',EYES);
  if(C.tab==='marks')body+=chips('War paint','p',O.p)+(hd.p?`<div class="ctl"><label>Paint colour</label><div class="sw"><button data-pc="" class="pown${hd.q?'':' sel'}" title="Its own colour">A</button>${PAINTC.map(c=>`<button data-pc="${c}" style="background:${c}" class="${hd.q===c?'sel':''}"></button>`).join('')}</div></div>`:'')+chips('Scar','s',O.s);
  body+=`<div class="steps"><button id="rnd">Randomise</button><button id="rst">Reset</button></div>`}
 if(s===3){const own={};slotsAll().forEach(x=>{if(x)(own[x.call]=own[x.call]||[]).push(x.name)});body=list(CALL,'call',(o,k)=>mods(k)+'<br>'+o.gear+(own[k]?`<br><span style="color:#d9b65a">You already play a ${o.n}: ${own[k].join(', ')}.</span>`:''),
  k=>`<div class="ppick"><div class="pplab">Choose a path</div>${PATHS[k].map(p=>`<button class="popt${C.path===p.id?' sel':''}" data-path="${p.id}"><b>${p.n}</b><span>${p.d}</span><small>${p.list.map(q=>q.n).join(' · ')}</small></button>`).join('')}</div>`)}
 if(s===4)body=`<p class="ask">And what is your name?</p><input id="nm" maxlength="24" placeholder="Your name" autocomplete="off" value="${C.name.replace(/"/g,'&quot;')}">
  <div class="summary"><div><span>Race</span>${ANC[C.anc].n}${L.fem?' (female)':''}</div><div><span>Class</span>${CALL[C.call].n}</div><div><span>Path</span>${(pathOf(C.call,C.path)||{n:'—'}).n}</div><div><span>Begins at</span>The gates of Baltamur</div></div>`;
 const ok=[1,C.anc,1,C.call&&C.path,C.name.trim()][s];
 const ed=C.edit!=null;foot=`<button id="bk">${ed?'Leave as it was':s===1?'Menu':'Back'}</button><button id="nx" class="go" ${ok?'':'disabled'}>${ed?'Save':s===4?(C.sure?`Yes, I am ${C.name.trim()}`:'Begin'):'Onward'}</button>`;
 el.innerHTML=`<div id="cpanel"><div class="chead"><span class="cstep">${ed?escH(C.name):`Step ${s} of 4 · ${CSTEPS[s-1]}`}</span><h2>${ed?'Change your looks':['','Choose your race','Shape your appearance','Choose your class','Name yourself'][s]}</h2>${ed?'':`<div class="dots">${CSTEPS.map((_,i)=>`<i class="${i<s?'on':''}"></i>`).join('')}</div>`}</div><div class="cbody">${body}</div><div class="cfoot">${foot}</div></div><div class="hint">⇆ Drag to turn</div>`;
 el.querySelector('.cbody').scrollTop=sc;pvSafe(cPreview,'the character being made');
 const q=id=>document.getElementById(id),key=[0,'anc',0,'call'][s];
 el.querySelectorAll('.ropt').forEach(b=>b.onclick=()=>{if(s===3&&C.call!==b.dataset.k)C.path=null;if(s===1&&C.anc!==b.dataset.k){const f=b.dataset.k==='dwarf'?false:L.fem;C.look=W3.defLook(b.dataset.k,f)}C[key]=b.dataset.k;drawCreate()});
 el.querySelectorAll('[data-fem]').forEach(b=>b.onclick=()=>{const f=b.dataset.fem==='1'&&C.anc!=='dwarf';if(f!==L.fem){const d=W3.defLook(C.anc,f),h=Object.assign({},cHead());L.fem=f;L.hs=d.hs;L.bs=d.bs;delete h.h;delete h.b;L.hd=h}drawCreate()});
 el.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>{C.path=b.dataset.path;drawCreate()});
 el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{C.tab=b.dataset.tab;drawCreate()});
 el.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{L[b.dataset.sw]=b.dataset.c;drawCreate()});
 el.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const k=b.dataset.pk,o=PKO[k](),i=Math.max(0,o.findIndex(x=>x[0]===L[k]));L[k]=o[(i+(+b.dataset.d)+o.length)%o.length][0];drawCreate()});
 el.querySelectorAll('[data-hd]').forEach(b=>b.onclick=()=>{const h=cHead(),k=b.dataset.hd,v=b.dataset.v;if(k==='F')Object.assign(h,{e:'',w:'',n:'',m:'',j:'',c:''},W3.HRF[L.fem?'f':'m'][+v][1]);else h[k]=v;drawCreate()});
 el.querySelectorAll('[data-hs]').forEach(b=>b.onclick=()=>{const h=cHead(),k=b.dataset.hs,o=W3.HRO[k],i=Math.max(0,o.findIndex(x=>x[0]===h[k]));h[k]=o[(i+(+b.dataset.d)+o.length)%o.length][0];drawCreate()});
 el.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{cHead().q=b.dataset.pc;drawCreate()});
 el.querySelectorAll('[data-bp]').forEach(b=>b.onclick=()=>{Object.assign(L,BODYP[b.dataset.bp][1]);drawCreate()});
 el.querySelectorAll('[data-rg]').forEach(r=>r.oninput=()=>{L[r.dataset.rg]=+r.value;cPreview()});
 if(q('rnd'))q('rnd').onclick=()=>{cRandom();drawCreate()};
 if(q('rst'))q('rst').onclick=()=>{C.look=W3.defLook(C.anc,L.fem);drawCreate()};
 if(q('nm')){q('nm').oninput=e=>{C.name=e.target.value;C.sure=false;q('nx').disabled=!C.name.trim();q('nx').textContent='Begin'};q('nm').onkeydown=e=>{if(e.key==='Enter'&&C.name.trim())q('nx').click()}}
 if(ed){const out=()=>{Object.assign(C,{edit:null,step:0,look:null,name:'',menu:'chars'});drawMenu()};
  q('bk').onclick=out;q('nx').onclick=()=>{const x=loadSlot(C.edit);if(x){x.look=JSON.parse(JSON.stringify(cLook()));try{localStorage.setItem(SK(C.edit),JSON.stringify(x))}catch(e){}}out()};return}
 q('bk').onclick=()=>{C.sure=false;C.step--;drawCreate()};
 q('nx').onclick=()=>{if(s<4){C.step++;if(C.step===4)C.sure=false;drawCreate();el.querySelector('.cbody').scrollTop=0}else if(!C.sure){C.sure=true;drawCreate()}else begin()}}
const menuMus=()=>{SFX.init();if(SFX.menu&&!$('#start').classList.contains('hid'))SFX.menu(true)};addEventListener('pointerdown',menuMus);addEventListener('keydown',menuMus);
function enter(){dZone=0;S.ch=S.ch||{};if(window.LRL)LRL.names(S);csApply();SFX.init();if(SFX.menu)SFX.menu(false);$('#start').classList.add('hid');$('#hud').classList.remove('hid');BOOT.step('enter',S?escH(S.name)+' · '+slotLine(S):'');try{W3.start()}catch(e){startFail(e);return}BOOT.watch();DQ=[];dReady=false;setPF();setTimeout(()=>{deedCheck(true);dReady=true},5000)}
function begin(){
 C.start='aldmere';C.trait=null;CUR=C.slot!=null&&C.slot>=0?C.slot:Math.max(0,freeSlot());const A=ANC[C.anc],K=CALL[C.call],st=STARTS.aldmere;
 S={name:C.name.trim(),anc:C.anc,call:C.call,trait:null,loc:'aldmere',fresh:1,t:st.h*60,weather:st.w,wT:300,hung:0,
  hpMax:A.hp+(K.hp||0),hp:0,morBase:A.mor,mor:0,fat:10,prov:6+(K.prov||0),coin:12+(A.coin||0)+(K.coin||0),shadow:0,
  sk:{battle:0,stealth:0,lore:0,heal:0,travel:0,speech:0},wpn:K.wpn,arm:K.arm||0,shield:K.shield||0,banner:K.banner||0,inv:Object.assign({},K.inv),rk:{},ally:{},v2:1,
  rep:{march:0,wold:0,elves:0,dwarves:0,wardens:0},v3:1,v4:1,v9e:1,q:{},task:{},rum:[],met:{},f:{},known:{},log:[],chron:[],kill:{},props:{},lvl:1,xp:0,cloak:null,quick:null,ap:0,v1081:1,v1082:1,sp:spTotal(1),v5:1,bar:Array(10).fill(null),look:Object.assign({},cLook())};
  for(const k in A.sk)S.sk[k]+=A.sk[k];for(const k in K.sk)S.sk[k]+=K.sk[k];
 S.hpBase=S.hpMax;initAttrs();S.spent={at:{},rk:{}};vInit();S.vt.cur=S.vt.slot[0];recalc();S.hp=S.hpMax;S.mor=S.morBase-2;S.inv={};S.gear={};S.gearN=0;S.eq={};S.path=C.path||PATHS[S.call][0].id;S.v7=1;choosePath(S.path);S.rx={};S.v8=1;S.v1030=1;S.v1015=1;S.v1026=1;S.v1042=1;S.v1044=1;startKit();if(S.call==='captain')gain(newGear('lshield',1,0));gain('kingsfoil',1);gain('p:h1',2);gain('f:bread',1);S.quick='p:h1';S.v6=1;syncEquip();recalc();S.hp=S.hpMax;
 S.known[S.loc]=1;const sl=S.loc;
 enter();S.loc=sl;chron(`${S.name}, ${A.n}, came to ${LOC[S.loc].n} on the morning after the harvest, with a lantern.`);
 const el=$('#intro');W3.pause(true);
 const HWT=MOB?`<ul class="hw"><li><b>Move</b> with your left thumb. <b>Look</b> by dragging on the right.</li><li><b>Fight</b> by standing near an enemy: you strike by yourself. The round buttons are your skills. They cost Power and need a moment to recover.</li><li><b>Drink</b> a potion with the green-ringed button.</li><li><b>Talk, open, pick up:</b> walk close and tap the button that appears.</li><li><b>Gold mark:</b> someone has work for you. <b style="color:#3f74c9">Blue mark:</b> the great tale.</li><li><b>The book</b>, upper left: your character, the map and the settings.</li></ul><p class="mini">You already know ${skList().filter(q=>skHas(q.id)).map(q=>q.n).join(' and ')}. Each level brings a point for a new skill or a higher rank.</p>`:'';
 el.innerHTML=`<div><h2>${dateStr()} · ${LOC[S.loc].n}</h2><div class="itx"><div><p>You got to Baltamur after the gate had been shut, so you slept against the wall with your lantern beside you. Now it is morning, and the gate is open, and a good many people are standing about in it without saying anything. There is no smoke over the city. The captain of the gate, a broad man in a green cloak, is looking at your lantern. The <b style="color:#3f74c9">blue mark</b> above him is the main story: <i>The Seventeenth Gift</i>.</p><p>You are ${S.name}: ${A.n==='Man'?'one of the Velun':A.n==='Elf'?'one of the Aidari':A.n==='Dwarf'?'one of the Rankun':'one of the Duonai'}, a ${K.n} by calling. You have ${S.coin} silver pennies, two minor health potions and some waybread.${MOB?'':' Fallen foes, chests and barrels give up loot fit for your class and level; it goes straight into your Pack.'} Beside you by the wall is a chest with your name on it, marked in gold: open it for plain gear for the road. Speak to Captain Latch to take up the tale, or turn your back on it and go where you please. The roads are open, such as they are.</p>${MOB?`</div><div><h3>On the road</h3>${HWT}</div>`:`<p class="mini">The stick at lower left moves you at a steady run (or W A S D); drag anywhere else to look. In a fight you attack by yourself whenever you stand still with an enemy in reach, and you sometimes parry or block blows; your class skills are the round buttons at lower right, eight at a time (keys 1 to 8; Shift with a number uses the other set, R switches sets; new ones open on your path as you level); the green button uses your quick-slot item (Q). Skills cost Power and need a few seconds to recover. Walk up to people and things and a button appears at the bottom of the screen (F). A gold mark means someone has work for you; a blue mark is the Epic. Health returns by itself out of a fight. The book button, at upper left, opens your Character page (Skills, Pack, Quests and the rest), the Map and Settings. You walk the path of the ${curPath().n} and already know ${skList().filter(q=>skHas(q.id)).map(q=>q.n).join(' and ')}: they are on your skill bar. Each level brings a skill point for a new skill or a higher rank, and every deed you finish raises the virtue you are progressing (the Virtues page in your book).</p></div>`}</div><button class="c" id="introgo">Rise, and go</button></div>`;
 el.classList.remove('hid');$('#introgo').onclick=()=>{el.classList.add('hid');W3.pause(false);render();save()};render()}
addEventListener("DOMContentLoaded",()=>drawCreate());


/* ---------- INVENTORY ---------- */
const BAGMAX=75,RAR=['Common','Fine','Rare'],RARC=['#cfc8b4','#f0d060','#c59cf0'];
{const meta={kingsfoil:['leaf',1],draught:['flask',1],pipeleaf:['pouch',0],torch:['torch',0],myrtle:['leaf',0],pelt:['pelt',0],trinket:['coin',0],gold:['coin',2],leaf:['scroll',1],brooch:['star',2],satchel:['bag','q'],cask:['cask','q'],bundle:['bag','q'],pack:['bag','q'],cloak:['cloak',2]};
 for(const k in meta){ITEMS[k].ic=meta[k][0];if(meta[k][1]==='q')ITEMS[k].quest=1;else ITEMS[k].rar=meta[k][1]}
 ITEMS.cloak.slot='cloak';ITEMS.cloak.d='Grey-green; hard to see at twenty paces. Worn: +1 Stealth, so enemies notice you later.';ITEMS.cloak.val=30;
 const w={knife:['dagger',0,2,'An ugly, faithful blade.'],staff:['staff',0,3,'Ash, shod with iron. Long reach.'],dagger:['dagger',1,8,'Quick and quiet.'],bow:['bow',0,6,'A hunting bow, with a long knife for close work.'],shortsword:['sword',0,8,'Plain steel, forged in Baltamur.'],sword:['sword',1,16,'A soldier’s blade, well balanced.'],axe:['axe',1,18,'Dwarf-made, and heavier than it looks.'],daxe:['axe',2,40,'Kujar steel. It has no name yet.'],wsword:['sword',1,45,'Grey Ford-steel, river-tempered.'],elfblade:['sword',2,70,'Light as a reed, and it does not dull.'],dsword:['sword',2,110,'Dwarf-forged, heavy in the hand and heavier on the foe.'],kingsblade:['sword',2,200,'Black steel that remembers a crown.'],barrow:['sword',2,30,'Keen after a thousand years, and cold to the touch.']};
 for(const k in w)ITEMS['w:'+k]={n:WPN[k].n[0].toUpperCase()+WPN[k].n.slice(1),d:w[k][3],ic:w[k][0],rar:w[k][1],val:w[k][2],slot:'wpn',wk:k};
 ITEMS['a:1']={n:'Leather jerkin',d:'Boiled leather. Turns a glancing blow.',ic:'armour',rar:0,val:10,slot:'arm',an:1};ITEMS['a:2']={n:'Ring-mail hauberk',d:'Heavy iron rings over padding. Heavy armour: Captains and Guardians only.',ic:'armour',rar:1,val:20,slot:'arm',an:2};ITEMS['a:3']={n:'Dwarf-linked mail',d:'Fine rings, close-woven. Turns most blows. Heavy armour: Captains and Guardians only.',ic:'armour',rar:2,val:40,slot:'arm',an:3};
 ITEMS['w:great']={n:'Greatsword',d:'A long two-handed blade. Captains and Guardians only.',ic:'sword',rar:1,val:22,slot:'wpn',wk:'great'};ITEMS['w:gaxe']={n:'Dwarvish great axe',d:'Two-handed, and it splits mail like kindling. Captains and Guardians only.',ic:'axe',rar:2,val:45,slot:'wpn',wk:'gaxe'};
 ITEMS.banner={n:'War banner',d:'Your house’s colours on an ash pole. Carried on the back: +10% Health. Captains only.',ic:'banner',rar:1,val:12,slot:'shield'};
 ITEMS.book={n:'Book of lore',d:'Cramped notes on herbs, beasts, stars and old tongues. While you carry it, a Lore-master gains +2 Will. It will not be parted from you.',ic:'book',rar:2,quest:1};
 ITEMS.shield={n:'Round shield',d:'Limewood and iron. Gives a chance to block blows and arrows outright. Guardians only.',ic:'shield',rar:0,val:8,slot:'shield'};
 Object.assign(ITEMS,{riderseal:{n:'A lit lantern',d:'Your own, with your own fire in it. It is the only one in Baltamur. Do not let it go out.',ic:'coin',quest:1},warnstone:{n:'A loaf in a cloth',d:'Audra Cleft’s, out of the oven this morning. Do not put it down on anything. Put it in his hands.',ic:'star',quest:1},seals:{n:'An old cradle',d:'It is as long as your arm, with a hood. There is nothing in it that you can see, and it is very heavy.',ic:'star',quest:1},letter:{n:'Letter for Karklin',d:'From a young man who is mending beside the river, to his mother. Sealed with river-wax.',ic:'scroll',quest:1},token:{n:'Silver leaf token',d:'A leaf of Elven silver, for the Reeve of Brastav.',ic:'star',quest:1},silk:{n:'Spider-silk',d:'Strong as wire, and clinging. Traders pay well for it.',val:7,ic:'scroll',rar:0},claw:{n:'Bear claw',d:'Long as a finger. Hunters prize them.',val:10,ic:'star',rar:1},fang:{n:'Vilkar-fang',d:'Long and yellow. Proof of a hard fight.',val:8,ic:'dagger',rar:0}})}
/* ---------- LOOT AND GEAR ----------
   Gear is generated: a type, a level and a rarity, kept in S.gear and carried in the pack as 'g:N'.
   Its style (iron, bronze, plate, gold; leather, silk, elven-stitched, mithril-stitched; oak, pine, ivory, ebony) follows its level. */
RAR.length=0;RAR.push('Common','Uncommon','Rare','Epic','Legendary');RARC.length=0;RARC.push('#d8d2c0','#7fd06a','#5aa8f0','#c48af0','#f0a830');
const RARD=['inherit','#2f7a1e','#1f5ea8','#7a3ab0','#a8600a'],RARM=[1,1.12,1.25,1.4,1.6],STYLV=[1,7,13,20,31,41],styleOf=lv=>lv<7?0:lv<13?1:lv<20?2:lv<31?3:lv<41?4:5;
/* v10.41: the zone tiers. Worn armour takes its zone's tier by its level: the look (world.js sets h1-8 heavy, mr/mb1-8 a ranger's or a burglar's
   medium harness, lr/lt1-8 a robe or a tunic) and the name; cloaks go with the wearer's weight */
const ZTZ=[['Javarin',1,7],['Senigir',7,15],['Akmenor',13,20],['Kapalun',20,25],['Speigar',25,31],['Balamar',31,37],['Tamsagir',37,43],['Degesar',43,50]],
 ztierOf=lv=>{lv=lv||1;for(let i=0;i<8;i++)if(lv<=ZTZ[i][2])return i+1;return 8},
 ZTN={h:['Iron','Bronze','Steel','Blackened','Rimesteel','Fenforged','Gilded','Starforged'],m:['Leather','Studded','Quilted','Bronze-bound','Rime-tanned','Fenhide','Gilt-edged','Shadowweave'],l:['Linen','Woollen','Braided','Embroidered','Rime-silk','Fen-silk','Gold-thread','Starweave']},
 ztierZ=(wt,lv)=>{const T=ztierOf(lv),c=(typeof S!=='undefined'&&S&&S.call)||'captain';if(wt==='a')wt=WTC.h.includes(c)?'h':WTC.m.includes(c)?'m':'l';
  return wt==='h'?'h'+T:wt==='m'?(c==='burglar'?'mb':'mr')+T:(c==='minstrel'?'lt':'lr')+T},
 ztierLine=g=>{const T=ztierOf(g.lv),Z=ZTZ[T-1];return 'Tier '+T+' armour of '+Z[0]+', for levels '+Z[1]+' to '+Z[2]+'.'};
const STY={mdl:['Leather','Studded','Elven-stitched','Moonsilver-stitched','Wyrmhide','Shadowweave'],lcl:['Linen','Woollen','Silken','Elven-silk','Wyrm-silk','Starweave'],ckl:['Woollen','Bordered','Fur-collared','Elven','Wyrmscale','Starweave'],harm:['Iron','Bronze','Plate','Gold','Rimesteel','Starforged'],hwpn:['Iron','Bronze','Plate-steel','Gold','Rimesteel','Starforged'],larm:['Leather','Silk','Elven-stitched','Moonsilver-stitched','Wyrmhide','Shadowweave'],lwpn:['Oak','Pine','Ivory','Ebony','Bog-oak','Blackthorn'],book:['Leather-bound','Silk-bound','Elven-stitched','Moonsilver-clasped','Wyrmhide-bound','Starforged'],key:['Iron','Bronze','Steel','Gilded','Rimesteel','Starforged']};
const STC={metal:['#8a9098','#a8794a','#c4cad2','#bfa468','#b8d0e0','#4a5a52'],blade:['#9aa0a8','#b8865a','#d8dee6','#d4b878','#c8e0f0','#7a9a88'],leather:['#6a4428','#6e3626','#8a6440','#3a2c24','#4a5a4a','#1e2420'],wood:['#7a5634','#a8865a','#c8b896','#2a2220','#3a3020','#1a1614']};
const GT={
 sword1:{n:'Sword',slot:'wpn',st:'hwpn',ic:'sword',base:2,vis:'sword',cls:['captain','guardian','ranger','burglar'],att:'mig',d:'One-handed. Leaves the off hand free.'},
 axe1:{n:'War-axe',slot:'wpn',st:'hwpn',ic:'axe',base:2.2,vis:'axe',cls:['captain','guardian','ranger','burglar'],att:'mig',d:'One-handed. Bites deep into mail.'},
 mace1:{n:'Mace',slot:'wpn',st:'hwpn',ic:'mace',base:2.1,vis:'mace',cls:['guardian','burglar'],att:'mig',d:'One-handed. Flanged head; dents helms.'},
 sword2:{n:'Greatsword',slot:'wpn',st:'hwpn',ic:'sword',base:3.2,two:1,vis:'great',cls:['captain','guardian'],att:'mig',d:'Two-handed. No shield or banner with it.'},
 axe2:{n:'Great Axe',slot:'wpn',st:'hwpn',ic:'axe',base:3.4,two:1,vis:'gaxe',cls:['guardian'],att:'mig',d:'Two-handed. No shield with it.'},
 halberd:{n:'Halberd',slot:'wpn',st:'hwpn',ic:'halberd',base:3.3,two:1,vis:'halberd',cls:['captain'],att:'mig',d:'Two-handed: axe, spike and hook on a long haft. No banner with it.'},
 bow:{n:'Bow',slot:'rng',st:'lwpn',ic:'bow',base:2,vis:'shortsword',cls:['ranger'],att:'agi',ranged:1,d:'Your arrows. Drives your shots and arrow skills.'},
 xbow:{n:'Crossbow',slot:'rng',st:'lwpn',ic:'xbow',base:2.4,vis:'shortsword',cls:['ranger'],att:'agi',ranged:1,d:'Heavier bolts than a bow. Drives your shots and arrow skills.'},
 staff:{n:'Staff',slot:'wpn',st:'lwpn',ic:'staff',base:2,vis:'staff',cls:['loremaster'],att:'wil',d:'A lore-master’s staff. Strikes, and channels spells.'},
 runes:{n:'Runestones',slot:'wpn',st:'lwpn',ic:'star',base:2,vis:'runes',cls:['runekeeper'],att:'wil',ranged:1,d:'Two small stones cut with runes, one for each hand. They carry your words: they drive your rune-bolts and every rune you speak.'},
 lute:{n:'Lute',slot:'wpn',st:'lwpn',ic:'lute',base:2,vis:'shortsword',cls:['minstrel'],att:'wil',ranged:1,d:'A minstrel’s lute. Drives your notes and songs.'},
 harm:{n:'Hauberk',slot:'arm',st:'harm',ic:'armour',heavy:1,cls:['captain','guardian','warden'],att:'vit',old:1,d:'Heavy armour.'},
 larm:{n:'Jerkin',slot:'arm',st:'larm',ic:'armour',cls:['ranger','loremaster','minstrel','burglar','runekeeper'],att:'vit',old:1,d:'Light armour.'},
 /* v10.3: worn pieces, one for each place on the body; wt is the weight (heavy, medium, light, or any calling) */
 helm:{n:'Helm',slot:'head',wt:'h',att:'mig',d:'Heavy armour for the head.'},pauld:{n:'Pauldrons',slot:'sh',wt:'h',att:'mig',d:'Heavy armour for the shoulders.'},furm:{n:'Fur Mantle',slot:'sh',wt:'h',att:'vit',d:'A heavy fur over the shoulders, with leather beneath.'},
 cuir:{n:'Hauberk',slot:'chest',wt:'h',att:'vit',d:'Heavy armour for the body.'},tabard:{n:'Tabard',slot:'chest',wt:'h',att:'vit',d:'Mail, with a tabard in your colours over it.'},
 gaunt:{n:'Gauntlets',slot:'hands',wt:'h',att:'mig',d:'Heavy armour for the hands and forearms.'},hbelt:{n:'War-belt',slot:'belt',wt:'h',att:'vit',d:'A broad belt; the finer ones carry plates over the hips.'},
 greav:{n:'Leg Armour',slot:'legs',wt:'h',att:'vit',d:'Mail for the legs; plate over the knees and shins on the finer ones.'},sabat:{n:'Sabatons',slot:'feet',wt:'h',att:'vit',d:'Iron-shod boots; plate on the finer ones.'},
 hood:{n:'Hood',slot:'head',wt:'m',att:'agi',d:'A hood and a short cape for the shoulders.'},spaul:{n:'Shoulder Guards',slot:'sh',wt:'m',att:'agi',d:'Leather guards strapped over the shoulders.'},
 jerk:{n:'Jerkin',slot:'chest',wt:'m',att:'agi',d:'Leather over a shirt of your colours.'},glove:{n:'Gloves',slot:'hands',wt:'m',att:'agi',d:'Gloves and bracers.'},mbelt:{n:'Belt',slot:'belt',wt:'m',att:'vit',d:'A belt with pouches.'},
 breech:{n:'Leggings',slot:'legs',wt:'m',att:'vit',d:'Leggings with guards for the knees.'},boots:{n:'Boots',slot:'feet',wt:'m',att:'vit',d:'Tall boots.'},
 fhat:{n:'Feathered Hat',slot:'head',wt:'l',att:'wil',d:'A hat with a brim.'},circ:{n:'Circlet',slot:'head',wt:'l',att:'wil',d:'A band of metal for the brow.'},mantle:{n:'Mantle',slot:'sh',wt:'l',att:'wil',d:'A short cape over the shoulders.'},
 robe:{n:'Robe',slot:'chest',wt:'l',att:'wil',d:'A robe to the ankle.'},coat:{n:'Coat',slot:'chest',wt:'l',att:'wil',d:'A long coat to the knee.'},wraps:{n:'Bracers',slot:'hands',wt:'l',att:'wil',d:'Wraps or bracers for the forearms.'},
 sash:{n:'Sash',slot:'belt',wt:'l',att:'vit',d:'A sash, with a satchel and a flask on the finer ones.'},trews:{n:'Trousers',slot:'legs',wt:'l',att:'vit',d:'Cloth trousers.'},shoes:{n:'Shoes',slot:'feet',wt:'l',att:'vit',d:'Soft shoes.'},
 cloak:{n:'Cloak',slot:'back',wt:'a',att:'vit',d:'A cloak for the road.'},
 shield:{n:'Shield',slot:'off',st:'harm',ic:'shield',cls:['guardian'],att:'vit',d:'Off hand. Turns blows and catches arrows.'},
 lshield:{n:'Light Shield',slot:'off',st:'harm',ic:'shield',cls:['captain','minstrel'],att:'vit',d:'Off hand. A small round shield, light enough to fight and sing behind. A Captain carries it with a one-handed weapon, in place of the banner.'},
 banner:{n:'War Banner',slot:'off',st:'harm',ic:'banner',cls:['captain'],att:'vit',d:'Off hand, though it rides on your back. Your colours raise your spirit and your Health; your banner arts raise it high or plant it in the ground.'},
 tome:{n:'Book of Lore',slot:'off',st:'book',ic:'book',cls:['loremaster'],att:'wil',d:'Off hand. Old knowledge sharpens the will.'},
 dagger:{n:'Dagger',slot:'wpn',st:'hwpn',ic:'dagger',base:1.8,vis:'dagger',cls:['ranger','burglar'],att:'agi',d:'One-handed. Quick and light, and as good in the off hand as the main.'},
 spear:{n:'Spear',slot:'wpn',st:'hwpn',ic:'spear',base:2.3,vis:'spear',cls:['warden'],att:'mig',d:'One-handed, with a long reach. Carried on your back out of a fight.'},
 javs:{n:'Javelins',slot:'rng',st:'hwpn',ic:'spear',base:2.2,vis:'javs',cls:['warden'],att:'mig',ranged:1,d:'A sheaf of throwing spears on your back, for foes beyond the spear’s reach. Drives your thrown javelins and javelin arts.'},
 tshield:{n:'Tower Shield',slot:'off',st:'harm',ic:'shield',cls:['warden'],att:'vit',d:'Off hand. A great shield that covers you from chin to shin.'},
 mkey:{n:'Master Key',slot:'cls',st:'key',ic:'key',cls:['burglar'],att:'agi',d:'A burglar’s own key, that opens what it should not. +5% luck with what drops: more finds, and finer ones.'}};
const LARMN={ranger:'Jerkin',loremaster:'Robe',minstrel:'Coat',burglar:'Leathers',runekeeper:'Coat'},ATN={mig:'Might',agi:'Agility',wil:'Will',vit:'Vitality'},ATSUF={mig:'of Might',agi:'of the Fox',wil:'of Wisdom',vit:'of Vigour'};
const LEGN=['Dawnbringer','Grief','Wordkeeper','Thornwake','Starfall','Ember-heart','Wolfsbane','Gravewarden','Stormcall','Kingsward','Lantern-light','Sleepgiver'];
/* worn pieces: who may wear each weight, how a full set's armour is shared between the places, and the names by style */
const WSL=[['head','Head'],['sh','Shoulders'],['chest','Chest'],['hands','Hands'],['belt','Belt'],['legs','Legs'],['feet','Feet'],['back','Back']],WSN=Object.fromEntries(WSL),WSK=WSL.map(x=>x[0]);
const WTC={h:['captain','guardian','warden','champion'],m:['ranger','burglar'],l:['loremaster','minstrel','runekeeper'],a:['captain','guardian','ranger','loremaster','minstrel','burglar','warden','runekeeper','champion']},WTST={h:'harm',m:'mdl',l:'lcl',a:'ckl'},WTN={h:'heavy',m:'medium',l:'light',a:''};
const ASH={chest:.3,legs:.2,sh:.12,head:.1,feet:.1,hands:.08,belt:.05,back:.05};
const WNAME={helm:['Iron Nasal Helm','Bronze Helm','Plate Helm','Gilded Crested Helm','Rimesteel Winged Helm','Starforged Crowned Helm'],cuir:['Iron Hauberk','Bronze Scale Hauberk','Plate Armour','Gilded Plate Armour','Rimesteel Plate','Starforged Plate'],
 pauld:['Iron Pauldrons','Bronze Pauldrons','Plate Pauldrons','Gilded Pauldrons','Rimesteel Pauldrons','Starforged Pauldrons'],tabard:['Mail and Tabard','Bronze-linked Tabard','Bordered Tabard','Gold-worked Tabard','Rimesteel Tabard','Starforged Tabard']};
/* the cloth of a piece takes the calling's colours */
const DYE={captain:['#7a2620','#33405e','#c9a24a'],guardian:['#2c4656','#6e5a3a','#b8a060'],ranger:['#4f5634','#4a4434','#7a5a34'],loremaster:['#3d4a6e','#2f3552','#c8a840'],minstrel:['#76583c','#6e4630','#2f6b4f'],burglar:['#2e2a34','#26222c','#6a5a7a'],warden:['#5a3c22','#7a2a20','#c8b070'],runekeeper:['#3a4658','#4a4a52','#7fb8d8'],champion:['#6a2020','#2c2a30','#c9a24a']};
const dyeK=t=>t==='cloak'||t==='mantle'?1:t==='sash'?2:0,dyeOf=t=>{const d=DYE[(typeof S!=='undefined'&&S&&S.call)||'captain']||DYE.captain;return t==='lining'?d[0]:t==='accent'?d[2]:d[dyeK(t)]};
for(const t in GT)if(GT[t].wt){const G=GT[t];G.cls=WTC[G.wt];G.st=WTST[G.wt];G.ic='armour';if(G.wt==='h')G.heavy=1}
/* v10.42: the Champion fights with one-handed swords, axes and maces, two at once, or with a greatsword, great axe or halberd */
for(const t of['sword1','axe1','mace1','sword2','axe2','halberd'])if(GT[t]&&!GT[t].cls.includes('champion'))GT[t].cls.push('champion');
/* what a worn piece looks like: its kind, its style (by level), its dye, and Epic or finer gets a richer trim */
const wornV=(g,t)=>{t=t||g.t;const o={t,s:styleOf(g.lv||1),d:g.d||dyeOf(t),a:dyeOf('accent'),f:(g.rar||0)>=3?1:0};if(t==='cloak')o.d2=g.d2||dyeOf('lining');if(g.set&&SETS[g.set]&&SETS[g.set].p[t]){o.s=2;o.f=1;if(g.set==='mk'){o.w=1;o.d=MKDYE;o.a='#b8995a'}else o.z=g.set}
 else if(GT[t]&&GT[t].wt){o.z=ztierZ(GT[t].wt,g.lv);o.s=2}return o};
/* v10.28: the Marchknight's harness: a heavy set with a look of its own at every level (engraved steel and antique gold over a moss-green war-skirt,
   after Lord of the Rings Online and the reference sheet; the device is the game's own tree and stars). Six pieces; the quartermaster of the Greenmarch sells them */
const MKSET={cuir:'Marchknight’s Cuirass',pauld:'Marchknight’s Pauldrons',gaunt:'Marchknight’s Vambraces',hbelt:'Marchknight’s War-belt',greav:'Marchknight’s Greaves',sabat:'Marchknight’s Boots'},MKDYE='#4a5a2e',MKPM=1.5;
/* v10.29: eight more sets, each with shapes and colours of its own (world.js LPSETS and the set kit), each sold by the quartermaster of its people to the
   callings that wear its weight, at Known standing, at the buyer's level. n the set's name, fac its people, wt its weight, p its pieces by kind, d the
   shop's line, it the line on each piece */
const SETS={
 mk:{n:'The Barley-knight’s harness',fac:'march',wt:'h',pm:MKPM,dye:MKDYE,p:MKSET,d:'Heavy armour of the knights of Javarin, made to your measure: six pieces, each at your own level.',it:'A piece of the Barley-knight’s harness: engraved steel and antique gold over a moss-green war-skirt, with the tree of Javarin.'},
 lg:{n:'The Leafguard of Lakstin',fac:'elves',wt:'h',pm:1.6,p:{helm:'Leafguard Helm',pauld:'Leafguard Pauldrons',cuir:'Leafguard Breastplate',gaunt:'Leafguard Vambraces',hbelt:'Leafguard Girdle',greav:'Leafguard Greaves',sabat:'Leafguard Sabatons'},
  d:'Heavy armour of the Elven guard: plate enamelled in deep green and bound in pale gold, leaf laid on leaf over the shoulders and hips, a tall helm with leaves for wings. Seven pieces, each at your own level.',it:'A piece of the Leafguard: plate enamelled in deep green and bound in pale gold, shaped like the leaves of the Glade.'},
 df:{n:'The Deepforge war-plate',fac:'dwarves',wt:'h',pm:1.6,p:{helm:'Deepforge Helm',pauld:'Deepforge Shoulder-plates',cuir:'Deepforge Breastplate',gaunt:'Deepforge Gauntlets',hbelt:'Deepforge Girdle',greav:'Deepforge Greaves',sabat:'Deepforge Boots'},
  d:'Heavy armour from the deep forges of Kujar: black iron in square slabs bound in brass, a guard for the beard, a key pattern on its plates, a hammer and anvil at the waist, ember-red cloth. Seven pieces, each at your own level.',it:'A piece of the Deepforge war-plate: black iron bound in brass, with forge-light in its stones.'},
 lw:{n:'The Break-warden’s plate',fac:'wardens',wt:'h',pm:1.6,p:{helm:'Lantern-warden’s Sallet',pauld:'Lantern-warden’s Spaulders',cuir:'Lantern-warden’s Cuirass',gaunt:'Lantern-warden’s Gauntlets',hbelt:'Lantern-warden’s Belt',greav:'Lantern-warden’s Greaves',sabat:'Lantern-warden’s Sabatons'},
  d:'Heavy armour of the Wardens’ night watch: blackened steel with pale edges, fluted, shoulders drawn up to points, and cloth the yellow of lamplight with a lantern on the tabard. Seven pieces, each at your own level.',it:'A piece of the Break-warden’s plate: blackened steel over lamplight yellow, made for the watch against the dead.'},
 wr:{n:'The Ford-reeve’s harness',fac:'wold',wt:'h',pm:1.6,p:{helm:'Ford-reeve’s Helm',pauld:'Ford-reeve’s Shoulder-plates',cuir:'Ford-reeve’s Scale Coat',gaunt:'Ford-reeve’s Bracers',hbelt:'Ford-reeve’s Belt',greav:'Ford-reeve’s Greaves',sabat:'Ford-reeve’s Riding Boots'},
  d:'Heavy armour of the reeves of the ford: bronze scales over russet leather, round plates on the shoulders, a peaked helm with a plume of pale horsehair. Seven pieces, each at your own level.',it:'A piece of the Ford-reeve’s harness: bronze scale and russet leather, as the riders of Brastav wear.'},
 sw:{n:'The Starweaver’s raiment',fac:'elves',wt:'l',pm:1.6,p:{circ:'Starweaver’s Circlet',mantle:'Starweaver’s Mantle',robe:'Starweaver’s Robe',wraps:'Starweaver’s Wristbands',sash:'Starweaver’s Sash',trews:'Starweaver’s Hose',shoes:'Starweaver’s Slippers'},
  d:'A robe of the Elven star-watchers: a white surcoat over dusk blue, long pointed skirts and sleeves, a mantle cut like a star, silver thread. Seven pieces, each at your own level.',it:'A piece of the Starweaver’s raiment: white and dusk blue, worked with stars in silver thread.'},
 rw:{n:'The Runewright’s vestments',fac:'dwarves',wt:'l',pm:1.6,p:{circ:'Runewright’s Cowl',mantle:'Runewright’s Mantle',robe:'Runewright’s Robe',wraps:'Runewright’s Wraps',sash:'Runewright’s Girdle',trews:'Runewright’s Breeches',shoes:'Runewright’s Shoes'},
  d:'The vestments of the Dwarves’ rune-wrights: a deep cowl and a square mantle the colour of soot, a stole and sleeves cut with signs that hold an ember’s light, a girdle of copper plates. Seven pieces, each at your own level.',it:'A piece of the Runewright’s vestments: soot brown and copper, cut with glowing signs.'},
 wh:{n:'The Karklin hunter’s leathers',fac:'wold',wt:'m',pm:1.6,p:{hood:'Karklin hunter’s Hood',spaul:'Karklin hunter’s Shoulder Guards',jerk:'Karklin hunter’s Jerkin',glove:'Karklin hunter’s Bracers',mbelt:'Karklin hunter’s Belt',breech:'Karklin hunter’s Leggings',boots:'Karklin hunter’s Boots',cloak:'Karklin hunter’s Cloak'},
  d:'Buckskin of the hunters of the wood: a laced and fringed coat, a collar of pale fur, a green hood put back, a stag’s antlers on the bracers, a quiver at the hip, laced boots and a green cloak. Eight pieces, each at your own level.',it:'A piece of the Karklin hunter’s leathers: tan buckskin and pale fur, quiet in the woods.'},
 nw:{n:'The Night-walker’s coat',fac:'wardens',wt:'m',pm:1.6,p:{hood:'Night-walker’s Hood',spaul:'Night-walker’s Shoulder Guards',jerk:'Night-walker’s Coat',glove:'Night-walker’s Arm-guards',mbelt:'Night-walker’s Sash',breech:'Night-walker’s Leggings',boots:'Night-walker’s Boots'},
  d:'The coat of the Wardens who walk at night: charcoal piped pale and lined with crimson, four long tails, a hood and a mask. Seven pieces, each at your own level.',it:'A piece of the Night-walker’s coat: charcoal and crimson, for those who keep the watch unseen.'},
 /* v10.30: twenty-six more, from the user's pictures; r the standing they need (1 Known, 2 Friend, 3 Ally) */
 bs:{n:"The Bluecrest Sentinel’s harness",fac:"march",wt:"h",r:1,pm:1.6,p:{'helm': 'Bluecrest Helm', 'pauld': 'Bluecrest Pauldrons', 'cuir': 'Bluecrest Coat-of-plates', 'gaunt': 'Bluecrest Vambraces', 'hbelt': 'Bluecrest War-belt', 'greav': 'Bluecrest Greaves', 'sabat': 'Bluecrest Sabatons', 'cloak': 'Bluecrest Cloak'},
  d:'Heavy armour of the sentinels of Baltamur: blue plate bound in gold, a steel helm banded in knotwork, scale sleeves, a long tabard and a cloak with the golden tree. Eight pieces, each at your own level.',it:'A piece of the Bluecrest Sentinel’s harness: blue plate and gold, with the tree of Javarin.'},
 mw:{n:'The Field-warden’s gambeson',fac:"march",wt:"h",r:2,pm:1.8,p:{'helm': 'Marchwarden’s Steel Cap', 'pauld': 'Marchwarden’s Pauldrons', 'cuir': 'Marchwarden’s Gambeson', 'gaunt': 'Marchwarden’s Gauntlets', 'hbelt': 'Marchwarden’s Belt', 'greav': 'Marchwarden’s Greaves', 'sabat': 'Marchwarden’s Boots'},
  d:'The harness of the wardens of the Javarin roads: a quilted olive coat under a riveted breastplate, layered steel on the shoulders, a steel cap over a hood of mail. Seven pieces, each at your own level.',it:'A piece of the Field-warden’s gambeson: olive quilting and riveted steel, made for long days on the road.'},
 ww:{n:"The Whitewing Guard",fac:"march",wt:"h",r:3,pm:2.0,p:{'helm': 'Whitewing Helm', 'pauld': 'Whitewing Pauldrons', 'cuir': 'Whitewing Breastplate', 'gaunt': 'Whitewing Vambraces', 'hbelt': 'Whitewing War-belt', 'greav': 'Whitewing Greaves', 'sabat': 'Whitewing Sabatons', 'cloak': 'Whitewing Cloak'},
  d:"Heavy armour of the white guard of the citadel: pearl-white plate, shoulders and skirts laid in feathers of steel, a tall-winged helm, sky-blue cloth and a white cloak with spread wings. Eight pieces, each at your own level.",it:"A piece of the Whitewing Guard: white plate laid in feathers over sky blue, worn by the guard of the citadel."},
 cp:{n:"The Footpad’s leathers",fac:"march",wt:"m",r:1,pm:1.6,p:{'hood': 'Footpad’s Hood', 'spaul': 'Footpad’s Shoulder Guards', 'jerk': 'Footpad’s Jerkin', 'glove': 'Footpad’s Bracers', 'mbelt': 'Footpad’s Belt', 'breech': 'Footpad’s Leggings', 'boots': 'Footpad’s Boots'},
  d:'Leathers of Javarin’s road-scouts and thief-takers: a charcoal hood, a mustard scarf wound over the face, a padded jack without sleeves, rolled linen, one leather shoulder and a strap of throwing knives. Seven pieces, each at your own level.',it:"A piece of the Footpad’s leathers: charcoal, linen and mustard, quiet on the road at night."},
 hp:{n:"The Harpwright’s doublet",fac:"march",wt:"l",r:1,pm:1.6,p:{'circ': 'Harpwright’s Cap', 'mantle': 'Harpwright’s Shoulder Guards', 'robe': 'Harpwright’s Doublet', 'wraps': 'Harpwright’s Cuffs', 'sash': 'Harpwright’s Sash', 'trews': 'Harpwright’s Leggings', 'shoes': 'Harpwright’s Shoes'},
  d:'The garb of Javarin’s harpers: a plum doublet quilted and worked with a golden harp, a cream scarf, leather shoulders and a plum cap with a long feather. Seven pieces, each at your own level.',it:"A piece of the Harpwright’s doublet: plum and cream, with a golden harp."},
 gl:{n:"The Greenlay tunic",fac:"march",wt:"l",r:2,pm:1.8,p:{'circ': 'Greenlay Circlet', 'mantle': 'Greenlay Shoulder Guards', 'robe': 'Greenlay Tunic', 'wraps': 'Greenlay Bracers', 'sash': 'Greenlay Belt', 'trews': 'Greenlay Leggings', 'shoes': 'Greenlay Boots'},
  d:"The garb of the singers of the green country: a spring-green doublet slashed with cream, great puffed sleeves, skirts cut like leaves, a short cape on one shoulder and a circlet of leaves. Seven pieces, each at your own level.",it:"A piece of the Greenlay tunic: spring green and cream, edged in gold."},
 sb:{n:"The Sunward harness",fac:"wold",wt:"h",r:1,pm:1.6,p:{'helm': 'Sunward Helm', 'pauld': 'Sunward Pauldrons', 'cuir': 'Sunward Breastplate', 'gaunt': 'Sunward Vambraces', 'hbelt': 'Sunward Belt', 'greav': 'Sunward Greaves', 'sabat': 'Sunward Boots', 'cloak': 'Sunward Cloak'},
  d:'Heavy armour of the riders of Senigir: a dark bronze breastplate ribbed in chevrons, bronze mail sleeves, a clay-red tabard with a golden sun, layered tassets, a bronze helm and a clay-red cloak. Eight pieces, each at your own level.',it:'A piece of the Sunward harness: bronze and clay red, with the sun of the riders.'},
 tc:{n:"The Copperleaf leathers",fac:"wold",wt:"m",r:1,pm:1.6,p:{'hood': 'Copperleaf Hood', 'spaul': 'Copperleaf Shoulder Guards', 'jerk': 'Copperleaf Jerkin', 'glove': 'Copperleaf Bracers', 'mbelt': 'Copperleaf Belt', 'breech': 'Copperleaf Leggings', 'boots': 'Copperleaf Boots', 'cloak': 'Copperleaf Cloak'},
  d:'Leathers of the scouts of Senigir: leaves of beaten copper laid over the shoulders, the breast and the hips, dark leather beneath, a russet hood with a copper leaf at the brow and a russet cloak. Eight pieces, each at your own level.',it:"A piece of the Copperleaf leathers: leaves of beaten copper over dark leather and autumn red."},
 tw:{n:"The Tidewarden’s robe",fac:"wold",wt:"l",r:1,pm:1.6,p:{'circ': 'Tidewarden’s Circlet', 'mantle': 'Tidewarden’s Epaulettes', 'robe': 'Tidewarden’s Robe', 'wraps': 'Tidewarden’s Sleeves', 'sash': 'Tidewarden’s Sash', 'trews': 'Tidewarden’s Hose', 'shoes': 'Tidewarden’s Shoes'},
  d:'The robe of the river-wardens of the Srovin: teal bound and scrolled in gold, a tall collar, layered teal shoulders, a cream panel, a braided sash with a blue stone and a circlet of leaves. Seven pieces, each at your own level.',it:"A piece of the Tidewarden’s robe: river teal bound in gold."},
 sl:{n:"The Silverleaf plate",fac:"elves",wt:"h",r:1,pm:1.6,p:{'helm': 'Silverleaf Helm', 'pauld': 'Silverleaf Pauldrons', 'cuir': 'Silverleaf Breastplate', 'gaunt': 'Silverleaf Vambraces', 'hbelt': 'Silverleaf Girdle', 'greav': 'Silverleaf Greaves', 'sabat': 'Silverleaf Sabatons', 'cloak': 'Silverleaf Cloak'},
  d:"Heavy armour of the Glade’s silver guard: fluted silver plate, layered silver on the shoulders, an arched helm with a sea-green stone, a long teal tunic, cowl and cloak. Eight pieces, each at your own level.",it:"A piece of the Silverleaf plate: fluted silver over Elven teal."},
 ag:{n:"The Amberguard plate",fac:"elves",wt:"h",r:2,pm:1.8,p:{'helm': 'Amberguard Helm', 'pauld': 'Amberguard Pauldrons', 'cuir': 'Amberguard Breastplate', 'gaunt': 'Amberguard Vambraces', 'hbelt': 'Amberguard Girdle', 'greav': 'Amberguard Greaves', 'sabat': 'Amberguard Sabatons'},
  d:"Heavy armour of the Glade’s gate-wardens: maroon plate beaten in diamonds and bound in gold, an arched helm, layered pauldrons, cream skirts under maroon plates. Seven pieces, each at your own level.",it:"A piece of the Amberguard plate: maroon and gold, from the gates of the Glade."},
 ac:{n:"The Ashcrest Ward",fac:"elves",wt:"h",r:3,pm:2.0,p:{'helm': 'Ashcrest Helm', 'pauld': 'Ashcrest Pauldrons', 'cuir': 'Ashcrest Breastplate', 'gaunt': 'Ashcrest Vambraces', 'hbelt': 'Ashcrest Girdle', 'greav': 'Ashcrest Greaves', 'sabat': 'Ashcrest Sabatons', 'cloak': 'Ashcrest Cloak'},
  d:"Heavy armour of the Elven ward-captains: blue-grey plate bound in bronze, a crested open helm, crimson pauldrons, two buckled straps, crimson tassets and a crimson cloak with a silver tree. Eight pieces, each at your own level.",it:"A piece of the Ashcrest Ward: blue-grey and bronze over crimson."},
 el:{n:"The Emberleaf Warden’s plate",fac:"elves",wt:"h",r:3,pm:2.0,p:{'helm': 'Emberleaf Helm', 'pauld': 'Emberleaf Pauldrons', 'cuir': 'Emberleaf Breastplate', 'gaunt': 'Emberleaf Vambraces', 'hbelt': 'Emberleaf Girdle', 'greav': 'Emberleaf Greaves', 'sabat': 'Emberleaf Sabatons', 'cloak': 'Emberleaf Cloak'},
  d:"Heavy armour of the Glade’s autumn wardens: russet plate with chevrons of gold, amber stones, a masked helm, peaked pauldrons scrolled in gold, a long coat of pointed plates and a dark green cloak lined in orange. Eight pieces, each at your own level.",it:"A piece of the Emberleaf Warden’s plate: russet and autumn gold over dark green, set with amber."},
 ss:{n:"The Sunspire Knight’s plate",fac:"elves",wt:"h",r:3,pm:2.0,p:{'helm': 'Sunspire Helm', 'pauld': 'Sunspire Pauldrons', 'cuir': 'Sunspire Breastplate', 'gaunt': 'Sunspire Vambraces', 'hbelt': 'Sunspire Girdle', 'greav': 'Sunspire Greaves', 'sabat': 'Sunspire Sabatons', 'cloak': 'Sunspire Cloak'},
  d:"Heavy armour of the Elven sun-knights: royal violet bound in gold, an open helm crowned with golden points, ivory pauldrons scrolled in gold, a golden sun on the breast and a violet cloak with a golden tree. Eight pieces, each at your own level.",it:"A piece of the Sunspire Knight’s plate: royal violet and gold, bright as noon."},
 gs:{n:'The Halfdark leathers',fac:"elves",wt:"m",r:1,pm:1.6,p:{'hood': 'Halfdark Hood', 'spaul': 'Halfdark Shoulder Guards', 'jerk': 'Halfdark Jerkin', 'glove': 'Halfdark Bracers', 'mbelt': 'Halfdark Belt', 'breech': 'Halfdark Leggings', 'boots': 'Halfdark Boots', 'cloak': 'Halfdark Cloak'},
  d:"Leathers of the Glade’s shadow-scouts: a mantle and skirts sewn of green leaves, a pine-dark hood and brown mask, a jerkin like bark and a cloak with a cut hem. Eight pieces, each at your own level.",it:'A piece of the Halfdark leathers: green leaves over bark-brown leather, made to vanish under trees.'},
 ds:{n:"The Duskwood harness",fac:"elves",wt:"m",r:2,pm:1.8,p:{'hood': 'Duskwood Helm', 'spaul': 'Duskwood Shoulder Guards', 'jerk': 'Duskwood Jerkin', 'glove': 'Duskwood Bracers', 'mbelt': 'Duskwood Belt', 'breech': 'Duskwood Leggings', 'boots': 'Duskwood Boots'},
  d:"The harness of the Glade’s dusk-scouts: an arched helm with small bronze wings, shoulders and skirts of slats like bark, bands of the same across the breast, heather-coloured cloth beneath. Seven pieces, each at your own level.",it:"A piece of the Duskwood harness: bark brown and heather, bound in bronze."},
 dr:{n:"The Duskveil robe",fac:"elves",wt:"l",r:1,pm:1.6,p:{'circ': 'Duskveil Diadem', 'mantle': 'Duskveil Shoulder-plates', 'robe': 'Duskveil Robe', 'wraps': 'Duskveil Sleeves', 'sash': 'Duskveil Sash', 'trews': 'Duskveil Hose', 'shoes': 'Duskveil Shoes', 'cloak': 'Duskveil Cloak'},
  d:"The robe of the Elven twilight-keepers: plum and slate robes layered in long points, bound and scrolled in silver, a silver diadem and a slate mask, layered slate shoulders and a wound sash. Eight pieces, each at your own level.",it:"A piece of the Duskveil robe: plum and slate, scrolled in silver."},
 mf:{n:"The Mistfern vestment",fac:"elves",wt:"l",r:2,pm:1.8,p:{'circ': 'Mistfern Mask', 'mantle': 'Mistfern Pauldrons', 'robe': 'Mistfern Robe', 'wraps': 'Mistfern Vambraces', 'sash': 'Mistfern Belt', 'trews': 'Mistfern Greaves', 'shoes': 'Mistfern Boots', 'cloak': 'Mistfern Cloak'},
  d:"The vestment of the Glade’s mist-walkers: a green robe over a long white panel, a purple cowl and a green mask, blue pauldrons, vambraces and greaves scrolled in silver, a white cloak. Eight pieces, each at your own level.",it:"A piece of the Mistfern vestment: green, white and blue, scrolled in silver."},
 ro:{n:"The Red Oath plate",fac:"dwarves",wt:"h",r:2,pm:1.8,p:{'helm': 'Red Oath Helm', 'pauld': 'Red Oath Pauldrons', 'cuir': 'Red Oath Breastplate', 'gaunt': 'Red Oath Vambraces', 'hbelt': 'Red Oath War-belt', 'greav': 'Red Oath Greaves', 'sabat': 'Red Oath Sabatons', 'cloak': 'Red Oath Cloak'},
  d:'Heavy armour sworn at the forges of Kujar: gunmetal plate bound in silver, layered red shoulders, a peaked helm with a nose-guard, a red tabard with a sword and a red cloak. Eight pieces, each at your own level.',it:"A piece of the Red Oath plate: gunmetal and silver over oath-red cloth."},
 rs:{n:"The Runeshroud",fac:"dwarves",wt:"l",r:1,pm:1.6,p:{'circ': 'Runeshroud Circlet', 'mantle': 'Runeshroud Shoulder-plates', 'robe': 'Runeshroud Coat', 'wraps': 'Runeshroud Bracers', 'sash': 'Runeshroud Sash', 'trews': 'Runeshroud Breeches', 'shoes': 'Runeshroud Shoes', 'cloak': 'Runeshroud Cloak'},
  d:"The garb of the Dwarves’ rune-keepers: a slate coat to the ankle, a deep cowl, silver-edged shoulders, a book of signs at the belt and a cloak cut with silver runes along its hem. Eight pieces, each at your own level.",it:"A piece of the Runeshroud: slate and silver, cut with runes."},
 dt:{n:"The Duskthorn plate",fac:"wardens",wt:"h",r:1,pm:1.6,p:{'helm': 'Duskthorn Helm', 'pauld': 'Duskthorn Pauldrons', 'cuir': 'Duskthorn Breastplate', 'gaunt': 'Duskthorn Vambraces', 'hbelt': 'Duskthorn War-belt', 'greav': 'Duskthorn Greaves', 'sabat': 'Duskthorn Sabatons', 'cloak': 'Duskthorn Cloak'},
  d:"Heavy armour of the Wardens of the barrows: dark plum plate edged in silver, shoulders drawn up to points, an arched helm with small wings, a maroon skirt parted in points and a long cloak. Eight pieces, each at your own level.",it:"A piece of the Duskthorn plate: dark plum and silver, made for the barrow-watch."},
 sg:{n:"The Starwing Vanguard",fac:"wardens",wt:"h",r:3,pm:2.0,p:{'helm': 'Starwing Helm', 'pauld': 'Starwing Pauldrons', 'cuir': 'Starwing Breastplate', 'gaunt': 'Starwing Vambraces', 'hbelt': 'Starwing War-belt', 'greav': 'Starwing Greaves', 'sabat': 'Starwing Sabatons', 'cloak': 'Starwing Cloak'},
  d:"Heavy armour of the Wardens’ star-watch: navy plate bound in silver, a winged helm and a navy mask, eight-sided pauldrons with silver wings, copper straps over two silver studs, coat skirts and a cloak lined in copper. Eight pieces, each at your own level.",it:"A piece of the Starwing Vanguard: navy and silver, for the watch under the stars."},
 gw:{n:"The Slatecloak",fac:"wardens",wt:"m",r:1,pm:1.6,p:{'hood': 'Slatecloak Cowl', 'spaul': 'Slatecloak Shoulder Guards', 'jerk': 'Slatecloak Coat', 'glove': 'Slatecloak Bracers', 'mbelt': 'Slatecloak Belt', 'breech': 'Slatecloak Leggings', 'boots': 'Slatecloak Boots', 'cloak': 'Slatecloak Cloak'},
  d:"The coat of the Wardens who walk the moors: slate-grey quilting, rounded plates on the shoulders, a mask, a hood put back and a heavy cloak with a collar that stands about the head. Eight pieces, each at your own level.",it:"A piece of the Slatecloak: moor-grey quilting and plate, edged in steel."},
 ms:{n:"The Mistshade coat",fac:"wardens",wt:"m",r:2,pm:1.8,p:{'hood': 'Mistshade Hood', 'spaul': 'Mistshade Shoulder Guards', 'jerk': 'Mistshade Coat', 'glove': 'Mistshade Bracers', 'mbelt': 'Mistshade Belt', 'breech': 'Mistshade Leggings', 'boots': 'Mistshade Boots', 'cloak': 'Mistshade Cloak'},
  d:"The coat of the Wardens’ mist-walkers: a hood and mask bound in copper, veils the colour of fog about the neck, tiers of dark iron on the shoulders, long pointed coat tails and a cloak. Eight pieces, each at your own level.",it:"A piece of the Mistshade coat: pale as fog over water, edged in copper."},
 gh:{n:"The Gilded Shade",fac:"wardens",wt:"m",r:3,pm:2.0,p:{'hood': 'Gilded Shade Hood', 'spaul': 'Gilded Shade Shoulder Guards', 'jerk': 'Gilded Shade Jerkin', 'glove': 'Gilded Shade Bracers', 'mbelt': 'Gilded Shade Belt', 'breech': 'Gilded Shade Leggings', 'boots': 'Gilded Shade Boots', 'cloak': 'Gilded Shade Cloak'},
  d:"The garb of the Wardens who are not seen twice: a still face of beaten gold in a deep hood, a shroud the colour of smoke cut in points, ribs and hands of gold over black, a long torn coat and cloak. Eight pieces, each at your own level.",it:"A piece of the Gilded Shade: smoke-dark cloth over black, with a face and ribs of gold."},
 cr:{n:"The Crimson Vesture",fac:"wardens",wt:"l",r:2,pm:1.8,p:{'circ': 'Crimson Circlet', 'mantle': 'Crimson Epaulettes', 'robe': 'Crimson Vesture', 'wraps': 'Crimson Sleeves', 'sash': 'Crimson Sash', 'trews': 'Crimson Hose', 'shoes': 'Crimson Shoes'},
  d:"The vesture of the Wardens’ lore-keepers: a crimson robe parted over a darker one, a high flaring collar, fluted crimson shoulders bound in gold, a star sash and a gold circlet with a red stone. Seven pieces, each at your own level.",it:"A piece of the Crimson Vesture: crimson and gold, for the keepers of the old lore."}};
function genSet(t,lv,id){id=id||'mk';const D=SETS[id],G=genGear(t,lv,3);G.set=id;G.n=D.p[t];if(D.dye)G.d=D.dye;G.val=Math.round(G.val*(D.pm||1.5));return G}
function kitEqv(c){const o={};for(const t of WKIT[c]||[]){const G=GT[t];const d=DYE[c]||DYE.captain;o[G.slot]={t,s:0,d:d[dyeK(t)],a:d[2],f:0};if(t==='cloak')o[G.slot].d2=d[0]}return o}
const CLSGT=c=>Object.keys(GT).filter(t=>!GT[t].old&&GT[t].cls.includes(c));
function rollRar(boost=0,min=0){const r=Math.random()*100*(1-boost/100);return Math.max(min,rr0(r))}
function rr0(r){return r<1?4:r<5?3:r<15?2:r<40?1:0}
/* v10.82: item levels. Every stat on a piece of gear grows with its level, and what a stat does is measured against your own level:
   a piece of your own level always counts about the same, and older pieces count for a little less with each level you gain.
   LVN(level) is the measure: 1 at level 1, 2 at 7, 4.17 at 20, 9.17 at 50. A rating is ten for each point (or percent) at the piece's own level. */
function LVN(l){return (5+Math.max(1,l||1))/6}
function LVNS(){return LVN(typeof S!=='undefined'&&S&&S.lvl||1)}
function RT(p,lv){return Math.max(1,Math.round(10*p*LVN(lv)))}
function PCTR(r,lv){return (r||0)/(10*(lv?LVN(lv):LVNS()))}/* a rating's percent (or points) at your level, or at the level given */
var IVK={ARK:167,AWT:{h:1.6,m:1,l:1,a:1},ATB:[0,.4,.9,1.3,1.7],WAT:1.6,JAT:1.5,JPC:{cd:2.6,res:6,hp:2.8,pw:4},JRM:[1,1.15,1.3,1.5,1.75],PCTK:{bl:1,hp:1,pw:1,cd:1,res:1,luck:1},
 SHD:{shield:[.55,4.8],tshield:[.85,7],lshield:[.37,3.6]}};
/* the numbers on a piece, from its kind, level and rarity: armour 20 × (5 + level) × weight × rarity × the place's share;
   an attribute on every piece from Uncommon up (its share of the body, or 1.6 for what is held); block, health, luck and Will as ratings */
function gearStats(o){const G=GT[o.t];if(!G)return o;const lv=Math.max(1,o.lv||1),rar=o.rar||0,m=RARM[rar]||1,B=5+lv;for(const k of['ar','bl','hp','wil','luck','at','av'])delete o[k];
 if(G.slot==='wpn'||G.ranged)o.b=Math.round(G.base*(1+lv*.12)*m*10)/10;
 if(o.t==='harm')o.ar=Math.round(32*B*m);if(o.t==='larm')o.ar=Math.round(20*B*m);if(G.wt)o.ar=Math.max(1,Math.round(20*B*(IVK.AWT[G.wt]||1)*m*ASH[G.slot]));
 const sh=IVK.SHD[o.t];if(sh){o.ar=Math.round(20*sh[0]*B*m);o.bl=RT(sh[1]*m,lv)}
 if(o.t==='mkey')o.luck=RT(5*m,lv);if(o.t==='banner')o.hp=RT(7.2*m,lv);if(o.t==='tome')o.wil=RT(1.67*m,lv);
 const a=IVK.ATB[rar]*(G.wt?8*ASH[G.slot]:G.old?2.4:IVK.WAT);if(a>0&&G.att){o.at=G.att;o.av=RT(a,lv)}
 o.iv=2;return o}
/* a quartermaster's piece: the faction's boost on every number, and the faction's attribute on top */
function facBoost(G,f,tier){const T=RSTIER[tier],F=FTH[f];if(!T||!F)return G;if(G.b!==undefined)G.b=Math.round(G.b*T.boost*10)/10;for(const k of['ar','bl','hp','wil'])if(G[k])G[k]=Math.round(G[k]*T.boost);
 const av2=RT(1.5*(tier+1)*.6*T.boost,G.lv);if(G.at===F.at)G.av=(G.av||0)+av2;else{G.at2=F.at;G.av2=av2}return G}
/* old gear, re-weighed once: the same piece, its numbers worked out again (jewellery keeps its own mix and boosts) */
function regear(g){if(!g||g.iv===2||!g.t)return g;
 try{if(g.jw){if(JT[g.t]&&g.mods)g.mods=g.mods.map(([k,v])=>{const o0=jmodV0(k,g.lv||1,g.rar||0),n=jmodV(k,g.lv||1,g.rar||0);return[k,Math.max(1,Math.round(n*(o0>0?v/o0:1)))]})}
  else if(GT[g.t]){delete g.at2;delete g.av2;gearStats(g);if(g.fac&&FTH[g.fac]&&RSTIER[g.rar])facBoost(g,g.fac,g.rar)}}catch(e){console.warn('regear',e)}
 g.iv=2;return g}
function migrate1082(){if(!S||S.v1082)return;S.v1082=1;let n=0;for(const k in S.gear||{}){const g=S.gear[k];if(g&&g.iv!==2){regear(g);n++}}for(const e of S.bb||[])if(e&&e.g)regear(e.g);
 S.rstock=null;try{for(const k in GCACHE)delete GCACHE[k]}catch(e){}
 if(n)setTimeout(()=>toast('Your gear has been weighed again: every piece now grows with its level, and gear and attributes count against your own level.','note'),4200)}
/* the set a piece belongs to, for its pop-up: pieces worn and the three bonuses, those you have lit */
function setTip(I,o){const g=I&&I._g;if(!g||!g.set||!SETS[g.set])return'';const id=g.set,D=SETS[id],N=sxPieces(id).length,n=sxCount()[id]||0,F=SXFB[D.fac],cap=t=>t?(t=t.replace(/^\+(\d+% less)/,'$1'),t[0].toUpperCase()+t.slice(1)):'';
 const sl=GTJ(g.t).slot,w=EQ(sl),n2=o&&o.eq?n:n+(w&&w.set===id?0:1);
 return `<div class="ltset"><div class="ltsh">${D.n.replace(/^The /,'')} · ${n} of ${N} worn</div>${[[2,'+4% Health'],[4,'+3% damage'],[N,F?cap(F[0]):'']].map(([k,t])=>`<div class="${n>=k?'ltg':n2>=k?'ltw':'ltd'}">${k>=N?'All '+N:k} worn: ${t}${n<k&&n2>=k?' · with this one':''}</div>`).join('')}</div>`}
function genGear(t,lv,rar){if(JT[t])return genJewel(t,lv,rar);const G=GT[t],s=styleOf(lv),m=RARM[rar],o={t,lv,rar};
 const sty=STY[G.st][s];let base=G.n;if(t==='larm')base=LARMN[S.call]||'Jerkin';o.n=G.wt&&G.wt!=='a'?ZTN[G.wt][ztierOf(lv)-1]+' '+base:t==='tome'?`${sty} Book of Lore`:t==='harm'?['Iron Hauberk','Bronze Scale Hauberk','Plate Armour','Gilded Plate Armour','Rimesteel Plate','Starforged Plate'][s]:WNAME[t]?WNAME[t][s]:`${sty} ${base}`;if(G.wt){o.d=dyeOf(t);if(t==='cloak')o.d2=dyeOf('lining')}
 if(rar===4)o.n=pick(LEGN)+', '+o.n;else if(rar===3)o.n='Fine '+o.n;
 gearStats(o);if(rar>=2&&rar<4)o.n+=' '+ATSUF[G.att];
 o.val=Math.round((4+lv*3)*(1+rar*.8)*(G.wt?.5+ASH[G.slot]*2.5:1));return o}
/* ---------- jewellery: two earrings, two rings, a necklace and one heirloom of your own calling ---------- */
const ALLC=['captain','guardian','ranger','loremaster','minstrel','burglar','warden','runekeeper','champion'];
const JT={
 ear:{n:'Earring',slot:'ear',ic:'star',cls:ALLC,pool:['agi','wil','cd','pw','res','mig'],d:'Worn in the ear.'},
 ring:{n:'Ring',slot:'ring',ic:'star',cls:ALLC,pool:['mig','agi','vit','wil','res','hp','cd'],d:'Worn on the hand.'},
 neck:{n:'Necklace',slot:'neck',ic:'star',cls:ALLC,pool:['hp','pw','res','vit','wil','mig'],d:'Worn at the throat.'},
 h_captain:{n:'Herald’s Signet',slot:'heir',ic:'crown',cls:['captain'],main:'mig',pool:['vit','hp','cd','res'],d:'An heirloom of Captains: a signet passed from one who led to the next. Only a Captain may wear it.'},
 h_guardian:{n:'Warden’s Torc',slot:'heir',ic:'crown',cls:['guardian'],main:'vit',pool:['mig','hp','res'],d:'An heirloom of Guardians: a heavy torc of those who held the line. Only a Guardian may wear it.'},
 h_ranger:{n:'Pathfinder’s Brooch',slot:'heir',ic:'crown',cls:['ranger'],main:'agi',pool:['vit','cd','res','pw'],d:'An heirloom of Rangers: a cloak-pin worn on long roads. Only a Ranger may wear it.'},
 h_loremaster:{n:'Lore-keeper’s Amulet',slot:'heir',ic:'crown',cls:['loremaster'],main:'wil',pool:['pw','cd','res','vit'],d:'An heirloom of Lore-masters: a charm of old learning. Only a Lore-master may wear it.'},
 h_minstrel:{n:'Songweaver’s Pendant',slot:'heir',ic:'crown',cls:['minstrel'],main:'wil',pool:['pw','cd','hp','agi'],d:'An heirloom of Minstrels: a pendant shaped like a little harp. Only a Minstrel may wear it.'},
 h_burglar:{n:'Cutpurse’s Ring',slot:'heir',ic:'crown',cls:['burglar'],main:'agi',pool:['cd','res','mig','pw'],d:'An heirloom of Burglars: a ring with a hollow stone, for things too small to be missed. Only a Burglar may wear it.'},
 h_runekeeper:{n:'Runekeeper’s Seal-stone',slot:'heir',ic:'crown',cls:['runekeeper'],main:'wil',pool:['pw','cd','res','vit'],d:'An heirloom of Runekeepers: a thumb-sized stone cut with a single rune, warm in the hand on the coldest night. Only a Runekeeper may wear it.'},
 h_warden:{n:'Border-warden’s Horn',slot:'heir',ic:'crown',cls:['warden'],main:'vit',pool:['mig','hp','res','cd'],d:'An heirloom of Wardens: a little horn of white bone, blown when the line must hold. Only a Warden may wear it.'},
 h_champion:{n:'Champion’s Arm-ring',slot:'heir',ic:'crown',cls:['champion'],main:'mig',pool:['agi','hp','cd','res'],d:'An heirloom of Champions: a ring of black iron worn high on the sword arm, notched once for every great foe its wearers have felled. Only a Champion may wear it.'}};
const JSLOTS=[['ear1','Earring'],['ear2','Earring'],['ring1','Ring'],['ring2','Ring'],['neck','Necklace'],['heir','Heirloom']];
const JMAT=['Copper','Silver','Gold','Starsilver','Rimesilver','Starforged'],JLEG=['Dawnspark','Hearthglow','Oathbound','Moonwhisper','Emberkiss','Frostwake','Ironvow','Lanternheart','Thistledown','Riverlight'];
const JSUF={mig:'of Might',agi:'of the Fox',wil:'of Wisdom',vit:'of Vigour',cd:'of Swiftness',res:'of Warding',hp:'of the Hearth',pw:'of Insight'};
const JMODN={mig:'Might',agi:'Agility',wil:'Will',vit:'Vitality',cd:'Skill cooldowns',res:'Resist harm',hp:'Health',pw:'Power'};
const GTJ=t=>GT[t]||JT[t];
function jmodV0(k,lv,rar){const m=[1,1.15,1.3,1.5,1.75][rar]||1;if(k==='mig'||k==='agi'||k==='wil'||k==='vit')return Math.max(1,Math.round((1+lv/6)*m));if(k==='cd')return Math.round((2+lv*.15)*m*10)/10;if(k==='res')return Math.round((4+lv*.5)*m);if(k==='hp')return Math.round((2+lv*.2)*m*10)/10;return Math.round((3+lv*.25)*m*10)/10}
/* v10.82: a jewel's numbers are ratings: attributes 1.5 points, cooldowns 2.6%, resist 6%, health 2.8%, power 4% at its own level, × rarity; an heirloom's own attribute +1 */
function jmodV(k,lv,rar,main){const m=IVK.JRM[rar]||1;return RT(ATN[k]?IVK.JAT*m+(main?1:0):(IVK.JPC[k]||4)*m,lv)}
function genJewel(t,lv,rar){const J=JT[t],s=styleOf(lv),o={t,lv,rar,jw:1,mods:[],iv:2};const n=[1,2,2,3,3][rar]||1,pool=J.pool.slice();
 if(J.main)o.mods.push([J.main,jmodV(J.main,lv,rar,1)]);
 while(o.mods.length<n+(J.main?1:0)&&pool.length){const k=pool.splice(Math.floor(Math.random()*pool.length),1)[0];if(o.mods.some(x=>x[0]===k))continue;o.mods.push([k,jmodV(k,lv,rar)])}
 const first=o.mods[J.main?(o.mods.length>1?1:0):0][0];o.n=J.main?`${['Worn','Bright','Gilded','Shining','Radiant','Kingly'][s]} ${J.n}`:`${JMAT[s]} ${J.n}`;
 if(rar===4)o.n=pick(JLEG)+', '+o.n;else{if(rar===3)o.n='Fine '+o.n;if(!J.main)o.n+=' '+JSUF[first]}
 o.val=Math.round((5+lv*3.4)*(1+rar*.9));return o}
function jewelStat(g){return (g.mods||[]).map(([k,v])=>{const p=IVK.PCTK[k]?Math.round(PCTR(v,Math.max(S.lvl||1,g.lv||1))*10)/10:v;return k==='cd'?`Skill cooldowns −${p}%`:k==='res'?`Resist harm +${p}%`:k==='hp'||k==='pw'?`${JMODN[k]} +${p}%`:`${JMODN[k]} +${p}`}).join(' · ')}
function jewelFor(lv,rar){const ts=[['ear',1],['ring',1.2],['neck',.7],['h_'+S.call,.35]],tot=ts.reduce((a,x)=>a+x[1],0);let r=Math.random()*tot;for(const[t,w]of ts){r-=w;if(r<=0)return newGear(t,lv,rar)}return newGear('ring',lv,rar)}
function jewelSlotFor(I){if(I.slot==='ear'||I.slot==='ring'){const a=I.slot+'1',b=I.slot+'2';if(!S.eq[a])return a;if(!S.eq[b])return b;const va=S.gear[S.eq[a].slice(2)].val||0,vb=S.gear[S.eq[b].slice(2)].val||0;return vb<va?b:a}return I.slot}
/* what the jewellery adds up to: attributes go through gearAttr; the rest is gathered here */
function jewelSum(){const o={cd:0,res:0,hp:0,pw:0};if(!S.eq)return o;for(const[s]of JSLOTS){const g=EQ(s);if(g&&g.mods)for(const[k,v]of g.mods)if(k in o)o[k]+=PCTR(v)}return o}
const GCACHE={};
function gearItem(id){const g=S.gear&&S.gear[id.slice(2)];if(!g)return null;if(GCACHE[id]&&GCACHE[id]._g===g)return GCACHE[id];const G=GTJ(g.t);
 const I={_g:g,n:g.n,ic:G.ic,rar:g.rar,val:g.val,slot:G.slot,lv:g.lv,gt:g.t,gear:1,jw:g.jw,two:G.two,heavy:G.heavy,d:G.d+(g.set&&SETS[g.set]?' '+SETS[g.set].it+sxItemNote(g.set):G.wt&&!g.jw?' '+ztierLine(g):'')+(g.fac?' '+FTH[g.fac].d:'')+(g.rar===4?(g.jw?' Old craft with a name of its own; it seems warm to the touch.':' A blade with a name is never quite only a blade.'):'')};return GCACHE[id]=I}
function IT(id){return id&&id.startsWith('g:')?gearItem(id):ITEMS[id]}
function newGear(t,lv,rar){S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;const id='g:'+S.gearN;S.gear[S.gearN]=genGear(t,lv,rar);return id}
function gearFor(lv,rar,only){const L_=only||CLSGT(S.call);const two=t=>/2$|halberd/.test(t),w=L_.map(t=>(GT[t].wt?.45:GT[t].slot==='arm'?1.6:GT[t].slot==='off'?1:GT[t].slot==='cls'?.4:1.2)*(S.path==='breaker'?(two(t)?2.5:t==='shield'?.3:GT[t].slot==='wpn'?.5:1):S.path==='defender'?(two(t)?.3:t==='shield'?1.5:1):S.path==='cstorm'?(two(t)?2.5:GT[t].slot==='wpn'?.5:1):S.path==='cbleed'?(two(t)?.4:GT[t].slot==='wpn'?1.6:1):1)),tot=w.reduce((a,b)=>a+b,0);let r=Math.random()*tot;for(let i=0;i<L_.length;i++){r-=w[i];if(r<=0)return newGear(L_[i],lv,rar)}return newGear(L_[0],lv,rar)}
function gearStat(g){if(g.jw)return jewelStat(g);const p=v=>Math.round(PCTR(v,Math.max(S.lvl||1,g.lv||1))*10)/10,o=[],A={},ad=(k,v)=>{if(k&&v)A[k]=(A[k]||0)+v};if(g.b!==undefined)o.push(`Damage +${Math.round(g.b*10)} · skills +${Math.round(g.b*1.2)}%`);if(g.ar)o.push(`Armour ${g.ar}`);if(g.bl)o.push(`Block +${p(g.bl)}%`);if(g.hp)o.push(`Health +${p(g.hp)}%`);ad('wil',g.wil);ad(g.at,g.av);ad(g.at2,g.av2);for(const k of['mig','agi','wil','vit'])if(A[k])o.push(`${ATN[k]} +${A[k]}`);if(g.luck)o.push(`Luck +${p(g.luck)}% with what drops`);if(g.stl)o.push('Stealth +1');return o.join(' · ')}
/* equipped gear */
const EQ=s=>S.eq&&S.eq[s]?S.gear[S.eq[s].slice(2)]:null;
function gearAttr(k){let n=0;for(const s of['wpn','arm','off','rng','cls',...WSK]){const g=EQ(s);if(g){if(g.at===k)n+=g.av;if(g.at2===k)n+=g.av2;if(k==='wil'&&g.wil)n+=g.wil}}for(const[s]of JSLOTS){const g=EQ(s);if(g&&g.mods)for(const[m,v]of g.mods)if(m===k)n+=v}return n}
function wpnB(){const g=EQ('wpn');return g?g.b:0}
const offW=()=>{const o=EQ('off');return o&&GT[o.t]&&GT[o.t].slot==='wpn'?o:null};
function meleeB(){if(!S.eq)return(WPN[S.wpn]||{b:0}).b;const b=wpnB();if(DUAL(S.call)&&(S.call!=='champion'||offW())){const o=offW();return Math.round((b+(o?o.b:0))*.55*10)/10}return S.call==='minstrel'?1+Math.round(b*.3*10)/10:b}
function rangedB(){return !S.eq?0:S.call==='ranger'||S.call==='warden'?((EQ('rng')||{}).b||0):S.call==='minstrel'||S.call==='runekeeper'?wpnB():0}
const luckOf=()=>{let n=(typeof ST!=='undefined'&&ST.luck)||0;if(S&&S.eq)for(const s of['cls']){const g=EQ(s);if(g&&g.luck)n+=PCTR(g.luck)}return n};
const wornAr=()=>WSK.reduce((a,k)=>a+((EQ(k)||{}).ar||0),(EQ('arm')||{}).ar||0);
function armRed(){const a=wornAr(),s=(EQ('off')||{}).ar||0;return(a+s)/(a+s+IVK.ARK*(5+Math.max(1,S.lvl||1)))}
function syncEquip(){const w=EQ('wpn'),a=EQ('arm'),o=EQ('off'),K=CALL[S.call];
 S.wpn=w?GT[w.t].vis:(K.wpn||'knife');if(S.call==='minstrel')S.wpn='shortsword';if(S.call==='ranger'&&!w)S.wpn='shortsword';
 S.arm=a?(a.t==='harm'?(styleOf(a.lv)>=2?3:2):1):0;{const v={};for(const k of WSK){const g=EQ(k);if(g&&GT[g.t]&&GT[g.t].wt)v[k]=wornV(g)}S.eqv=S.v1030?v:null}S.shield=o&&(o.t==='shield'||o.t==='tshield'||o.t==='lshield')?1:0;S.bigsh=o&&o.t==='tshield'?1:0;S.smsh=o&&o.t==='lshield'?1:0;S.banner=o&&o.t==='banner'?1:0;S.javs=(EQ('rng')||{}).t==='javs'?1:0;S.dual=S.call==='champion'&&offW()?1:0;
 const t={};if(a){const s=styleOf(a.lv);if(a.t==='harm')t.me=STC.metal[s];else t.le=STC.leather[s]}if(w){const s=styleOf(w.lv);t.ws=10+ztierOf(w.lv);if(GT[w.t].st==='hwpn')t.wmetal=STC.blade[s];else t.wwood=STC.wood[s]}{const r_=EQ('rng');if(r_)t.bs=10+ztierOf(r_.lv)}if(o&&(o.t==='shield'||o.t==='tshield'||o.t==='lshield'||o.t==='banner')){t.ss=10+ztierOf(o.lv);if(o.t!=='banner')t.shc=STC.metal[styleOf(o.lv)]}S.tint=t;if(window.LRW)LRW.dress()}
/* potions, food and junk */
const PTN=['Minor','Greater','Superior','Grand','Supreme','Kingly'],PCOL=['#d04a3a','#3a7ad0','#4ab07a'];
[['h','Health Potion','restores',[25,35,45,60,70,80]],['p','Power Potion','restores',[30,40,50,65,75,85]],['c','Cleansing Draught','cures',[6,9,12,18,22,26]]].forEach(([k,n,_,v],ki)=>v.forEach((x,i)=>{
 ITEMS['p:'+k+(i+1)]={n:`${PTN[i]} ${n}`,ic:'flask',rar:[0,1,2,3,3,4][i],lv:STYLV[i],pot:k,val:[6,14,26,45,70,100][i],pc:PCOL[ki],
  d:k==='h'?`Restores ${x}% of your Health at once.`:k==='p'?`Restores ${x}% of your Power at once.`:`Ends poison, burning and fear, and keeps them off you for ${x} s.`,
  use(){if(k==='h'){const h=Math.max(1,Math.round(S.hpMax*x/100*ST.healMul*10)/10);S.hp=Math.min(S.hpMax,S.hp+h);toast(`+${Math.round(h*10)} Health`,'good')}else if(k==='p'){W3.power(x/100);toast(`+${x}% Power`,'good')}else{W3.cure(x);toast('The draught burns clean. Poison and fear leave you.','good')}}}}));
const FOODS={bread:['Waybread','hp','+15% greatest Health',.15],honey:['Honey cakes','run','run 12% faster',.12],stew:['Hunter’s stew','dmg','deal 12% more damage',.12],cheese:['Dwarf-bread','def','take 12% less damage',.12],fowl:['Roast fowl','all','+8% to Health, speed, damage and defence',.08]};
for(const k in FOODS){const F=FOODS[k];ITEMS['f:'+k]={n:F[0],ic:'food',rar:k==='fowl'?2:0,food:1,val:k==='fowl'?14:5,d:`Eat it for a bonus for 3 minutes: ${F[2]}. Another meal of the same kind starts the time again.`,
 use(){S.fb=S.fb||{};const t=180;if(F[1]==='all'){for(const q of['hp','run','dmg','def'])S.fb[q]=[t,F[3]]}else S.fb[F[1]]=[t,F[3]];recalc();toast(`${F[0]}: ${F[2]} for 3 minutes.`,'good')}}}
/* v10.6 battle scrolls: read one for five minutes of an edge in a fight; reading another of the same kind starts the time again. Six grades by level.
   Found in chests and barrels. Our own names and drawings. */
const SCRN=['Worn','Clear','Fine','Illumined','Master’s','Kingly'],SBT=300;
const SCROLLS={war:['Scroll of War-lore','deal {x}% more damage',[6,8,10,12,14,16]],ward:['Scroll of Warding','take {x}% less damage',[5,6,8,10,11,12]],
 keen:['Scroll of the Keen Eye','{x}% more chance of a critical hit',[3,4,5,6,7,8]],swift:['Scroll of Swift Hands','skills ready {x}% sooner',[5,6,8,10,11,12]]};
for(const k in SCROLLS){const[n,txt,v]=SCROLLS[k];v.forEach((x,i)=>{const T=txt.replace('{x}',x);ITEMS['s:'+k+(i+1)]={n:`${SCRN[i]} ${n}`,ic:'scroll',rar:[0,1,2,3,3,4][i],lv:STYLV[i],scroll:k,val:[8,16,30,50,75,110][i],
 svg:()=>typeof MATSVG==='function'?MATSVG('scr_'+k,i):'',d:`A battle scroll. Read it for 5 minutes: ${T}. Reading another of the same kind starts the time again.`,
 use(){S.sb=S.sb||{};S.sb[k]=[SBT,x/100];recalc();fedHud();toast(`${n}: ${T} for 5 minutes.`,'good','scroll')}}})}
const JUNK={tooth:['Cracked tooth',2],tuft:['Matted fur',3],buckle:['Rusty buckle',3],dice:['Bone dice',5],arrowheads:['Bent arrowheads',4],ring:['Tarnished ring',9],chitin:['Spider chitin',8],shard:['Broken blade shard',7],hide:['Grobar-hide scrap',14],feather:['Bloody feather',4],bone:['Old bone',3],badge:['Alkar war-badge',10],coin:['Toll-token',12],charm:['Witch-charm',9],candle:['Black candle stub',11],dust:['Grave-dust',15],locket:['Empty locket',18]};
for(const k in JUNK)ITEMS['j:'+k]={n:JUNK[k][0],ic:'junk',rar:0,junk:1,val:JUNK[k][1],d:'Worthless to you. A trader will give a few pennies for it.'};
for(const k of['pelt','trinket','gold','silk','claw','fang'])if(ITEMS[k])ITEMS[k].junk=1;
const JTAB={wolf:['tooth','tuft'],wolfL:['tooth','tuft'],warg:['tooth','tuft'],bear:['tuft','tooth'],boar:['tooth','tuft'],spider:['chitin'],queen:['chitin'],spear:['buckle','dice','arrowheads','ring'],goblin:['buckle','shard','dice'],gobarcher:['arrowheads','shard'],gobchief:['ring','shard'],troll:['hide','tooth'],ghoul:['dust','locket'],wight:['dust','candle','locket'],shade:['candle','dust']};
/* ---------- healer's tonics, armourer's chests and crafting materials (v9.46) ---------- */
const TONIC=[15,20,26,32,38,45];
TONIC.forEach((x,i)=>{ITEMS['p:t'+(i+1)]={n:`${PTN[i]} Healing Tonic`,ic:'flask',rar:0,lv:STYLV[i],pot:'t',val:[3,7,13,22,35,50][i],pc:'#e0907a',
 d:`A healer’s tonic: restores ${x}% of your Health at once. Weaker than a brewed Health Potion, and cheaper.`,svg:()=>MATSVG('tonic',i),
 use(){const h=Math.max(1,Math.round(S.hpMax*x/100*ST.healMul*10)/10);S.hp=Math.min(S.hpMax,S.hp+h);toast(`+${Math.round(h*10)} Health`,'good')}}});
const CHESTN=['Iron-bound','Bronze-bound','Steel-bound','Gilded','Rimesteel','Starforged'],CHRAR=[35,30,20,11,4];
for(let t=1;t<=6;t++){const lo=STYLV[t-1],hi=t<6?STYLV[t]-1:LVMAX;ITEMS['x:chest'+t]={n:`${CHESTN[t-1]} Armourer’s Chest`,ic:'chest',rar:2,box:1,val:[8,18,32,50,75,105][t-1],svg:()=>MATSVG('chest',t-1),
 d:`Sealed at the forge. Open it for one weapon or piece of armour for your calling, of any rarity from Common to Legendary, at your level (levels ${lo}–${hi}).`,
 use(){if(Object.keys(S.inv).length>=BAGMAX){S.inv['x:chest'+t]=(S.inv['x:chest'+t]||0)+1;return toast('Your pack is full. Make room before you open the chest.','note')}
  let r=Math.random()*100,rar=0;for(;rar<4&&r>=CHRAR[rar];rar++)r-=CHRAR[rar];const id=gearFor(Math.max(lo,Math.min(hi,S.lvl)),rar);gain(id);SFX.coin();lootToast([id],'In the chest')}}}
/* crafting materials: gathered ones (only those of your own craft can find them) and supplies bought from provisioners */
const MATS={ore1:['Copper ore','metalsmith',1,6],ore2:['Iron ore','metalsmith',2,11],ore3:['Star-iron ore','metalsmith',3,18],
 herb1:['Meadow herbs','scholar',1,5],herb2:['Fell-sage','scholar',2,10],herb3:['Mire-lily','scholar',3,16],
 wood1:['Ash timber','forester',1,5],wood2:['Yew timber','forester',2,10],wood3:['Blackthorn timber','forester',3,16],
 hide1:['Rough hide','forester',1,6],hide2:['Thick hide','forester',2,11],hide3:['Heavy hide','forester',3,18]};
const SUPPLY={flux:['Smithing flux','metalsmith',6,'A pouch of white powder that keeps hot metal clean.'],vial:['Glass vials','scholar',4,'Small stoppered vials for draughts and potions.'],vellum:['Vellum','scholar',9,'Fine scraped calfskin, for writing that must last.'],
 string:['Gut string','forester',5,'Waxed bowstring and lute-string.'],varnish:['Varnish','forester',6,'Amber oil that seals and hardens wood.'],thread:['Linen thread','forester',4,'Strong waxed thread for leather-work.']};
const MATWHERE=t=>['Javarin and Senigir','Akmenor, Kapalun and Speigar','Balamar, Tamsagir and Degesar'][t-1];
for(const k in MATS){const[n,c,t,v]=MATS[k];ITEMS['m:'+k]={n,ic:'junk',mat:1,craft:c,tier:t,rar:t-1,val:v,svg:()=>MATSVG(k.replace(/\d/,''),t-1),
 d:k.startsWith('hide')?`Crafting material. Foresters take it from beasts they kill in ${MATWHERE(t)}.`:`Crafting material. ${({metalsmith:'Metalsmith',scholar:'Scholar',forester:'Forester'})[c]}s gather it in ${MATWHERE(t)}.`}}
for(const k in SUPPLY){const[n,c,v,d]=SUPPLY[k];ITEMS['m:'+k]={n,ic:'junk',mat:1,sup:1,craft:c,rar:0,val:v,svg:()=>MATSVG(k,0),d:`${d} Crafting supply, sold by provisioners.`}}
/* the three crafts */
const CRAFTS={metalsmith:{n:'Metalsmith',g:'ore veins',gn:'Mine ore',make:'swords, axes, maces, great weapons, halberds, heavy armour pieces and shields',sup:'smithing flux'},
 scholar:{n:'Scholar',g:'herb patches',gn:'Gather herbs',make:'Health and Power potions, Cleansing draughts (all stronger than a healer’s tonics) and books of lore',sup:'glass vials and vellum'},
 forester:{n:'Forester',g:'stands of timber',gn:'Cut timber',make:'bows, crossbows, staves, lutes, leather and cloth pieces, cloaks and war banners',sup:'gut string, varnish and linen thread'}};
const CRAFTN=c=>(CRAFTS[c]||{n:''}).n,CRANK=['Apprentice','Journeyman','Master'],CRXP=[0,150,420],CTIER=[[1,15],[13,31],[31,50]];
const crRank=()=>!S.craft?0:(S.cx||0)>=CRXP[2]?3:(S.cx||0)>=CRXP[1]?2:1;
const matTier=reg=>reg<=2?1:reg<=5?2:3;
/* recipes: [name, output, needs (m:key with T for the tier), xp] */
const RCP={metalsmith:[['Sword',{gt:'sword1'},[['ore',4],['flux',1]]],['War-axe',{gt:'axe1'},[['ore',4],['flux',1]]],['Mace',{gt:'mace1'},[['ore',4],['flux',1]]],['Greatsword',{gt:'sword2'},[['ore',6],['flux',1]]],
  ['Great Axe',{gt:'axe2'},[['ore',6],['flux',1]]],['Halberd',{gt:'halberd'},[['ore',6],['flux',1]]],['Helm',{gt:'helm'},[['ore',3],['flux',1]]],['Pauldrons',{gt:'pauld'},[['ore',3],['flux',1]]],['Hauberk',{gt:'cuir'},[['ore',6],['flux',2]]],['Gauntlets',{gt:'gaunt'},[['ore',2],['flux',1]]],['Leg armour',{gt:'greav'},[['ore',4],['flux',1]]],['Sabatons',{gt:'sabat'},[['ore',3],['flux',1]]],['Shield',{gt:'shield'},[['ore',5],['flux',1]]]],
 scholar:[['Health Potions',{pot:'h'},[['herb',2],['vial',1]]],['Power Potions',{pot:'p'},[['herb',2],['vial',1]]],['Cleansing Draughts',{pot:'c'},[['herb',2],['vial',1]]],['Book of Lore',{gt:'tome'},[['herb',4],['vellum',2]]]],
 forester:[['Bow',{gt:'bow'},[['wood',4],['string',1]]],['Crossbow',{gt:'xbow'},[['wood',5],['string',1]]],['Staff',{gt:'staff'},[['wood',5],['varnish',1]]],['Lute',{gt:'lute'},[['wood',4],['string',1],['varnish',1]]],
  ['Hood',{gt:'hood'},[['hide',2],['thread',1]]],['Jerkin',{gt:'jerk'},[['hide',4],['thread',1]]],['Leggings',{gt:'breech'},[['hide',3],['thread',1]]],['Boots',{gt:'boots'},[['hide',3],['thread',1]]],['Robe',{gt:'robe'},[['hide',3],['thread',2]]],['Coat',{gt:'coat'},[['hide',3],['thread',2]]],['Cloak',{gt:'cloak'},[['hide',2],['thread',2]]],['War banner',{gt:'banner'},[['wood',3],['hide',3],['thread',1]]]]};
const rcpNeed=(r,t)=>r[2].map(([k,n])=>['m:'+(MATS[k+'1']?k+t:k),n]);
const CRAR=[0,55,32,11,2];// crafted gear: Fine or better
function craftMake(i,t){const r=RCP[S.craft][i],need=rcpNeed(r,t);if(crRank()<t)return toast(`You must be a ${CRANK[t-1]} ${CRAFTN(S.craft)} to make that.`,'note');
 if(need.some(([k,n])=>(S.inv[k]||0)<n))return toast('You do not have the materials.','note');
 if(Object.keys(S.inv).length>=BAGMAX&&!(r[1].pot&&has('p:'+r[1].pot+1)))return toast('Your pack is full.','note');
 need.forEach(([k,n])=>lose(k,n));S.dcr=(S.dcr||0)+1;const[lo,hi]=CTIER[t-1],lv=Math.max(lo,Math.min(hi,S.lvl));let got;
 if(r[1].pot){const pt=Math.max(t*2-1,Math.min(t*2,potTier(S.lvl)));got='p:'+r[1].pot+pt;gain(got,2)}
 else{let x=Math.random()*100,rar=1;for(;rar<4&&x>=CRAR[rar];rar++)x-=CRAR[rar];S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;got='g:'+S.gearN;const G=genGear(r[1].gt,lv,rar);G.n=G.n+' (crafted)';G.crafted=1;S.gear[S.gearN]=G;gain(got)}
 const was=crRank();S.cx=(S.cx||0)+Math.max(2,(10+4*(t-1))*(crRank()>t?.4:1));SFX.quest&&SFX.pick();
 toast(`Made: ${itName(got)}${r[1].pot?' ×2':''}<br><span style="font-size:14px">${CRAFTN(S.craft)} · ${S.cx} craft experience</span>`,'good');if(crRank()>was)crRankUp();render();save()}
function crRankUp(){SFX.level();chron(`Became a ${CRANK[crRank()-1]} ${CRAFTN(S.craft)}.`);toast(`${CRANK[crRank()-1]} ${CRAFTN(S.craft)}<br><span style="font-size:14px">You can now find and work the materials of ${MATWHERE(crRank())}.</span>`,'quest')}
const potTier=lv=>lv>=41?6:lv>=31?5:lv>=20?4:lv>=13?3:lv>=7?2:1;
/* v10.6 a chest or a barrel holds one kind of thing, picked at random: crafting materials, a weapon, a piece of armour, or potions and a battle
   scroll. Chests hold more, and better; barrels lean to materials and potions. Gear is for your class, at the level of the land. */
function cacheLoot(lv,ch){const got=[],add=(id,n=1)=>{if(!id)return;for(let i=0;i<n;i++){if(gain(id))got.push(id);else{got.full=1;break}}};
 const W=ch?[['mat',1],['wpn',1],['arm',1],['pot',1]]:[['mat',1.4],['wpn',.55],['arm',.55],['pot',1.5]];let r=Math.random()*W.reduce((a,w)=>a+w[1],0),cat='pot';for(const[k,w]of W){r-=w;if(r<=0){cat=k;break}}
 const boost=(ch?8:0)+luckOf(),t=lv>=31?3:lv>=13?2:1,all=CLSGT(S.call);
 if(cat==='mat'){const cr=S.craft&&Math.random()<.6?S.craft:pick(['metalsmith','scholar','forester']),ks=Object.keys(MATS).filter(k=>MATS[k][1]===cr&&MATS[k][2]===t);add('m:'+pick(ks),ch?2+rnd(3):1+rnd(2));
  if(Math.random()<(ch?.45:.2))add('m:'+pick(Object.keys(SUPPLY).filter(k=>SUPPLY[k][1]===cr)),1+rnd(2))}
 else if(cat==='wpn'){const ts=all.filter(x=>GT[x].slot==='wpn'||GT[x].slot==='rng');add(gearFor(lv,rollRar(boost,0),ts.length?ts:null))}
 else if(cat==='arm'){const ts=all.filter(x=>GT[x].wt||x==='shield'||x==='tshield');add(gearFor(lv,rollRar(boost,0),ts.length?ts:null))}
 else{const pt=potTier(lv),q=()=>{const z=Math.random();return'p:'+(z<.5?'h':z<.8?'p':'c')+pt};add(q(),ch?1+rnd(2):1);if(ch&&Math.random()<.3)add(q());if(Math.random()<(ch?.8:.5))add('s:'+pick(Object.keys(SCROLLS))+pt)}
 return got}
function lootRoll(lv,o){const got=[],add=id=>{if(gain(id))got.push(id)},lk=luckOf();if(lk){o=Object.assign({},o);for(const k of['gear','gear2','pot','food'])if(o[k])o[k]=Math.min(1,o[k]*(1+lk/100));o.boost=(o.boost||0)+lk}
 const rr_=()=>o.cap===undefined?rollRar(o.boost||0,o.minRar||0):(()=>{let r=0;while(r<o.cap&&Math.random()<o.up[r])r++;return r})();if(Math.random()<o.gear)add(gearFor(lv,rr_()));if(o.gear&&Math.random()<o.gear*(o.jw===undefined?.45:o.jw))add(jewelFor(lv,rr_()));if(o.gear2&&Math.random()<o.gear2)add(gearFor(lv,rollRar(o.boost||0,o.minRar?1:0)));
 if(Math.random()<o.pot){const r=Math.random();add('p:'+(r<.5?'h':r<.8?'p':'c')+potTier(lv))}
 if(Math.random()<o.food)add('f:'+pick(Object.keys(FOODS).filter(k=>k!=='fowl'||Math.random()<.25)));
 if(o.junk&&Math.random()<o.junk)add('j:'+pick(o.jk||Object.keys(JUNK)));return got}
const itName=(id,dark)=>{const I=IT(id);return `<b style="color:${I.quest?'#ffd24a':(dark?RARD:RARC)[I.rar||0]}">${I.n}</b>`};
function lootToast(got,head){got=got.filter(id=>IT(id));if(!got.length)return;const c={};got.forEach(id=>c[id]=(c[id]||0)+1);toast(`<b>${head||'Loot'}</b> ${Object.keys(c).map(id=>itName(id)+(c[id]>1?' ×'+c[id]:'')).join(' · ')}`,'good')}
const ICON={scroll:'<path d="M10 7h13a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H11"/><path d="M10 7a3 3 0 0 0-3 3v2h6v-2a3 3 0 0 0-3-3zM11 27a3 3 0 0 1-3-3V12"/><path d="M14 14h8M14 18h8M14 22h5"/>',eye:'<path d="M3 16c4-7 22-7 26 0-4 7-22 7-26 0z"/><circle cx="16" cy="16" r="4"/>',bolt:'<path d="M18 3L8 18h7l-2 11 11-16h-7z"/>',rain:'<path d="M8 4l-3 9M15 4l-3 9M22 4l-3 9M11 17l-3 9M18 17l-3 9M25 17l-3 9"/>',wing:'<path d="M4 22c6 0 10-4 12-10 2 6 6 10 12 10M8 26c4-1 6-3 8-6 2 3 4 5 8 6M16 12V5"/>',wall:'<path d="M5 8h22v18H5zM5 14h22M5 20h22M11 8v6M21 8v6M16 14v6M11 20v6M21 20v6"/>',sword:'<path d="M6 26l3 3 4-4-3-3zM11 21L26 4l2 0 0 2L13 23z"/><path d="M8 18l6 6"/>',dagger:'<path d="M9 23l3 3 3-3-3-3zM13 20L23 8l2 0 0 2L15 22z"/><path d="M10 17l5 5"/>',axe:'<path d="M8 28L22 6"/><path d="M17 5c5-2 9 1 10 6-4 0-7 1-9 4z"/>',bow:'<path d="M9 4c12 4 12 20 0 24"/><path d="M9 4v24"/><path d="M6 16h16l-3-2m3 2l-3 2"/>',staff:'<path d="M9 29L23 4"/><circle cx="23.5" cy="4.5" r="2.2"/>',armour:'<path d="M10 5l-6 4 2 5 3-1v14h14V13l3 1 2-5-6-4c-1 3-5 3-6 3s-5 0-6-3z"/>',shield:'<path d="M16 3l11 4c0 10-3 17-11 22C8 24 5 17 5 7z"/><circle cx="16" cy="14" r="2.5"/>',cloak:'<path d="M12 4h8l7 24H5z"/><path d="M12 4c2 3 6 3 8 0"/>',leaf:'<path d="M6 26C6 12 14 5 27 5c0 13-7 21-21 21z"/><path d="M6 26L20 12"/>',flask:'<path d="M13 4h6v7l6 13c1 3-1 5-3 5H10c-2 0-4-2-3-5l6-13z"/><path d="M9 21h14"/>',pouch:'<path d="M11 10c-6 5-7 18 5 18s11-13 5-18z"/><path d="M10 10h12M13 10l-2-5M19 10l2-5"/>',torch:'<path d="M14 14h4l-1 15h-2z"/><path d="M16 3c4 4 5 7 2 11h-4c-3-4-2-7 2-11z"/>',coin:'<circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="5.5"/>',pelt:'<path d="M9 5l4 3h6l4-3 1 6 4 4-4 3 1 8-5-3-4 4-4-4-5 3 1-8-4-3 4-4z"/>',scroll:'<path d="M8 6h14v20H8z"/><path d="M11 11h8M11 15h8M11 19h5"/><path d="M22 6c3 0 3 4 0 4"/>',star:'<path d="M16 3l3 9 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1z"/>',bag:'<path d="M7 12h18l2 15H5z"/><path d="M11 12c0-8 10-8 10 0"/><path d="M13 18h6"/>',cask:'<path d="M9 5h14c3 7 3 15 0 22H9C6 20 6 12 9 5z"/><path d="M7 12h18M7 20h18"/>',banner:'<path d="M8 29V3"/><path d="M8 4h16l-4 6 4 6H8"/>',shout:'<path d="M5 13h4l8-6v18l-8-6H5z"/><path d="M21 11c2 2 2 8 0 10M24 8c4 4 4 12 0 16"/>',heart:'<path d="M16 27C6 20 3 15 3 10c0-4 3-6 6-6 3 0 5 2 7 5 2-3 4-5 7-5 3 0 6 2 6 6 0 5-3 10-13 17z"/><path d="M12 15h8M16 11v8"/>',
arrows:'<path d="M4 28L26 6M8 28L28 10M4 24L24 4"/><path d="M21 5h5v5M23 9h5v5M19 3h5v5"/>',vial:'<path d="M5 27L22 10"/><path d="M19 7l6 6M24 4c3 2 4 6 2 9l-4-1-1-4z"/><circle cx="10" cy="11" r="2"/><circle cx="7" cy="17" r="1.5"/>',trap:'<path d="M4 22h24"/><path d="M6 22l2-8 3 8 3-10 2 10 3-10 3 10 3-8 2 8"/><circle cx="16" cy="25" r="2"/>',
horn:'<path d="M5 20c8 0 14-6 19-14l3 3c-4 9-10 17-22 17z"/><path d="M5 20v6"/><path d="M14 22l2 4"/>',sweep:'<path d="M5 22C8 9 22 5 28 12"/><path d="M28 12l-6 0M28 12l-1 -6"/><path d="M5 22l7-2M8 26l6-3"/>',sun:'<circle cx="16" cy="16" r="5"/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l3.5 3.5M22.5 22.5L26 26M6 26l3.5-3.5M22.5 9.5L26 6"/>',
flake:'<path d="M16 3v26M5 9.5l22 13M5 22.5l22-13"/><path d="M12 5l4 3 4-3M12 27l4-3 4 3M4 14l5-1-2-5M28 14l-5-1 2-5M4 18l5 1-2 5M28 18l-5 1 2 5"/>',flame:'<path d="M16 29c-6 0-9-4-9-9 0-6 5-8 5-15 4 3 6 6 6 10 2-1 3-3 3-5 3 3 4 6 4 10 0 5-3 9-9 9z"/><path d="M16 29c-2 0-4-2-4-4 0-3 4-5 4-8 2 3 4 5 4 8 0 2-2 4-4 4z"/>',
paw:'<ellipse cx="16" cy="21" rx="6" ry="5"/><circle cx="8" cy="13" r="2.4"/><circle cx="13" cy="8" r="2.4"/><circle cx="19" cy="8" r="2.4"/><circle cx="24" cy="13" r="2.4"/>',note:'<path d="M12 24V7l14-3v17"/><circle cx="9" cy="24" r="3.5"/><circle cx="23" cy="21" r="3.5"/><path d="M12 12l14-3"/>',
lute:'<ellipse cx="12" cy="21" rx="7" ry="8"/><circle cx="12" cy="21" r="2"/><path d="M17 15L27 4M24 3l4 4"/>',book:'<path d="M5 6c4-2 8-2 11 1v20c-3-3-7-3-11-1z"/><path d="M27 6c-4-2-8-2-11 1v20c3-3 7-3 11-1z"/>'};
Object.assign(ICON,{mace:'<path d="M7 27L18 14"/><circle cx="21" cy="11" r="5"/><path d="M21 3v3M29 11h-3M21 19v-3M15 5l2 2M27 5l-2 2M27 17l-2-2"/>',halberd:'<path d="M6 28L24 6"/><path d="M20 6c4-3 8-2 9 1-3 1-5 3-6 6zM24 6l3-4M17 13l-4-3"/>',xbow:'<path d="M5 16h22M16 5c-6 3-6 19 0 22M16 5c6 3 6 19 0 22"/><path d="M22 13l5 3-5 3"/>',food:'<path d="M5 18h22c0 6-5 9-11 9S5 24 5 18z"/><path d="M11 14c0-3 2-3 2-6M16 14c0-3 2-3 2-6M21 14c0-3 2-3 2-6"/>',junk:'<path d="M6 22l6-12 5 6 4-4 5 10z"/><circle cx="12" cy="24" r="1.5"/><path d="M19 8l3 2"/>'});
Object.assign(ICON,{crown:'<path d="M5 24h22l2-14-7 5-6-9-6 9-7-5z"/><path d="M5 28h22"/><circle cx="16" cy="6" r="1.4"/>',star:'<path d="M16 3l3.8 8.2 8.9 1-6.6 6.1 1.8 8.8L16 22.6 8.1 27.1l1.8-8.8L3.3 12.2l8.9-1z"/>',drop:'<path d="M16 4c5 7 9 11.5 9 16a9 9 0 0 1-18 0c0-4.5 4-9 9-16z"/><path d="M12 21a4 4 0 0 0 4 4"/>',target:'<circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="7"/><circle cx="16" cy="16" r="2"/><path d="M16 1v6M16 25v6M1 16h6M25 16h6"/>'});
function wornOf(I){if(!I)return null;const g=I._g||I,t=I.gt||g.t,G=t&&GT[t];if(!G||!G.wt)return null;return{sl:G.slot,q:wornV(g,t)}}
/* a weapon, shield or instrument shown by its own model: which model, in the colours of its style, and how it is turned to stand in view */
function wpnQ(I){if(!I||!I.gear||I.jw||!W3.wpnOn)return null;const g=I._g,G=g&&GT[g.t];if(!G||G.wt)return null;const s0=styleOf(g.lv||1),s=10+ztierOf(g.lv||1);
 const P=Math.PI;if(g.t==='bow'||g.t==='xbow')return{k:'bow',st:s,ww:STC.wood[s0],rx:0,ry:0,rz:P/2,tilt:-.75};if(g.t==='lute')return{k:'lute',st:s,ww:STC.wood[s0],rx:0,ry:0,rz:P/2};
 if(g.t==='shield'||g.t==='tshield'||g.t==='lshield')return{k:g.t==='lshield'?'rshield':g.t,f:g.t==='lshield'?(S.call==='captain'?'#7a2620':'#2f6b4f'):null,st:s,sc:STC.metal[s0],big:g.t==='tshield'?1:0,rx:-P/2,ry:0,rz:P/2};if(g.t==='banner')return{k:'banner',st:s,rx:0,ry:-.8,rz:0,tilt:-.3};if(g.t==='javs')return{k:'javs',st:s,wm:STC.blade[s0],ww:STC.wood[s0],rx:-P/2,ry:0,rz:P/2,tilt:-.75};
 if(G.slot==='wpn'&&G.vis){const up=G.vis==='staff',hd=/axe|halberd|spear/.test(G.vis);return{k:G.vis,st:s,wm:G.st==='hwpn'?STC.blade[s0]:null,ww:G.st==='lwpn'?STC.wood[s0]:null,rx:up?0:-P/2,ry:0,rz:up?0:hd?P/2:0,tilt:-.75}}return null}
const wornFB=w=>(typeof IIC!=='undefined'&&IIC.draw(w.q.t==='cloak'?'cloak':GT[w.q.t].wt==='h'?'mail':'jerkin',0,Math.min(3,w.q.s)))||icon('armour');
const iico=(id,I)=>{const w=wornOf(I);if(w&&W3.pieceIco){const h=W3.pieceIco(w.sl,w.q,wornFB(w));if(h)return h}{const q=W3.wpnIco&&I&&I.gear&&!I.jw?wpnQ(I):null;if(q){const fb=(I.svg&&I.svg())||(typeof IIC!=='undefined'&&IIC.svg(id,I))||icon(I.ic);const h=W3.wpnIco(q,fb);if(h)return h}}return(I&&I.svg&&I.svg())||(typeof IIC!=='undefined'&&I&&IIC.svg(id,I))||icon(I&&I.ic)};
const icon=k=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${ICON[k]||ICON.bag}</svg>`;
function gain(i,n=1){const I=IT(i);if(!I)return false;if(!S.inv[i]&&!I.quest&&Object.keys(S.inv).length>=BAGMAX){toast(`Your pack is full. You leave the ${I.n} behind.`,'note');if(i.startsWith('g:'))delete S.gear[i.slice(2)];return false}S.inv[i]=(S.inv[i]||0)+n;if(I.gear&&window.LRW)LRW.learn(I._g);if(!S.quick&&I.use&&!I.box&&!(I.lv>S.lvl))S.quick=i;return true}
const put=(i,n=1)=>{S.inv[i]=(S.inv[i]||0)+n};
const sk=k=>(k==='stealth'&&S.anc==='hobbit'?2:0)+S.sk[k]+(k==='speech'&&S.trait==='tongues'?1:0)+(k==='stealth'&&(S.cloak==='cloak'||(S.eq&&(EQ('back')||{}).stl))?1:0);
function canUse(I){if(!I)return 'Nothing there.';if(I.lv&&I.lv>S.lvl)return `You must be level ${I.lv} to use the ${I.n}.`;
 if(I.gear&&!GTJ(I.gt).cls.includes(S.call))return `A ${CALL[S.call].n} cannot use the ${I.n}. It would sell, though.`;return ''}
const offId=()=>S.eq&&S.eq.off||null;
function handSlot(){if(!S.eq||!S.eq.wpn)return'wpn';const o=offW();if(!o)return'off';return (EQ('off').b||0)<(EQ('wpn').b||0)?'off':'wpn'}
const slotFor=I=>I.jw?jewelSlotFor(I):I.slot==='wpn'&&DUAL(S.call)&&!I.two?handSlot():I.slot;
function equip(id,forceSl){const I=IT(id),no=canUse(I);if(no)return toast(no,'note');if(!I.gear){if(I.slot==='cloak'){lose(id);if(S.cloak)put(S.cloak);S.cloak=id;SFX.pick();recalc();render();save()}return}
 lose(id);S.eq=S.eq||{};const sl=forceSl||slotFor(I);if(S.eq[sl])put(S.eq[sl]);S.eq[sl]=id;if(I.jw){SFX.pick();recalc();render();save();return}
 if(sl==='wpn'&&I.two&&S.eq.off){put(S.eq.off);S.eq.off=null;toast('Two hands for this one: your off-hand goes back in the pack.','note')}
 if(sl==='off'&&S.eq.wpn&&IT(S.eq.wpn).two){const one=Object.keys(S.inv).filter(k=>{const J=IT(k);return J&&J.gear&&J.slot==='wpn'&&!J.two&&!canUse(J)}).sort((a,b)=>IT(b)._g.b-IT(a)._g.b)[0];put(S.eq.wpn);if(one){lose(one);S.eq.wpn=one}else S.eq.wpn=null}
 syncEquip();W3.look();SFX.pick();recalc();render();save()}
function unequip(slot){if(slot==='cloak'){if(S.cloak){put(S.cloak);S.cloak=null}}else if(S.eq&&S.eq[slot]){if(Object.keys(S.inv).length>=BAGMAX)return toast('Your pack is full.','note');put(S.eq[slot]);S.eq[slot]=null;syncEquip();W3.look()}SFX.pick();recalc();render();save()}
function useItem(id){const I=IT(id);if(!has(id)||!I.use)return;const no=canUse(I);if(no)return toast(no,'note');lose(id);I.use();SFX.pick();if(!has(S.quick)){S.quick=Object.keys(S.inv).find(k=>{const J=IT(k);return J.use&&!J.box&&!(J.lv>S.lvl)})||null}render();save()}
function quickUse(){if(S.quick&&has(S.quick))useItem(S.quick);else toast('Nothing in your quick slot. Choose something to use from your Pack.','note')}
function itemStat(I){if(I.gear)return gearStat(I._g);if(I.pot||I.food||I.use)return I.d;if(I.slot==='cloak')return '+1 Stealth';if(I.quest)return 'Quest item';if(I.val)return `Sells for ${I.val}p`;return ''}
const KORD=id=>{const I=IT(id);return I.quest?6:I.gear?(I.slot==='wpn'?0:I.slot==='arm'?1:WSN[I.slot]?1+WSK.indexOf(I.slot)*.01:I.jw?2.5:2):I.box?2.8:I.pot?3:I.scroll?3.4:I.food?4:I.mat?4.5+(I.sup?.2:0):I.use?3:I.junk||I.val?5:6};
let packSel=null,dropArm=false;
function cmpLine(I){if(!I.gear)return'';if(I.jw){const sl=jewelSlotFor(I),c=S.eq&&S.eq[sl]&&IT(S.eq[sl]);return c?`<div class="cmp">Would replace: ${itName(S.eq[sl])}<br><span class="mini">${jewelStat(c._g)}</span></div>`:'<div class="cmp up">A free place for it.</div>'}const cur=EQ(slotFor(I));if(!cur)return '<div class="cmp up">Nothing worn there yet.</div>';const ref=Math.max(S.lvl||1,I.lv||1),a=statMap(I,ref),b=statMap({gear:1,_g:cur},ref);
 const p=SROW.map(r=>r[0]).filter(k=>k!=='stl'&&(a[k]||0)!==(b[k]||0)).map(k=>{const d=Math.round(((a[k]||0)-(b[k]||0))*10)/10,[n,u]=SDN[k];return `<span class="${d>0?'up':'dn'}">${n} ${d>0?'+':''}${d}${u}</span>`});return `<div class="cmp">Against what you wear: ${p.join(' · ')||'about the same'}</div>`}
/* v10.19: items shown as in the reference: a dark blue card beside the item (name in its rarity's colour, kind, level, stats in green, the description in quotes, worth).
   The Pack holds only what is carried; what is worn is changed from the Character page, where a slot lists what in the pack fits it, and choosing one first shows both side by side. */
function typeLine(I){return (I.quest?'Quest item':RAR[I.rar||0])+(I.gear?' · '+(GT[I.gt]&&GT[I.gt].wt?(WTN[GT[I.gt].wt]?WTN[GT[I.gt].wt]+' ':'')+GT[I.gt].n.toLowerCase()+' ('+WSN[I.slot].toLowerCase()+')':(I.heavy?'heavy ':GTJ(I.gt).st==='larm'?'light ':'')+(I.jw?(I.slot==='heir'?'heirloom':GTJ(I.gt).n.toLowerCase()):GTJ(I.gt).n.toLowerCase()))+(I.two?' · two-handed':''):'')}
/* v10.82: what a piece shows: damage ×10 (as the numbers in a fight), percents at your level, attributes and armour as ratings */
function statMap(I,ref){const m=statRaw(I);ref=ref||Math.max(S.lvl||1,I&&I.lv||1);for(const k in m){if(k==='b')m.b=Math.round(m.b*10);else if(IVK.PCTK[k])m[k]=Math.round(PCTR(m[k],ref)*10)/10}return m}
function statRaw(I){const m={};if(!I||!I.gear||!I._g)return m;const g=I._g,ad=(k,v)=>{if(v)m[k]=(m[k]||0)+v};
 if(g.jw){for(const[k,v]of g.mods||[])ad(ATN[k]?'A:'+k:k,v);return m}
 if(g.b!==undefined)m.b=g.b;ad('ar',g.ar);ad('bl',g.bl);ad('hp',g.hp);ad('A:wil',g.wil);ad('luck',g.luck);if(g.stl)m.stl=1;if(g.at)ad('A:'+g.at,g.av);if(g.at2)ad('A:'+g.at2,g.av2);return m}
const SROW=[['b',v=>`Damage +${v}`,1],['ar',v=>`Armour ${v}`,1],['bl',v=>`+${v}% Block`],['hp',v=>`+${v}% Health`],['pw',v=>`+${v}% Power`],['A:mig',v=>`+${v} Might`],['A:agi',v=>`+${v} Agility`],['A:wil',v=>`+${v} Will`],['A:vit',v=>`+${v} Vitality`],['cd',v=>`−${v}% Skill cooldowns`],['res',v=>`+${v}% Resist harm`],['luck',v=>`+${v}% Luck with what drops`],['stl',()=>'+1 Stealth']],
 SDN={b:['Damage',''],ar:['Armour',''],bl:['Block','%'],hp:['Health','%'],pw:['Power','%'],'A:mig':['Might',''],'A:agi':['Agility',''],'A:wil':['Will',''],'A:vit':['Vitality',''],cd:['cooldown cut','%'],res:['Resist harm','%'],luck:['Luck','%'],stl:['Stealth','']};
const wdEye=ic=>{if(!window.LRW||!Array.isArray(ic)||!ic[1])return'';const g=ic[1]._g||ic[1];return g&&g.t?LRW.eye(g):''};/* see it on you (wardrobe.js) */
const rcol=I=>I.quest?'#ffd24a':I.pc||RARC[I.rar||0];
function ltip(id,I,o){o=o||{};const rc=rcol(I),m=statMap(I,o.ref),n=!o.eq&&S.inv[id]>1?S.inv[id]:0;
 let h=`<div class="ltip${o.cls?' '+o.cls:''}">${o.hd?`<div class="lthd">${o.hd}</div>`:''}${o.x?'<button class="ltx" data-ltx="1" aria-label="Close">×</button>':''}<div class="lttop"><div class="slot r${I.quest?'q':I.rar||0}" style="color:${rc}">${iico(id,I)}</div><h4 style="color:${rc}">${I.n}${n?' ×'+n:''}</h4>${I.gear&&!o.eq?wdEye([id,I]):''}</div><div class="ltd">${typeLine(I)}</div>`;
 const st=SROW.filter(r=>m[r[0]]!==undefined&&(m[r[0]]||r[0]==='b')).map(r=>`<div class="${r[2]?'ltw':'ltg'}">${r[1](m[r[0]])}</div>`).join('');
 if(st)h+=`<div class="lts">${st}${m.b!==undefined?`<div class="ltd">Skills +${Math.round(m.b*.12)}%</div>`:''}</div>`;
 if(I.lv)h+=`<div class="${I.lv>S.lvl?'ltr':'ltd'}">Minimum Level ${I.lv}</div>`;
 if(I.gear)h+=setTip(I,o);
 if(!o.eq&&S.quick===id&&I.use)h+='<div class="ltd">In your quick slot</div>';
 if(I.d&&!I.gear)h+=`<div class="ltq">“${I.d}”</div>`;
 if(o.base){const ks=SROW.map(r=>r[0]).filter(k=>(m[k]||0)!==(o.base[k]||0));
  h+=`<div class="ltcmp"><div class="ltd">${o.cur?'If you wear this instead:':'Nothing worn there now:'}</div>${ks.length?ks.map(k=>{const d=Math.round(((m[k]||0)-(o.base[k]||0))*10)/10,[nm,u]=SDN[k];return `<div class="${d>0?'ltg':'ltr'}">${d>0?'+':'−'}${Math.abs(d)}${u} ${nm}</div>`}).join(''):'<div class="ltd">No change.</div>'}</div>`}
 if(I.val&&!I.quest)h+=`<div class="ltv">Worth: ${icon('coin')}<b>${Math.round(I.val*ST.sellMul)}</b></div>`;
 if(o.acts)h+=`<div class="ltacts">${o.acts}</div>`;
 return h+'</div>'}
function ivModal(html,bind){let m=$('#ivm');if(!m){m=document.createElement('div');m.id='ivm';document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m)ivClose()})}
 m.innerHTML=`<div class="ivp">${html}</div>`;m.classList.add('on');m.querySelectorAll('[data-ivx]').forEach(b=>b.onclick=ivClose);if(bind)bind(m)}
function ivClose(){const m=$('#ivm');if(m){m.classList.remove('on');m.innerHTML=''}}
function slotName(k){return WSN[k]||{wpn:DUAL(S.call)?'Main hand':'Weapon',off:'Off hand',rng:S.call==='warden'?'Javelins':'Bow',cls:'Master key',ear1:'Earring',ear2:'Earring',ring1:'Ring',ring2:'Ring',neck:'Necklace',heir:'Heirloom',book:'Carried'}[k]||k}
function slotFits(k,I){if(!I||!I.gear)return false;const s=I.slot;if(WSN[k])return s===k;if(k==='off')return s==='off'||(DUAL(S.call)&&s==='wpn'&&!I.two);if(k==='ear1'||k==='ear2')return s==='ear';if(k==='ring1'||k==='ring2')return s==='ring';return s===k}
function slotId(k){return k==='off'?offId():k==='book'?(has('book')?'book':null):(S.eq&&S.eq[k])||null}
/* a slot on the Character page: what is worn there, and everything in the pack that could go there */
function openSlot(k){const id=slotId(k),I=id&&IT(id);
 const fit=k==='book'?[]:Object.keys(S.inv).filter(x=>slotFits(k,IT(x))).sort((a,b)=>(canUse(IT(a))?1:0)-(canUse(IT(b))?1:0)||(IT(b).lv||0)-(IT(a).lv||0)||(IT(b).rar||0)-(IT(a).rar||0));
 let h=`<div class="ivh"><b>${slotName(k)}</b><button class="ltx" data-ivx="1" aria-label="Close">×</button></div>`;
 h+=I?ltip(id,I,{eq:1,hd:'Equipped',acts:k==='book'?'':'<button class="use" data-un="1">Take off</button>'}):'<div class="ivnone">Nothing worn here.</div>';
 if(k!=='book'){h+=`<div class="ivsub">In your pack${fit.length?' · tap one to compare':''}</div>`;
  h+=fit.length?`<div class="ivlist">${fit.map(x=>{const J=IT(x),no=canUse(J),rc=rcol(J);return `<button class="ivrow${no?' lk':''}" data-pick="${x}"><span class="slot r${J.rar||0}" style="color:${rc}">${iico(x,J)}</span><span><b style="color:${rc}">${J.n}</b><small>${itemStat(J)}</small>${J.lv?`<small class="${J.lv>S.lvl?'need':''}">Level ${J.lv}</small>`:''}</span></button>`}).join('')}</div>`:'<div class="ivnone">Nothing in your pack goes here yet. Foes, chests, traders and crafting will find you more.</div>'}
 ivModal(h,m=>{const u=m.querySelector('[data-un]');if(u)u.onclick=()=>{ivClose();unequip(k)};m.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>openCmp(k,b.dataset.pick,{back:()=>openSlot(k)}))})}
/* the comparison: what is worn there now and the new piece, side by side, before anything changes */
function openCmp(k,id,o){o=o||{};const cur=slotId(k),C=cur&&IT(cur),I=IT(id),no=canUse(I);
 let h=`<div class="ivh"><b>${slotName(k)}: compare</b><button class="ltx" data-ivx="1" aria-label="Close">×</button></div><div class="ivcmp">`;
 const ref=Math.max(S.lvl||1,I&&I.lv||1);h+=C?ltip(cur,C,{eq:1,hd:'Equipped',cls:'cur',ref}):'<div class="ltip cur"><div class="lthd">Equipped</div><div class="ltd">Nothing worn here.</div></div>';
 h+=ltip(id,I,{hd:'From your pack',base:statMap(C,ref),cur:!!C,ref})+'</div>';
 const notes=[];if(no)notes.push(no);else{if(k==='wpn'&&I.two&&S.eq&&S.eq.off)notes.push('Two hands for this one: your off-hand goes back in the pack.');if(k==='off'&&S.eq&&S.eq.wpn&&IT(S.eq.wpn).two)notes.push('Your two-handed weapon goes back in the pack.')}
 if(notes.length)h+=`<div class="ivwarn">${notes.join('<br>')}</div>`;
 h+=`<div class="ivacts"><button class="use go" data-ok="1" ${no?'disabled':''}>${C?'Swap':I.slot==='wpn'||I.slot==='rng'?'Wield':'Wear'}</button><button class="use" data-bk="1">${o.back?'Back':'Cancel'}</button></div>`;
 ivModal(h,m=>{m.querySelector('[data-ok]').onclick=()=>{ivClose();if(o.done)o.done();equip(id,k)};m.querySelector('[data-bk]').onclick=()=>o.back?o.back():ivClose()})}
function drawPack(){
 const ks=Object.keys(S.inv).sort((a,b)=>KORD(a)-KORD(b)||(IT(b).lv||0)-(IT(a).lv||0)||(IT(b).rar||0)-(IT(a).rar||0)),junkV=ks.reduce((a,k)=>a+(IT(k).junk?(IT(k).val||0)*S.inv[k]:0),0);
 if(packSel&&!has(packSel))packSel=null;
 const tile=(id,n,sel)=>{const I=IT(id),lk=I.lv&&I.lv>S.lvl,no=I.gear&&!GTJ(I.gt).cls.includes(S.call);return `<button class="slot r${I.quest?'q':I.rar||0}${sel?' sel':''}${lk||no?' lk':''}" data-b="${id}" style="color:${rcol(I)}">${iico(id,I)}${n>1?`<b>${n}</b>`:''}${I.lv>1?`<u>${I.lv}</u>`:''}${S.quick===id&&I.use?'<i>Q</i>':''}</button>`};
 let h=`<div class="card pkc"><h3>Pack <span class="cnt">${ks.length} / ${BAGMAX} · ${icon('coin')}${S.coin}</span></h3><div class="bag">`;
 for(let i=0;i<BAGMAX;i++){const k=ks[i];h+=k?tile(k,S.inv[k],packSel===k):'<button class="slot empty" disabled></button>'}
 h+=`</div><div class="mini" style="margin-top:6px">Tap an item to see it. Change what you wear on the Character page: tap a slot there. Number in the corner: the level needed. Dimmed: not for you yet, or not for your class.${junkV?` Junk in the pack is worth about ${Math.round(junkV*ST.sellMul)}p to a trader.`:''}</div>`;
 if(packSel){const id=packSel,I=IT(id),no=canUse(I),acts=[];
  if(I.gear&&slotFor(I))acts.push(['Compare and '+(I.slot==='wpn'||I.slot==='rng'?'wield':'wear'),'cq',no]);else if(I.slot)acts.push([I.slot==='wpn'?'Wield':'Wear','eq',no]);
  if(I.use){acts.push(['Use','use',no]);if(S.quick!==id)acts.push(['Quick slot','qk',no])}if(!I.quest)acts.push([dropArm?'Tap again to drop':(S.inv[id]>1?'Drop all':'Drop'),'dr']);
  h+=`<div class="ltpos" id="ltpos">${ltip(id,I,{x:1,acts:acts.map(a=>`<button class="use" data-a="${a[1]}" ${a[2]?'disabled':''}>${a[0]}</button>`).join('')})}</div>`}
 h+='</div>';
 const el=$('#v-pack');el.innerHTML=h;
 const tp=$('#ltpos');if(tp){const tb=el.querySelector(`[data-b="${CSS.escape(packSel)}"]`),cd=el.querySelector('.pkc');if(tb&&cd){const cr=cd.getBoundingClientRect(),br=tb.getBoundingClientRect(),W=cr.width,w=Math.min(270,W-12);tp.style.width=w+'px';
   const rx=br.right-cr.left+6,lx=br.left-cr.left-w-6;let x,y=br.top-cr.top;
   if(rx+w<=W-4)x=rx;else if(lx>=4)x=lx;else{x=Math.max(4,Math.min(W-w-4,br.left-cr.left+br.width/2-w/2));y=br.bottom-cr.top+6}
   tp.style.left=x+'px';tp.style.top=y+'px';requestAnimationFrame(()=>{const r=tp.getBoundingClientRect(),v=$('#views');if(v){const vr=v.getBoundingClientRect();if(r.bottom>vr.bottom)v.scrollTop+=Math.min(r.bottom-vr.bottom+8,r.top-vr.top-8)}})}}
 el.querySelectorAll('[data-b]').forEach(b=>b.onclick=e=>{e.stopPropagation();packSel=packSel===b.dataset.b?null:b.dataset.b;dropArm=false;drawPack()});
 {const x=el.querySelector('[data-ltx]');if(x)x.onclick=e=>{e.stopPropagation();packSel=null;dropArm=false;drawPack()}}
 if(tp){tp.onclick=e=>e.stopPropagation();el.querySelector('.pkc').onclick=()=>{packSel=null;dropArm=false;drawPack()}}
 el.querySelectorAll('[data-a]').forEach(b=>b.onclick=e=>{e.stopPropagation();const a=b.dataset.a,id=packSel,I=IT(id);
  if(a==='cq'){openCmp(slotFor(I),id,{done:()=>{packSel=null}});return}
  if(a==='eq'){equip(id);packSel=null}else if(a==='use'){useItem(id);if(!has(id))packSel=null}else if(a==='qk'){S.quick=id;render()}
  else if(a==='dr'){if(!dropArm){dropArm=true}else{delete S.inv[id];if(id.startsWith('g:'))delete S.gear[id.slice(2)];dropArm=false;packSel=null;if(S.quick===id)S.quick=Object.keys(S.inv).find(k=>IT(k).use)||null;render();save()}}
  drawPack()})}
function sbLine(){const b=S.sb||{},a=Object.keys(b).filter(k=>b[k][0]>0);return a.length?`<div class="mini fed">Battle scrolls: ${a.map(k=>`${SCROLLS[k][1].replace('{x}',Math.round(b[k][1]*100))} (${Math.floor(b[k][0]/60)}:${String(Math.floor(b[k][0]%60)).padStart(2,'0')})`).join(' · ')}</div>`:''}
function fedLine(){const f=S.fb||{},n={hp:'Health',run:'speed',dmg:'damage',def:'defence'},a=Object.keys(f).filter(k=>f[k][0]>0);return a.length?`<div class="mini fed">Well fed: ${a.map(k=>`${n[k]} +${Math.round(f[k][1]*100)}% (${Math.floor(f[k][0]/60)}:${String(Math.floor(f[k][0]%60)).padStart(2,'0')})`).join(' · ')}</div>`:''}
/* ---------- the Character page: a paper doll, with each piece of gear beside the part of the body that wears it ---------- */
const PDI={rng:'<path d="M7 3c7 3 7 15 0 18"/><path d="M7 3v18"/><path d="M4 12h15"/><path d="M19 12l-2.5-1.6v3.2z"/>',cls:'<circle cx="8" cy="8" r="4"/><circle cx="8" cy="8" r="1.4"/><path d="M11 11l8.5 8.5M15.5 15.5l2-2M17.5 17.5l2-2"/>',ear:'<circle cx="12" cy="6.5" r="2.4"/><path d="M12 9v3"/><path d="M9.4 15.2a2.6 2.6 0 1 0 5.2 0L12 12z"/>',neck:'<path d="M5 4c0 6.2 3 10 7 10s7-3.8 7-10"/><circle cx="12" cy="17.5" r="2.6"/>',
 ring:'<circle cx="12" cy="14" r="5.8"/><path d="M9.6 6.6L12 4.2l2.4 2.4L12 9z"/>',heir:'<path d="M12 3.2l2.6 5.3 5.8.9-4.2 4.1 1 5.8L12 16.6l-5.2 2.7 1-5.8-4.2-4.1 5.8-.9z"/>',
 cloak:'<path d="M8.2 3.2h7.6l1.2 4 3 13.6H4L7 7.2z"/><path d="M10 3.2c.4 1.8 3.6 1.8 4 0"/>',whead:'<path d="M5 14a7 7 0 0 1 14 0v5h-4.2v-4.4H9.2V19H5z"/><path d="M12 7v11.6"/>',wsh:'<path d="M2.6 14c0-4.2 2.8-6.6 6.2-6.6h6.4c3.4 0 6.2 2.4 6.2 6.6"/><path d="M2.6 14h5M16.4 14h5M9 7.4v3.2h6V7.4"/>',wchest:'<path d="M8 3.4L4 6.2l1.6 5L7 10.2v10.6h10V10.2l1.4 1L20 6.2l-4-2.8c-1.2 2-6.8 2-8 0z"/>',whands:'<path d="M8 21v-8.4L6 9.6V5.8a1.2 1.2 0 0 1 2.4 0V9.4M8.4 9V4.2a1.2 1.2 0 0 1 2.4 0V9M10.8 9V3.8a1.2 1.2 0 0 1 2.4 0V9M13.2 9V4.8a1.2 1.2 0 0 1 2.4 0v7l1.5-1.8a1.3 1.3 0 0 1 2 1.6L16 17v4z"/>',wbelt:'<rect x="2.5" y="9.5" width="19" height="5" rx="1"/><rect x="9" y="8" width="6" height="8" rx="1"/>',wlegs:'<path d="M7 3h10l-1.2 18h-3.4L12 10.4 11.6 21H8.2z"/>',wfeet:'<path d="M6 3h6v10.4l6 2.8c1.4.7 2 1.6 2 3V20H6z"/><path d="M6 17.4h14"/>',wback:'<path d="M8.2 3.2h7.6l1.2 4 3 13.6H4L7 7.2z"/><path d="M10 3.2c.4 1.8 3.6 1.8 4 0"/>',arm:'<path d="M8 3.4L4 6.2l1.6 5L7 10.2v10.6h10V10.2l1.4 1L20 6.2l-4-2.8c-1.2 2-6.8 2-8 0z"/>',
 wpn:'<path d="M19.5 3.5L9.8 13.2M19.5 3.5h-3.2M19.5 3.5v3.2M7 12l5 5M8.6 15.4L4 20"/>',off:'<path d="M12 3.2l7 2.8v5.2c0 4.9-3 8-7 9.8-4-1.8-7-4.9-7-9.8V6z"/>',
 book:'<path d="M5 4h10.4a2.6 2.6 0 0 1 2.6 2.6V20H7.6A2.6 2.6 0 0 1 5 17.4z"/><path d="M5 17.4A2.6 2.6 0 0 1 7.6 14.8H18"/>'};
const pdsv=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${PDI[k]}</svg>`;
const PNI={pack:'<path d="M6 8.5h12l1.2 11.5H4.8z"/><path d="M9 8.5V6.6a3 3 0 0 1 6 0v1.9M9.5 12.5h5"/>',skills:'<path d="M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21M5.6 5.6l2.5 2.5M15.9 15.9l2.5 2.5M18.4 5.6l-2.5 2.5M8.1 15.9l-2.5 2.5"/><circle cx="12" cy="12" r="2.6"/>',
 map:'<path d="M3 6.2l6-2.2 6 2.2 6-2.2v13.8l-6 2.2-6-2.2-6 2.2z"/><path d="M9 4v13.8M15 6.2V20"/>',quests:'<path d="M7 4h10.5v12.8a3.2 3.2 0 0 1-3.2 3.2H6.2A2.2 2.2 0 0 1 4 17.8V16.6h10.2"/><path d="M7 4a2 2 0 0 0-2 2v1h2M10 8.5h4.5M10 11.8h4.5"/>',
 rep:'<path d="M6 3v18M6 4.2h12l-3 4 3 4H6"/>',bio:'<circle cx="12" cy="8" r="3.6"/><path d="M5 20.5c0-4.2 3.1-7.2 7-7.2s7 3 7 7.2"/>',
 opts:'<circle cx="12" cy="12" r="3.1"/><path d="M12 2.8l1.7 2.4 2.8-.9.6 2.9 2.9.6-.9 2.8 2.4 1.7-2.4 1.7.9 2.8-2.9.6-.6 2.9-2.8-.9L12 21.2l-1.7-2.4-2.8.9-.6-2.9-2.9-.6.9-2.8L2.8 12l2.4-1.7-.9-2.8 2.9-.6.6-2.9 2.8.9z"/>'};
const pnav=[['skills','Skills'],['pack','Pack'],['ward','Wardrobe'],['quests','Quests'],['deeds','Deeds'],['virt','Virtues'],['craft','Crafting'],['rep','Reputation'],['map','Map'],['bio','Biography']];
/* the HUD menu: every page, Skills among them (Skills is its own page, reached from here) */
PNI.ward='<path d="M12 6.2c0-1.300 1.700-1.500 1.700-3A1.700 1.700 0 0 0 10.400 3"/><path d="M12 6.200l8.400 5.600c.8.500.4 1.700-.5 1.700H4.100c-.9 0-1.300-1.200-.5-1.700z"/><path d="M6.500 13.500V21h11v-7.500"/>';
PNI.char='<path d="M12 3.2l7 2.8v5.2c0 4.9-3 8-7 9.8-4-1.8-7-4.9-7-9.8V6z"/><circle cx="12" cy="9.6" r="2.4"/><path d="M8.4 15.6c.8-1.9 2-2.9 3.6-2.9s2.8 1 3.6 2.9"/>';
PNI.craft='<path d="M4 20l9-9M11 9l2-2 4 4-2 2z"/><path d="M14 4l6 6"/><path d="M15.5 3.5l5 5-2 2-5-5z"/>';
PNI.deeds='<circle cx="12" cy="14.5" r="5.5"/><path d="M8.6 3.5l3.4 5.4 3.4-5.4M6.5 3.5h3.4M14.1 3.5h3.4"/><path d="M12 11.8l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3z"/>';
PNI.skirm='<path d="M5 19.5L16.5 8M16.5 8l1.6-3.6L21.5 3l-1.4 3.4-3.6 1.6M7.4 17.1l-2.3 2.3M19 19.5L7.5 8M7.5 8L5.9 4.4 2.5 3l1.4 3.4L7.5 8M16.6 17.1l2.3 2.3"/>';
PNI.lore='<path d="M12 6.600C10 4.900 7 4.300 3.500 4.600v13.600c3.500-.3 6.500.2 8.500 1.900 2-1.700 5-2.200 8.500-1.900V4.600C17 4.300 14 4.900 12 6.600z"/><path d="M12 6.600v13.500M6.200 8.700h3M6.200 11.700h3M14.800 8.700h3M14.800 11.700h3"/>';
const MENU=[['char','Character'],['map','Map'],['lore','Lore'],['skirm','Skirmishes']].concat(/[?&]stb=0/.test(location.search)?[]:[['home','Home']]).concat([['opts','Settings']]);
{const ml=$('#mlist');ml.innerHTML=MENU.map(([k,n])=>`<button data-b="${k}"${k==='char'?' id="bchar"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${PNI[k]}</svg>${n}</button>`).join('');
 ml.querySelectorAll('button[data-b]').forEach(b=>b.onclick=()=>{ml.classList.add('hid');if(b.dataset.b==='skirm')return openSkirm();if(b.dataset.b==='home')return openHome();openBook(b.dataset.b)})}
/* v11.19 (MP): chat with the other players in the room: the speech button beside the book (shown while the room is there, with how many others),
   a line to type into, the last lines at the left. Text from others is shown as text only. */
function mpUiInit(){if(typeof W3==='undefined'||!W3.mp){setTimeout(mpUiInit,500);return}const b=$('#bchat'),bar=$('#chatbar'),inp=$('#chatin'),log=$('#chatlog'),cnt=$('#mpn');if(!b||!bar)return;
 const line=o=>{const d=document.createElement('div');d.className='cl'+(o.sys?' sys':'')+(o.mine?' mine':'')+(o.pty?' pty':'');if(!o.sys){const n=document.createElement('b');n.textContent=o.name;d.appendChild(n)}
  d.appendChild(document.createTextNode(o.text));log.appendChild(d);while(log.children.length>6)log.firstChild.remove();setTimeout(()=>{d.classList.add('fo');setTimeout(()=>d.remove(),800)},o.sys?6000:14000)};
 W3.mp.on(line);
 const shut=()=>{bar.classList.add('hid');inp.blur()};
 b.onclick=()=>{if(bar.classList.contains('hid')){bar.classList.remove('hid');setTimeout(()=>inp.focus(),30)}else shut()};
 bar.addEventListener('submit',e=>{e.preventDefault();if(W3.mp.say(inp.value))inp.value='';shut()});
 $('#chatx').onclick=shut;
 for(const ev of['keydown','keyup','keypress'])inp.addEventListener(ev,e=>{e.stopPropagation();if(ev==='keydown'&&e.key==='Escape')shut()});
 setInterval(()=>{const on=W3.mp.online(),n=W3.mp.count();b.classList.toggle('hid',!on);cnt.textContent=n>0?String(n):'';if(!on)bar.classList.add('hid')},1000)}
/* v11.20 (MP3): parties. The people button beside the speech button opens the players list (invite, remove, leave); the party frames under
   the minimap show each member's health and where they are; a card at the top asks about invites and shared quests. */
const QSHT=['kill','loot','gather','dfind','clear','leader','dungeon','slay','visit','boss'];
const qShareable=q=>!!q&&!q.ep&&!q.cs&&!q.auto&&QSHT.includes(q.type);
const qShareOk=q=>qShareable(q)&&qAvail(q)&&S.lvl>=(q.lv||1)-3;
function mpPtyInit(){if(typeof W3==='undefined'||!W3.mp||!W3.mp.pt){setTimeout(mpPtyInit,500);return}
 const bp=$('#bppl'),pan=$('#pplp'),lst=$('#ppll'),foot=$('#pplf'),ptf=$('#ptf'),ask=$('#mpask'),askT=$('#mpaskt'),ay=$('#mpay'),an=$('#mpan'),log=$('#chatlog');if(!bp||!pan||!ptf||!ask)return;
 const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const invd=new Map();let pJ='',fJ='';
 const drawP=()=>{const L=W3.mp.ppl(),pt=W3.mp.pt(),ci=W3.mp.canInv(),now=Date.now();const j=JSON.stringify([L,pt,ci,[...invd.keys()]]);if(j===pJ)return;pJ=j;
  lst.innerHTML=L.length?L.map(p=>{const iv=invd.has(p.id)&&now-invd.get(p.id)<30000;let act='';
    if(p.inP)act=pt&&pt.lead?`<button data-k="${esc(p.id)}">Remove</button>`:'';else if(p.busy)act='<small>in a party</small>';else if(ci)act=iv?'<button disabled>Invited</button>':`<button data-i="${esc(p.id)}">Invite</button>`;
    return `<div class="ppr"><span><b${p.inP?' class="pg"':''}>${esc(p.n)}</b> · ${p.lv|0}${p.lead?' <em>leader</em>':''}<small>${p.here?(p.d|0)+' m away':esc(p.pl)}</small></span>${act}</div>`}).join('')
   :'<div class="mini">No one else is here yet. To ask friends in: menu, Play together, Invite friends.</div>';
  foot.innerHTML=pt?'<button id="pplleave">Leave party</button>':'';
  lst.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{if(W3.mp.invite(b.dataset.i))invd.set(b.dataset.i,Date.now());pJ='';drawP()});
  lst.querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{W3.mp.kick(b.dataset.k);pJ='';drawP()});
  const lv=$('#pplleave');if(lv)lv.onclick=()=>{W3.mp.leave();pJ='';drawP()}};
 const drawF=()=>{const pt=W3.mp.pt(),j=JSON.stringify(pt);if(j!==fJ){fJ=j;
   ptf.innerHTML=pt?pt.m.map(m=>`<div class="pm${m.here&&m.d<120?'':' far'}"><em>${esc(m.n)}</em> · ${m.lv|0}${m.lead?' <s>leader</s>':''}${m.here&&m.d<120?'':`<small>${m.here?(m.d|0)+' m away':esc(m.pl)}</small>`}<i><b style="width:${m.hq==null?0:Math.max(0,Math.min(100,m.hq|0))}%"></b></i></div>`).join(''):''}};
 const Q=[];let cur=null,curT=0;
 const showNext=()=>{if(cur||!Q.length)return;cur=Q.shift();curT=Date.now();
  if(cur.k==='inv'){askT.textContent=cur.n+' invites you to a party.';ay.textContent='Join'}
  else if(cur.k==='sk'){const D=SKBY[cur.i];askT.textContent=cur.n+' is starting a skirmish: '+D.n+' ('+SKKIND[D.type].n+'). Join them?';ay.textContent='Join'}
  else{const q=QUESTS[cur.qid];askT.textContent=cur.n+' shares a quest: '+q.n+' (level '+q.lv+'). Take it up?';ay.textContent='Take it up'}
  ask.classList.remove('hid')};
 const done=yes=>{if(!cur)return;const c=cur;cur=null;ask.classList.add('hid');
  if(c.k==='inv')W3.mp.answer(c.id,yes);else if(c.k==='sk'){if(yes)skJoin(c.i,c.id)}else if(yes){const q=QUESTS[c.qid];if(q&&qShareOk(q)){qStart(q);render();save()}}
  pJ='';setTimeout(showNext,300)};
 ay.onclick=()=>done(true);an.onclick=()=>done(false);
 W3.mp.onAsk(o=>{if(o.k==='q'){const q=QUESTS[o.qid];if(!q||!qShareOk(q))return}if(o.k==='sk'){const D=SKBY[o.i];if(!D||(S.lvl||1)<D.lv)return}if(Q.some(x=>x.k===o.k&&x.id===o.id&&x.qid===o.qid))return;Q.push(o);if(Q.length>4)Q.shift();showNext()});
 bp.onclick=()=>{if(pan.classList.contains('hid')){pJ='';drawP();pan.classList.remove('hid')}else pan.classList.add('hid')};
 $('#pplx').onclick=()=>pan.classList.add('hid');
 setInterval(()=>{const on=W3.mp.online();bp.classList.toggle('hid',!on);if(!on)pan.classList.add('hid');if(!pan.classList.contains('hid'))drawP();drawF();
  if(cur&&Date.now()-curT>30000)done(false)},500)}
mobInit();mpUiInit();mpPtyInit();
const PDSEC={},PDOPEN={};let PDSEL=null;const PDRC=['#8a7a5a','#5f9a4e','#3f7cc0','#9a62c8','#d8901e'];
function drawChar(){
 const el=$('#v-char'),K=CALL[S.call],A=ANC[S.anc],x=k=>attrP(k)-5,P=v=>(v>=0?'+':'−')+Math.abs(Math.round(v*10)/10)+'%',W={},LB=Math.floor((S.lvl-1)/2);
 const rng=(a,b,m)=>Math.round(a*m*10)+'–'+Math.round(b*m*10);
 /* where each slot sits: jewellery down the left, what is worn down the right, what is held below, top to bottom as on the body */
 const SL={ear1:['ear','Earring',S.eq&&S.eq.ear1],neck:['neck','Necklace',S.eq&&S.eq.neck],ring1:['ring','Ring',S.eq&&S.eq.ring1],heir:['heir','Heirloom',S.eq&&S.eq.heir],
  ear2:['ear','Earring',S.eq&&S.eq.ear2],ring2:['ring','Ring',S.eq&&S.eq.ring2],...Object.fromEntries(WSL.map(([k,n])=>[k,['w'+k,n,S.eq&&S.eq[k]]])),
  wpn:['wpn',DUAL(S.call)?'Main hand':'Weapon',S.eq&&S.eq.wpn],off:['off','Off hand',offId()],rng:['rng',S.call==='warden'?'Javelins':'Bow',S.eq&&S.eq.rng],cls:['cls','Master key',S.eq&&S.eq.cls],book:['book','Carried',has('book')?'book':null]};
 const slot=k=>{const[ic,l,id]=SL[k],I=id&&IT(id);return `<div class="pds${I?'':' e'}${PDSEL===k?' sel':''}" data-ps="${k}" title="${l}${I?': '+I.n:''}" style="${I?'border-color:'+(I.quest?'#c8a030':PDRC[I.rar||0]):''}">${I?iico(id,I):pdsv(ic)}</div>`};
 W.b=meleeB();W.n=(EQ('wpn')||{n:'bare hands'}).n;
 const mel=ST.meleeMul*(S.call==='ranger'?1.1:1),rg=S.call==='ranger',ms=S.call==='minstrel',rmul=rg?ST.rangedMul:ST.spellMul,armR=armRed(),taken=(1-armR)*(1-ST.dmgRed),RB=rangedB(),arV=wornAr()+((EQ('off')||{}).ar||0);
 let h=`<div class="pdh"><div class="pdw" id="pdw"><div class="pdhd"><div class="pdlv"><small>LEVEL</small><b>${S.lvl}</b></div><div class="pdnm"><h3>${S.name}</h3>${sxTtlLine()}<div>${A.n} · ${K.n}${curPath()?' · '+curPath().n:''}</div><div class="xpbar"><i style="width:${S.lvl>=LVMAX?100:clamp(S.xp/xpNeed()*100,0,100)}%"></i><span>${S.lvl>=LVMAX?'Highest level':S.xp+' / '+xpNeed()+' xp'}</span></div></div></div>`;
 h+=`<div class="pdbd"><div class="pdcol">${['head','sh','back','chest'].map(slot).join('')}</div><div class="pdm" id="chm"><button class="rot l" data-rot="-1" aria-label="Turn left"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7H4V2"/><path d="M4.6 7A8.5 8.5 0 1 1 3.6 13"/></svg></button><button class="rot r" data-rot="1" aria-label="Turn right"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 7h5V2"/><path d="M19.4 7A8.5 8.5 0 1 0 20.4 13"/></svg></button>${window.LRW?LRW.chip():''}</div><div class="pdcol">${['hands','belt','legs','feet'].map(slot).join('')}</div></div>`;
 h+=`<div class="pdwp">${['wpn','off'].concat(S.call==='ranger'||S.call==='warden'?['rng']:[],S.call==='burglar'?['cls']:[],has('book')?['book']:[]).map(slot).join('')}</div><div class="pdwp pdjw">${['ear1','ear2','neck','ring1','ring2','heir'].map(slot).join('')}</div>`;
 const popH=k=>{const[,l,id]=SL[k],I=id&&IT(id);return `<div class="pdpop">${I?`<div class="slot" style="color:${I.quest?'#ffd24a':RARC[I.rar||0]||'#d8901e'}">${iico(id,I)}</div>`:''}<div><span class="mini">${l}</span><b style="color:${I&&I.rar>=1?RARD[I.rar]:'inherit'}">${I?I.n:'Nothing here'}</b><small>${I?(I.quest?'+2 Will':itemStat(I)):'Find or buy one, then wear it from your Pack.'}</small><button class="use" data-go="pack">${I?'Change in Pack':'Open Pack'}</button></div><button class="x" data-px="1" aria-label="Close">×</button></div>`};
 if(PDSEL&&SL[PDSEL])h+=popH(PDSEL);
 h+=`</div>`;
 /* stats: just names and numbers; tap a name to read what it does */
 const row=(l,v,d)=>`<div class="st${PDOPEN[l]?' open':''}" data-l="${l}"><span>${l}</span><b>${v}</b>${d?`<small>${d}</small>`:''}</div>`;
 const sec=(k,t,body)=>`<div class="pdsec${PDSEC[k]?' shut':''}" data-sec="${k}"><h4><i>${PDSEC[k]?'+':'−'}</i>${t}</h4>${body}</div>`;
 h+=`<div class="card pdst"><div class="tip">Tap a name to see what it does.</div>${S.sp?`<button class="use pts" data-go="skills">${S.sp} skill point${S.sp===1?'':'s'} to spend</button>`:''}`;
 h+=sec('basic','Basic stats',
  row('Health',Math.round(S.hp*10)+' / '+Math.round(S.hpMax*10),`${A.n} and ${K.n} ${S.hpBase*10} · levels +${30*(S.lvl-1)} · Vitality ${x('vit')>=0?'+':'−'}${Math.round(Math.abs(20*x('vit')))}${S.banner?' · banner +'+Math.round(PCTR((EQ('off')||{}).hp||0)*10)/10+'%':''}${(S.hpBuff||1)>1?' · Strength of Kings +'+Math.round((S.hpBuff-1)*100)+'%':''}`)+
  row('Power',pwMax(),`80 + 20 per level${Math.round(10*x('wil'))?' · Will '+(x('wil')>=0?'+':'−')+Math.abs(Math.round(10*x('wil'))):''}. Skills cost 15–35.`)+
  row('Armour',arV,`Turns aside ${Math.round(armR*100)}% of each blow. From the pieces you wear${S.shield?' and your shield':''}, measured against your level: pieces of your own level keep it steady.`));
 h+=sxCharSec(sec,row);h+=sec('attr','Attributes',`<div class="tip">Measured against your level: gear and virtues of your own level always count the same; older gear counts for less as you rise.</div>`+
  row('Might',attrE('mig'),`Melee damage ${P(5*x('mig'))} · damage taken ${P(-1.5*Math.max(0,x('mig')))}${aSrc('mig')}`)+
  row('Agility',attrE('agi'),`${DUAL(S.call)&&S.call!=='champion'?'Melee and ranged':'Ranged'} damage ${P(5*x('agi'))} · critical chance ${P(1.5*x('agi'))}${aSrc('agi')}`)+
  row('Will',attrE('wil')+'',`Spell and song damage ${P(5*x('wil'))} · Power ${x('wil')>=0?'+':'−'}${Math.round(Math.abs(10*x('wil')))}${aSrc('wil')}`)+
  row('Vitality',attrE('vit'),`Health ${x('vit')>=0?'+':'−'}${Math.round(Math.abs(20*x('vit')))} · ${Math.round(ST.hpRegen*10)} Health a second in combat, once not hurt for 5 s${aSrc('vit')}`)+
  row('Virtues',(S.vt?S.vt.slot.length:0)+' of 5 worn','Worn virtues add to your attributes, to Health and Power regained in combat, and to block and parry. Choose them on the Virtues page.'));
 h+=sec('off','Offence',
  (S.call==='runekeeper'?'':row('Automatic attack',rng(2+W.b+LB,4+W.b+LB,mel*DK.basic),`${W.n[0].toUpperCase()+W.n.slice(1)}. Made by itself about every 0.6 s while you stand still with an enemy in reach; every third blow hits ×1.3. Melee ×${mel.toFixed(2)} from Might${rg?' and two blades':''}.`))+
  (rg||ms||S.call==='runekeeper'?row(rg?'Automatic bow shot':ms?'Automatic lute note':S.path==='flame'?'Automatic fire-bolt':'Automatic lightning-bolt',rng(2+LB+(rg?1:0)+RB,4+LB+(rg?1:0)+RB,rmul*DK.basic*(S.call!=='runekeeper'?1:S.path==='flame'?1:1.25)),`Made by itself about once a second at an enemy ${S.call==='runekeeper'?'up to 35':'3.6–35'} m away${S.path==='flame'?', and sets it burning a little':''}. ×${rmul.toFixed(2)} from ${rg?'Agility':'Will'}.`):'')+
  (S.call==='burglar'?row('Automatic thrown '+thrN(),rng(1.6+LB+meleeB()*.6,3.6+LB+meleeB()*.6,ST.meleeMul*DK.basic),`Thrown by itself at an enemy 3.6–35 m away when none is in reach of your blades. ×${ST.meleeMul.toFixed(2)} from Agility.`):'')+
  row('Critical chance',Math.round(ST.crit*100)+'%',`Critical hits deal ×1.6. 3%${Math.round(15*x('agi'))?' · Agility '+P(1.5*x('agi')):''}${S.anc==='elf'?' · Elf +5%':''}.`)+
  row('Melee skills','×'+ST.meleeMul.toFixed(2),'From Might. Every skill is also +15% per rank.')+row('Ranged skills','×'+ST.rangedMul.toFixed(2),'From Agility. Every skill is also +15% per rank.')+row('Spells and songs','×'+ST.spellMul.toFixed(2),'From Will. Every skill is also +15% per rank.'));
 h+=sec('def','Defence',
  row('Damage taken',Math.round(taken*100)+'%',`Armour turns ${Math.round(armR*100)}% · Might turns ${Math.round(Math.max(0,1.5*x('mig'))*10)/10}%${S.anc==='dwarf'?' · Dwarf 10%':''}.`)+
  row('Parry',Math.round(ST.parry*100)+'%',`Chance to turn aside a blow completely, with no damage. 5%${Math.round(5*x('agi'))?' · Agility '+P(.5*x('agi')):''} (up to 15% before virtues)${VSUM&&VSUM.par?', and '+vFmt('par',VSUM.par)+' from virtues':''}. Cannot parry arrows.`)+
  row('Block',S.shield?Math.round(ST.block*100)+'%':'—',S.shield?`Chance to catch a blow or an arrow on your shield, with no damage. 10%${Math.round(5*x('mig'))?' · Might '+P(.5*x('mig')):''} (up to 20%)${(EQ('off')||{}).bl?' · shield +'+Math.round(PCTR(EQ('off').bl)*10)/10+'%':''}${VSUM&&VSUM.blk?', and '+vFmt('blk',VSUM.blk)+' from virtues':''}.`:'Needs a shield.'));
 h+=sec('rec','Recovery',
  row('Health regained',Math.round(ST.hpRegen*10)+'/s',`In combat, once you have not been hurt for 5 seconds. Out of combat 4% every 2 seconds. Raised by Vitality and level${VSUM&&VSUM.hpr?', and '+vFmt('hpr',VSUM.hpr)+' by virtues':''}.`)+
  row('Power regained',(Math.round(ST.pwRegenC*10)/10)+'/s',`In combat. Out of combat ${ST.pwRegenO}/s. Raised by Will and level${VSUM&&VSUM.pwr?', and '+vFmt('pwr',VSUM.pwr)+' by virtues':''}.`));
 h+=`</div>`;
 h+=`<div class="pdnv">${pnav.filter(x=>x[0]!=='ward'||window.LRW).map(([k,n])=>`<button data-go="${k}"${k==='ward'?' data-n="'+(LRW.news()||'')+'"':''}${k==='skills'?' id="pdsk" data-n="'+((S.sp||0)||'')+'"':''}><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${PNI[k]}</svg></i>${n}</button>`).join('')}</div></div>`;
 const sc0=el.querySelector('.pdst')?el.querySelector('.pdst').scrollTop:0;el.innerHTML=h;W3.charOn($('#chm'));if(sc0)el.querySelector('.pdst').scrollTop=sc0;
 const go=b=>b.onclick=()=>{PDSEL=null;openBook(b.dataset.go)};el.querySelectorAll('[data-go]').forEach(go);
 const pop=k=>{PDSEL=k;const w=$('#pdw'),o=w.querySelector('.pdpop');if(o)o.remove();el.querySelectorAll('[data-ps]').forEach(x=>x.classList.toggle('sel',x.dataset.ps===k));if(!k)return;w.insertAdjacentHTML('beforeend',popH(k));const n=w.querySelector('.pdpop');n.querySelectorAll('[data-go]').forEach(go);n.querySelector('[data-px]').onclick=()=>pop(null)};
 el.querySelectorAll('[data-ps]').forEach(b=>b.onclick=()=>{PDSEL=null;openSlot(b.dataset.ps)});
 el.querySelectorAll('[data-rot]').forEach(b=>b.onclick=e=>{e.stopPropagation();W3.charRot&&W3.charRot(+b.dataset.rot*.785)});
 el.querySelectorAll('.pdst .st').forEach(r=>r.onclick=()=>{if(!r.querySelector('small:not(.mini)'))return;r.classList.toggle('open');PDOPEN[r.dataset.l]=r.classList.contains('open');if(r.classList.contains('open'))r.scrollIntoView({block:'nearest',behavior:'smooth'})});
 el.querySelectorAll('.pdsec h4').forEach(t=>t.onclick=()=>{const k=t.parentNode.dataset.sec;PDSEC[k]=!PDSEC[k];t.parentNode.classList.toggle('shut',!!PDSEC[k]);t.firstChild.textContent=PDSEC[k]?'+':'−'})}

function quickLabel(){const b=$('#bqk'),id=S.quick&&has(S.quick)?S.quick:null,k=id?id+'|'+S.inv[id]:'';if(b._k===k)return;b._k=k;b.innerHTML=id?iico(id,IT(id))+`<b>${S.inv[id]}</b>`:icon('flask');b.style.opacity=id?1:.4}
/* ---------- RACES, CLASSES, ATTRIBUTES AND CLASS SKILLS ---------- */
const ATTR={mig:['Might','Melee damage, and less damage taken'],agi:['Agility','Ranged damage and critical hits'],wil:['Will','Spell damage and maximum Power'],vit:['Vitality','Health, and Health regained in combat']};
const AMOD={man:{mig:1,vit:1,wil:1},elf:{agi:2,wil:1},dwarf:{vit:2,mig:1},hobbit:{agi:2,vit:1},captain:{mig:2,wil:1},ranger:{agi:3},guardian:{mig:1,vit:2},loremaster:{wil:3},minstrel:{wil:2,agi:1},burglar:{agi:3},warden:{mig:1,vit:2},runekeeper:{wil:2,vit:1},champion:{mig:3}};
/* combat pacing: everyone hits softer so fights last longer and skills matter; plain blows are cut most */
const DK={basic:.3,skill:.75,ally:.65,foe:.36};/* v10.26: fights halved, foes' blows .27 → .36 so a fight still costs some Health *//* v10.25: plain blows .55 → .3 so skills carry the fight; fights run ~8× longer, so foes' blows .56 → .27 to keep the Health lost per fight sensible */
const D_=(b,pl,m,mul)=>(b+pl*(S.lvl-1))*m*mul*DK.skill,V10=x=>Math.round(x*10);
const CSK={
 captain:[
  {id:'herald',n:'Call to Arms',ic:'banner',cost:30,cd:5,t:'Summon',d:(r,m)=>`Summon a Herald of your house to fight at your side (${V10((12+3*(S.lvl-1))*m)} Health, strikes for ${V10((1.4+.35*(S.lvl-1))*m*ST.meleeMul*DK.ally)}). Cast again to heal your Herald fully.`},
  {id:'shout',n:'Battle Shout',ic:'shout',cost:20,cd:3,t:'Melee',d:(r,m)=>`A war-cry that strikes every foe within 6 m for ${V10(D_(4,.7,m,ST.meleeMul))} and staggers the lesser ones.`},
  {id:'rally',n:'Strength of Kings',ic:'heart',cost:25,cd:5,t:'Buff',d:r=>`For 20 s your Health is raised by ${20+5*(r-1)}% and you are healed by as much. Your companion is healed too.`},
  {id:'valiant',lv:3,n:'Valiant Strike',ic:'sword',cost:15,cd:3,t:'Melee',d:(r,m)=>`A strike at your target for ${V10(D_(4,.7,m,ST.meleeMul))}; you are healed for a third of the blow.`},
  {id:'mark',lv:6,n:'Noble Mark',ic:'eye',cost:15,cd:9,t:'Debuff',d:r=>`Mark your target for 10 s: it takes ${25+5*(r-1)}% more damage from you and your companions.`},
  {id:'devast',lv:10,n:'Devastating Blow',ic:'axe',cost:30,cd:7,t:'Melee',d:(r,m)=>`A crushing blow at your target for ${V10(D_(7.5,1.15,m,ST.meleeMul))} that hurls it back and stuns it for 1 s.`}],
 ranger:[
  {id:'split',n:'Split Shot',ic:'arrows',cost:20,cd:3,t:'Ranged',d:(r,m)=>`Loose ${3+(r>=3)+(r>=5)} arrows at once, one at each of the nearest foes within 35 m, for ${V10(D_(3,.5,m,ST.rangedMul))} each.`},
  {id:'poison',n:'Poison Arrow',ic:'vial',cost:15,cd:2.5,t:'Ranged',d:(r,m)=>`An arrow that hits for ${V10(D_(1.5,.3,m,ST.rangedMul))}, then poisons for ${V10(D_(1,.22,m,ST.rangedMul))} each second for 6 s.`},
  {id:'trap',n:'Set Trap',ic:'trap',cost:20,cd:4,t:'Ranged',d:(r,m)=>`Hide a snare at your feet (up to 3 at once). The first foe to step on it is held fast for 3.5 s and takes ${V10(D_(5,.8,m,ST.rangedMul))}.`},
  {id:'swift',lv:3,n:'Swift Bow',ic:'bow',cost:10,cd:2,t:'Ranged',d:(r,m)=>`A quick, aimed arrow at your target for ${V10(D_(3.5,.6,m,ST.rangedMul))}.`},
  {id:'barrage',lv:6,n:'Rain of Arrows',ic:'rain',cost:30,cd:6,t:'Area',d:(r,m)=>`Three volleys fall around your target; each hits every foe within 4 m for ${V10(D_(1.5,.25,m,ST.rangedMul))}.`},
  {id:'flight',lv:10,n:'Desperate Flight',ic:'wing',cost:20,cd:8,t:'Escape',d:r=>`Leap back out of harm's way, untouchable for a moment; foes within 5 m are slowed for ${(3+.4*(r-1)).toFixed(1)} s.`}],
 guardian:[
  {id:'bash',n:'Shield Bash',ic:'shield',cost:15,cd:3,t:'Melee',d:(r,m)=>`Slam the foe before you for ${V10(D_(3,.5,m,ST.meleeMul))} and stun it for ${(1.5+.25*(r-1)).toFixed(1)} s (half as long on great beasts).`},
  {id:'taunt',n:'Challenge',ic:'horn',cost:20,cd:5,t:'Buff',d:r=>`Bang your shield and roar: every foe within 12 m turns on you for 6 s, and your blows deal ${25+5*(r-1)}% more for 8 s.`},
  {id:'sweep',n:'Sweeping Blow',ic:'sweep',cost:25,cd:4,t:'Melee',d:(r,m)=>`A heavy blow that hits every foe in front of you within 4.5 m for ${V10(D_(5,.8,m,ST.meleeMul))} and hurls them back.`},
  {id:'thrust',lv:3,n:'Driving Thrust',ic:'sword',cost:12,cd:2.5,t:'Melee',d:(r,m)=>`A hard thrust at your target for ${V10(D_(4.5,.75,m,ST.meleeMul))}.`},
  {id:'wall',lv:6,n:'Shield Wall',ic:'wall',cost:25,cd:14,t:'Defence',d:r=>`Brace behind your guard: for ${6+(r-1)} s you take half damage.`},
  {id:'breath',lv:10,n:'Catch a Breath',ic:'leaf',cost:25,cd:12,t:'Heal',d:r=>`Steady yourself and recover ${15+3*(r-1)}% of your Health.`}],
 loremaster:[
  {id:'flash',n:'Blinding Light',ic:'sun',cost:25,cd:5,t:'Spell',d:(r,m)=>`A flash of white light stuns every foe within 9 m for ${(2.2+.3*(r-1)).toFixed(1)} s. The dead hate it most: wights also take ${V10(D_(5,.8,m,ST.spellMul))} damage.`},
  {id:'frost',n:'Frost-lore',ic:'flake',cost:20,cd:3,t:'Spell',d:(r,m)=>`A bolt of rime that hits everything within 3 m of its target for ${V10(D_(4,.6,m,ST.spellMul))} and slows them to half speed for 4 s.`},
  {id:'fire',n:'Fire-lore',ic:'flame',cost:25,cd:3,t:'Spell',d:(r,m)=>`A ball of flame that bursts for ${V10(D_(5,.7,m,ST.spellMul))} within 3 m, then burns for ${V10(D_(1,.2,m,ST.spellMul))} each second for 4 s.`},
  {id:'wolf',n:'Wolf-friend',ic:'paw',cost:35,cd:5,t:'Summon',d:(r,m)=>`Call a wolf to your side for good (${V10((9+2.5*(S.lvl-1))*m)} Health, bites for ${V10((1.2+.3*(S.lvl-1))*m*ST.spellMul*DK.ally)}). It follows you everywhere until it falls. Cast again to heal it.`},
  {id:'storm',lv:5,n:'Lightning Storm',ic:'bolt',cost:30,cd:6,t:'Area',d:(r,m)=>`Call lightning down on your target: every foe within 5 m takes ${V10(D_(4.5,.7,m,ST.spellMul))} and lesser foes are stunned for 0.8 s.`},
  {id:'ancient',lv:9,n:'Ancient Craft',ic:'book',cost:10,cd:3,t:'Spell',d:(r,m)=>`A bolt of old lore at your target for ${V10(D_(4,.65,m,ST.spellMul))} that gives you back ${20+3*(r-1)} Power.`}],
 minstrel:[
  {id:'dirge',n:'Dirge of Ruin',ic:'note',cost:15,cd:2.5,t:'Spell',d:(r,m)=>`A mournful air that clings to a foe up to 35 m away, hurting it for ${V10(D_(1.3,.3,m,ST.spellMul))} each second for 6 s.`},
  {id:'heal',n:'Song of Healing',ic:'heart',cost:25,cd:4,t:'Heal',d:r=>`Heal yourself and your companion for ${Math.round((16+3*(r-1))*ST.spellMul)}% of your Health.`},
  {id:'cry',n:'Cry of Valour',ic:'shout',cost:25,cd:4,t:'Spell',d:(r,m)=>`A ringing shout that always lands a critical hit on every foe within 6 m, for ${V10(D_(4.5,.7,m,ST.spellMul)*1.6)}.`},
  {id:'pierce',lv:3,n:'Piercing Cry',ic:'shout',cost:12,cd:2.5,t:'Spell',d:(r,m)=>`A sharp cry at your target for ${V10(D_(4,.65,m,ST.spellMul))} that knocks it off balance.`},
  {id:'chord',lv:6,n:'Chord of Salvation',ic:'lute',cost:35,cd:10,t:'Heal',d:r=>`A great healing chord: you and your companion recover ${Math.round((28+3*(r-1))*ST.spellMul)}% of Health.`},
  {id:'ballad',lv:10,n:'Ballad of Valour',ic:'note',cost:30,cd:16,t:'Buff',d:r=>`For 15 s you deal ${20+4*(r-1)}% more damage and take 10% less.`}]};
const _cskEnd=1;
/* ---------- the skill list: five tiers per class, opened by level and bought with skill points ----------
   Tier I from level 1, II from 5, III from 10, IV from 15, V from 20. Learning costs 1, 1, 2, 2, 3 points; each further rank costs 1.
   Active skills go on the six-slot skill bar; passive skills work all the time. */
const TIERLV=[0,1,5,10,15,20],TIERC=[0,1,1,2,2,3],TIERN=['','I','II','III','IV','V'];
const P5=r=>5*r,PCT=v=>Math.round(v)+'%';
const SKT={captain:{shout:1,valiant:1,herald:1,rally:2,mark:2,devast:3},ranger:{swift:1,split:1,poison:1,trap:2,barrage:2,flight:3},guardian:{bash:1,thrust:1,sweep:1,taunt:2,wall:2,breath:3},
 loremaster:{frost:1,fire:1,flash:1,wolf:2,storm:2,ancient:3},minstrel:{dirge:1,heal:1,pierce:1,cry:2,chord:2,ballad:3}};
for(const c in SKT)for(const s of CSK[c]){s.tier=SKT[c][s.id];delete s.lv}
const NEWSK={
 captain:[
  {id:'rallycry',tier:3,n:'Rallying Cry',ic:'banner',cost:30,cd:18,t:'Heal',d:r=>`Raise the banner: you and your companion recover ${20+3*(r-1)}% of Health and deal 15% more damage for 10 s.`},
  {id:'wound',tier:4,n:'Grievous Wound',ic:'drop',cost:25,cd:6,t:'Melee',d:(r,m)=>`A cut at your target for ${V10(D_(6,.95,m,ST.meleeMul))} that bleeds for ${V10(D_(1.6,.3,m,ST.meleeMul))} each second for 8 s.`},
  {id:'kingsban',tier:5,n:'Banner of the King',ic:'crown',cost:45,cd:40,t:'Area',d:(r,m)=>`Plant the king's banner for 12 s: every foe within 8 m takes ${V10(D_(1.8,.32,m,ST.meleeMul))} each second, and you take ${30+3*(r-1)}% less damage.`},
  {id:'drill',tier:1,pas:1,n:'Martial Drill',ic:'sword',d:r=>`Melee blows and skills deal ${P5(r)}% more.`,fx:(r,X)=>{X.meleeMul*=1+.05*r}},
  {id:'valour',tier:2,pas:1,n:'Valour',ic:'heart',d:r=>`Your greatest Health is raised by ${4*r}%.`,fx:(r,X)=>{X.hpMul*=1+.04*r}},
  {id:'bearing',tier:3,pas:1,n:'Kingly Bearing',ic:'shield',d:r=>`You take ${3*r}% less damage.`,fx:(r,X)=>{X.dmgRed+=.03*r}},
  {id:'command',tier:4,pas:1,n:'Words of Command',ic:'horn',d:r=>`Your Herald strikes ${15*r}% harder, and your skills recover ${4*r}% faster.`,fx:(r,X)=>{X.allyMul*=1+.15*r;X.cdMul*=1-.04*r}},
  {id:'heir',tier:5,pas:1,n:'Heir of Kings',ic:'crown',d:r=>`Critical chance +${3*r}% and melee damage +${4*r}%.`,fx:(r,X)=>{X.crit+=.03*r;X.meleeMul*=1+.04*r}}],
 ranger:[
  {id:'barbed',tier:3,n:'Barbed Arrow',ic:'drop',cost:20,cd:5,t:'Ranged',d:(r,m)=>`An arrow at your target for ${V10(D_(4,.65,m,ST.rangedMul))} that bleeds for ${V10(D_(1.4,.28,m,ST.rangedMul))} each second for 8 s.`},
  {id:'merciful',tier:4,n:'Merciful Shot',ic:'target',cost:25,cd:6,t:'Ranged',d:(r,m)=>`A careful shot at your target for ${V10(D_(6,1,m,ST.rangedMul))}; twice as much if it is below a third of its Health.`},
  {id:'heartsk',tier:5,n:'Heart-seeker',ic:'bow',cost:40,cd:20,t:'Ranged',d:(r,m)=>`Draw long and loose: a single arrow for ${V10(D_(14,2.2,m,ST.rangedMul))} that always lands a critical hit and stuns for 1.5 s.`},
  {id:'keen',tier:1,pas:1,n:'Keen Eye',ic:'eye',d:r=>`Arrows deal ${P5(r)}% more.`,fx:(r,X)=>{X.rangedMul*=1+.05*r}},
  {id:'fleet',tier:2,pas:1,n:'Fleet-foot',ic:'wing',d:r=>`You run ${4*r}% faster.`,fx:(r,X)=>{X.runMul*=1+.04*r}},
  {id:'deadly',tier:3,pas:1,n:'Deadly Aim',ic:'target',d:r=>`Critical chance +${3*r}%.`,fx:(r,X)=>{X.crit+=.03*r}},
  {id:'woodcraft',tier:4,pas:1,n:'Woodcraft',ic:'leaf',d:r=>`Your skills recover ${5*r}% faster.`,fx:(r,X)=>{X.cdMul*=1-.05*r}},
  {id:'marcher',tier:5,pas:1,n:'Master Archer',ic:'arrows',d:r=>`Arrows deal ${6*r}% more and Power returns ${6*r}% faster.`,fx:(r,X)=>{X.rangedMul*=1+.06*r;X.pwRegenC*=1+.06*r}}],
 guardian:[
  {id:'overpower',tier:3,n:'Overpower',ic:'axe',cost:25,cd:8,t:'Melee',d:(r,m)=>`A crushing blow at every foe in front of you within 4 m for ${V10(D_(5.5,.85,m,ST.meleeMul))}; for 8 s they hit ${25+3*(r-1)}% softer.`},
  {id:'smash',tier:4,n:'Shield Smash',ic:'shield',cost:30,cd:12,t:'Area',d:(r,m)=>`Drive your shield into the ground: every foe within 5 m takes ${V10(D_(4.5,.75,m,ST.meleeMul))} and is stunned for ${(1.2+.15*(r-1)).toFixed(1)} s.`},
  {id:'unbreak',tier:5,n:'Unbreakable',ic:'wall',cost:35,cd:45,t:'Defence',d:r=>`For 10 s you take ${70+2*(r-1)}% less damage, and you recover 20% of your Health at once.`},
  {id:'shieldtr',tier:1,pas:1,n:'Shield Training',ic:'shield',d:r=>`Block chance +${3*r}% and parry chance +${r}%.`,fx:(r,X)=>{X.block+=.03*r;X.parry+=.01*r}},
  {id:'tough',tier:2,pas:1,n:'Toughness',ic:'heart',d:r=>`Your greatest Health is raised by ${5*r}%.`,fx:(r,X)=>{X.hpMul*=1+.05*r}},
  {id:'heavy',tier:3,pas:1,n:'Heavy Strikes',ic:'sword',d:r=>`Melee blows and skills deal ${P5(r)}% more.`,fx:(r,X)=>{X.meleeMul*=1+.05*r}},
  {id:'steadfast',tier:4,pas:1,n:'Steadfast',ic:'wall',d:r=>`You take ${4*r}% less damage.`,fx:(r,X)=>{X.dmgRed+=.04*r}},
  {id:'bulwark',tier:5,pas:1,n:'Bulwark of the West',ic:'crown',d:r=>`Health returns ${40*r}% faster in a fight, and you take ${2*r}% less damage.`,fx:(r,X)=>{X.hpRegen*=1+.4*r;X.dmgRed+=.02*r}}],
 loremaster:[
  {id:'embers',tier:3,n:'Burning Embers',ic:'flame',cost:25,cd:8,t:'Area',d:(r,m)=>`Scatter embers around your target: every foe within 5 m burns for ${V10(D_(1.5,.3,m,ST.spellMul))} each second for 8 s.`},
  {id:'herbs',tier:4,n:'Herb-lore',ic:'leaf',cost:30,cd:20,t:'Heal',d:r=>`Bind your wounds with athelas: you and your wolf recover ${25+3*(r-1)}% of Health.`},
  {id:'wrath',tier:5,n:'Wrath of the Storm',ic:'bolt',cost:50,cd:35,t:'Area',d:(r,m)=>`Bring the storm down around you: every foe within 9 m takes ${V10(D_(9,1.4,m,ST.spellMul))} and is stunned for 1.5 s.`},
  {id:'lore',tier:1,pas:1,n:'Lore of Ages',ic:'book',d:r=>`Spells deal ${P5(r)}% more.`,fx:(r,X)=>{X.spellMul*=1+.05*r}},
  {id:'beast',tier:2,pas:1,n:'Beast-lore',ic:'paw',d:r=>`Your wolf bites ${15*r}% harder.`,fx:(r,X)=>{X.allyMul*=1+.15*r}},
  {id:'wells',tier:3,pas:1,n:'Deep Wells',ic:'star',d:r=>`Greatest Power +${8*r}% and Power returns ${8*r}% faster.`,fx:(r,X)=>{X.pwMul*=1+.08*r;X.pwRegenC*=1+.08*r}},
  {id:'sage',tier:4,pas:1,n:"Sage's Calm",ic:'sun',d:r=>`Your skills recover ${5*r}% faster.`,fx:(r,X)=>{X.cdMul*=1-.05*r}},
  {id:'keeper',tier:5,pas:1,n:'Keeper of Lore',ic:'crown',d:r=>`Spells deal ${6*r}% more; critical chance +${2*r}%.`,fx:(r,X)=>{X.spellMul*=1+.06*r;X.crit+=.02*r}}],
 minstrel:[
  {id:'anthem',tier:3,n:'Anthem of War',ic:'banner',cost:30,cd:24,t:'Buff',d:r=>`For 12 s you and your companion deal ${15+3*(r-1)}% more damage, and your critical chance rises by 10%.`},
  {id:'coda',tier:4,n:'Coda of Fury',ic:'shout',cost:25,cd:9,t:'Spell',d:(r,m)=>`A furious closing phrase at every foe in front of you within 7 m for ${V10(D_(5.5,.85,m,ST.spellMul))}, knocking them back.`},
  {id:'chorus',tier:5,n:'Chorus of Kings',ic:'crown',cost:50,cd:40,t:'Area',d:(r,m)=>`A great chorus: every foe within 10 m takes ${V10(D_(8,1.3,m,ST.spellMul))}, and you and your companion recover 20% of Health.`},
  {id:'voice',tier:1,pas:1,n:'Trained Voice',ic:'note',d:r=>`Songs and cries deal ${P5(r)}% more.`,fx:(r,X)=>{X.spellMul*=1+.05*r}},
  {id:'healer',tier:2,pas:1,n:"Healer's Touch",ic:'heart',d:r=>`Your healing songs and healing items heal ${10*r}% more.`,fx:(r,X)=>{X.healMul*=1+.1*r}},
  {id:'rhythm',tier:3,pas:1,n:'Rhythm',ic:'lute',d:r=>`Power returns ${10*r}% faster.`,fx:(r,X)=>{X.pwRegenC*=1+.1*r}},
  {id:'steadyh',tier:4,pas:1,n:'Steady Hands',ic:'shield',d:r=>`You take ${3*r}% less damage.`,fx:(r,X)=>{X.dmgRed+=.03*r}},
  {id:'mmaster',tier:5,pas:1,n:'Master Minstrel',ic:'crown',d:r=>`Songs deal ${6*r}% more and heal ${6*r}% more.`,fx:(r,X)=>{X.spellMul*=1+.06*r;X.healMul*=1+.06*r}}]};
for(const c in NEWSK)CSK[c].push(...NEWSK[c]);
/* ---------- skill paths: two paths per class, ten skills each, opened by level ----------
   Every level gives 1 skill point (2 at level 1). Learning a skill costs 1; each further rank costs 1 (actives to rank 5, passives to rank 3). */
const thrH=()=>typeof S!=='undefined'&&S&&(S.anc==='dwarf'||S.anc==='man'),thrN=()=>thrH()?'hatchet':'knife';
const NEWSK2={
 /* ranger: blades and the camp */
 twin:{n:'Twin Strike',ic:'sword',cost:10,cd:3,t:'Melee',d:(r,m)=>`Cut with both blades, one after the other, for ${V10(D_(2.6,.42,m,ST.meleeMul))} each.`},
 lowcut:{n:'Hamstring',ic:'sword',cost:14,cd:7,t:'Melee',d:(r,m)=>`A low cut at your target for ${V10(D_(4,.65,m,ST.meleeMul))} that slows it for ${(5+.5*(r-1)).toFixed(1)} s.`},
 bladewhirl:{n:'Whirling Blades',ic:'sweep',cost:26,cd:10,t:'Area',d:(r,m)=>`Spin with both blades out: every foe within 4.5 m is cut twice for ${V10(D_(3.2,.5,m,ST.meleeMul))}.`},
 camp:{n:'Make Camp',ic:'flame',cost:0,cd:600,t:'Camp',max:1,d:()=>`Lay and light a campfire that burns for 10 minutes. Rest by it to sleep until dawn, midday, dusk or midnight, waking whole and rested. It cannot be made while foes are upon you.`},
 /* burglar */
 throwk:{n:'Throwing Knife',ic:'dagger',cost:10,cd:2.5,t:'Ranged',d:(r,m)=>`Throw a ${thrN()} at a foe within 35 m for ${V10(D_(3.2,.55,m,ST.meleeMul))}.`},
 poisonbl:{n:'Poisoned Blade',ic:'vial',cost:12,cd:4,t:'Melee',d:(r,m)=>`A cut with a poisoned edge for ${V10(D_(3,.5,m,ST.meleeMul))}, then poison for ${V10(D_(1.1,.24,m,ST.meleeMul)*(ST.poiMul||1))} each second for 6 s.`},
 sneak:{n:'Sneak Attack',ic:'dagger',cost:15,cd:6,t:'Melee',stealth:1,d:(r,m)=>`<b>From hiding only.</b> A blade in the back for ${V10(D_(8,1.3,m,ST.meleeMul)*(ST.stlMul||1)*1.6)}, always a critical hit. It gives you away: you cannot hide again until the fight is over.`},
 flurry:{n:'Flurry',ic:'sword',cost:18,cd:5,t:'Melee',d:(r,m)=>`Four quick cuts with both blades for ${V10(D_(1.5,.26,m,ST.meleeMul))} each.`},
 envenom:{n:'Envenom',ic:'vial',cost:20,cd:24,t:'Buff',keep:1,d:(r,m)=>`Coat your blades: for 12 s every blow and every thrown ${thrN()} also poisons for ${V10(D_(.8,.18,m,ST.meleeMul)*(ST.poiMul||1))} each second for 5 s. It does not break your hiding.`},
 shadowed:{pas:1,n:'Shadow-walker',ic:'eye',d:r=>`Blows struck from hiding deal ${10*r}% more.`,fx:(r,X)=>{X.stlMul=1+.1*r}},
 garrotte:{n:'Garrotte',ic:'trap',cost:20,cd:14,t:'Melee',stealth:1,d:(r,m)=>`<b>From hiding only.</b> Take your target by the throat: ${V10(D_(4,.7,m,ST.meleeMul)*(ST.stlMul||1))}, it is helpless for ${(3+.3*(r-1)).toFixed(1)} s and bleeds for ${V10(D_(1.5,.3,m,ST.meleeMul))} each second for 6 s. It gives you away.`},
 smoke:{n:'Smoke Bomb',ic:'star',cost:25,cd:30,t:'Trick',keep:1,d:r=>`Burst a smoke-pot at your feet: foes within 7 m are blinded for ${(2+.25*(r-1)).toFixed(1)} s and you vanish into hiding for 6 s, even in the thick of a fight, free to use a skill from hiding again.`},
 venom:{pas:1,n:'Deadly Venoms',ic:'vial',d:r=>`Your poisons bite ${15*r}% harder.`,fx:(r,X)=>{X.poiMul=1+.15*r}},
 shadowstrike:{n:'Shadow-strike',ic:'crown',cost:35,cd:30,t:'Melee',stealth:1,d:(r,m)=>`<b>From hiding only.</b> One perfect blow for ${V10(D_(13,2.1,m,ST.meleeMul)*(ST.stlMul||1)*1.6)}, always a critical hit, stunning for 2 s. If it kills, you may hide again once the fight is over as though never seen.`},
 riddle:{n:'Riddle',ic:'note',cost:15,cd:12,t:'Trick',d:r=>`Baffle a foe within 35 m with a riddle: it stands puzzling for ${(3+.4*(r-1)).toFixed(1)} s and takes 15% more damage for 6 s.`},
 fan:{n:'Fan of Knives',ic:'arrows',cost:22,cd:8,t:'Ranged',d:(r,m)=>`Throw ${r>=4?6:5} ${thrN()}s at once, one at each of the nearest foes within 35 m, for ${V10(D_(2.6,.45,m,ST.meleeMul))} each.`},
 caltrops:{n:'Caltrops',ic:'trap',cost:20,cd:16,t:'Trick',d:(r,m)=>`Scatter caltrops about your feet for ${8+(r-1)} s: foes within 5 m of them are slowed and take ${V10(D_(.9,.2,m,ST.meleeMul))} each second.`},
 tumble:{pas:1,n:'Tumbler',ic:'wing',d:r=>`Dodging costs ${2*r} less Power and you run ${3*r}% faster.`,fx:(r,X)=>{X.dodgeCost-=2*r;X.runMul*=1+.03*r}},
 lightf:{pas:1,n:'Light Fingers',ic:'star',d:r=>`Your luck with what foes drop is ${2*r}% better, on top of your master key.`,fx:(r,X)=>{X.luck=(X.luck||0)+2*r}},
 bladestorm:{n:'Storm of Knives',ic:'crown',cost:40,cd:30,t:'Area',d:(r,m)=>`Three volleys of ${thrN()}s, each striking up to 8 foes within 18 m for ${V10(D_(2.2,.4,m,ST.meleeMul))}.`},
 /* warden */
 jab:{n:'Quick Jab',ic:'spear',cost:8,cd:1.5,t:'Melee',d:(r,m)=>`A fast thrust of the spear, reaching 3.6 m, for ${V10(D_(3.4,.58,m,ST.meleeMul))}.`},
 javelin:{n:'Javelin Throw',ic:'spear',cost:12,cd:3,t:'Ranged',d:(r,m)=>`Cast a javelin at a foe within 35 m for ${V10(D_(4.2,.7,m,ST.meleeMul*(ST.javMul||1)))}.`},
 bleedcut:{n:'Bleeding Cut',ic:'drop',cost:15,cd:5,t:'Melee',d:(r,m)=>`Rake the spear-blade across your target for ${V10(D_(3.5,.6,m,ST.meleeMul))}; it bleeds for ${V10(D_(1.5,.3,m,ST.meleeMul))} each second for 8 s.`},
 sbash:{n:'Shield Bash',ic:'shield',cost:18,cd:9,t:'Melee',d:(r,m)=>`Drive the great shield into your target for ${V10(D_(3,.5,m,ST.meleeMul))}, stunning it for ${(1.5+.2*(r-1)).toFixed(1)} s. The clang draws every foe within 6 m onto you for 5 s.`},
 bcry:{n:'Battle Cry',ic:'shout',cost:22,cd:22,t:'Buff',d:r=>`For 12 s you deal ${18+3*(r-1)}% more damage. Every foe within 10 m turns on you and hits 15% softer.`},
 phalanx:{pas:1,n:'Phalanx',ic:'shield',d:r=>`Block chance +${3*r}% and you take ${2*r}% less damage.`,fx:(r,X)=>{X.block+=.03*r;X.dmgRed+=.02*r}},
 impale:{n:'Impale',ic:'spear',cost:25,cd:9,t:'Melee',d:(r,m)=>`Lunge and run the spear through every foe in a line 6 m long for ${V10(D_(6,1,m,ST.meleeMul))}, pinning each in place for ${(2+.2*(r-1)).toFixed(1)} s.`},
 towerw:{n:'Tower Wall',ic:'wall',cost:25,cd:30,t:'Defence',d:r=>`Set the great shield: for 8 s you take ${50+3*(r-1)}% less damage, and you recover 12% of your Health at once.`},
 sweepw:{n:'Sweeping Spear',ic:'sweep',cost:22,cd:8,t:'Area',d:(r,m)=>`A wide sweep of the spear-shaft at every foe in front of you within 5 m for ${V10(D_(4.6,.75,m,ST.meleeMul))}, hurling them back.`},
 unyield:{n:'Unyielding',ic:'crown',cost:40,cd:45,t:'Buff',d:r=>`For 12 s you take 40% less damage, deal ${25+3*(r-1)}% more and recover 3% of Health each second. Every foe within 12 m turns on you.`},
 pinjav:{n:'Pinning Javelin',ic:'trap',cost:18,cd:8,t:'Ranged',d:(r,m)=>`A javelin through the foot: ${V10(D_(3.5,.6,m,ST.meleeMul*(ST.javMul||1)))}, and the foe is pinned where it stands for ${(3+.3*(r-1)).toFixed(1)} s.`},
 strongarm:{pas:1,n:'Strong Arm',ic:'spear',d:r=>`Javelins deal ${8*r}% more, and critical chance +${r}%.`,fx:(r,X)=>{X.javMul=(X.javMul||1)*(1+.08*r);X.crit+=.01*r}},
 volley:{n:'Javelin Volley',ic:'arrows',cost:24,cd:9,t:'Ranged',d:(r,m)=>`Cast ${r>=4?4:3} javelins in a breath, one at each of the nearest foes within 35 m, for ${V10(D_(3.6,.6,m,ST.meleeMul*(ST.javMul||1)))} each.`},
 piercej:{n:'Piercing Cast',ic:'spear',cost:26,cd:10,t:'Ranged',d:(r,m)=>`A great cast that flies straight through: every foe in a line 35 m long takes ${V10(D_(6.5,1.05,m,ST.meleeMul*(ST.javMul||1)))}.`},
 javstorm:{n:'Storm of Javelins',ic:'rain',cost:45,cd:35,t:'Area',d:(r,m)=>`Four flights of javelins fall around your target: each hits every foe within 6 m for ${V10(D_(2.4,.42,m,ST.meleeMul*(ST.javMul||1)))} and slows them for 3 s.`},
 courage:{n:'Words of Courage',ic:'banner',cost:25,cd:24,t:'Buff',d:r=>`For 15 s you and your companions deal ${15+3*(r-1)}% more damage, and your greatest Health is raised by ${10+2*(r-1)}%.`},
 telling:{n:'Telling Blow',ic:'sword',cost:20,cd:8,t:'Melee',d:(r,m)=>`A blow at your target for ${V10(D_(6,.95,m,ST.meleeMul)*1.6)} that always lands a critical hit. Any companions with you strike the same foe at once.`},
 htrain:{pas:1,n:"Herald's Training",ic:'banner',d:r=>`Your Herald and Archer have ${15*r}% more Health and strike ${15*r}% harder.`,fx:(r,X)=>{X.allyHp*=1+.15*r;X.allyMul*=1+.15*r}},
 lead:{pas:1,n:'Lead from the Front',ic:'crown',d:r=>`While a companion fights beside you, you deal ${4*r}% more damage and take ${4*r}% less.`,fx:(r,X)=>{X.lead=.04*r}},
 archer:{n:'Muster the Archer',ic:'bow',cost:35,cd:5,t:'Summon',d:(r,m)=>`Call a bowman of your house (${V10((8+2*(S.lvl-1))*capM(r)*ST.allyHp)} Health) who shoots your foes from up to 16 m for ${V10((1.3+.32*(S.lvl-1))*capM(r)*ST.meleeMul*DK.ally*ST.allyMul)}. He fights beside your Herald. Cast again to heal him.${capPerk('archer',r)}`},
 standard:{n:'Standard of the House',ic:'crown',cost:45,cd:45,t:'Buff',d:r=>`Raise your house's standard for 15 s: you and your companions deal ${25+3*(r-1)}% more damage and take 25% less, and you all regain 2% of Health each second.`},
 fury:{n:'Cry of Fury',ic:'shout',cost:25,cd:20,t:'Buff',d:r=>`A battle-cry: for 12 s you deal ${20+4*(r-1)}% more damage and your critical chance rises by 10%; foes within 8 m are shaken and hit 15% softer.`},
 firearrow:{n:'Fire Arrow',ic:'flame',cost:20,cd:4,t:'Ranged',d:(r,m)=>`A burning arrow at your target for ${V10(D_(3.5,.6,m,ST.rangedMul))}. The flames spread to every foe within ${4+.5*(r-1)} m of it, burning each for ${V10(D_(1.1,.24,m,ST.rangedMul))} a second for 5 s.`},
 respite:{n:"Hunter's Respite",ic:'leaf',cost:25,cd:18,t:'Heal',d:r=>`Bind your wounds: recover ${20+3*(r-1)}% of your Health, and any poison is cleansed.`},
 eagle:{n:'Eagle Eye',ic:'eye',cost:25,cd:24,t:'Buff',d:r=>`For 12 s you deal ${20+4*(r-1)}% more damage and your critical chance rises by 15%.`},
 firerain:{n:'Rain of Fire',ic:'rain',cost:45,cd:30,t:'Area',d:(r,m)=>`Four volleys of burning arrows fall around your target: each hits every foe within 5 m for ${V10(D_(2,.35,m,ST.rangedMul))} and sets them burning for ${V10(D_(1.2,.25,m,ST.rangedMul))} a second for 6 s.`},
 snare:{n:'Snare Shot',ic:'trap',cost:15,cd:6,t:'Ranged',d:(r,m)=>`A weighted arrow at your target for ${V10(D_(2.5,.45,m,ST.rangedMul)*(ST.trapMul||1))} that tangles it, holding it fast for ${(2.5+.3*(r-1)+(ST.trapHold||0)).toFixed(1)} s; foes within 4 m of it are slowed for 4 s.`},
 decoy:{n:'Straw Decoy',ic:'target',cost:25,cd:16,t:'Trick',d:(r,m)=>`Set up a cloaked straw decoy a few steps ahead (${V10((10+3*(S.lvl-1))*m)} Health). For ${10+2*(r-1)} s every foe within 14 m turns on it instead of you.`},
 trapcraft:{pas:1,n:'Trap-craft',ic:'trap',d:r=>`Traps, snares and nets hurt ${15*r}% more and hold ${(.5*r).toFixed(1)} s longer${r>=3?'; you can set 4 traps at once':''}.`,fx:(r,X)=>{X.trapMul=1+.15*r;X.trapHold=.5*r;X.trapMax=r>=3?4:3}},
 hunt:{n:"Hunter's Cunning",ic:'wing',cost:25,cd:24,t:'Buff',d:r=>`For 12 s you deal ${15+3*(r-1)}% more damage and run 20% faster.`},
 wildnet:{n:'Net of the Wild',ic:'trap',cost:45,cd:35,t:'Area',d:(r,m)=>`Fling weighted nets all about you: every foe within 10 m takes ${V10(D_(4,.65,m,ST.rangedMul)*(ST.trapMul||1))} and is held fast for ${(4+.3*(r-1)+(ST.trapHold||0)).toFixed(1)} s.`},
 cleave:{n:'Cleave',ic:'axe',cost:10,cd:2,t:'Melee',d:(r,m)=>`A wide two-handed cut at your target for ${V10(D_(4.5,.75,m,ST.meleeMul))}, also hitting every foe within 2.5 m of it.`},
 berserk:{n:'Berserk Rage',ic:'flame',cost:25,cd:22,t:'Buff',d:r=>`For 12 s you deal ${25+4*(r-1)}% more damage and your critical chance rises by 10%, but you take 10% more.`},
 swind:{n:'Second Wind',ic:'leaf',cost:20,cd:16,t:'Heal',d:r=>`Draw a hard breath and recover ${10+2*(r-1)}% of your Health.`},
 execute:{n:'Execution',ic:'axe',cost:25,cd:9,t:'Melee',d:(r,m)=>`A two-handed blow at your target for ${V10(D_(6.5,1,m,ST.meleeMul)*1.6)}, always a critical hit; twice as much if it is below 30% of its Health.`},
 whirl:{n:'Whirlwind',ic:'sweep',cost:30,cd:10,t:'Area',d:(r,m)=>`Spin with your blade outstretched: every foe within 5 m is struck twice for ${V10(D_(3.5,.55,m,ST.meleeMul))} and hurled back.`},
 titan:{n:"Titan's Wrath",ic:'crown',cost:40,cd:45,t:'Buff',d:r=>`For 15 s you deal ${30+4*(r-1)}% more damage, your critical chance rises by 15%, and you take 20% less.`},
 sunlance:{n:'Lance of Light',ic:'sun',cost:25,cd:8,t:'Spell',d:(r,m)=>`A spear of white light at your target for ${V10(D_(6,.95,m,ST.spellMul)*1.6)}, always a critical hit, stunning it for 1 s.`},
 kindle:{n:'Kindled Will',ic:'star',cost:20,cd:30,t:'Buff',d:r=>`For 15 s your spells deal ${20+4*(r-1)}% more and your skills cost half as much Power.`},
 winter:{n:'Breath of Winter',ic:'flake',cost:45,cd:35,t:'Area',d:(r,m)=>`A bitter wind bursts from you: every foe within 9 m takes ${V10(D_(7,1.1,m,ST.spellMul))}, is frozen in place for ${(1.2+.15*(r-1)).toFixed(1)} s and slowed for 6 s after.`},
 mend:{n:'Mend the Pack',ic:'heart',cost:25,cd:10,t:'Heal',d:r=>`Heal every companion for ${30+5*(r-1)}% of its Health, and yourself for 10%.`},
 boar:{n:'Call the Sabercat',ic:'paw',cost:35,cd:5,t:'Summon',d:(r,m)=>`Call a sabre-toothed cat of the northern wastes to your side for good (${V10((12+2.8*(S.lvl-1))*m*ST.allyHp)} Health; quick to strike, its long fangs rend for ${V10((1.6+.4*(S.lvl-1))*m*ST.spellMul*DK.ally*ST.allyMul)} and leave the wound bleeding). Two of your beasts may be with you at once: call a third and the one longest at your side goes back to the wild. Cast again to heal it.`},
 savage:{n:'Savage Command',ic:'paw',cost:25,cd:10,t:'Command',d:r=>`Every companion leaps at your target at once, each landing a critical blow worth ${200+25*(r-1)}% of its usual strength.`},
 bear:{n:'Call the Bear',ic:'paw',cost:45,cd:5,t:'Summon',d:(r,m)=>`Call a great brown bear to your side for good (${V10((22+5*(S.lvl-1))*m*ST.allyHp)} Health; mauls for ${V10((2.2+.5*(S.lvl-1))*m*ST.spellMul*DK.ally*ST.allyMul)}). Two of your beasts may be with you at once: call a third and the one longest at your side goes back to the wild. Cast again to heal it.`},
 feral:{n:'Feral Fury',ic:'flame',cost:25,cd:24,t:'Buff',d:r=>`For 15 s your companions strike ${25+5*(r-1)}% harder and 30% faster.`},
 callwild:{n:'Call of the Wild',ic:'crown',cost:50,cd:45,t:'Buff',d:r=>`A great call: every companion is healed fully, and for 15 s they strike ${40+5*(r-1)}% harder and 30% faster. You recover 20% of your Health.`},
 crescendo:{n:'Rising Crescendo',ic:'note',cost:25,cd:22,t:'Buff',d:r=>`A swelling melody: for 12 s your critical chance rises by ${20+3*(r-1)}%, and your critical hits strike twice as hard instead of 1.6 times.`},
 discord:{n:'Discordant Strain',ic:'note',cost:30,cd:12,t:'Area',d:(r,m)=>`A grating, jangling strain: every foe within 8 m is hurt for ${V10(D_(1.2,.26,m,ST.spellMul))} each second for 8 s.`},
 refrain:{n:'Soothing Refrain',ic:'lute',cost:20,cd:14,t:'Heal',d:r=>`A gentle refrain: for 10 s you and your companions recover ${(3+.5*(r-1)).toFixed(1)}% of Health each second.`},
 ward:{n:'Ward of Song',ic:'shield',cost:25,cd:24,t:'Buff',d:r=>`A steady, ringing ward: for 12 s you take ${30+3*(r-1)}% less damage, and you recover 10% of your Health at once.`},
 hymn:{n:'Hymn of the Undying',ic:'crown',cost:50,cd:60,t:'Heal',d:r=>`A great hymn: recover ${35+4*(r-1)}% of Health at once and 3% each second for 15 s. While it lasts, no blow can bring you lower than 1 Health.`}};
const SKP={};for(const c in CSK)for(const s of CSK[c])SKP[s.id]=s;for(const k in NEWSK2)SKP[k]=Object.assign({id:k},NEWSK2[k]);
/* minstrel skills are all played on the lute */
Object.assign(SKP.pierce,{n:'Piercing Chord',d:(r,m)=>`A sharp, biting chord at your target for ${V10(D_(4,.65,m,ST.spellMul))} that knocks it off balance.`});
Object.assign(SKP.cry,{n:'Strain of Valour',d:(r,m)=>`A ringing strain that always lands a critical hit on every foe within 6 m, for ${V10(D_(4.5,.7,m,ST.spellMul)*1.6)}.`});
const capM=r=>1+.25*(r-1),capPerk=(k,r)=>` Each rank makes ${k==='herald'?'the Herald':'him'} a quarter stronger again.<br>${r>=3?'<b>':''}Rank 3: ${k==='herald'?'the Herald draws the foe it strikes onto itself':'his arrows slow their mark for 2 s'}.${r>=3?'</b>':''} ${r>=5?'<b>':''}Rank 5: ${k==='herald'?'each blow also cuts every foe within 2.6 m of its target for half as much':'he looses two arrows at a time'}.${r>=5?'</b>':''}`;
SKP.herald.d=(r,m)=>`Summon a Herald of your house to fight at your side (${V10((12+3*(S.lvl-1))*capM(r)*ST.allyHp)} Health, strikes for ${V10((1.4+.35*(S.lvl-1))*capM(r)*ST.meleeMul*DK.ally*ST.allyMul)}). Cast again to heal your Herald fully.${capPerk('herald',r)}`;
SKP.wolf.d=(r,m)=>`Call a wolf to your side for good (${V10((9+2.5*(S.lvl-1))*m*ST.allyHp)} Health, bites for ${V10((1.2+.3*(S.lvl-1))*m*ST.spellMul*DK.ally*ST.allyMul)}). It follows you everywhere until it falls.${S.path==='beasts'?' Two of your beasts may be with you at once.':''} Cast again to heal it.`;
SKP.merciful.d=(r,m)=>`A careful shot at your target for ${V10(D_(6,1,m,ST.rangedMul))}; twice as much if it is below a third of its Health, and always a critical hit on a foe that is held or slowed.`;
SKP.trap.d=(r,m)=>`Hide a trap at your feet (up to ${ST.trapMax||3} at once). The first foe to step on it is held fast for ${(3.5+(ST.trapHold||0)).toFixed(1)} s and takes ${V10(D_(5,.8,m,ST.rangedMul)*(ST.trapMul||1))}.`;
SKP.beast.d=r=>`Your companions have ${15*r}% more Health and strike ${15*r}% harder.`;SKP.beast.fx=(r,X)=>{X.allyMul*=1+.15*r;X.allyHp*=1+.15*r};
const LV10=[1,1,3,5,7,9,12,15,18,21];
/* ---------- v10.21: many more skills for every class (after Lord of the Rings Online's classes, with names and designs of our own),
   and inductions: spells, long shots, summons, traps and songs take a moment to cast. Each new skill is built from a recipe (g):
   k strike|cone|nova|shot|debuff|buff|heal|power; b,pl damage; r reach; ar burst radius; dot [id,b,pl,s,colour]; stun, slow, root seconds;
   weak [less dealt, s] / mark [more taken, s]; ls part of the damage healed; crit always critical; exec double below 30%; kb knock-back;
   taunt s; sdr [less taken, s] for yourself; buffs: sec, dm, crit, dr, reg (Health a second), heal, pw (Power). Descriptions are written from the recipe. */
const SPC=()=>S.call==='loremaster'||S.call==='minstrel'||S.call==='runekeeper',gMul=g=>g.mul||(['shot','debuff','stone'].includes(g.k)?(S.call==='ranger'?'r':S.call==='warden'?'j':SPC()?'s':'m'):SPC()?'s':'m');
const gMv=k=>({m:ST.meleeMul,r:ST.rangedMul,s:ST.spellMul,j:ST.meleeMul*(ST.javMul||1)})[k];
function gDesc(g,fl){return(r,m)=>{const M=gMv(gMul(g)),rk=r-1,P=x=>Math.round(x*100);let t=fl?fl+' ':'';
 const tg={strike:'your target',cone:`every foe in front of you within ${g.r} m`,nova:`every foe within ${g.r} m`,shot:g.ar?`every foe within ${g.ar} m of a foe up to ${g.r||30} m away`:`a foe up to ${g.r||30} m away`,debuff:`a foe up to ${g.r||30} m away`}[g.k];
 if(g.b&&tg)t+=`${g.n>1?'Strikes':'Hits'} ${tg}${g.n>1?' '+g.n+' times, each':''} for ${V10(D_(g.b,g.pl,m,M)*(g.crit?1.6:1))}${g.crit?', always a critical hit':''}${g.lastc?', the last always a critical hit':''}${g.exec?' (twice as much below 30% Health)':''}.`;else if(tg&&g.k!=='debuff')t+=`Reaches ${tg}.`;else if(g.k==='debuff')t+=`Works on ${tg}.`;
 if(g.k==='stone'){const B=g.kind==='heal'?`heals you for ${P(g.heal+.01*rk)}% of Health while you stand within ${g.r} m of it`:`${g.kind==='fire'?'hurls fire':'strikes with lightning'} at the nearest foe within ${g.r} m for ${V10(D_(g.b,g.pl,m,M))}${g.dot?`, and it burns for ${V10(D_(g.dot[1],g.dot[2],m,M)*(ST.burnMul||1))} each second for ${g.dot[3]} s`:''}`;t+=`Set a runestone in the ground before you for ${g.sec} s. Every ${g.tick} s it ${B}.`}
 if(g.dot&&g.k!=='stone')t+=` ${g.dot[4]==='poison'?'Poisons':g.fire?'It burns':'It bleeds'} for ${V10(D_(g.dot[1],g.dot[2],m,M)*(g.fire?(ST.burnMul||1):1))} each second for ${g.dot[3]} s.`;
 if(g.stun)t+=` Stuns for ${(g.stun+.1*rk).toFixed(1)} s (half on great foes).`;if(g.slow)t+=` Slows for ${g.slow} s.`;if(g.root)t+=` Holds fast for ${g.root} s.`;
 if(g.kb>=10)t+=' Knocks back.';if(g.weak)t+=` They hit ${P(g.weak[0]+.01*rk)}% softer for ${g.weak[1]} s.`;if(g.mark)t+=` They take ${P(g.mark[0]+.01*rk)}% more damage for ${g.mark[1]} s.`;
 if(g.ls)t+=` You are healed for ${P(g.ls)}% of the damage.`;if(g.taunt)t+=` Foes struck turn on you for ${g.taunt} s.`;if(g.sdr)t+=` You take ${P(g.sdr[0])}% less damage for ${g.sdr[1]} s.`;
 if(g.sky)t+=' Lightning falls on it from the sky.';
 if(['buff','heal','power'].includes(g.k)){const q=[];if(g.dm)q.push(`you deal ${P(g.dm-1+.02*rk)}% more damage`);if(g.crit)q.push(`your critical chance rises by ${P(g.crit+.01*rk)}%`);if(g.cx)q.push('your critical hits deal double damage');if(g.bleedB)q.push(`the bleeds you open deal ${P(g.bleedB)}% more`);if(g.dr)q.push(`you take ${P(g.dr+.01*rk)}% less damage`);if(g.reg)q.push(`you recover ${(100*(g.reg+.002*rk)).toFixed(1)}% of Health each second`);
  if(q.length)t+=`For ${g.sec} s ${q.join(', ')}.`;if(g.heal)t+=` You and your companions recover ${P(g.heal+.02*rk)}% of Health.`;if(g.pw)t+=` You regain ${P(g.pw)}% of your Power.`}
 else if(g.heal)t+=` You recover ${P(g.heal+.02*rk)}% of your Health.`;
 if(g.stk)t+=` Up to ${g.stk} of these bleeds at once.`;if(g.pb)t+=` ${P(g.pb)}% more for every bleed on the foe.`;if(g.cons)t+=' Every bleed on the foe pays out at once.';
 if(g.fvf)t+=` Your Fervour is full at once.`;if(g.fv)t+=` Builds ${g.fv} Fervour.`;if(g.fvs)t+=' Spends all your Fervour: 25% more damage for each point.';return t.trim()}}
/* [id,name,type,power,cooldown,induction,recipe,flavour,emblem] or [id,name,'P',text(r),fx(r,X),emblem] */
const NSK={
 captain:[['cp_steady','Steady Blade','Melee',10,2.5,0,{k:'strike',b:3.8,pl:.62},'A plain, sure cut.',[['sword',30,34,30,1.05],['chev',46,18,0,.6,'#f2c14e']]],
  ['cp_press','Pressing Advance','Melee',15,6,0,{k:'strike',b:4.2,pl:.7,kb:12,slow:4},'Drive the foe back, step by step.',[['sword',26,34,-40,1],['chev',46,36,90,.55,'#f2c14e']]],
  ['cp_rend','Rending Cut','Melee',18,7,0,{k:'strike',b:3,pl:.5,dot:['rend',1.4,.28,10,'fire']},'A cut that will not close.',[['sword',28,32,-20,1],['drop',46,44,0,.7,'#c8372d'],['drop',38,52,0,.5,'#c8372d']]],
  ['cp_rout','Routing Cry','Area',22,14,0,{k:'nova',r:8,b:2.6,pl:.42,weak:[.2,10]},'A cry that breaks the enemy’s nerve.',[['horn',30,34,0,1],['lines',48,30,0,.7]]],
  ['cp_hearten','Heartening Words','Heal',22,12,1,{k:'heal',heal:.15},'Words that put heart back into tired limbs.',[['heart',32,34,0,1.05,'#7fd06a'],['rays',32,34,0,.9,'#f2c14e',12,17,25]]],
  ['cp_oath','Oath of the West','Buff',25,30,0,{k:'buff',sec:12,dr:.2,reg:.015},'Swear to hold, and hold.',[['shield',32,32,0,1,'#c9a24e'],['sun',32,30,0,.45]]],
  ['cp_gallant','Gallant Display','Melee',22,12,0,{k:'cone',r:5,b:3.6,pl:.6,stun:1},'A flourish of the blade that leaves foes reeling.',[['sword',22,32,-60,.9],['sword',42,32,60,.9],['burst',32,18,0,.5,'#f2c14e']]],
  ['cp_last','Last Stand','Defence',20,60,0,{k:'buff',sec:8,dr:.5,heal:.1},'Plant your feet. None shall pass.',[['shield',32,34,0,1.05,'#a8a8b0'],['crown',32,16,0,.55]]],
  ['cp_westblade','Blade of the West','Melee',28,14,0,{k:'strike',b:7,pl:1.1,crit:1},'A blow in the old style of the Kings of Men.',[['sword',32,34,0,1.2,'#bfeaff'],['rays',32,20,0,.6,'#bfeaff',10,10,16]]],
  ['cp_muster','Muster Courage','Buff',0,45,1.5,{k:'power',pw:.4},'Gather yourself and find your breath again.',[['fist',32,36,0,1],['plus',48,18,0,.6,'#8fc4ff']]],
  ['cp_threat','Threatening Shout','Area',18,16,0,{k:'nova',r:10,b:1.5,pl:.25,taunt:6},'Every foe near you turns to face the shout.',[['horn',28,36,-20,.95],['eye',46,20,0,.55]]],
  ['cp_shbro','Shield-brother','P',r=>`You take ${2*r}% less damage, and your companions have ${10*r}% more Health.`,(r,X)=>{X.dmgRed+=.02*r;X.allyHp*=1+.1*r},[['shield',24,34,-10,.8],['shield',40,34,10,.8]]],
  ['cp_resolve','Captain’s Resolve','P',r=>`Power returns ${8*r}% faster and your healing is ${5*r}% stronger.`,(r,X)=>{X.pwRegenC*=1+.08*r;X.healMul*=1+.05*r},[['helm',32,34,0,.95],['plus',46,46,0,.5,'#8fc4ff']]],
  ['cp_fellow','Fellowship’s Heart','P',r=>`Health returns ${30*r}% faster in a fight.`,(r,X)=>{X.hpRegen*=1+.3*r},[['heart',26,32,0,.75,'#c8372d'],['heart',40,36,0,.75,'#f2c14e']]],
  'mark','devast'],
 guardian:[['gd_ward','Warding Blow','Melee',12,6,0,{k:'strike',b:3.6,pl:.6,sdr:[.1,8]},'Strike, and raise your guard behind it.',[['sword',26,34,-30,.95],['shield',44,40,0,.6,'#c9a24e']]],
  ['gd_stamp','Stamp','Area',14,8,0,{k:'nova',r:3.5,b:2.6,pl:.42,slow:4,pose:'bash'},'Bring your heel down; the ground shudders.',[['ground',32,44,0,1],['crack',32,40,0,.8],['lines',32,18,90,.6]]],
  ['gd_sting','Stinging Thrust','Melee',14,6,0,{k:'strike',b:3.2,pl:.52,dot:['sting',1.3,.26,8,'fire']},'A thrust that finds the gaps in mail.',[['spear',30,34,45,1],['drop',46,46,0,.6]]],
  ['gd_swipe','Shield-swipe','Melee',18,9,0,{k:'cone',r:4.5,b:3.4,pl:.56,stun:.8,pose:'bash'},'Sweep the shield across their line.',[['shield',30,32,-30,.95,'#9aa6b4'],['arc',40,30,0,.9]]],
  ['gd_brutal','Brutal Onslaught','Melee',26,12,0,{k:'strike',b:7.5,pl:1.15,kb:10},'Everything you have, in one blow.',[['hammer',32,34,-20,1.1],['burst',44,18,0,.55,'#ff5a3c']]],
  ['gd_litany','Litany of Defiance','Defence',25,25,0,{k:'nova',r:12,taunt:6,sdr:[.15,10]},'Name yourself, and let them come.',[['scroll',32,34,0,1],['shield',46,46,0,.5]]],
  ['gd_retal','Retaliation','Melee',15,8,0,{k:'strike',b:4,pl:.65,ls:.4},'Turn their blow into your own.',[['sword',30,30,135,.95],['heart',44,44,0,.55,'#7fd06a']]],
  ['gd_whirl','Whirling Retaliation','Area',22,10,0,{k:'nova',r:4.5,b:3.8,pl:.6,pose:'sweep',kb:8},'Spin, and drive them off.',[['cyc',32,32,0,1.1],['sword',32,32,45,.6]]],
  ['gd_fray','Fray the Edge','Melee',15,12,0,{k:'strike',b:2.8,pl:.45,weak:[.25,10]},'Notch their blade; blunt their fury.',[['sword',32,32,-45,1],['crack',38,26,0,.6]]],
  ['gd_hurl','Hurled Challenge','Ranged',15,10,0,{k:'shot',r:35,b:2.6,pl:.42,proj:'hatchet',taunt:6},'A thrown axe and a shout: come and fight me.',[['axe',30,30,-30,.9],['tracks',44,46,0,.5]]],
  ['gd_heartw','Warrior’s Heart','Heal',20,30,0,{k:'buff',sec:10,reg:.03},'Steady your breathing; your wounds close.',[['heart',32,34,0,1,'#c8372d'],['shield',32,34,0,.5,'#c9a24e']]],
  ['gd_jugger','Juggernaut','Buff',30,40,0,{k:'buff',sec:12,dm:1.2,dr:.2},'Become the wall that walks.',[['helm',32,32,0,1.1,'#9aa6b4'],['chev',32,52,0,.5,'#ff5a3c']]],
  ['gd_hide','Iron Hide','P',r=>`You take ${2*r}% less damage.`,(r,X)=>{X.dmgRed+=.02*r},[['helm',32,34,0,.9],['gear',46,46,0,.5]]],
  ['gd_shm','Shield Mastery','P',r=>`Block chance +${2*r}%.`,(r,X)=>{X.block+=.02*r},[['shield',32,34,0,1,'#9aa6b4'],['chev',32,20,0,.5]]],
  ['gd_vigil','Vigilance','P',r=>`Parry chance +${(1.5*r).toFixed(1)}% and critical chance +${r}%.`,(r,X)=>{X.parry+=.015*r;X.crit+=.01*r},[['eye',32,32,0,1],['shield',46,46,0,.45]]]],
 ranger:[['rg_quick','Quickened Shot','Ranged',8,1.5,0,{k:'shot',b:2.8,pl:.46},'Nock and loose in one motion.',[['arrow',32,32,-45,.95],['lines',20,44,-45,.6]]],
  ['rg_pen','Piercing Arrow','Ranged',18,8,.8,{k:'shot',b:5.5,pl:.9,mark:[.15,10]},'An arrow that opens a gap in their armour.',[['arrow',32,32,-45,1.1],['crack',44,22,0,.55]]],
  ['rg_blind','Blindside','Melee',14,7,0,{k:'strike',b:4.6,pl:.75,crit:1,mul:'m'},'A blade from where they are not looking.',[['dagger',30,34,45,1],['eye',46,18,0,.5]]],
  ['rg_distract','Distracting Shot','Ranged',12,10,0,{k:'shot',b:2,pl:.34,weak:[.25,8]},'A shot past the ear, to throw off their aim.',[['arrow',28,36,-60,.9],['swirl',44,22,0,.55]]],
  ['rg_upshot','Upshot','Ranged',22,14,1,{k:'shot',b:4.5,pl:.72,stun:1.5},'An arrow loosed high that falls hard.',[['arrow',32,34,0,1],['arc',32,22,0,.8]]],
  ['rg_blood','Blood Arrow','Ranged',16,9,0,{k:'shot',b:4,pl:.65,ls:.35},'Your wounds close as theirs open.',[['arrow',32,32,-45,1,44,'#d8dee6','#c8372d'],['heart',46,46,0,.5]]],
  ['rg_linger','Lingering Wound','Ranged',14,8,0,{k:'shot',b:2,pl:.34,dot:['linger',1,.2,14,'fire']},'A barbed head left in the wound.',[['arrow',30,30,-45,.9],['drop',44,44,0,.6],['drop',50,34,0,.4]]],
  ['rg_thorns','Rain of Thorns','Area',30,16,1.5,{k:'shot',ar:5,b:2,pl:.34,slow:5},'Arrows fall like thorns, and the ground is sown with them.',[['cloud',32,18,0,.75],['leaf',22,44,180,.5],['leaf',42,44,180,.5]]],
  ['rg_intent','Intent Concentration','Buff',20,40,0,{k:'buff',sec:10,crit:.25},'The world narrows to the mark.',[['eye',32,32,0,1.1],['target',32,32,0,.5]]],
  ['rg_earth','Strength of the Earth','Heal',20,30,0,{k:'buff',sec:10,reg:.03},'Draw strength from the land beneath you.',[['leaf',32,34,0,1,'#7fd06a'],['ground',32,50,0,.7]]],
  ['rg_north','Bow of the North','Ranged',40,30,2.5,{k:'shot',b:16,pl:2.5,crit:1,kb:10},'A long draw and a killing arrow, as the rangers of the North were taught.',[['bow',30,32,0,1.1],['flake',48,18,0,.5]]],
  ['rg_long','Long Shot','Ranged',16,6,1,{k:'shot',r:40,b:5,pl:.82},'Reach a foe far beyond a common bow.',[['arrow',32,32,-45,1.25,52],['target',48,48,0,.4]]],
  ['rg_patience','Ranger’s Patience','P',r=>`Your inductions are ${10*r}% shorter.`,(r,X)=>{X.indMul*=1-.1*r},[['moon',32,30,0,1],['bow',40,44,0,.5]]],
  ['rg_wild','Wilderness Lore','P',r=>`Health returns ${25*r}% faster in a fight.`,(r,X)=>{X.hpRegen*=1+.25*r},[['tracks',32,34,0,1],['leaf',46,18,0,.5]]],
  ['rg_sight','Long Sight','P',r=>`Arrows deal ${3*r}% more and critical chance +${r}%.`,(r,X)=>{X.rangedMul*=1+.03*r;X.crit+=.01*r},[['eye',32,28,0,.9],['arrow',32,48,-90,.6]]],
  'flight','barrage'],
 loremaster:[['lm_bolt','Lightning Strike','Spell',18,5,1,{k:'shot',b:5.2,pl:.84,proj:'bolt'},'A stroke of lightning from a clear sky.',[['bolt',32,32,0,1.1],['cloud',32,14,0,.6]]],
  ['lm_dawn','Light of the Rising Sun','Area',30,18,1.5,{k:'nova',r:8,b:4,pl:.64,stun:.8,pose:'spell'},'The light of dawn, sudden and terrible to the dark.',[['sun',32,40,0,1],['rays',32,40,0,1,'#ffd65a',12,17,27],['ground',32,54,0,.8]]],
  ['lm_gust','Gust of Wind','Spell',18,10,0,{k:'cone',r:7,b:2,pl:.34,kb:16,pose:'spell'},'A blast of wind that throws them off their feet.',[['swirl',30,32,0,1],['lines',46,32,0,.7]]],
  ['lm_sweep','Staff-sweep','Melee',10,5,0,{k:'cone',r:4,b:2.8,pl:.45,pose:'sweep'},'A wide swing of the staff.',[['arc',32,32,0,1],['fork',32,40,0,.6]]],
  ['lm_strike','Staff-strike','Melee',8,3,0,{k:'strike',b:3,pl:.5,stun:.5},'A sharp rap with the staff’s heel.',[['fork',30,34,-40,1],['burst',46,20,0,.5]]],
  ['lm_earth','Cracked Earth','Spell',22,14,1.2,{k:'shot',ar:4.5,root:3,b:2.4,pl:.4,proj:'rune'},'The ground splits and seizes their feet.',[['crack',32,36,0,1.2],['ground',32,50,0,.9]]],
  ['lm_gourd','Sticky Gourd','Spell',12,9,.6,{k:'shot',ar:4,slow:6,proj:'rune'},'A gourd of pitch, flung and burst.',[['mortar',32,34,0,1],['drop',46,46,0,.5,'#7fd06a']]],
  ['lm_signc','Sign of Command','Debuff',15,16,.8,{k:'debuff',mark:[.2,12],weak:[.15,12]},'A sign of power traced in the air over your foe.',[['ring',32,32,0,1.1],['eye',32,32,0,.5]]],
  ['lm_signw','Sign of Wrath','Spell',15,9,.8,{k:'shot',b:1,pl:.2,proj:'rune',dot:['wrath',1.6,.32,10,'fire']},'A burning sign that clings and smoulders.',[['ring',32,32,0,1.1,'#ff5a3c'],['flame',32,32,0,.5]]],
  ['lm_water','Water-lore','Heal',22,24,1.5,{k:'buff',sec:12,reg:.025},'Cool water-lore to close wounds and calm the blood.',[['waves',32,38,0,1],['drop',32,18,0,.6,'#8fc4ff']]],
  ['lm_know','Power of Knowledge','Buff',0,45,2,{k:'power',pw:.45},'Recall what you have learned and steady your mind.',[['book',32,34,0,1],['rays',32,34,0,1,'#bfeaff',10,18,26]]],
  ['lm_shatter','Shatter','Spell',28,14,1.8,{k:'shot',b:8,pl:1.25,slow:4,proj:'frost'},'Ice gathers on the foe, then breaks it.',[['flake',32,32,0,1.1],['crack',32,32,45,.8]]],
  ['lm_wis','Wisdom of the Ages','P',r=>`Your inductions are ${8*r}% shorter.`,(r,X)=>{X.indMul*=1-.08*r},[['book',32,34,0,.9],['moon',46,18,0,.45]]],
  ['lm_attune','Attunement','P',r=>`Critical chance +${2*r}%.`,(r,X)=>{X.crit+=.02*r},[['ring',32,32,0,1],['bolt',32,32,0,.5]]],
  ['lm_fire','Inner Fire','P',r=>`Spells deal ${4*r}% more.`,(r,X)=>{X.spellMul*=1+.04*r},[['candle',32,34,0,1],['flame',46,18,0,.5]]],
  'storm','wrath'],
 minstrel:[['ms_heroic','Heroic Chord','Spell',10,3,0,{k:'shot',b:3.6,pl:.6,proj:'note'},'A bright, fierce chord.',[['note',30,34,0,1],['sword',46,24,30,.55]]],
  ['ms_raise','Raise the Spirit','Heal',20,8,1.2,{k:'heal',heal:.2},'A lifting tune for weary hearts.',[['note',26,38,0,.8],['heart',42,24,0,.65,'#7fd06a']]],
  ['ms_bolster','Bolster Courage','Heal',35,20,2,{k:'heal',heal:.35},'A long, strong song of healing.',[['heart',32,34,0,1.1,'#7fd06a'],['notes',32,16,0,.6]]],
  ['ms_soothe','Soothing Air','Debuff',18,16,0,{k:'nova',r:8,weak:[.2,10]},'A drowsy air that takes the fight out of them.',[['waves',32,36,0,1],['note',32,18,0,.5]]],
  ['ms_distract','Song of Distraction','Spell',25,24,.8,{k:'nova',r:8,stun:2},'A tune so strange they stop to listen.',[['swirl',32,32,0,1],['notes',32,32,0,.6]]],
  ['ms_tale','Tale of Courage','Buff',25,30,0,{k:'buff',sec:10,dr:.25,reg:.01},'The tale of a stand that held.',[['book',32,34,0,1],['shield',46,46,0,.5]]],
  ['ms_star','Star-kindler’s Hymn','Area',45,45,2.5,{k:'nova',r:10,b:7,pl:1.1,stun:1.5},'A hymn to the lady of the stars; the dark things cannot bear it.',[['rays',32,32,0,1.1,'#ffffff',12,14,28],['sun',32,32,0,.55]]],
  ['ms_echo','Echoes of Battle','Buff',0,40,0,{k:'buff',sec:10,crit:.1,pw:.3},'The old songs of war come back to you.',[['notes',30,32,0,1],['lines',46,32,0,.6]]],
  ['ms_west','Cry of the West','Spell',22,9,0,{k:'cone',r:8,b:3.8,pl:.6,kb:12},'A clear cry that drives them back.',[['lips',28,32,0,.9],['arc',44,32,0,.9]]],
  ['ms_dis','Dissonant Note','Spell',14,7,0,{k:'shot',b:3,pl:.5,proj:'dirge',weak:[.15,8]},'A note just wrong enough to hurt.',[['note',32,32,180,1],['crack',32,32,0,.6]]],
  ['ms_free','Ballad of the Free Folk','Buff',30,35,0,{k:'buff',sec:15,dm:1.15,reg:.015},'A song of the free peoples, and of standing together.',[['lute',32,34,-20,1],['crown',48,18,0,.45]]],
  ['ms_comp','Air of Compassion','Heal',22,18,1,{k:'buff',sec:10,reg:.03,heal:.05},'A gentle air that goes on healing.',[['lute',30,34,20,.9],['plus',46,20,0,.55]]],
  ['ms_pitch','Perfect Pitch','P',r=>`Critical chance +${2*r}%.`,(r,X)=>{X.crit+=.02*r},[['note',32,32,0,1],['target',32,32,0,.6]]],
  ['ms_fingers','Quick Fingers','P',r=>`Your inductions are ${10*r}% shorter.`,(r,X)=>{X.indMul*=1-.1*r},[['hand',32,34,0,1],['note',46,18,0,.45]]],
  ['ms_reson','Resonance','P',r=>`Healing ${5*r}% stronger and songs ${3*r}% stronger.`,(r,X)=>{X.healMul*=1+.05*r;X.spellMul*=1+.03*r},[['drum',32,34,0,1],['waves',32,16,0,.5]]],
  ['ms_edge','Edge of the Verse','Melee',10,3,0,{k:'strike',b:4,pl:.66,mul:'m'},'A quick cut, struck on the beat.',[['sword',30,34,30,1.05],['note',46,20,0,.55,'#ffd84a']]],
  ['ms_knock','Buckler Knock','Melee',14,10,0,{k:'strike',b:2.6,pl:.42,stun:1.4,mul:'m',pose:'bash'},'The rim of the shield, hard under the chin.',[['round',32,32,0,1],['burst',46,20,0,.5,'#ffd84a']]],
  ['ms_counter','Counterpoint','Melee',16,8,0,{k:'strike',b:4.8,pl:.8,ls:.25,mul:'m'},'Answer the blow with a better one, and take heart from it.',[['sword',26,32,-30,1],['heart',46,44,0,.5,'#7fd06a']]],
  ['ms_shsong','Shield and Song','Defence',18,24,0,{k:'buff',sec:10,dr:.25,reg:.01},'Hold the shield up and keep singing.',[['round',32,32,0,1,'#c9a24e'],['notes2',46,18,0,.5]]],
  ['ms_ring','Ringing Steel','Area',20,10,0,{k:'cone',r:5,b:3.8,pl:.62,slow:3,mul:'m'},'A wide cut that rings like a struck bell.',[['sword',22,32,-60,.9],['arc',36,34,0,.8,'#ffd84a']]],
  ['ms_stanza','Last Stanza','Melee',26,16,0,{k:'strike',b:7,pl:1.15,exec:1,mul:'m'},'The song ends on the blade. Twice as hard on a foe near the end of its strength.',[['sword',32,34,0,1.2,'#ffe7a0'],['note',18,18,0,.5],['note',46,18,0,.5]]]],
 runekeeper:[['rk_mend','Mending Word','Heal',18,8,1.2,{k:'heal',heal:.18},'A word of the old tongue that knits flesh.',[['rstone',26,34,0,.9,'#7a8290','#9fe08a'],['plus',46,20,0,.6,'#7fd06a']]],
  ['rk_hstone','Healing Runestone','Summon',24,30,1.5,{k:'stone',kind:'heal',sec:16,tick:2,heal:.05,r:9},'A stone that remembers being whole, and teaches it to you.',[['rstone',32,34,0,1.15,'#7a8290','#9fe08a'],['heart',48,18,0,.45,'#7fd06a']]],
  ['rk_shock','Stone-shock','Spell',12,6,0,{k:'shot',b:3.4,pl:.56,stun:1},'A rune thrown like a pebble, and it lands like a hammer.',[['rstone',24,38,-20,.8],['burst',42,24,0,.7,'#ffd84a']]],
  ['rk_ward','Ward-rune','Defence',20,25,0,{k:'buff',sec:10,dr:.25},'A rune drawn in the air between you and harm.',[['ring',32,32,0,1,'#9fd0ff'],['rstone',32,32,0,.6]]],
  ['rk_draw','Draw Breath','Power',0,40,1.5,{k:'power',pw:.35},'Sit with the stones a moment and let them give back.',[['rstone',22,36,-15,.7],['rstone',42,36,15,.7],['plus',32,16,0,.5,'#8fc4ff']]],
  ['rk_bind','Binding Glyph','Debuff',14,14,0,{k:'debuff',root:4,weak:[.15,8]},'A glyph that holds the feet and saps the arm.',[['chain',32,34,0,.9],['rstone',32,18,0,.5]]],
  ['rk_words','Words of Mending','Heal',26,20,1.5,{k:'buff',sec:12,reg:.025,heal:.08},'Healing spoken slowly, so that it lasts.',[['scroll',32,32,0,.95],['heart',46,46,0,.5,'#7fd06a']]],
  ['rk_quake','Earth-rune','Area',22,12,0,{k:'nova',r:6,b:3.2,pl:.52,slow:3},'Strike the ground with the stones and the ground answers.',[['ground',32,44,0,1],['crack',32,30,0,.8]]],
  ['rk_quicken','Quickening','Buff',20,45,0,{k:'buff',sec:12,dm:1.12,crit:.05},'The runes run hot in the hand.',[['rstone',32,34,0,1,'#7a8290','#ffd84a'],['rays',32,34,0,.9,'#ffd84a',12,17,25]]],
  ['rk_ruin','Rune of Ruin','Debuff',16,18,0,{k:'debuff',mark:[.15,10]},'Write ruin on a foe, and everything finds the mark.',[['target',32,32,0,1],['rstone',32,32,0,.45]]],
  ['rk_bright','Bright Word','Heal',30,45,2,{k:'heal',heal:.35},'One word, spoken all the way through.',[['sun',32,30,0,.9,'#ffe7a0'],['heart',32,34,0,.6,'#7fd06a']]],
  ['rk_shatter','Shatter-stone','Spell',24,14,1,{k:'shot',b:5.5,pl:.9,ar:4},'A runestone thrown to burst among them.',[['rstone',32,34,0,.9],['burst',32,34,0,1,'#ffd84a']]],
  ['rk_lore','Rune-lore','P',r=>`Your spells deal ${3*r}% more.`,(r,X)=>{X.spellMul*=1+.03*r},[['book',32,34,0,.9],['rstone',46,20,0,.45]]],
  ['rk_calm','Calm Voice','P',r=>`Your inductions are ${8*r}% shorter.`,(r,X)=>{X.indMul*=1-.08*r},[['lips',32,34,0,.9],['lines',48,34,0,.6]]],
  ['rk_well','Deep Wells','P',r=>`Your greatest Power is raised by ${5*r}%.`,(r,X)=>{X.pwMul*=1+.05*r},[['waves',32,40,0,.9,'#8fc4ff'],['rstone',32,20,0,.5]]]],
 burglar:[['bg_stab','Quick Stab','Melee',6,2,0,{k:'strike',b:3,pl:.5},'In and out before they notice.',[['dagger',32,32,-45,1.1],['lines',18,46,-45,.5]]],
  ['bg_surprise','Surprise Strike','Melee',16,9,0,{k:'strike',b:3.8,pl:.62,stun:1.5},'A blow they never saw coming.',[['dagger',30,34,0,1],['burst',46,18,0,.55,'#f2c14e']]],
  ['bg_dust','Dust in the Eyes','Trick',12,12,0,{k:'debuff',r:12,weak:[.3,10]},'A handful of dirt, aimed well.',[['eye',32,32,0,1],['cloud',32,46,0,.6,'#c8b080']]],
  ['bg_disable','Disabling Trick','Trick',14,14,0,{k:'debuff',r:12,slow:6,weak:[.15,8]},'A cord about the ankle, a kick to the knee.',[['rope',32,34,0,1],['eye',46,18,0,.45]]],
  ['bg_retort','Clever Retort','Melee',14,8,0,{k:'strike',b:3.6,pl:.6,ls:.3},'A quick answer, and a quicker blade.',[['dagger',30,32,30,.9],['lips',44,44,0,.55]]],
  ['bg_addle','Addle','Melee',14,10,0,{k:'strike',b:3,pl:.5,stun:.8,mark:[.15,8]},'Leave them dizzy and open.',[['swirl',32,26,0,.8],['dagger',32,44,90,.7]]],
  ['bg_exploit','Exploit Opening','Melee',22,12,0,{k:'strike',b:5.5,pl:.9,crit:1,exec:1},'Every guard has a gap.',[['dagger',32,34,0,1.15,'#bfeaff'],['target',46,18,0,.45]]],
  ['bg_flash','Flashing Blades','Area',20,9,0,{k:'cone',r:4.5,b:3,pl:.5,pose:'twin'},'Blades everywhere at once.',[['dagger',22,32,-30,.85],['dagger',42,32,30,.85],['rays',32,32,0,.6,'#f2c14e',8,10,16]]],
  ['bg_twist','Startling Twist','Area',18,12,0,{k:'nova',r:4,b:2.8,pl:.45,kb:12,pose:'sweep'},'Duck, spin and send them sprawling.',[['cyc',32,32,0,1],['dagger',32,32,0,.5]]],
  ['bg_snag','Quite a Snag','Ranged',14,12,0,{k:'shot',r:35,b:1.6,pl:.28,root:4},'A weighted cord that wraps their legs.',[['rope',32,30,0,1],['dagger',44,46,45,.5]]],
  ['bg_glee','Mischievous Glee','Buff',20,30,0,{k:'buff',sec:10,dm:1.2,reg:.02},'Trouble is the best fun.',[['lips',32,34,0,1],['burst',46,18,0,.45,'#f2c14e']]],
  ['bg_gamble','Gambler’s Luck','Buff',15,35,0,{k:'buff',sec:8,crit:.3},'Fortune favours the bold, and the small.',[['ring',32,32,0,1,'#f2c14e'],['plus',32,32,45,.6,'#f2c14e']]],
  ['bg_nimble','Nimble','P',r=>`Parry chance +${2*r}% and dodging costs ${r} less Power.`,(r,X)=>{X.parry+=.02*r;X.dodgeCost-=r},[['wing',32,32,0,1],['dagger',46,46,45,.45]]],
  ['bg_edges','Sharp Edges','P',r=>`Blades deal ${4*r}% more.`,(r,X)=>{X.meleeMul*=1+.04*r},[['dagger',32,32,-45,1],['rays',32,32,0,.7,'#bfeaff',8,14,20]]],
  ['bg_oppor','Opportunist','P',r=>`Critical chance +${2*r}%.`,(r,X)=>{X.crit+=.02*r},[['eye',32,32,0,.9],['dagger',32,50,90,.6]]]],
 warden:[['wd_virtue','Spear of Virtue','Melee',12,6,0,{k:'strike',b:3,pl:.5,dot:['virtue',1.3,.26,8,'fire']},'A thrust with the spear-head turned to rip.',[['spear',32,32,45,1.05],['drop',46,46,0,.5]]],
  ['wd_wallst','Wall of Steel','Defence',20,24,0,{k:'buff',sec:8,dr:.3},'Shield up, spear out; nothing gets through.',[['shield',32,34,0,1,'#9aa6b4'],['lines',32,16,90,.6]]],
  ['wd_persev','Persevere','Heal',18,24,0,{k:'buff',sec:10,reg:.03},'Grit your teeth and keep standing.',[['heart',32,34,0,.95,'#c8372d'],['spear',32,34,90,.6]]],
  ['wd_unerring','Unerring Thrust','Melee',18,10,0,{k:'strike',b:5,pl:.82,crit:1},'A thrust placed exactly.',[['spear',32,32,0,1.15],['target',32,14,0,.4]]],
  ['wd_exult','Exultation of Battle','Area',22,10,0,{k:'cone',r:5,b:3.4,pl:.56,ls:.25},'The joy of battle mends your hurts.',[['spear',22,32,-40,.8],['heart',44,38,0,.6,'#7fd06a']]],
  ['wd_resolve','Fierce Resolve','Buff',22,30,0,{k:'buff',sec:12,dm:1.15,crit:.1},'Set your jaw and choose your next blow.',[['fist',32,34,0,1],['flame',46,18,0,.5]]],
  ['wd_deflect','Deflection','Defence',15,20,0,{k:'buff',sec:10,dr:.2},'Turn their blows aside on the shield’s rim.',[['shield',30,34,-20,.95],['arc',44,24,0,.6]]],
  ['wd_dance','Dance of War','Area',20,12,0,{k:'nova',r:4.5,b:3,pl:.5,slow:4,pose:'sweep'},'Spear and shield in a wheeling dance.',[['cyc',32,32,0,1.05],['spear',32,32,90,.6]]],
  ['wd_brink','Brink of Victory','Melee',20,20,0,{k:'strike',b:3.5,pl:.56,heal:.15},'A blow that lifts your heart.',[['spear',32,32,-30,1],['plus',46,46,0,.5]]],
  ['wd_desol','Desolation','Area',26,16,0,{k:'nova',r:6,b:3.6,pl:.6,weak:[.2,8],pose:'bash'},'A crushing stroke that leaves them broken.',[['skull',32,32,0,.9],['crack',32,48,0,.7]]],
  ['wd_boar','Boar’s Rush','Melee',20,14,0,{k:'strike',b:4,pl:.65,kb:14,stun:1},'Charge shield-first like a wild boar.',[['tusk',30,34,0,1],['lines',48,34,0,.6]]],
  ['wd_toss','Piercing Toss','Ranged',15,8,.6,{k:'shot',r:35,b:4.4,pl:.72,proj:'jav',mark:[.15,8]},'A javelin cast hard enough to split a shield.',[['spear',32,32,-60,1.1],['crack',46,40,0,.5]]],
  ['wd_shm','Shield Discipline','P',r=>`Block chance +${2*r}%.`,(r,X)=>{X.block+=.02*r},[['shield',32,34,0,1,'#c9a24e'],['spear',32,34,90,.7]]],
  ['wd_gambit','Gambit Lore','P',r=>`Your skills recover ${4*r}% faster.`,(r,X)=>{X.cdMul*=1-.04*r},[['scroll',32,34,0,1],['spear',46,46,45,.45]]],
  ['wd_iron','Iron Will','P',r=>`Your greatest Health is raised by ${4*r}%.`,(r,X)=>{X.hpMul*=1+.04*r},[['fist',32,34,0,.9],['shield',46,46,0,.45]]]]};
/* v10.42: the Champion (after Lord of the Rings Online's champion, with names and designs of our own). Fervour: every automatic blow and most
   skills build it (up to 5); the finishers spend all of it, 25% more damage for each point */
NSK.champion=[['ch_swift','Swift Cut','Melee',8,2.5,0,{k:'strike',b:3.4,pl:.56,fv:1},'A quick cut that keeps the blood up.',[['sword',30,34,35,1.05],['lines',14,22,-30,.5]]],
 ['ch_brace','Braced Strike','Melee',14,8,0,{k:'strike',b:4.2,pl:.7,sdr:[.15,6],fv:1},'Strike from a braced stance, and take their answer on your armour.',[['sword',26,34,-30,.95],['helm',46,40,0,.5]]],
 ['ch_broad','Broad Cut','Area',16,8,0,{k:'cone',r:5,b:3.3,pl:.54,fv:1,pose:'sweep'},'A wide stroke at everything in front of you.',[['sword',22,32,-60,.9],['arc',40,30,0,.9]]],
 ['ch_horn','Horn of Javarin','Area',20,25,0,{k:'nova',r:8,b:2,pl:.32,stun:1.5,pose:'shout'},'A blast on the war-horn; the foes about you reel.',[['horn',30,34,0,1],['lines',48,30,0,.7]]],
 ['ch_trade','Trade Blows','Melee',15,10,0,{k:'strike',b:4.6,pl:.75,ls:.3,fv:1},'Take a cut to give a deeper one; their blood mends yours.',[['sword',22,32,-40,.85],['sword',42,32,40,.85],['heart',32,50,0,.45,'#7fd06a']]],
 ['ch_ring','Ring of Steel','Area',22,10,0,{k:'nova',r:4.5,b:3.6,pl:.6,fv:1,pose:'sweep'},'A full turn with the steel out.',[['cyc',32,32,0,1.1],['sword',32,32,45,.6]]],
 ['ch_fear','Fearless','Buff',20,45,0,{k:'buff',sec:12,dm:1.15,dr:.15},'Nothing in front of you is worth fearing.',[['fist',32,34,0,1],['chev',32,12,0,.45,'#ff8a3a']]],
 ['ch_fever','Battle-fever','Buff',0,60,0,{k:'buff',sec:15,dm:1.25,crit:.05,fvf:5},'Let the fever take you.',[['flame',32,34,0,1.05],['sword',32,40,0,.5]]],
 ['ch_grim','Grim Endurance','Heal',15,30,0,{k:'buff',sec:8,reg:.03,heal:.1},'Grit your teeth; the wounds close as you fight.',[['heart',32,34,0,.95,'#c8372d'],['fist',44,46,0,.45]]],
 ['ch_rage','Raging Steel','Melee',24,9,0,{k:'strike',b:6,pl:.95,fvs:1},'Pour all your fervour into one blow.',[['sword',32,34,0,1.15,'#ffd0a0'],['flame',46,18,0,.5]]],
 ['ch_pommel','Pommel Blow','Melee',12,14,0,{k:'strike',b:2.6,pl:.42,stun:1.6,pose:'bash'},'The pommel, between the eyes.',[['fist',30,34,0,.9],['burst',46,20,0,.5,'#ffd84a']]],
 ['ch_noq','No Quarter','Melee',28,16,0,{k:'strike',b:7,pl:1.1,exec:1,fvs:1},'A foe near its end gets none.',[['skull',32,28,0,.95],['sword',32,40,0,.6]]],
 ['ch_master','Weapon-master','P',r=>`You deal ${3*r}% more melee damage and land critical hits ${r}% more often.`,(r,X)=>{X.meleeMul*=1+.03*r;X.crit+=.01*r},[['sword',24,34,-20,.85],['axe',42,34,20,.75]]],
 ['ch_hard','Battle-hardened','P',r=>`You take ${2*r}% less damage and have ${3*r}% more Health.`,(r,X)=>{X.dmgRed+=.02*r;X.hpMul*=1+.03*r},[['helm',32,34,0,.95],['plus',46,46,0,.5]]],
 ['ch_relent','Relentless','P',r=>`Power returns ${8*r}% faster and your skills recover ${3*r}% sooner.`,(r,X)=>{X.pwRegenC*=1+.08*r;X.cdMul*=1-.03*r},[['chev',32,30,0,1,'#ff8a3a'],['lines',32,48,90,.5]]],
 ['ch_onsl','Onslaught','Melee',30,20,0,{k:'strike',n:3,iv:.24,b:3.4,pl:.55,fv:2,pose:'twin'},'Three hard blows, each on the heels of the last.',[['sword',22,34,-30,.8],['sword',32,28,0,.8],['sword',42,34,30,.8]]]];
/* v11.18 (RNG): a ranged skill for every calling (?rng=0 for the old): a bow for the Guardian and the Champion, a javelin for the Captain;
   and the Lore-master's sword arts. Their texts and effects are their own (world.js lmSwOn and SKFX.lm_*) */
const RNG_ON=!/[?&]rng=0/.test(location.search);
if(RNG_ON){
 NSK.guardian.push(['gd_bow','Warning Shot','Ranged',10,5,0,{k:'shot',r:35,b:3,pl:.5,proj:'arrow',pose:'bow',mul:'m',taunt:6,slow:3},'An arrow for the one that hangs back, and a call to come and fight.',[['bow',28,34,-20,1],['shield',46,44,0,.5,'#c9a24e']]]);
 NSK.champion.push(['ch_bow','Hunter’s Arrow','Ranged',8,4,0,{k:'shot',r:35,b:3.4,pl:.58,proj:'arrow',pose:'bow',mul:'m',fv:1},'An arrow for the foe that will not come to the blade.',[['bow',30,34,-20,1],['arrow',46,22,45,.65]]]);
 NSK.captain.push(['cp_jav','Herald’s Javelin','Ranged',12,6,0,{k:'shot',r:35,b:3.2,pl:.55,proj:'jav',pose:'throw',mul:'m',mark:[.1,8]},'A javelin for the foe that hangs back; your company marks it.',[['spear',30,32,-40,1],['target',46,44,0,.5]]]);
 NSK.loremaster.push(['lm_swcut','Lore-blade Cut','Melee',8,2.5,0,{k:'strike',b:3.6,pl:.6,mul:'s'},'',[['sword',30,34,30,1.05],['slash',46,20,0,.6]]],
  ['lm_storm','Call the Storm','Buff',20,18,0,{k:'buff',sec:15,mul:'s'},'',[['sword',32,40,0,1.05],['bolt',32,16,0,.6],['cloud',32,8,0,.5]]],
  ['lm_thrust','Thunder-thrust','Melee',18,8,0,{k:'strike',b:5,pl:.82,mul:'s'},'',[['sword',28,38,-45,1.05],['bolt',46,18,0,.55]]],
  ['lm_starc','Storm-arc','Melee',22,10,0,{k:'cone',r:4,b:3.2,pl:.52,mul:'s'},'',[['arc',32,32,0,1],['bolt',44,44,0,.45],['sword',22,22,-60,.55]]])}
const NSKLV=[2,4,6,8,11,13,16,19,22,25,28,31,34,37,40,43,46];
/* v10.26: skills added after the first fifteen keep a level of their own */
const SKLVX={gd_bow:1,ch_bow:1,cp_jav:1,lm_swcut:2,lm_storm:4,lm_thrust:6,lm_starc:10,bg_hide:1,ms_edge:3,ms_knock:5,ms_counter:9,ms_shsong:12,ms_ring:17,ms_stanza:24};
const NSKID={};
for(const c in NSK)NSKID[c]=NSK[c].map(a=>{if(typeof a==='string')return a;const[id,n,t]=a;
 if(t==='P')SKP[id]={id,n,pas:1,ic:'star',d:a[3],fx:a[4],em:a[5]};
 else{const[,,,cost,cd,ind,g,fl,em]=a;SKP[id]={id,n,t,ic:'star',cost,cd,ind:ind||0,g,d:gDesc(g,fl),em}}return id});
if(RNG_ON){for(const id of['gd_bow','ch_bow','cp_jav'])SKP[id].free=1;
 SKP.lm_swcut.d=(r,m)=>`Draw the sword at your side and cut at your target for ${V10(D_(3.6,.6,m,ST.spellMul))}. While the storm is in the blade, the cut looses a stroke of it too.`;
 SKP.lm_storm.d=(r,m)=>`Raise your sword to the sky and call the lightning down onto it: every foe within 4 m is struck for ${V10(D_(2.6,.44,m,ST.spellMul))} and stunned for a moment. For 15 s the blade holds the storm: your next ${6+(r>=3?1:0)+(r>=5?1:0)} sword blows, your automatic blows and the sword arts alike, each loose a stroke of lightning for ${V10(D_(1.8,.32,m,ST.spellMul))} that leaps on to one more foe within 5 m for half.`;
 SKP.lm_thrust.d=(r,m)=>`A lunging thrust at your target for ${V10(D_(5,.82,m,ST.spellMul))}. If the storm is in the blade, all of it goes into the foe: ${V10(D_(1.6,.3,m,ST.spellMul))} more for every stroke left, and it is stunned for 1.5 s (half as long on great foes).`;
 SKP.lm_starc.d=(r,m)=>`A wide sweep of the sword through every foe in front of you within 4 m, for ${V10(D_(3.2,.52,m,ST.spellMul))}. With the storm in the blade, lightning leaps from it to every foe struck for ${V10(D_(1.2,.22,m,ST.spellMul))} more (one stroke spent).`}
/* v10.26: the Runekeeper's two paths: the Storm-speaker (lightning, great single blows) and the Flame-speaker (fire that keeps burning) */
const RKPATH={storm:[['rs_spark','Spark','Spell',10,2.5,0,{k:'shot',b:4.2,pl:.7,col:0xbfe4ff},'A quick spark from stone to stone and away.',[['rstone',24,36,-15,.8,'#7a8290','#9fe0ff'],['bolt',44,24,0,.6,'#bfe4ff']]],
  ['rs_thunder','Thunder-word','Spell',18,6,1,{k:'shot',b:8,pl:1.3,col:0xbfe4ff},'Say the word and the air breaks.',[['bolt',32,32,0,1.15,'#bfe4ff'],['cloud',32,14,0,.6]]],
  ['rs_fork','Forked Lightning','Spell',22,10,1,{k:'shot',b:4.2,pl:.68,ar:4,col:0xbfe4ff},'It strikes one foe and leaps to those beside it.',[['bolt',22,34,-20,.8,'#bfe4ff'],['bolt',42,34,20,.8,'#bfe4ff']]],
  ['rs_sstone','Storm Runestone','Summon',26,30,1.5,{k:'stone',kind:'storm',sec:15,tick:1.6,b:3.2,pl:.52,r:14,col:0xbfe4ff},'A stone that gathers the storm and lets it go, again and again.',[['rstone',32,36,0,1.1,'#7a8290','#9fe0ff'],['bolt',48,16,0,.5,'#bfe4ff']]],
  ['rs_static','Static Charge','Debuff',14,12,0,{k:'debuff',mark:[.15,10],stun:1},'Hang a charge on a foe: every blow finds it.',[['swirl',32,32,0,.9,'#bfe4ff'],['bolt',32,32,0,.55,'#bfe4ff']]],
  ['rs_conduct','Conductor','P',r=>`Critical chance +${2*r}%, and your spells deal ${2*r}% more.`,(r,X)=>{X.crit+=.02*r;X.spellMul*=1+.02*r},[['rstone',32,34,0,.9,'#7a8290','#9fe0ff'],['rays',32,34,0,.8,'#bfe4ff',10,16,22]]],
  ['rs_skyfall','Skyfall','Spell',30,18,1.5,{k:'shot',b:13,pl:2.1,crit:1,sky:1,col:0xbfe4ff},'Call the lightning down out of a clear sky.',[['cloud',32,16,0,.95,'#5a606c'],['bolt',32,42,0,1,'#bfe4ff']]],
  ['rs_over','Overcharge','Buff',20,40,0,{k:'buff',sec:12,dm:1.2},'Let the storm into your own hands for a while.',[['fist',32,36,0,.95],['bolt',46,18,0,.6,'#bfe4ff']]],
  ['rs_calm','Eye of the Storm','Heal',24,30,1.2,{k:'buff',sec:8,reg:.03,heal:.12},'In the middle of the storm, a still place, and in it you mend.',[['eye',32,32,0,1,'#bfe4ff'],['heart',46,46,0,.45,'#7fd06a']]],
  ['rs_wrath','Wrath of the Sky','Spell',40,45,2,{k:'shot',b:20,pl:3.2,exec:1,sky:1,col:0xbfe4ff},'The last word of the storm. Twice as hard on a foe near the end of its strength.',[['cloud',32,16,0,1,'#3a3f4a'],['bolt',24,42,0,.8,'#bfe4ff'],['bolt',40,42,0,.8,'#bfe4ff']]]],
 flame:[['rf_ember','Ember-word','Spell',10,3,0,{k:'shot',b:2.4,pl:.4,dot:['ember',1.1,.2,6,'fire'],fire:1,proj:'fire',col:0xff8a30},'A small word that keeps burning.',[['rstone',24,36,-15,.8,'#7a8290','#ff9a40'],['flame',44,22,0,.6]]],
  ['rf_brand','Cinder Brand','Debuff',16,8,1,{k:'debuff',dot:['brand',2.2,.38,10,'fire'],fire:1,col:0xff8a30},'Burn a rune into the foe. It goes on burning long after.',[['flame',32,34,0,1.05],['rstone',32,40,0,.45]]],
  ['rf_kindle','Kindling','Spell',14,6,0,{k:'shot',b:3.6,pl:.6,ar:3,dot:['kindle',.9,.16,5,'fire'],fire:1,proj:'fire',col:0xff8a30},'Fire that catches on whatever stands close.',[['logs',32,44,0,.9],['flame',32,26,0,.8]]],
  ['rf_fstone','Flame Runestone','Summon',26,30,1.5,{k:'stone',kind:'fire',sec:15,tick:2,b:2,pl:.34,dot:['fstone',1,.18,6,'fire'],r:12,col:0xff8a30},'A stone with a fire inside it that will not go out.',[['rstone',32,36,0,1.1,'#7a8290','#ff9a40'],['flame',48,16,0,.5]]],
  ['rf_smoulder','Smouldering Ground','Area',22,14,1,{k:'nova',r:6,b:1.6,pl:.28,dot:['smoulder',1.4,.24,8,'fire'],fire:1,col:0xff8a30},'The ground about you smoulders, and so do they.',[['ground',32,46,0,1],['flame',22,28,0,.6],['flame',42,28,0,.6]]],
  ['rf_heat','Lasting Heat','P',r=>`Your fires burn ${8*r}% hotter.`,(r,X)=>{X.burnMul*=1+.08*r},[['flame',32,34,0,1],['plus',48,18,0,.5,'#ffd84a']]],
  ['rf_pyre','Pyre-rune','Debuff',26,16,1.2,{k:'debuff',dot:['pyre',4.2,.7,12,'fire'],fire:1,col:0xff8a30},'Write the rune of the pyre on a foe. It burns from within.',[['flame',32,32,0,1.2,'#ff6a20'],['rstone',32,46,0,.45]]],
  ['rf_forge','Breath of the Forge','Area',24,12,0,{k:'cone',r:7,b:3,pl:.5,dot:['forge',1.2,.22,6,'fire'],fire:1,col:0xff8a30},'Open the stones like the door of a forge.',[['anvil',32,42,0,.8],['flame',32,22,0,.8]]],
  ['rf_hearth','Hearth-warmth','Heal',24,30,1.2,{k:'buff',sec:12,reg:.03,heal:.1},'The warmth of a hearth fire, carried in a stone.',[['flame',32,34,0,.9,'#ffb060'],['heart',46,46,0,.5,'#7fd06a']]],
  ['rf_wild','Wildfire','Spell',40,45,1.5,{k:'shot',b:6,pl:1,ar:6,dot:['wildfire',3,.5,12,'fire'],fire:1,proj:'fire',col:0xff8a30},'Let the fire go where it likes.',[['flame',22,34,0,.8],['flame',42,34,0,.8],['flame',32,22,0,1]]]]};
/* balance (v10.26 measured): the Runekeeper's words hit 35% harder than the recipes above, to keep its even-level fights near 25 s */
for(const c in RKPATH)for(const a of RKPATH[c]){const g=a[6];if(g&&typeof g==='object'){if(g.b){g.b*=1.35;g.pl*=1.35}if(g.dot){g.dot=g.dot.slice();g.dot[1]*=1.35;g.dot[2]*=1.35}}}
for(const a of NSK.runekeeper){const g=a[6];if(g&&typeof g==='object'&&g.b){g.b*=1.35;g.pl*=1.35}}
for(const c in RKPATH)for(const a of RKPATH[c]){const[id,n,t]=a;if(t==='P')SKP[id]={id,n,pas:1,ic:'star',d:a[3],fx:a[4],em:a[5]};else{const[,,,cost,cd,ind,g,fl,em]=a;SKP[id]={id,n,t,ic:'star',cost,cd,ind:ind||0,g,d:gDesc(g,fl),em}}}
/* v10.26: the burglar hides only when it chooses to; the skill comes free with either path */
SKP.bg_hide={id:'bg_hide',n:'Hide',t:'Trick',ic:'eye',cost:0,cd:1.5,keep:1,free:1,max:1,d:()=>'Out of a fight, slip into hiding: foes do not see you until you strike, use a skill or come too close to one that is looking. Use it again to step out. The Sneak Attack, the Garrotte and the Shadow-strike are struck from hiding.',em:[['hood',32,32,0,1.05],['eye',46,46,0,.5]]};
/* emblems for the new skills, and for older skills that had none */
Object.assign(SKP.mark,{em:[['eye',32,30,0,1],['chev',32,52,0,.5,'#f2c14e']]});SKP.flight.em=[['wing',32,32,0,1.1],['lines',16,32,0,.6]];
SKP.barrage.em=[['arrow',22,30,-30,.7],['arrow',32,30,-30,.7],['arrow',42,30,-30,.7]];SKP.storm.em=[['cloud',32,20,0,.9],['bolt',26,44,0,.6],['bolt',40,44,0,.6]];SKP.wrath.em=[['cloud',32,18,0,.9,'#5a606c'],['bolt',32,42,0,.9],['burst',32,46,0,.6]];
if(window.SKI_ADD)for(const k in SKP)if(SKP[k].em)SKI_ADD(k,SKP[k].em);
/* inductions on older skills: spells, long shots, summons, traps and songs */
const IND={herald:2,archer:2,rallycry:1,kingsban:1.2,standard:1.5,courage:1,heartsk:2,merciful:1.2,barrage:1.2,firerain:1.5,trap:1,decoy:1.5,wildnet:1.5,respite:1,firearrow:.6,camp:2,
 frost:1,storm:1.5,ancient:.8,wolf:2.5,boar:2.5,bear:3,herbs:1.5,embers:1.2,wrath:2.5,sunlance:1.2,winter:2,mend:1.5,callwild:2,heal:1,chord:2,hymn:2.5,chorus:2,refrain:1,dirge:.6,caltrops:.6,piercej:.8,javstorm:1.2,volley:.6};
const NEEDT={heartsk:35,merciful:35,barrage:35,firerain:35,firearrow:35,fire:35,frost:35,storm:35,ancient:35,embers:35,sunlance:35,dirge:35,piercej:35,javstorm:35,volley:35};
for(const k in IND)if(SKP[k])SKP[k].ind=IND[k];for(const k in NEEDT)if(SKP[k])SKP[k].needT=NEEDT[k];
for(const k in SKP){const s=SKP[k];if(s.g&&!s.needT&&['strike','shot','debuff'].includes(s.g.k))s.needT=s.g.r||(s.g.k==='strike'?6:35)}

/* v10.42: the Champion's paths. Bloodletter: two blades, single foes, bleeds that stack three deep and finishers that tear them open.
   Steelstorm: a great two-handed blade, arcs and spins through a pack, and critical hits that come thick and hit hard */
const CHPATH={cbleed:[['cb_twin','Twin Cut','Melee',10,3,0,{k:'strike',n:2,iv:.16,b:2.6,pl:.42,fv:1,pose:'twin'},'Both blades, one on the heels of the other.',[['sword',24,34,-25,.9],['sword',40,34,25,.9]]],
  ['cb_lacer','Lacerate','Melee',12,5,0,{k:'strike',b:2.8,pl:.46,dot:['lacer',1.3,.24,12,'bleed'],stk:3,fv:1},'A cut that will not close.',[['sword',28,32,-20,1],['drop',46,44,0,.7,'#c8372d'],['drop',38,52,0,.5,'#c8372d']]],
  ['cb_open','Open the Wounds','Melee',18,9,0,{k:'strike',b:4.6,pl:.75,pb:.25,fvs:1},'Cut where they already bleed.',[['dagger',30,34,45,1],['drop',44,22,0,.6,'#c8372d'],['burst',46,46,0,.4,'#ff5a3c']]],
  ['cb_flurry','Flurry of Steel','Melee',22,12,0,{k:'strike',n:5,iv:.13,b:2,pl:.33,fv:1,pose:'twin'},'Five quick cuts, too fast to follow.',[['sword',20,36,-40,.7],['sword',32,30,0,.7],['sword',44,36,40,.7],['lines',32,52,0,.5]]],
  ['cb_cripple','Crippling Cut','Melee',14,12,0,{k:'strike',b:3,pl:.5,slow:5,dot:['cripple',1.2,.2,8,'bleed']},'Cut low, at the back of the knee.',[['dagger',30,30,135,.95],['tracks',44,46,0,.55],['drop',20,20,0,.45,'#c8372d']]],
  ['cb_frenzy','Blood-frenzy','Buff',15,40,0,{k:'buff',sec:12,dm:1.15,bleedB:.4},'The smell of it drives you on.',[['drop',32,34,0,1.05,'#c8372d'],['flame',32,16,0,.45]]],
  ['cb_whirl','Whirl of Blades','Area',22,12,0,{k:'nova',r:4.5,b:3,pl:.5,dot:['whirlb',.7,.13,8,'bleed'],fv:1,pose:'sweep'},'Both blades out, and a full turn.',[['cyc',32,32,0,1.05],['drop',46,46,0,.45,'#c8372d']]],
  ['cb_master','Blood-letting','P',r=>`Your bleeds deal ${10*r}% more, and your automatic blows open a bleed ${5*r}% more often.`,(r,X)=>{X.bleedMul*=1+.1*r;X.autoBleed+=.05*r},[['drop',26,36,0,.8,'#c8372d'],['drop',40,30,0,.8,'#c8372d']]],
  ['cb_drain','Bleed Them Dry','Melee',26,18,0,{k:'strike',b:5.5,pl:.9,cons:1,fvs:1},'Tear every wound open at once.',[['sword',32,34,0,1.1],['drop',22,48,0,.5,'#c8372d'],['drop',42,48,0,.5,'#c8372d']]],
  ['cb_harvest','Red Harvest','Melee',35,45,0,{k:'strike',n:8,iv:.15,b:1.7,pl:.28,dot:['harvest',.8,.14,8,'bleed'],stk:3,fvs:1,pose:'twin'},'A storm of cuts on one foe, each one opening a wound.',[['sword',22,36,-40,.8],['sword',42,36,40,.8],['drop',32,16,0,.6,'#c8372d']]]],
 cstorm:[['cs_arc','Great Arc','Area',12,4,0,{k:'cone',r:5.5,b:4.4,pl:.72,fv:1,pose:'sweep'},'A wide stroke of the great blade.',[['great',28,34,-60,.95],['arc',40,28,0,.85]]],
  ['cs_sunder','Sundering Blow','Melee',14,6,0,{k:'strike',b:5.6,pl:.92,kb:8,mark:[.1,8],fv:1},'A blow that splits shield and mail.',[['great',32,32,0,1.05],['crack',44,22,0,.6]]],
  ['cs_cyclone','Steel Cyclone','Area',20,8,0,{k:'nova',r:5,b:5,pl:.82,fv:1,pose:'sweep'},'Turn on your heel with the blade out.',[['cyc',32,32,0,1.1],['great',32,32,45,.55]]],
  ['cs_keen','Keen Edge','Buff',15,35,0,{k:'buff',sec:12,crit:.2},'Every edge finds a gap.',[['great',32,34,0,1],['rays',32,20,0,.55,'#ffffff',10,10,16]]],
  ['cs_quake','Earth-breaker','Area',24,14,0,{k:'nova',r:6,b:5.4,pl:.88,stun:1,pose:'bash'},'Bring the blade down; the ground shudders under them.',[['great',32,26,180,.85],['ground',32,46,0,1],['crack',32,42,0,.7]]],
  ['cs_reap','Reaping Sweep','Area',24,10,0,{k:'cone',r:6,b:6.2,pl:1,fvs:1,pose:'sweep'},'All your fervour in one great sweep.',[['great',26,34,-70,.95],['arc',40,30,0,1,'#ff8a3a']]],
  ['cs_crush','Crushing Stroke','Melee',22,12,0,{k:'strike',b:7.4,pl:1.2,crit:1,kb:12},'Down through helm and mail.',[['great',32,34,0,1.15],['burst',44,18,0,.55,'#ff5a3c']]],
  ['cs_master','Great-weapon Mastery','P',r=>`Your critical hits deal ${10*r}% more, and you land them ${r}% more often.`,(r,X)=>{X.critX+=.1*r;X.crit+=.01*r},[['great',32,34,0,1],['burst',46,18,0,.45,'#ffd84a']]],
  ['cs_trance','Battle-trance','Buff',20,50,0,{k:'buff',sec:10,crit:.1,cx:1},'For a while every opening is plain to see.',[['eye',32,32,0,1],['great',32,34,0,.55]]],
  ['cs_storm','Storm of Steel','Area',40,45,0,{k:'nova',r:5.5,n:5,iv:.42,b:3.6,pl:.6,lastc:1,fvs:1,pose:'sweep'},'Five spinning cuts through all about you.',[['cyc',32,32,0,1.15],['great',32,32,0,.6],['burst',32,32,0,.45,'#ffd84a']]]]};
for(const c in CHPATH)for(const a of CHPATH[c]){const[id,n,t]=a;if(t==='P')SKP[id]={id,n,pas:1,ic:'star',d:a[3],fx:a[4],em:a[5]};else{const[,,,cost,cd,ind,g,fl,em]=a;SKP[id]={id,n,t,ic:'star',cost,cd,ind:ind||0,g,d:gDesc(g,fl),em}}}
/* v10.42: the Minstrel's mercenary, hired with a song for either path; the Life-singer's is stronger and has arts of its own */
SKP.merc={id:'merc',n:'Hired Sword',t:'Summon',ic:'sword',cost:28,cd:5,ind:2,d:r=>{const k=1+.25*(r-1);return `Strike up a marching tune and a mercenary takes your coin and your side (${V10((12+3*(S.lvl-1))*k*(ST.allyHp||1))} Health, strikes for ${V10((1.4+.35*(S.lvl-1))*k*ST.spellMul*DK.ally*(ST.allyMul||1))}). Cast again to heal your Mercenary fully. Each rank makes it 25% stronger; at rank 3 its blows pull foes onto it, at rank 5 they also cut the foes beside its mark.${S.path==='lifesong'?' A Life-singer’s mercenary has 25% more Health and strikes 25% harder.':''}`},em:[['sword',24,34,-30,1],['round',42,40,0,.55],['note',46,16,0,.45]]};
SKP.ls_wage={id:'ls_wage',n:'Sellsword’s Wage',pas:1,ic:'star',d:r=>`Your mercenary has ${15*r}% more Health and strikes ${15*r}% harder.`,fx:(r,X)=>{X.allyMul*=1+.15*r;X.allyHp*=1+.15*r},em:[['round',32,34,0,.95,'#d9b24a'],['plus',46,18,0,.5]]};
SKP.ls_rally={id:'ls_rally',n:'Marching Song',t:'Command',ic:'star',cost:20,cd:20,d:r=>`A song your mercenary can fight to: for 15 s it strikes ${30+5*(r-1)}% harder and a third quicker, and it is healed for 20% of its Health.`,em:[['note',24,36,0,.8],['sword',42,28,30,.7],['chev',32,12,0,.4,'#f2c14e']]};
SKP.ls_cover={id:'ls_cover',n:'Hold Them Off',t:'Command',ic:'star',cost:18,cd:24,d:r=>`Your mercenary roars a challenge: every foe within 12 m of it turns on it for 6 s, and it takes ${40+5*(r-1)}% less damage for 8 s.`,em:[['round',32,34,0,1],['lines',48,30,0,.6]]};
SKP.ls_order={id:'ls_order',n:'Strike on the Beat',t:'Command',ic:'star',cost:15,cd:12,d:r=>`Your mercenary lands a heavy blow on your target for ${Math.round((2+.25*(r-1))*160)}% of its strike, always a critical hit, and stuns it for 1.5 s (half on great foes).`,em:[['sword',32,32,-45,1.05],['note',46,46,0,.5],['burst',46,18,0,.45,'#ffd84a']]};
if(window.SKI_ADD)for(const k in SKP)if(SKP[k].em)SKI_ADD(k,SKP[k].em);
const PATHS={
 captain:[{id:'leader',n:'Leader of Men',d:'Fights at the head of a sworn Herald and an Archer of the house, who grow far stronger and learn new arts as those skills are raised, training them up and lifting the whole company with words of courage, a healing cry and the standard of the house.',sk:['herald','valiant','htrain','archer','courage','rallycry','telling','lead','wound','standard']},
  {id:'warlord',n:'Battle-master',d:'A front-line fighter who drives into the fray with battle-cries and arts that strengthen the Captain. A plain Herald guards their back.',sk:['thrust','shout','herald','wound','rally','valiant','fury','telling','heir','kingsban']}],
 ranger:[{id:'marksman',n:'Marksman',d:'Master of the bow: poison arrows, fire arrows whose flames spread through a pack, volleys, and the killing shot. Two blades for close work, and a campfire to rest by.',sk:['swift','twin','camp','poison','keen','firearrow','lowcut','split','respite','heartsk','bladewhirl','eagle','marcher','firerain'],lv:[1,1,2,3,4,5,6,7,9,12,14,15,18,21]},
  {id:'trapper',n:'Trapper',d:'Still an archer, but one who wins by cunning: traps, snares and straw decoys that hold and hinder the enemy. Two blades for close work, and a campfire to rest by.',sk:['swift','twin','camp','trap','barbed','lowcut','snare','decoy','respite','merciful','bladewhirl','trapcraft','hunt','wildnet'],lv:[1,1,2,3,5,6,7,9,10,12,14,15,18,21]}],
 guardian:[{id:'defender',n:'Shield-warden',d:'Sword and shield. Much more Health (+25%) but softer blows (−10%): made to hold great packs and bosses, with shield attacks, heavy blows and a strong self-heal.',sk:['thrust','bash','taunt','wound','sweep','breath','wall','smash','telling','unbreak']},
  {id:'breaker',n:'Warbreaker',d:'Two-handed weapons and great damage (+12% melee): crushing blows, rage and execution, with only a light self-heal.',sk:['cleave','overpower','wound','berserk','devast','swind','execute','heavy','whirl','titan']}],
 loremaster:[{id:'elements',n:'Elementalist',d:'Lore of fire, light and frost: fire burns over time, light stuns, frost slows. A faithful wolf fights beside you.',sk:['fire','frost','flash','wolf','ancient','herbs','embers','sunlance','kindle','winter']},
  {id:'beasts',n:'Beast-caller',d:'Friend of beasts: call a wolf, a sabercat or a bear to fight beside you, two at a time, and heal and rouse them in battle. They wear the foe down; your own spells must finish it. One spell each of fire, frost and light.',sk:['wolf','fire','mend','frost','boar','flash','savage','bear','feral','callwild']}],
 minstrel:[{id:'warsong',n:'War-singer',d:'Every note a weapon: lingering dirges, ballads that sharpen your blows, and a crescendo of critical strikes. A hired mercenary watches your back.',sk:['pierce','dirge','heal','merc','ballad','coda','cry','crescendo','discord','voice','chorus'],lv:[1,1,3,4,5,7,9,12,15,18,21]},
  {id:'lifesong',n:'Life-singer',d:'Keeps the singer alive, and hires a mercenary to do much of the fighting: a stronger one than any War-singer finds (+25% Health and damage), with songs that drive it on, call foes onto it and land its heaviest blows. Healing airs mend you both; a ward of sound and a hymn that will not let you fall.',sk:['pierce','merc','heal','dirge','ls_wage','refrain','ls_rally','chord','ward','ls_cover','cry','healer','ls_order','anthem','hymn'],lv:[1,1,1,3,4,5,6,7,9,10,12,15,17,18,21]}],
 burglar:[{id:'shadow',n:'Shadow-stalker',d:'Hiding and poison. Out of a fight the Hide skill takes you into hiding when you choose; from there the Sneak Attack, the Garrotte and the Shadow-strike land terrible blows, but each gives you away until the fight is done. Poisoned blades do the rest (+10% melee).',sk:['poisonbl','throwk','sneak','flurry','envenom','shadowed','garrotte','smoke','venom','shadowstrike','bg_hide']},
  {id:'trick',n:'Trickster',d:'Thrown blades and dirty tricks: riddles that baffle, caltrops underfoot, a fan of blades for a whole pack and a smoke-pot to vanish behind. Still hides, still carries poison, and has the lightest fingers (better luck with what drops).',sk:['throwk','poisonbl','riddle','sneak','fan','caltrops','tumble','smoke','lightf','bladestorm','bg_hide']}],
 runekeeper:[{id:'storm',n:'Storm-speaker',d:'Lightning: few words, but each one a hammer-blow on a single foe, and a Storm Runestone that strikes on its own. Healing words still come to hand.',sk:RKPATH.storm.map(a=>a[0])},
  {id:'flame',n:'Flame-speaker',d:'Fire that keeps burning: brands and embers that eat at a foe long after the word is spoken, a Flame Runestone and smouldering ground. Healing words still come to hand.',sk:RKPATH.flame.map(a=>a[0])}],
 warden:[{id:'spear',n:'Spear-wall',d:'Spear and great shield, toe to toe (+15% Health): quick jabs, bleeding cuts, a shield bash and battle cry that pull foes onto you, and a tower wall to stand behind. Javelins on your back for whatever hangs back.',sk:['jab','sbash','bleedcut','javelin','bcry','phalanx','impale','towerw','sweepw','unyield']},
  {id:'javelin',n:'Javelineer',d:'Kills from range with cast javelins (+10% javelin damage): pinning casts, volleys, a cast that pierces a whole line and a storm of javelins. Shield and spear when they close.',sk:['javelin','jab','pinjav','bleedcut','sbash','strongarm','volley','bcry','piercej','javstorm']}]};
PATHS.champion=[{id:'cbleed',n:'Bloodletter',d:'Two blades and no mercy (bleeds +30%): quick twin cuts that open wounds, bleeds that stack three deep on one foe, and finishers that tear them all open at once. Made to bring down the one great foe, with a whirl of blades for when the pack closes in. Its automatic blows open bleeds of their own.',sk:CHPATH.cbleed.map(a=>a[0])},
 {id:'cstorm',n:'Steelstorm',d:'A great two-handed blade (+10% melee; critical hits 8% more often and 20% harder): wide arcs and spinning cuts through a whole pack, automatic blows that cut up to three foes at once, the third blow of each round cleaving all before you, and arts that make critical hits come thick and fast. A crushing stroke for the one foe still standing.',sk:CHPATH.cstorm.map(a=>a[0])}];
for(const c in PATHS)for(const p of PATHS[c]){const L=(p.lv||LV10).slice(0,p.sk.length),pr=p.sk.map((id,i)=>[id,SKLVX[id]||L[i]]);(NSKID[c]||[]).forEach((id,i)=>{if(!p.sk.includes(id))pr.push([id,SKLVX[id]||NSKLV[i]])});pr.sort((a,b)=>a[1]-b[1]);p.sk=pr.map(x=>x[0]);p.lv=pr.map(x=>x[1])}
for(const c in PATHS)for(const p of PATHS[c])p.list=p.sk.map((id,i)=>{if(!SKP[id])throw Error('no skill '+id);return Object.assign({},SKP[id],{id,lv:(p.lv||LV10)[i]})});
/* the burglar's thrown blade is a hatchet for Dwarves and Men, a knife for Elves and Hobbits */
for(const p of PATHS.burglar)for(const q of p.list){const N={throwk:['Throwing Knife','Throwing Hatchet'],fan:['Fan of Knives','Fan of Hatchets'],bladestorm:['Storm of Knives','Storm of Hatchets']}[q.id];if(N){Object.defineProperty(q,'n',{get:()=>N[thrH()?1:0],enumerable:true});if(q.id==='throwk')Object.defineProperty(q,'ic',{get:()=>thrH()?'axe':'dagger',enumerable:true})}}
for(const k of['throwk','fan','bladestorm'])Object.defineProperty(SKP[k],'n',{get:()=>skOfAny(k).n,enumerable:true});
const pathOf=(c,p)=>(PATHS[c]||[]).find(q=>q.id===p)||null,curPath=()=>S&&pathOf(S.call,S.path),skList=()=>{const p=curPath();return p?p.list:[]};
const skOfAny=id=>PATHS.burglar[0].list.concat(PATHS.burglar[1].list).find(q=>q.id===id);
const BARN=16,skMax=s=>s.max||(s.pas?3:5),skOf=id=>skList().find(s=>s.id===id),skHas=id=>!!skOf(id)&&(S.rk[id]||0)>0,skName=id=>(SKP[id]||{}).n||id;
const spTotal=lv=>lv+1+Math.floor(lv/2);
function migrateSk21(){if(S.v21)return;S.v21=1;if(S.path)S.sp=(S.sp||0)+Math.floor((S.lvl||1)/2)}
function barMig16(){if(!S||S.bar16)return;S.bar16=1;const b=S.bar||[];if(b.length<=10){S.bar=b.slice(0,5).concat([null,null,null],b.slice(5,10));while(S.bar.length<16)S.bar.push(null)}}
function barSkill(i){if(S&&!S.bar16)barMig16();const id=S.bar&&S.bar[i],s=id&&skOf(id);return s&&!s.pas&&skHas(id)?s:null}
function barPut(id){barMig16();S.bar=S.bar||Array(BARN).fill(null);while(S.bar.length<BARN)S.bar.push(null);if(S.bar.includes(id))return;const i=S.bar.indexOf(null);if(i>=0)S.bar[i]=id}
/* start a path: the two level-1 skills are learned at once with the two starting points */
/* v11.18 (RNG): characters made before get the new skills up to their level at rank 1, free, on the bar where there is room */
function migrate1118(){if(!RNG_ON||!S||S.v1118||!S.path)return;S.v1118=1;const N=['gd_bow','ch_bow','cp_jav','lm_swcut','lm_storm','lm_thrust','lm_starc'];
 for(const s of skList())if(N.includes(s.id)&&s.lv<=S.lvl&&!S.rk[s.id]){S.rk[s.id]=1;if(!s.pas)barPut(s.id)}}
function choosePath(p){S.path=p;S.v1118=1;S.rk={};S.bar=Array(BARN).fill(null);S.sp=spTotal(S.lvl);S.spent=S.spent||{at:{},rk:{}};S.spent.rk={};S.ally={};
 for(const s of skList().filter(s=>s.lv===1)){if(s.free)continue;if(S.sp<1)break;S.sp--;S.rk[s.id]=1;if(!s.pas)barPut(s.id)}
 for(const s of skList())if(s.free&&!S.rk[s.id]){S.rk[s.id]=1;barPut(s.id)}}
function migratePaths(){if(S.v7)return;S.path=null;S.rk={};S.bar=Array(BARN).fill(null);S.sp=spTotal(S.lvl);S.spent=S.spent||{at:{},rk:{}};S.spent.rk={};S.ally={};delete S.treeNote;S.v5=1;S.v7=1;S.pathNote=1}
function migrateTree(){}

let ST={allyHp:1,allyMul:1,lead:0,trapMul:1,trapHold:0,trapMax:3,meleeMul:1,rangedMul:1,spellMul:1,dmgRed:0,crit:.03,hpRegen:.3,pwRegenC:9,pwRegenO:45,dmgMul:1,dodgeCost:15,runMul:1,pwRegen:1,cdMul:1,skMul:1,healMul:1,blockMul:1,shadowMul:1,sellMul:1};
const hasT=k=>false;
function xpNeedL(l){/* v11.15: a little more each level (x1.10 at 1 to x1.20 at 49) */return Math.round((300+200*l)*(1.1+.1*Math.max(0,l-1)/48)/10)*10}
function xpNeed(){return xpNeedL(S.lvl)}
function XPT(l){let t=0;for(let i=1;i<l;i++)t+=xpNeedL(i);return t}
var VSUM=null;const attrBk=k=>k==='wil'&&S.call==='loremaster'&&has('book')?2:0,attrP=k=>S.at[k]+attrBk(k)+(VSUM?VSUM[k]:0)+(S.gear?gearAttr(k):0)/(10*LVNS()),attrE=k=>{const n=10*LVNS(),v=VSUM?VSUM[k]:0;return Math.round(S.at[k]*n)+(attrBk(k)?Math.round(attrBk(k)*n):0)+(v?Math.round(v*n):0)+(S.gear?gearAttr(k):0)};/* v10.82: attributes are shown as ratings (ten for each point at level 1, growing with your level); attrP is what they count for: points against your level */
function pwMax(){return Math.round((80+S.lvl*20+10*((S.at?attrP('wil'):5)-5))*(ST.pwMul||1))}
function initAttrs(){S.at={mig:5,agi:5,wil:5,vit:5};for(const m of [AMOD[S.anc],AMOD[S.call]])for(const k in m)S.at[k]+=m[k]}
function recalc(){
 VSUM=virtSum();const x=k=>attrP(k)-5;
 ST=Object.assign(ST,{meleeMul:1+.05*x('mig'),rangedMul:1+.05*x('agi'),spellMul:1+.05*x('wil'),dmgRed:clamp(.015*x('mig'),0,.4)+(S.anc==='dwarf'?.1:0),
  crit:clamp(.03+.015*x('agi')+(S.anc==='elf'?.05:0),0,.6),hpRegen:/[?&]regen=0/.test(location.search)?.06*attrP('vit')*(1+.05*(S.lvl-1)):.03*attrP('vit')*(1+.02*(S.lvl-1)),/* v11.15: slower, and (world.js) only once not hurt for 5 s */pwRegenC:9*(1+.03*(S.lvl-1))*(1+.03*x('wil')),pwRegenO:45});
 ST.parry=clamp(.05+.005*x('agi'),.02,.15);ST.block=clamp(.1+.005*x('mig'),.05,.2);Object.assign(ST,{indMul:1,hpMul:1,allyMul:1,allyHp:1,lead:0,trapMul:1,trapHold:0,trapMax:3,cdMul:1,pwMul:1,runMul:1,healMul:1,resist:0,javMul:1,burnMul:1,stlMul:1,poiMul:1,stlT:0,luck:0,dodgeCost:15,bleedMul:1,critX:0,autoBleed:0});
 /* v10.42: the Champion hits hardest of all (+20% melee); the Bloodletter's bleeds bite deeper, the Steelstorm crits more and harder; a Life-singer's mercenary is a stronger one */
 if(S.call==='champion'){ST.meleeMul*=1.2;if(S.path==='cbleed')ST.bleedMul*=1.3;else if(S.path==='cstorm'){ST.meleeMul*=1.1;ST.crit+=.08;ST.critX+=.2}}if(S.path==='lifesong'){ST.allyMul*=1.25;ST.allyHp*=1.25}if(S.path==='beasts')ST.allyMul*=.55;/* v10.80: the Beast-caller's beasts bite softer */
 if(S.path==='defender'){ST.hpMul*=1.25;ST.meleeMul*=.9}else if(S.path==='breaker')ST.meleeMul*=1.12;else if(S.path==='spear')ST.hpMul*=1.15;else if(S.path==='javelin')ST.javMul=(ST.javMul||1)*1.1;else if(S.path==='shadow')ST.meleeMul*=1.1;else if(S.path==='trick')ST.luck=(ST.luck||0)+3;
 if(S.rk&&S.v7)for(const s of skList())if(s.pas&&skHas(s.id))s.fx(S.rk[s.id],ST);
 if(DUAL(S.call)&&S.call!=='champion')ST.meleeMul=ST.meleeMul/(1+.05*x('mig'))*(1+.05*x('agi'));
 if(S.eq){const wp=1+wpnB()*.012,o=EQ('off');if(S.call==='ranger'){ST.rangedMul*=1+rangedB()*.012;ST.meleeMul*=1+meleeB()*.012}else if(S.call==='burglar'||S.call==='champion')ST.meleeMul*=1+meleeB()*.012;else if(S.call==='loremaster'||S.call==='minstrel'||S.call==='runekeeper')ST.spellMul*=wp;else ST.meleeMul*=wp;if(S.call==='warden')ST.javMul=(ST.javMul||1)*(1+rangedB()*.012);if(o&&o.bl)ST.block+=PCTR(o.bl)/100;if(S.smsh)ST.block*=.75;if(o&&o.hp)ST.hpMul*=1+PCTR(o.hp)/100;const J=jewelSum();ST.hpMul*=1+J.hp/100;ST.pwMul*=1+J.pw/100;ST.cdMul*=1-J.cd/100;ST.resist=Math.min(.6,ST.resist+J.res/100)}
 {const V_=VSUM||{};ST.hpRegen*=1+(V_.hpr||0);ST.pwRegenC*=1+(V_.pwr||0);ST.block+=V_.blk||0;ST.parry=Math.min(.25,ST.parry+(V_.par||0))}/* v10.81: worn virtues */
 {const f=S.fb||{},on=k=>f[k]&&f[k][0]>0?f[k][1]:0;ST.hpMul*=1+on('hp');ST.runMul*=1+on('run');const d=1+on('dmg');ST.meleeMul*=d;ST.rangedMul*=d;ST.spellMul*=d;ST.dmgRed+=on('def')}
 {const b=S.sb||{},on=k=>b[k]&&b[k][0]>0?b[k][1]:0,d=1+on('war');ST.meleeMul*=d;ST.rangedMul*=d;ST.spellMul*=d;ST.dmgRed+=on('ward');ST.crit+=on('keen');ST.cdMul*=1-on('swift')}sxBonus();ST.dmgRed=Math.min(.6,ST.dmgRed);ST.cdMul=Math.max(.6,ST.cdMul);ST.indMul=Math.max(.4,ST.indMul||1);ST.dmgMul=ST.meleeMul;
 S.hpMax=Math.max(5,Math.round((S.hpBase+3*(S.lvl-1)+2*x('vit'))*(S.eq?1:(S.banner?1.1:1))*(S.hpBuff||1)*(ST.hpMul||1)));S.hp=Math.min(S.hp,S.hpMax);S.mor=Math.min(S.mor,morMax())}
function gainXP(n){if(S.lvl>=LVMAX)return;if(S.anc==='man')n=Math.round(n*1.1);S.xp+=n;while(S.xp>=xpNeed()&&S.lvl<LVMAX){S.xp-=xpNeed();S.lvl++;S.sp+=1+(S.lvl%2===0?1:0);S.spNag=1;spNagAt=Date.now()+20000;recalc();S.hp=S.hpMax;SFX.level();chron('Reached level '+S.lvl+'.');const nw=skList().filter(q=>q.lv===S.lvl);
 if(S.lvl===5)setTimeout(crQuestCheck,3500);if(window.LRH&&S.lvl===LRH.RULE.level)setTimeout(LRH.quest,12000);if(S.lvl===10)setTimeout(()=>toast('Skirmishes are open<br><span style="font-size:14px">Open the menu and choose Skirmishes: fights on fenced grounds all over the land, for experience and Valour Marks.</span>','quest'),6000);toast(`Level ${S.lvl}<br><span style="font-size:14px">+${1+(S.lvl%2===0?1:0)} skill point${S.lvl%2===0?'s':''}${nw.length?`<br><b>New skill to learn: ${nw.map(q=>q.n).join(', ')}</b>`:''}${S.path?'':'<br><b>Choose your path on the Skills page</b>'}<br>Open Skills to spend them</span>`,'quest')}render()}
function attrNow(k){const x=attrP(k)-5,p=v=>(v>=0?'+':'')+Math.round(v)+'%';
 return k==='mig'?`Melee ${p(5*x)} · damage taken ${Math.round(-ST.dmgRed*100)}%`:k==='agi'?`Ranged ${p(5*x)} · critical ${Math.round(ST.crit*100)}%`:k==='wil'?`Spells ${p(5*x)} · Power ${pwMax()}`:`Health ${S.hpMax*10} · ${Math.round(ST.hpRegen*10)} Health a second in combat, once not hurt for 5 s`}
let respecArm=false,barSel=null;
/* ---------- crafting page: choose a craft (at the Master of Crafts), see recipes anywhere, craft at a bench ---------- */
let craftAt=null,crTier=null,crArm=null;
function openCraft(mode){craftAt=mode||null;crTier=null;crArm=null;openBook('craft')}
const CRHOW=`<b>How crafting works</b><ul>
 <li><b>One craft for each character:</b> Metalsmith, Scholar or Forester, chosen here at the crafting hall from level 5.</li>
 <li><b>Gather in the wild.</b> The spots of your own craft show themselves to you, and only to you: ore veins, herb patches, stands of timber (green dots on the minimap). Each gives one or two materials and grows back in a day. Foresters also take hides from the wolves, Vilkar, bears and boars they kill.</li>
 <li><b>Buy supplies.</b> Every recipe also needs something the land will not give you: flux, vials, vellum, string, varnish or thread. Any provisioner sells them.</li>
 <li><b>Craft at a bench.</b> There is a crafting bench in every town and camp, and here in the hall a forge, a scholar’s desk and a wood-bench.</li>
 <li><b>Rise in rank.</b> An Apprentice works the materials of Javarin and Senigir (levels 1–15); a Journeyman those of Akmenor, Kapalun and Speigar (13–31); a Master those of the far North (31–50). Gathering and crafting raise your rank.</li>
 <li><b>What you make is better than a trader’s.</b> Crafted weapons and armour are always Fine or better, and now and then Rare, Epic or even Legendary. A Scholar’s brewed potions are stronger than any healer’s tonic.</li></ul>`;
function drawCraft(){const el=$('#v-craft'),C_=S.craft&&CRAFTS[S.craft],rk=crRank(),acts=[];
 const ic=c=>MATSVG(c==='metalsmith'?'ore':c==='scholar'?'herb':'wood',1);
 let h=`<div class="skp-top"><div class="skp-who"><b>Crafting</b><span>${C_?`${CRANK[rk-1]} ${C_.n} · ${S.cx||0} craft experience`:S.lvl<5?'Crafting opens at level 5':'Choose a craft at Baltamur’s crafting hall'}</span></div>
  <div class="skp-pts"><span class="${craftAt?'have':''}">${craftAt==='master'?'With the Master of Crafts':craftAt==='bench'?'At a crafting bench':'Not at a bench'}</span></div></div>`;
 if(!C_){
  h+=`<div class="skp-tree cr-how">${CRHOW}</div><div class="cr-pick">${Object.keys(CRAFTS).map(c=>{const K=CRAFTS[c];return `<div class="skp-det cr-card"><div class="skp-dh"><span class="ic cric">${ic(c)}</span><div><h3>${K.n}</h3><div class="skp-ty">Gathers from ${K.g}</div></div></div>
   <div class="skp-d"><b>Makes</b> ${K.make}.<br><b>Supplies</b> ${K.sup}, from provisioners.</div>
   ${craftAt==='master'&&S.lvl>=5?`<div class="skp-acts"><button class="skp-act go" data-pick="${c}">${crArm===c?'Tap again: become a '+K.n:'Become a '+K.n}</button></div>`:`<div class="skp-note">${S.lvl<5?'You can choose a craft from level 5.':'Choose with Master Dailid Evenhand, in the crafting hall on the west side of Baltamur.'}</div>`}</div>`}).join('')}</div>`;
  el.innerHTML=h;el.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const c=b.dataset.pick;if(crArm!==c){crArm=c;return drawCraft()}crArm=null;S.craft=c;S.cx=0;SFX.level();chron(`Became an Apprentice ${CRAFTN(c)}.`);
   toast(`Apprentice ${CRAFTN(c)}<br><span style="font-size:14px">Look for ${CRAFTS[c].g} in the wild: they show as green dots on your minimap.</span>`,'quest');if(W3.propUpd)W3.propUpd();render();save();drawCraft()});return}
 const t=crTier||rk,R_=RCP[S.craft],nx=rk<3?CRXP[rk]:0,pc=rk<3?Math.min(100,((S.cx||0)-CRXP[rk-1])/(nx-CRXP[rk-1])*100):100;
 h+=`<div class="cr-head skp-tree"><div class="cr-rank"><span class="ic cric">${ic(S.craft)}</span><div><b>${CRANK[rk-1]} ${C_.n}</b><div class="xpbar"><i style="width:${pc}%"></i><span>${rk<3?`${S.cx||0} / ${nx} to ${CRANK[rk]}`:'Master of your craft'}</span></div></div></div>
  <div class="skp-paths">${[1,2,3].map(i=>`<button data-tier="${i}" class="${i===t?'on':''}">${CRANK[i-1]}<small>${rk>=i?'levels '+CTIER[i-1][0]+'–'+CTIER[i-1][1]:'locked'}</small></button>`).join('')}</div>
  <div class="skp-note">${craftAt?'You are at a bench: you can craft here.':'Go to a crafting bench in any town or camp to craft. You can look at the recipes anywhere.'} Materials of this rank come from ${MATWHERE(t)}.</div>`;
 h+='<div class="cr-list">';
 R_.forEach((r,i)=>{const need=rcpNeed(r,t),okM=need.every(([k,n])=>(S.inv[k]||0)>=n),can=craftAt&&rk>=t&&okM,[lo,hi]=CTIER[t-1],lv=Math.max(lo,Math.min(hi,S.lvl));
  let out,oic;if(r[1].pot){const pt=Math.max(t*2-1,Math.min(t*2,potTier(S.lvl))),id='p:'+r[1].pot+pt;out=`2 × ${ITEMS[id].n}`;oic=iico(id,ITEMS[id])}else{const G=GT[r[1].gt];out=`Level ${lv} · Fine or better${G.cls.includes(S.call)?' · <em>for your calling</em>':''}`;oic=icon(G.ic)}
  h+=`<div class="cr-row${rk<t?' lock':''}"><span class="tic">${oic}</span><div class="cr-mid"><b>${r[0]}</b><div class="skp-ty">${out}</div><div class="cr-need">${need.map(([k,n])=>{const hv=S.inv[k]||0;return `<span class="${hv>=n?'ok':'no'}">${ITEMS[k].n} ${hv}/${n}</span>`}).join('')}</div></div>
   <button class="skp-act go cr-go" data-make="${i}" ${can?'':'disabled'}>${rk<t?CRANK[t-1]:'Craft'}</button></div>`});
 if(t===3)h+=sxCraftRows(rk);h+='</div></div>';
 const mats=Object.keys(S.inv).filter(k=>ITEMS[k]&&ITEMS[k].mat).sort((a,b)=>KORD(a)-KORD(b)||a.localeCompare(b));
 h+=`<div class="skp-det cr-mats"><h3>Your materials</h3>${mats.length?`<div class="cr-mg">${mats.map(k=>`<span title="${ITEMS[k].d}">${iico(k,ITEMS[k])}<b>${ITEMS[k].n}</b><i>${S.inv[k]}</i></span>`).join('')}</div>`:'<div class="skp-note">None yet. Gather out in the wild, and buy supplies from a provisioner.</div>'}
  <details class="cr-hw"><summary>How crafting works</summary>${CRHOW}</details>${craftAt==='master'?`<div class="skp-acts"><button class="skp-act2" id="crchg">${crArm==='x'?'Tap again: give up your craft':'Change craft · '+(20*S.lvl)+' pennies (you start again as an Apprentice)'}</button></div>`:''}</div>`;
 el.innerHTML=h;
 el.querySelectorAll('[data-tier]').forEach(b=>b.onclick=()=>{crTier=+b.dataset.tier;drawCraft()});
 el.querySelectorAll('[data-make]').forEach(b=>b.onclick=()=>{craftMake(+b.dataset.make,t);drawCraft()});sxCraftWire(el);sxDetWire(el);
 const cg=$('#crchg');if(cg)cg.onclick=()=>{const c=20*S.lvl;if(crArm!=='x'){crArm='x';return drawCraft()}crArm=null;if(S.coin<c){toast(`That costs ${c} pennies.`,'note');return drawCraft()}S.coin-=c;chron(`Gave up the craft of the ${CRAFTN(S.craft)}.`);S.craft=null;S.cx=0;if(W3.propUpd)W3.propUpd();render();save();drawCraft()}}
function crQuestCheck(){if(S&&S.lvl>=5&&!S.craft&&!S.q.crafthall&&QUESTS.crafthall)qStart(QUESTS.crafthall)}
/* ---------- the vault (each character) and shared storage (every character on this device) ---------- */
const VUP=[200,400,700,1100,1600,2200,2900,3700],VMAX=120,SHMAX=100,SHK=KEY+'_shared';
function vaultInit(){S.vault=S.vault||{cap:40,cur:0,tabs:[{n:'Arms and armour',it:{}},{n:'Potions and food',it:{}},{n:'Materials',it:{}},{n:'Keepsakes',it:{}}]}}
const vUsed=()=>S.vault.tabs.reduce((a,t)=>a+Object.keys(t.it).length,0);
function shGet(){try{const o=JSON.parse(localStorage.getItem(SHK));if(o&&o.it){if(o.g)for(const k in o.g)regear(o.g[k]);return o}}catch(e){}return{cap:20,it:{},g:{},n:0}}
function shPut(o){try{localStorage.setItem(SHK,JSON.stringify(o))}catch(e){}}
const shItem=(id,SH)=>{if(id.startsWith('sg:')){const G=SH.g[id.slice(3)];if(!G)return null;const T_=GTJ(G.t);return{_g:G,n:G.n,ic:T_.ic,rar:G.rar,val:G.val,lv:G.lv,gt:G.t,gear:1,jw:G.jw}}return ITEMS[id]};
let vMode='vault';
function openVault(k){vaultInit();bookOpen=true;W3.pause(true);$('#shop').classList.remove('hid');drawVault(k)}
function drawVault(k){vaultInit();const V=S.vault,SH=shGet(),N=NPC[k],acts=[];let h='';
 const tile=(id,I,n,fn,sub)=>{h+=`<button class="tile" data-i="${acts.length}"><span class="tic" style="color:${I.pc||RARC[I.rar||0]}">${iico(id,I)}</span><b style="color:${RARD[I.rar||0]}">${I.n}</b><small>${n>1?'×'+n:''}${sub?(n>1?' · ':'')+sub:''}</small></button>`;acts.push(fn)};
 const pFull=id=>!S.inv[id]&&Object.keys(S.inv).length>=BAGMAX;
 h+=`<div class="shophd"><h3>${N.n}</h3><span>${S.coin} silver pennies</span><span id="shopx" role="button">×</span></div>
  <div class="vtabs"><button data-vm="vault" class="${vMode==='vault'?'on':''}">Your vault</button><button data-vm="shared" class="${vMode==='shared'?'on':''}">Shared storage</button></div>
  <div class="mini repsh">${vMode==='vault'?'Your own vault: whatever you leave here waits for you at any vault-keeper.':'Shared storage is the same for every character you play on this device: leave something here, and another of your characters can take it out.'} Tap a thing to move it.</div><div class="vwrap"><div class="vcol"><h3 class="sellh">Your pack · ${Object.keys(S.inv).length}/${BAGMAX}</h3><div class="tiles">`;
 const ks=Object.keys(S.inv).filter(id=>{const I=IT(id);return I&&!I.quest}).sort((a,b)=>KORD(a)-KORD(b));
 ks.forEach(id=>{const I=IT(id),n=S.inv[id];tile(id,I,n,()=>{
  if(vMode==='vault'){const T_=V.tabs[V.cur];if(!T_.it[id]&&vUsed()>=V.cap)return toast('The vault is full. Buy more room, or take something out.','note');T_.it[id]=(T_.it[id]||0)+n;delete S.inv[id]}
  else{const used=Object.keys(SH.it).length;if(id.startsWith('g:')){if(used>=SH.cap)return toast('Shared storage is full.','note');const G=S.gear[id.slice(2)];SH.n=(SH.n||0)+1;SH.g[SH.n]=G;SH.it['sg:'+SH.n]=1;delete S.gear[id.slice(2)];delete S.inv[id]}
   else{if(!SH.it[id]&&used>=SH.cap)return toast('Shared storage is full.','note');SH.it[id]=(SH.it[id]||0)+n;delete S.inv[id]}shPut(SH)}
  if(S.quick===id)S.quick=null},I.lv?'level '+I.lv:'')});
 if(!ks.length)h+='<p class="mini">Your pack is empty.</p>';
 h+='</div></div><div class="vcol">';
 if(vMode==='vault'){const T_=V.tabs[V.cur];h+=`<h3 class="sellh">Vault · ${vUsed()}/${V.cap}</h3><div class="vareas">${V.tabs.map((t,i)=>`<button data-va="${i}" class="${i===V.cur?'on':''}">${t.n}<i>${Object.keys(t.it).length}</i></button>`).join('')}<button id="vren" title="Rename this area">✎ Rename</button></div><div class="tiles">`;
  Object.keys(T_.it).sort((a,b)=>KORD(a)-KORD(b)).forEach(id=>{const I=IT(id);if(!I)return;tile(id,I,T_.it[id],()=>{if(pFull(id))return toast('Your pack is full.','note');S.inv[id]=(S.inv[id]||0)+T_.it[id];delete T_.it[id]},I.lv?'level '+I.lv:'')});
  if(!Object.keys(T_.it).length)h+='<p class="mini">Nothing in this area yet.</p>';
  const ui=(V.cap-40)/10;h+=`</div>${V.cap<VMAX?`<button class="c vup" id="vup" ${S.coin<VUP[ui]?'disabled':''}>Buy 10 more slots · ${VUP[ui]} pennies<small>${V.cap} now, up to ${VMAX}. Each enlargement costs more than the last.</small></button>`:'<p class="mini">Your vault is as large as it can be.</p>'}`}
 else{const used=Object.keys(SH.it).length;h+=`<h3 class="sellh">Shared storage · ${used}/${SH.cap}</h3><div class="tiles">`;
  Object.keys(SH.it).forEach(id=>{const I=shItem(id,SH);if(!I)return;tile(id,I,SH.it[id],()=>{const S2=shGet();if(id.startsWith('sg:')){if(Object.keys(S.inv).length>=BAGMAX)return toast('Your pack is full.','note');const G=S2.g[id.slice(3)];S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;S.gear[S.gearN]=G;S.inv['g:'+S.gearN]=1;delete S2.g[id.slice(3)];delete S2.it[id]}
   else{if(pFull(id))return toast('Your pack is full.','note');S.inv[id]=(S.inv[id]||0)+S2.it[id];delete S2.it[id]}shPut(S2)},I.lv?'level '+I.lv:'')});
  if(!used)h+='<p class="mini">Nothing here yet.</p>';const ui=(SH.cap-20)/10;h+=`</div>${SH.cap<SHMAX?`<button class="c vup" id="vup" ${S.coin<VUP[ui]?'disabled':''}>Buy 10 more slots · ${VUP[ui]} pennies<small>${SH.cap} now, up to ${SHMAX}, shared by all your characters.</small></button>`:'<p class="mini">Shared storage is as large as it can be.</p>'}`}
 h+='</div></div>';
 const el=$('#shop');el.innerHTML=h;$('#shopx').onclick=closeBook;
 el.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{acts[+b.dataset.i]();SFX.pick();render();save();drawVault(k)});
 el.querySelectorAll('[data-vm]').forEach(b=>b.onclick=()=>{vMode=b.dataset.vm;drawVault(k)});
 el.querySelectorAll('[data-va]').forEach(b=>b.onclick=()=>{V.cur=+b.dataset.va;drawVault(k)});
 const rn=$('#vren');if(rn)rn.onclick=()=>{const n=prompt('Name this area of your vault',V.tabs[V.cur].n);if(n&&n.trim()){V.tabs[V.cur].n=n.trim().slice(0,20);save();drawVault(k)}};
 const up=$('#vup');if(up)up.onclick=()=>{if(vMode==='vault'){const c=VUP[(V.cap-40)/10];if(S.coin<c)return;S.coin-=c;V.cap+=10}else{const S2=shGet(),c=VUP[(S2.cap-20)/10];if(S.coin<c)return;S.coin-=c;S2.cap+=10;shPut(S2)}SFX.coin();render();save();drawVault(k)}}
/* ---------- deeds: long tallies kept for each character; ten of them award a portrait frame (frames.js) ----------
   S.dk[family] counts kills (W3.fam), S.dcr things crafted, S.dd[id] = the day a deed was done, S.pfr the frame worn. */
const DCAT=[['slay','Slayer'],['great','Great foes'],['far','Explorer'],['quest','Quests'],['epic','The Long Road'],['craft','Crafting'],['sets','Armour sets'],['folk','Fellowship'],['lvl','Renown']];
const dK=f=>(S.dk&&S.dk[f])||0,dBooks=b=>Object.values(QUESTS).filter(q=>q.ep&&q.ep[0]===b).every(q=>qDone(q.id));
const dPlaces=()=>Object.keys(LOC).filter(k=>LOC[k].kind&&S.known[k]).length,dPlacesN=()=>Object.keys(LOC).filter(k=>LOC[k].kind).length;
const dGreat=()=>Object.keys(LAIRS).filter(k=>S.f['boss_'+k]).length,dQuests=()=>Object.keys(S.q).filter(id=>QUESTS[id]&&!QUESTS[id].auto&&S.q[id].st==='done').length;
const dRep=l=>Object.keys(FAC).filter(f=>(S.rep&&S.rep[f]||0)>=l).length,dRank=()=>S.craft?crRank():0;
const DEEDS=[
 ['tales','quest','At the Crossroads','See all eight tales of choice through to an end, one in each land.',8,()=>typeof CSTORY!=='undefined'?CSTORY.filter(t=>qs(t.start)&&t.end()).length:0,{coin:250}],
 ['wolf1','slay','Wolf-hunter','Slay 30 wolves and Vilkar.',30,()=>dK('wolf'),{coin:60}],
 ['wolf2','slay','Wolfsbane','Slay 150 wolves and Vilkar.',150,()=>dK('wolf'),{fr:'wolfsbane'}],
 ['orc1','slay','Vagil-cleaver','Slay 40 vagils and Alkar.',40,()=>dK('orc'),{coin:60}],
 ['orc2','slay','Alkar-breaker','Slay 200 vagils and Alkar.',200,()=>dK('orc'),{fr:'ironfang'}],
 ['und1','slay','Barrow-cleanser','Lay 40 of the restless dead to rest.',40,()=>dK('dead'),{coin:80}],
 ['und2','slay','Grave-warden','Lay 150 of the restless dead to rest.',150,()=>dK('dead'),{fr:'gravewarden'}],
 ['spi1','slay','Web-cutter','Slay 40 spiders and crawling things.',40,()=>dK('crawl'),{coin:80}],
 ['trl1','slay','Grobar-feller','Fell 15 Grobars.',15,()=>dK('troll'),{coin:150}],
 ['men1','slay','Bane of Brigands','Defeat 80 brigands, raiders and outlaws.',80,()=>dK('man'),{coin:120}],
 ['bst1','slay','Hunter of the Wild','Slay 60 wild beasts: bears, boars, great birds and their kind.',60,()=>dK('beast'),{coin:100}],
 ['lair1','great','Lair-breaker','Defeat 5 of the great foes.',5,dGreat,{coin:150}],
 ['lair2','great','Slayer of the Great','Defeat 18 of the great foes, each a different one.',18,dGreat,{fr:'wyrmcoil'}],
 ['exp1','far','Wanderer','Come to 10 places on the map.',10,dPlaces,{coin:40}],
 ['exp2','far','Wayfarer','Come to every town, village, camp and lair on the map.',0,dPlaces,{fr:'wayfarer'}],
 ['qst1','quest','A Helping Hand','Complete 20 quests.',20,dQuests,{coin:60}],
 ['qst2','quest','Friend of the Four Peoples','Complete 70 quests.',70,dQuests,{fr:'laurel'}],
 ['epc1','epic','Good Night','Finish Book IV of the main story, Bad Dreams.',1,()=>dBooks(4)?1:0,{fr:'embercrown'}],
 ['epc2','epic','Apple Pips','Finish Book VIII of the main story, Nothing.',1,()=>dBooks(8)?1:0,{fr:'starfall'}],
 ['crf1','craft','Journeyman','Rise to Journeyman in your craft.',2,dRank,{coin:100}],
 ['crf2','craft','Master of a Craft','Rise to Master in your craft.',3,dRank,{fr:'forgefire'}],
 ['crf3','craft','Busy Hands','Craft 40 things.',40,()=>S.dcr||0,{coin:120}],
 ['rep1','folk','Known Abroad','Become a Friend of three of the five peoples.',3,()=>dRep(2),{coin:100}],
 ['rep2','folk','Five Banners','Become an Ally of all five peoples.',5,()=>dRep(3),{fr:'banners'}],
 ['lvl1','lvl','Seasoned','Reach level 20.',20,()=>S.lvl,{coin:100}],
 ['lvl2','lvl','Hero of the North','Reach level 50.',50,()=>S.lvl,{coin:500}],
 ['set1','sets','Full Array','Earn every piece of one armour set.',1,()=>sxDoneN(),{fr:'panoply'}],
 ['set2','sets','Well Arrayed','Earn every piece of four armour sets.',4,()=>sxDoneN(),{coin:400}]].map(([id,cat,n,d,need,prog,rew])=>({id,cat,n,d,need,prog,rew}));
const dNeed=D=>D.id==='exp2'?dPlacesN():D.need;
const DFR={};DEEDS.forEach(D=>{if(D.rew.fr)DFR[D.rew.fr]=D});
/* ---------- zone deeds: in every zone an Explorer deed (find its landmarks by walking near them), a Quests deed (every quest there),
   and Slayer deeds for each kind of enemy (75, then 150), opened by the first kill of that kind in that zone ---------- */
const zNm=r=>REGN[r].n.replace(/^The /,'');
const ZFAC=[null,'march','wold','dwarves','wardens','dwarves',null,'march','wardens'];
const LMK=[
 ['crowhollow',1,'loc'],['tusk',1,'pt'],['nettle',1,'pt'],['ninestones',1,'The Supper Stones','stones',40,250],['haddon',1,'The Widow’s Tower','tower',130,280],['shepcairn',1,'The Boot Cairn','cairn',28,360],['kingswell',1,'Eglan’s Well','well',50,170],
 ['webbed',2,'loc'],['greymane',2,'pt'],['elderoak',2,'The First Listener','tree',190,300],['greenchapel',2,'The Song-stone','shrine',235,140],['silverarch',2,'The Echo Arch','arch',180,80],['woodwell',2,'The Dropped Axe','well',285,250],
 ['grimscar',3,'loc'],['whitebear',3,'pt'],['skarn',3,'pt'],['fallenking',3,'The Stone Hand','statue',350,150],['giantcairn',3,'Boots’ End','cairn',420,262],['fellwatch',3,'The Lookout Rib','tower',362,60],
 ['kingsbarrow',4,'loc'],['herald',4,'pt'],['drowned',4,'pt'],['morthil',4,'pt'],['hangtree',4,'The Nodding Tree','deadtree',575,290],['bonefield',4,'The Unmade Beds','bones',532,62],
 ['rimefang',5,'loc'],['hrimgar',5,'loc'],['coldforge',5,'loc'],['giantbones',5,'The Scarecrow','bones',470,-150],['icecairn',5,'The Last Haystack','cairn',572,-110],['rimestones',5,'The Midge Stone','stones',512,-178],
 ['slimepits',6,'loc'],['droning',6,'loc'],['drownroad',6,'loc'],['sunkshrine',6,'The Measuring Post','shrine',330,-190],['leantower',6,'The Top of the Town Hall','tower',420,-112],['bogking',6,'The Laughing Alderman','statue',395,-205],
 ['fairspeech',7,'loc'],['mossjaw',7,'loc'],['tallstones',7,'The Twelve Witnesses','stones',205,-165],['queenarch',7,'The Door with No House','arch',260,-170],['wealdoak',7,'The Posting Oak','tree',175,-80],['huntwell',7,'The Well of Slips','well',245,-285],
 ['trollpits',8,'loc'],['ulgrath',8,'loc'],['vaelmor',8,'loc'],['ashthrone',8,'loc'],['blackspire',8,'The Last Chimney','tower',75,-95],['wyrmbones',8,'The Harvest Table','bones',135,-225]
].map(([id,reg,a,s,x,y])=>a==='loc'?{id:'lm_'+id,reg,k:'loc',at:id,r:42}:a==='pt'?{id:'lm_'+id,reg,k:'pt',lair:id,r:40}:{id:'lm_'+id,reg,k:'new',n:a,s,x,y,r:22});
const lmName=L=>L.k==='loc'?LOC[L.at].n:L.k==='pt'?LAIRS[L.lair].pn.replace(/^./,c=>c.toUpperCase()):L.n;
const lmHas=L=>!!((S.lm&&S.lm[L.id])||(L.k==='loc'&&S.known[L.at])||(L.k==='pt'&&S.f['boss_'+L.lair]));
function lmDir(L){if(L.mx===undefined)return'';const R=REGN[L.reg],dx=(L.mx-(R.x0+R.x1)/2)/((R.x1-R.x0)/2),dy=(L.my-(R.north?-180:200))/(R.north?170:180);if(Math.hypot(dx,dy)<.3)return'near the middle';
 return'in the '+['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(((Math.atan2(dx,-dy)*180/Math.PI)+360)%360/45)%8]}
function lmCheck(x,z){if(!S||!S.q)return;for(const L of LMK){if(L.wx===undefined||Math.abs(L.wx-x)>L.r||Math.abs(L.wz-z)>L.r||lmHas(L))continue;if(Math.hypot(L.wx-x,L.wz-z)>L.r)continue;
  S.lm=S.lm||{};S.lm[L.id]=day()||1;const all=LMK.filter(l=>l.reg===L.reg),got=all.filter(lmHas).length;SFX.quest();chron(`Found ${lmName(L)}.`);
  toast(`Discovered: <b>${lmName(L)}</b><br><span style="font-size:14px">Explorer of ${zNm(L.reg)}: ${got} / ${all.length}</span>`,'good');save()}}
const SLT={wolf:['Wolf','wolves','wolf wolfL wolfy wolfh direwolf snowwolf wealdwolf'],warg:['Vilkar','Vilkar','warg snowwarg shadowwarg'],goblin:['Vagil','vagils','goblin gobchief gobarcher gobscout gobspear gobwitch gobzerk frostgob frostgobarch mudgob mudwitch'],
 orc:['Alkar','Alkar','orcvan orcarch orcmage orcpriest orcscout frostorc frostshaman blackorc blackorcarch'],outlaw:['Outlaw','outlaws and brigands','spear outlaw cutthroat poacher thief brigchief'],east:['Tollman','Tollmen','ebrig eraid escout eburg erang epriest emage eguard ezerk ecapt'],
 host:['Blackcoat','Black Coats','blackguard blackcapt'],wight:['Wraith','wraiths and lords of the mounds','wight shade wraith icewraith mirewight gravewraith'],ghoul:['Nemigar','Nemigar','ghoul bogghoul'],risen:['Bone','risen dead','skel skelarch skelwolf uwolf uorc ugob uman'],
 spider:['Voragh','Voragh','spider bogspider'],troll:['Grobar','Grobars','troll frosttroll bogtroll blacktroll'],bear:['Bear','bears','bear grizzly snowbear plainsbear mossback'],boar:['Boar','boars','boar blackboar piglet thornboar'],
 bird:['Bird','birds of prey','gorecrow raven bloodeagle frosthawk'],slug:['Slug','giant slugs','slug slugspit'],fly:['Fly','sickle flies','sicklefly']};
const SLOF={};for(const t in SLT)for(const k of SLT[t][2].split(' '))SLOF[k]=t;
function zKill(k,reg){const t=SLOF[k];if(!t||!reg)return;S.zk=S.zk||{};const z=S.zk[reg]=S.zk[reg]||{};z[t]=(z[t]||0)+1;
 if(z[t]===1)DQ.push(`New deed: <b>${SLT[t][0]}-slayer of ${zNm(reg)}</b><br><span style="font-size:14px">Defeat 75 ${SLT[t][1]} in ${zNm(reg)}. 1 / 75</span>`)}
function zDeeds(r){const lo=REGN[r].lo,f=ZFAC[r],cm=f?1:1.5,rw=(c,rp)=>({coin:Math.round(c*cm),rep:f?rp:0,f}),L=[],lms=LMK.filter(l=>l.reg===r),qs=Object.values(QUESTS).filter(q=>q.reg===r&&!q.auto&&!q.cs&&!qGone(q));
 L.push({id:`z${r}_x`,cat:'x',reg:r,n:`Explorer of ${zNm(r)}`,d:`Find the ${lms.length} landmarks of ${zNm(r)}: walk close to each one.`,need:lms.length,prog:()=>lms.filter(lmHas).length,rew:rw(20+lo*6,150),lms});
 L.push({id:`z${r}_q`,cat:'q',reg:r,n:`Quests of ${zNm(r)}`,d:`Complete every quest in ${zNm(r)}.`,need:qs.length,prog:()=>qs.filter(q=>qDone(q.id)).length,rew:rw(40+lo*10,300),qs});
 const zk=(S.zk&&S.zk[r])||{};for(const t in SLT)if(zk[t]){const T_=SLT[t],v=()=>((S.zk[r]||{})[t])||0;
  L.push({id:`z${r}_s_${t}`,cat:'s',reg:r,t,n:`${T_[0]}-slayer of ${zNm(r)}`,d:`Defeat 75 ${T_[1]} in ${zNm(r)}.`,need:75,prog:v,rew:rw(15+lo*4,100)});
  L.push({id:`z${r}_a_${t}`,cat:'a',reg:r,t,n:`${T_[0]}-bane of ${zNm(r)}`,d:`Advanced: defeat 150 ${T_[1]} in ${zNm(r)}.`,need:150,prog:v,rew:rw(30+lo*8,200)})}
 return L}
const zAll=()=>{const L=[];for(let r=1;r<=8;r++)L.push(...zDeeds(r));return L};
const dRew0=D=>D.rew.fr?`Portrait frame: ${FRM.PF[D.rew.fr].n}`:`${D.rew.coin} pennies${D.rew.rep?` · ${D.rew.rep} standing`:''}`;const dRew=D=>dRew0(D)+' · '+dVxp(D)+' virtue XP'+sxDeedRew(D)+(window.LRW?LRW.deed(D.id):'');
const dMsg0=D=>D.rew.fr?`New portrait frame: ${FRM.PF[D.rew.fr].n}. Choose it on the Deeds page.`:`+${D.rew.coin} pennies${D.rew.rep?` · +${D.rew.rep} standing with the ${FAC[D.rew.f]}`:''}`;const dMsg=D=>dMsg0(D)+' · +'+dVxp(D)+' virtue experience'+sxDeedRew(D,1)+(window.LRW?LRW.deed(D.id):'');
let DQ=[],dReady=false;
function deedCheck(quiet){if(!S||!S.q)return;S.dd=S.dd||{};const got=[];
 for(const D of DEEDS.concat(zAll())){if(S.dd[D.id])continue;let v=0;try{v=D.prog()}catch(e){continue}if(v>=dNeed(D)){S.dd[D.id]=day()||1;if(D.rew.coin)S.coin+=D.rew.coin;if(D.rew.rep)gainRep(D.rew.f,D.rew.rep,true);chron(`Deed: ${D.n}.`);got.push(D);vGain(dVxp(D))}}
 sxDeeds(got,quiet);if(!got.length)return;if(quiet)DQ.push(`${got.length===1?'A deed is':got.length+' deeds are'} already yours: ${got.map(D=>D.n).join(', ')}.<br><span style="font-size:14px">${got.some(D=>D.rew.fr)?'New portrait frames are waiting on the Deeds page.':'See them on the Deeds page.'}</span>`);
 else DQ.push(...got.map(D=>`Deed complete: <b>${D.n}</b><br><span style="font-size:14px">${dMsg(D)}</span>`));vAfterDeeds(got);render();save()}
function setPF(){const k=S&&S.pfr&&FRM.PF[S.pfr]?S.pfr:'gilded',el=$('#pffr');if(!el)return;if(el.dataset.k!==k){el.dataset.k=k;el.innerHTML=FRM.player(k)}const uf=el.closest('.uf');uf.classList.add('hasfr');uf.style.setProperty('--frc',FRM.PF[k].bar)}
setInterval(()=>{if(!S||!dReady||typeof W3==='undefined'||!W3.dbg)return;const st=W3.dbg.st();if(!st.running)return;deedCheck();
 if(DQ.length&&!toastBusy()&&!bookOpen){SFX.quest();toast(DQ.shift(),'quest')}},1500);
let dTab='zones',dZone=0,dOpen={};
const DIC={x:'<path d="M12 3.5l2.2 6.3 6.3 2.2-6.3 2.2L12 20.5l-2.2-6.3L3.5 12l6.3-2.2z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>',
 q:'<path d="M7 4h9.5a2 2 0 0 1 2 2v12.5a1.5 1.5 0 0 1-3 0V17H5.5V6A2 2 0 0 1 7 4zM8.5 8.5h6M8.5 11.5h6M8.5 14.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
 s:'<path d="M5 19l9-9M14 4l6 0 0 6-6 0zM9 14l1 1M19 19l-9-9M10 4L4 4l0 6 6 0z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
 a:'<path d="M5 19l9-9M19 19l-9-9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M12 2.6l1.2 2.5 2.7.4-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.4z" fill="currentColor"/>',
 ok:'<path d="M6 12.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
 m:'<circle cx="12" cy="14" r="6.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.5 3l3.5 5 3.5-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>'};
const dIco=k=>`<span class="dmed"><svg viewBox="0 0 24 24">${DIC[k]}</svg></span>`;
/* ---------- v10.31: armour sets are earned, never bought ----------
   Zone sets: in each zone, one set for each weight of armour where there is one. The helm (or shoulders) comes from the zone's
   Explorer deed, the cloak (or chest) from its Quests deed, the rest from its great foes (each kill a chance; each kill without a
   piece a lair token; at two tokens the next kill is sure) and, now and then, from its hidden chests.
   The Epic: one set for each weight, a piece at the end of each Book, from the feet up to the helm.
   Crafted sets: patterns taught by the quartermasters, at Ally standing, to Master Metalsmiths (heavy) and Master Foresters
   (medium and light), made from Master materials and a rare one from the far North.
   Every piece is made at the hero's level. A quartermaster keeps pieces that did not fit in the pack, and remakes any piece the
   hero has earned at the hero's level, for a price. Two pieces of a set worn: +4% health; four: +3% damage; all: the people's gift. */
var SXZ={1:{h:'mk',m:'cp',l:'hp'},2:{h:'lg',m:'wh',l:'sw'},3:{h:'ro',l:'rw'},4:{h:'lw',m:'nw',l:'cr'},5:{h:'ww',m:'gw'},6:{h:'el',l:'mf'},7:{h:'ac',m:'gs',l:'gl'},8:{h:'sg',m:'ds'}};
var SXE={h:'ss',m:'gh',l:'dr'},SXC=['bs','mw','wr','sb','sl','ag','df','dt','tc','ms','tw','rs'];
var SXO=['feet','hands','belt','legs','sh','chest','back','head'],SXROM=['','I','II','III','IV','V','VI','VII','VIII'];
var SXFB={march:['+4% less damage taken',s=>{s.dmgRed+=.04}],wold:['+8% running speed',s=>{s.runMul*=1.08}],elves:['+4% critical chance',s=>{s.crit+=.04}],
 dwarves:['+8% resistance',s=>{s.resist=Math.min(.6,s.resist+.08)}],wardens:['skills ready 5% sooner',s=>{s.cdMul*=.95}]};
var SXTT={march:'Shield of Javarin',wold:'Friend of the Ford',elves:'Friend of the Glade',dwarves:'Oath-keeper of Kujar',wardens:'Lantern-bearer',all:'Bearer of Every Banner'};
var SXRM={metalsmith:['embersteel','m:ore3','m:flux'],forester:['moonsilk','m:hide3','m:thread']};
var SXQ={head:[6,2,1],sh:[6,2,1],chest:[10,3,2],hands:[4,1,1],belt:[4,1,1],legs:[7,2,1],feet:[5,2,1],back:[4,2,1]};
var SXBR=null,sxOpen={};
ITEMS['m:embersteel']={n:'Embersteel',ic:'junk',mat:1,craft:'metalsmith',tier:3,rar:3,val:60,svg:()=>MATSVG('ore',2).replace('<svg','<svg style="filter:hue-rotate(-35deg) saturate(1.9) brightness(1.1)"'),
 d:'Rare crafting material: red-veined ore that holds its heat for days. A Master Metalsmith finds it now and then in the star-iron veins of the far North, and takes it from the great foes there. Set patterns need it.'};
ITEMS['m:moonsilk']={n:'Moonsilk',ic:'junk',mat:1,craft:'forester',tier:3,rar:3,val:60,svg:()=>MATSVG('hide',2).replace('<svg','<svg style="filter:hue-rotate(185deg) saturate(.7) brightness(1.45)"'),
 d:'Rare crafting material: pale silk as strong as wire. A Master Forester finds it now and then in the blackthorn stands of the far North, and takes it from the great foes there. Set patterns need it.'};
function sxS(){if(!S.sx)S.sx={own:{},tk:{},ep:{},pat:{},wait:{},zd:{},tt:{},done:{},ts:''};return S.sx}
function sxW(){return ['h','m','l'].find(w=>WTC[w].includes(S.call))||'h'}
function sxLv(){return Math.max(1,Math.min(LVMAX,S.lvl||1))}
function sxPick(a){return a[Math.floor(Math.random()*a.length)]}
function sxPieces(id){return Object.keys(SETS[id].p).sort((a,b)=>SXO.indexOf(GTJ(a).slot)-SXO.indexOf(GTJ(b).slot))}
function sxDeedT(id,cat){const P=sxPieces(id),f=sl=>P.find(t=>GTJ(t).slot===sl);return cat==='x'?f('head')||f('sh'):f('back')||f('chest')}
function sxSrc(id){if(SETS[id]&&SETS[id].valour)return{k:'valour'};for(const r in SXZ)for(const w in SXZ[r])if(SXZ[r][w]===id)return{k:'zone',reg:+r};for(const w in SXE)if(SXE[w]===id)return{k:'epic'};return{k:'craft'}}
function sxCraftOf(id){return SETS[id].wt==='h'?'metalsmith':'forester'}
function sxBossReg(){if(SXBR)return SXBR;SXBR={};for(const b in LAIRS){const L=LAIRS[b],p=L.pt||(LOC[L.at]?[LOC[L.at].x,LOC[L.at].y]:null);if(p)SXBR[b]=regOf(p[0],p[1])}return SXBR}
function sxBosses(r){const R_=sxBossReg();return Object.keys(LAIRS).filter(b=>R_[b]===r).sort((a,b)=>LAIRS[a].lv-LAIRS[b].lv)}
function sxQM(f){const Q=Object.values(NPC).find(n=>n.rshop===f);return Q?`${Q.n}, ${LOC[Q.at]?LOC[Q.at].n:''}`:'the quartermaster'}
function sxShort(id,t){const P=sxPieces(id).map(x=>SETS[id].p[x].split(' '));let k=0;while(P.every(w=>w.length>k+1&&w[k]===P[0][k]))k++;return SETS[id].p[t].split(' ').slice(k).join(' ')}
function sxDoneSet(id){const o=sxS().own[id]||{};return sxPieces(id).every(t=>o[t])}
function sxDoneN(){return Object.keys(SETS).filter(sxDoneSet).length}
function sxCanEarn(id){return sxSrc(id).k!=='craft'||S.craft===sxCraftOf(id)}
function sxMine(f){const w=sxW();return Object.keys(SETS).filter(id=>SETS[id].wt===w&&(!f||SETS[id].fac===f)&&sxCanEarn(id))}
function sxMiss(id){const o=sxS().own[id]||{},x=sxDeedT(id,'x'),q=sxDeedT(id,'q');return sxPieces(id).filter(t=>!o[t]&&t!==x&&t!==q)}
/* a save from before v10.31: pieces bought then count as earned; the old shop stock goes */
function sxMig(){const X=sxS();if(X.v)return;X.v=1;for(const k in S.gear||{}){const g=S.gear[k];if(g&&g.set&&SETS[g.set]&&SETS[g.set].p[g.t]){X.own[g.set]=X.own[g.set]||{};X.own[g.set][g.t]=X.own[g.set][g.t]||1}}
 for(const f in S.rstock||{})if(S.rstock[f]){delete S.rstock[f].sets;delete S.rstock[f].mk}for(const id in X.own)if(sxDoneSet(id))X.done[id]=X.done[id]||1}
/* give a piece: into the pack, or kept by the set's quartermaster when the pack is full. Returns the pack id, or null when kept. */
function sxGive(id,t){const X=sxS();X.own[id]=X.own[id]||{};X.own[id][t]=day()||1;let g=null;
 if(Object.keys(S.inv).length<BAGMAX){S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;S.gear[S.gearN]=genSet(t,sxLv(),id);g='g:'+S.gearN;gain(g)}else X.wait[id+':'+t]=1;
 chron(`Earned the ${SETS[id].p[t]}.`);sxAfter(id);return g}
const sxKept=(id,t)=>`<b>${SETS[id].p[t]}</b><br><span style="font-size:14px">Your pack was full: ${sxQM(SETS[id].fac)} keeps it for you.</span>`;
function sxAfter(id){const X=sxS();if(!X.done[id]&&sxDoneSet(id)){X.done[id]=day()||1;const D=SETS[id];chron(`Completed the ${D.n}.`);SFX.level&&SFX.level();
  DQ.push(`Set complete: <b>${D.n}</b><br><span style="font-size:14px">Wear all ${sxPieces(id).length} pieces: ${SXFB[D.fac][0]}, on top of the four-piece bonus.</span>`)}
 for(const f of[...Object.keys(FAC),'all']){if(X.tt[f])continue;const L=sxMine(f==='all'?null:f);if(L.length&&L.every(sxDoneSet)){X.tt[f]=day()||1;chron(`Earned the title ${SXTT[f]}.`);
  DQ.push(`New title: <b>${SXTT[f]}</b><br><span style="font-size:14px">Every set ${f==='all'?'':'of the '+FAC[f]+' '}that you can wear is yours. Wear the title from the Deeds page, under Sets.</span>`)}}}
/* a great foe falls: a piece of its zone's set, or a lair token; a Master crafter of the North also takes a rare material */
function sxBoss(b){const out=[];try{const X=sxS(),r=sxBossReg()[b],w=sxW(),id=r&&SXZ[r]&&SXZ[r][w];
 if(r>=5&&crRank()===3&&SXRM[S.craft]){const m='m:'+SXRM[S.craft][0];if(gain(m))out.push(m)}
 if(id){const miss=sxMiss(id);if(miss.length){const k=X.tk[r]||0;
  if(k>=2||Math.random()<.45){X.tk[r]=0;const t=sxPick(miss),g=sxGive(id,t);if(g)out.push(g);else DQ.push(sxKept(id,t))}
  else{X.tk[r]=k+1;DQ.push(`Lair token ${k+1} of 2<br><span style="font-size:14px">No piece of the ${SETS[id].n} this time. ${k+1>=2?`The next great foe of ${zNm(r)} you defeat brings one for certain.`:'One more token, and the kill after it is sure.'}</span>`)}}}
 save()}catch(e){console.warn('sxBoss',e)}return out}
/* a hidden chest: now and then a piece of this zone's set */
function sxChest(got){try{const r=S.reg,w=sxW(),id=r&&SXZ[r]&&SXZ[r][w];if(!id||Math.random()>=.1)return;const miss=sxMiss(id);if(!miss.length)return;const t=sxPick(miss),g=sxGive(id,t);if(g)got.push(g);else DQ.push(sxKept(id,t))}catch(e){console.warn('sxChest',e)}}
/* a Master node of the far North: now and then the rare material */
function sxGather(p){if(p.tier===3&&SXRM[S.craft]&&Math.random()<.15){const m='m:'+SXRM[S.craft][0];if(gain(m))toast(`${ITEMS[m].n} +1<br><span style="font-size:14px">A rare find: set patterns need it.</span>`,'good')}}
/* zone deeds and Books of the Epic: run with every deed check, and on loading a save (quiet) */
function sxDeeds(got,quiet){const X=sxS();sxMig();const w=sxW(),late=[];
 for(const did in (S.dd||{})){const m=/^z(\d)_(x|q)$/.exec(did);if(!m||X.zd[did])continue;const sid=SXZ[+m[1]]&&SXZ[+m[1]][w];if(!sid){X.zd[did]='-';continue}
  const t=sxDeedT(sid,m[2]);X.zd[did]=sid+':'+t;if(!t||(X.own[sid]||{})[t])continue;const g=sxGive(sid,t);if(quiet||!got.some(D=>D.id===did))late.push([sid,t,g])}
 for(let b=1;b<=8;b++){if(X.ep[b]||!dBooks(b))continue;const sid=SXE[w],t=sxPieces(sid)[b-1];X.ep[b]=t||'-';if(!t||(X.own[sid]||{})[t])continue;const g=sxGive(sid,t);
  if(quiet)late.push([sid,t,g]);else DQ.push(`The Epic, Book ${SXROM[b]} complete<br><span style="font-size:14px">${SETS[sid].p[t]}${g?'':`: your pack was full, so ${sxQM(SETS[sid].fac)} keeps it for you`}. A piece of the ${SETS[sid].n}.</span>`)}
 if(late.length)DQ.push(`Set pieces for deeds and Books already done<br><span style="font-size:14px">${late.map(([s,t])=>SETS[s].p[t]).join(', ')}.${late.some(x=>!x[2])?' What did not fit in your pack waits with the quartermasters.':''}</span>`);
 if(late.length)save()}
function sxDeedRew(D,msg){const m=/^z(\d)_(x|q)$/.exec(D.id);if(!m)return'';const sid=SXZ[+m[1]]&&SXZ[+m[1]][sxW()];if(!sid)return'';const t=sxDeedT(sid,m[2]),X=sxS();return (msg?' · and the ':' · ')+SETS[sid].p[t]+(msg&&X.wait[sid+':'+t]?`, kept for you by ${sxQM(SETS[sid].fac)}: your pack was full`:'')}
function sxItemNote(id){const D=SETS[id];if(!D)return'';const N=sxPieces(id).length,s=sxSrc(id);
 return ` Set of ${N}: two worn give +4% health, four +3% damage, all ${N} ${SXFB[D.fac][0]}. ${s.k==='zone'?`Earned in ${zNm(s.reg)}.`:s.k==='epic'?'Earned in the Epic.':s.k==='valour'?'Bought with Valour Marks from the Muster-masters.':'Crafted from patterns.'}`}
/* set bonuses, added up in recalc() */
function sxCount(){const c={};if(!S.eq)return c;for(const s of WSK){const g=EQ(s);if(g&&g.set&&SETS[g.set])c[g.set]=(c[g.set]||0)+1}return c}
function sxBonus(){try{const c=sxCount();for(const id in c){const n=c[id],D=SETS[id],N=sxPieces(id).length;if(n>=2)ST.hpMul*=1.04;if(n>=4){ST.meleeMul*=1.03;ST.rangedMul*=1.03;ST.spellMul*=1.03}if(n>=N&&SXFB[D.fac])SXFB[D.fac][1](ST)}}catch(e){console.warn('sxBonus',e)}}
function sxCharSec(sec,row){const c=sxCount(),ids=Object.keys(c);if(!ids.length)return'';
 return sec('sets','Armour sets',ids.map(id=>{const n=c[id],N=sxPieces(id).length,b=[];if(n>=2)b.push('+4% health');if(n>=4)b.push('+3% damage');if(n>=N)b.push(SXFB[SETS[id].fac][0]);
  return row(SETS[id].n.replace(/^The /,''),`${n} / ${N}`,b.length?b.join(' · '):`Two pieces worn: +4% health. Four: +3% damage. All ${N}: ${SXFB[SETS[id].fac][0]}.`)}).join(''))}
function sxTtlLine(){const k=S.sx&&S.sx.ts;return k&&SXTT[k]?`<div class="sxttl">${SXTT[k]}</div>`:''}
/* the Deeds page: a set's card, the Sets tab, and the zone's set on the Zones tab */
function sxCard(id){const X=sxS(),D=SETS[id],s=sxSrc(id),o=X.own[id]||{},P=sxPieces(id),n=P.filter(t=>o[t]).length,N=P.length,done=n===N;let where='',tok='';
 if(s.k==='zone'){where=`${REGN[s.reg].n}, levels ${REGN[s.reg].lo}–${REGN[s.reg].hi} · great foes: ${sxBosses(s.reg).map(b=>LAIRS[b].n).join(', ')}`;const k=X.tk[s.reg]||0;if(k&&sxMiss(id).length)tok=`<div class="sxtk">Lair tokens: ${k} of 2${k>=2?' · the next great foe here brings a piece for certain':''}</div>`}
 else if(s.k==='epic')where='The Epic, the Seventeenth Gift: one piece for each Book';
 else if(s.k==='valour')where=`Level ${D.band} and up · the Muster-masters in Baltamur and Krosnin, for Valour Marks won in skirmishes`;
 else where=`Patterns from ${sxQM(D.fac)}, at Ally standing, for a Master ${CRAFTN(sxCraftOf(id))}${X.pat[id]?' · <b>learned</b>':''}`;
 const src=t=>s.k==='zone'?(t===sxDeedT(id,'x')?'Explorer deed':t===sxDeedT(id,'q')?'Quests deed':'foes · chests'):s.k==='epic'?'Book '+SXROM[P.indexOf(t)+1]:s.k==='valour'?'Valour Marks':'pattern';
 const ch=P.find(t=>GTJ(t).slot==='chest')||P[0];
 return `<div class="drow sxc${done?' ok':''}"><span class="dmed sxic">${icon(GTJ(ch).ic)}</span><div class="dmid"><b>${D.n}</b><div class="skp-ty">${FAC[D.fac]||'The Muster'} · ${where}</div>`+
  `${done?'':`<div class="xpbar"><i style="width:${n/N*100}%"></i><span>${n} / ${N} pieces</span></div>`}<div class="dlm">${P.map(t=>`<span class="${o[t]?'ok':''}">${o[t]?'✓':'○'} ${sxShort(id,t)}${o[t]?'':`<i>${src(t)}</i>`}</span>`).join('')}</div>${tok}<div class="sxb">${done?'Complete · ':''}All ${N} worn: ${SXFB[D.fac][0]}</div>${window.LRW?`<button class="wd-on" data-see="${('{"all":"'+id+'"}').replace(/"/g,'&quot;')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.500 12C3.600 10 7 6 12 6s8.400 4 9.500 6c-1.100 2-4.500 6-9.500 6S3.600 14 2.500 12z"/><circle cx="12" cy="12" r="2.800"/></svg>See it on you</button>`:''}</div></div>`}
function sxTab(){const X=sxS();sxMig();const w=sxW(),all=Object.keys(SETS).filter(id=>SETS[id].wt===w),Z=[],E=[],C=[],V=[];for(const id of all){const k=sxSrc(id).k;(k==='zone'?Z:k==='epic'?E:k==='valour'?V:C).push(id)}
 Z.sort((a,b)=>sxSrc(a).reg-sxSrc(b).reg);const W_=WTN[w][0].toUpperCase()+WTN[w].slice(1);
 let h=`<div class="skp-note dintro">Most sets are earned; the Valour sets are bought with Valour Marks. Wear two pieces of one set for +4% health, four for +3% damage, and the whole set for its people’s gift. Every piece is made at your level, and its people’s quartermaster will remake any piece you have earned at your level later. ${W_} armour: ${all.filter(sxDoneSet).length} of ${all.length} sets complete.</div>`;
 h+=`<h3 class="dcat">Zone sets</h3><div class="skp-note sxn">The Explorer deed of the zone gives the helm (or shoulders), its Quests deed the cloak (or chest). The rest come from its great foes, who return two days after they fall, and now and then from its hidden chests. A kill without a piece gives a lair token; at two tokens the next kill is sure.</div><div class="dlist">${Z.map(sxCard).join('')}</div>`;
 h+=`<h3 class="dcat">The Epic</h3><div class="skp-note sxn">A piece at the end of each Book, from the feet up to the helm.</div><div class="dlist">${E.map(sxCard).join('')}</div>`;
 h+=`<h3 class="dcat">Crafted sets</h3><div class="skp-note sxn">The quartermasters teach these patterns, free, to a Master ${w==='h'?'Metalsmith':'Forester'} who stands as their Ally. Each piece needs Master materials and ${w==='h'?'Embersteel':'Moonsilk'}, a rare find in the far North.</div><div class="dlist">${C.map(sxCard).join('')}</div>`;
 if(V.length)h+=`<h3 class="dcat">Valour sets</h3><div class="skp-note sxn">Bought with Valour Marks, won in skirmishes, from the Muster-masters in Baltamur and Krosnin. Each has its level; its pieces are made at yours, up to nine levels above its own.</div><div class="dlist">${V.sort((a,b)=>SETS[a].band-SETS[b].band).map(sxCard).join('')}</div>`;
 const T=Object.keys(SXTT).filter(f=>sxMine(f==='all'?null:f).length);
 h+=`<h3 class="dcat">Titles</h3><div class="skp-note sxn">Earn every set of one people that you can wear. Crafted sets count only if you have the craft that makes them.</div><div class="dlist">${T.map(f=>{const L=sxMine(f==='all'?null:f),n=L.filter(sxDoneSet).length,ok=!!X.tt[f],on=X.ts===f;
  return `<div class="drow${ok?' ok':''}">${dIco(ok?'ok':'m')}<div class="dmid"><b>${SXTT[f]}</b><div class="skp-ty">${f==='all'?'Every set':'Every set of the '+FAC[f]} that you can wear${ok?'':` · ${n} / ${L.length}`}</div></div>${ok?`<button class="skp-act${on?'':' go'}" data-ttl="${on?'':f}">${on?'Worn · take off':'Wear title'}</button>`:'<span class="drew">Title</span>'}</div>`}).join('')}</div>`;
 return h}
function sxZoneCard(r){const w=sxW(),id=SXZ[r]&&SXZ[r][w];return `<h3 class="dcat">Armour of ${zNm(r)}</h3>`+(id?`<div class="dlist">${sxCard(id)}</div>`:`<div class="skp-note dintro">No ${WTN[w]} armour set is earned in ${zNm(r)}. The Deeds page, under Sets, shows where yours are.</div>`)}
function sxWire(el){el.querySelectorAll('[data-ttl]').forEach(b=>b.onclick=()=>{sxS().ts=b.dataset.ttl;SFX.pick();save();drawDeeds()})}
/* the quartermaster: pieces kept, remakes, patterns. tile(name,sub,fn,dis,col,ic,dc,lock) and add(html) write into drawRepShop's own page, in order. */
function sxShop(f,r,mul,tile,add){const X=sxS();sxMig();const w=sxW();
 add(`<h3 class="sellh rsh">Armour sets</h3><div class="mini" style="margin:-2px 0 6px">Our sets are earned, never sold: the Deeds page, under Sets, tells you where. I keep what did not fit in your pack, and I can remake any piece you have earned, at your level.</div>`);
 const put_=G=>{S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;S.gear[S.gearN]=G;gain('g:'+S.gearN)},full=()=>Object.keys(S.inv).length>=BAGMAX;
 const wl=Object.keys(X.wait).filter(k=>{const D=SETS[k.split(':')[0]];return D&&D.fac===f});
 if(wl.length){add(`<h3 class="sellh rsh">Kept for you</h3><div class="tiles">`);
  for(const k of wl){const[id,t]=k.split(':'),G=genSet(t,sxLv(),id);tile(G.n,`Free · level ${G.lv} · ${gearStat(G)}`,()=>{if(full())return toast('Your pack is full.','note');put_(G);delete X.wait[k];toast(`Collected: ${G.n}`,'good')},false,RARC[G.rar],['g:',G],RARD[G.rar])}add('</div>')}
 const mine=Object.keys(SETS).filter(id=>SETS[id].fac===f&&SETS[id].wt===w);let any=0;
 for(const id of mine){const D=SETS[id],o=X.own[id]||{},P=sxPieces(id).filter(t=>o[t]);if(!P.length)continue;any=1;
  add(`<details class="sxd"${sxOpen['q'+id]?' open':''} data-sxo="q${id}"><summary>Remake: ${D.n}<small>${P.length} of ${sxPieces(id).length} earned</small></summary><div class="tiles">`);
  for(const t of P){const G=genSet(t,sxLv(),id),p=Math.max(1,Math.round(G.val*1.5*mul));tile(G.n,`${p}p · remade at level ${G.lv} · ${gearStat(G)}`,()=>{if(full())return toast('Your pack is full.','note');S.coin-=p;put_(G);toast(`Remade: ${G.n}`,'good')},S.coin<p,RARC[G.rar],['g:',G],RARD[G.rar])}
  add('</div></details>')}
 if(!any&&mine.length)add(`<div class="mini" style="margin:2px 0 8px">You have earned no pieces of our ${WTN[w]} sets yet: ${mine.map(id=>SETS[id].n).join(', ')}.</div>`);
 const pats=SXC.filter(id=>SETS[id]&&SETS[id].fac===f);
 if(pats.length){add(`<h3 class="sellh rsh${r>=3?'':' locked'}">${r>=3?'':'🔒 '}Set patterns${r>=3?'':' <span class="mini">· needs Ally standing</span>'}</h3><div class="mini" style="margin:-2px 0 6px">Taught free to an Ally who is a Master of the right craft: a Metalsmith for heavy armour, a Forester for medium and light.</div><div class="tiles">`);
  for(const id of pats){const D=SETS[id],cr=sxCraftOf(id),has_=!!X.pat[id],ok=r>=3&&S.craft===cr&&crRank()===3;
   tile(D.n,has_?'Learned · craft its pieces at a bench, on the Master page of Crafting':`${WTN[D.wt][0].toUpperCase()+WTN[D.wt].slice(1)} armour, for a Master ${CRAFTN(cr)}${ok?' · free to an Ally':r<3?' · needs Ally standing':S.craft!==cr?` · you are not a ${CRAFTN(cr)}`:' · you are not a Master yet'}`,
    ()=>{X.pat[id]=day()||1;chron(`Learned the patterns of the ${D.n}.`);toast(`Learned: ${D.n}<br><span style="font-size:14px">Craft its pieces at any bench, on the Master page of Crafting.</span>`,'good')},!ok||has_,'#d8b060','scroll',null,!ok&&!has_)}
  add('</div>')}}
/* the crafting page, Master tab: learned patterns */
const sxNeed=t=>{const q=SXQ[GTJ(t).slot]||[5,2,1],R_=SXRM[S.craft];return[[R_[1],q[0]],[R_[2],q[1]],['m:'+R_[0],q[2]]]};
function sxCraftRows(rk){const R_=SXRM[S.craft];if(!R_)return'';const X=sxS(),L=SXC.filter(id=>X.pat[id]&&SETS[id]&&sxCraftOf(id)===S.craft);
 let h=`<div class="cr-row sxh"><div class="cr-mid"><b>Set patterns</b><div class="skp-ty">${L.length?'Each piece is made at your level, Epic quality, and counts towards its set.':`None learned yet. The quartermasters of the five peoples teach set patterns, free, to a Master ${CRAFTN(S.craft)} who stands as their Ally. Every pattern needs ${ITEMS['m:'+R_[0]].n}, found now and then in the far North.`}</div></div></div>`;
 for(const id of L){const D=SETS[id],o=X.own[id]||{},P=sxPieces(id);h+=`<details class="sxd"${sxOpen[id]?' open':''} data-sxo="${id}"><summary>${D.n}<small>${P.filter(t=>o[t]).length} of ${P.length} earned</small></summary>`;
  for(const t of P){const need=sxNeed(t),can=craftAt&&rk>=3&&need.every(([k,n])=>(S.inv[k]||0)>=n);
   h+=`<div class="cr-row"><span class="tic">${icon(GTJ(t).ic)}</span><div class="cr-mid"><b>${D.p[t]}</b><div class="skp-ty">Level ${sxLv()} · Epic${o[t]?' · earned':''}</div><div class="cr-need">${need.map(([k,n])=>{const hv=S.inv[k]||0;return `<span class="${hv>=n?'ok':'no'}">${ITEMS[k].n} ${hv}/${n}</span>`}).join('')}</div></div><button class="skp-act go cr-go" data-sxm="${id}:${t}" ${can?'':'disabled'}>Craft</button></div>`}
  h+='</details>'}return h}
function sxCraft(id,t){const need=sxNeed(t);if(!craftAt)return toast('Go to a crafting bench to craft.','note');if(crRank()<3)return toast('Only a Master can work a set pattern.','note');
 if(need.some(([k,n])=>(S.inv[k]||0)<n))return toast('You do not have the materials.','note');if(Object.keys(S.inv).length>=BAGMAX)return toast('Your pack is full.','note');
 need.forEach(([k,n])=>lose(k,n));S.dcr=(S.dcr||0)+1;S.cx=(S.cx||0)+18;sxGive(id,t);SFX.pick();toast(`Made: ${SETS[id].p[t]}<br><span style="font-size:14px">A piece of the ${SETS[id].n}, level ${sxLv()}</span>`,'good');render();save()}
function sxCraftWire(el){el.querySelectorAll('[data-sxm]').forEach(b=>b.onclick=()=>{const[id,t]=b.dataset.sxm.split(':');sxCraft(id,t);drawCraft()})}
function sxDetWire(el){el.querySelectorAll('details[data-sxo]').forEach(d=>d.ontoggle=()=>{sxOpen[d.dataset.sxo]=d.open})}
document.head.insertAdjacentHTML('beforeend',`<style>
.sxtk{font-size:12.5px;color:#d8b060;margin-top:5px}
.sxttl{font-size:13px;color:#e2c47a;font-style:italic;margin:-1px 0 3px}
.drow.sxc .dmed.sxic svg{width:22px;height:22px}
#v-deeds .drow.sxc .dlm{grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:2px 10px}
#v-deeds .drow.sxc{align-items:flex-start}#v-deeds .drow.sxc .dmed{margin-top:4px}
.sxb{font-size:12.5px;color:#d8c8a0;margin-top:5px}#v-deeds .drow.sxc.ok .sxb{color:#9fe08a}
.skp-note.sxn{margin:-2px 0 8px;font-size:13.5px;opacity:.85}
details.sxd{margin:6px 0 8px;border:1px solid rgba(216,176,96,.28);border-radius:8px;padding:2px 8px}
details.sxd>summary{cursor:pointer;font-weight:600;padding:7px 2px;list-style-position:inside}
details.sxd>summary small{opacity:.7;font-weight:400;margin-left:8px;font-size:12.5px}
.cr-row.sxh{border-top:1px solid rgba(216,176,96,.35);margin-top:10px;padding-top:10px}
</style>`);
/* the portrait frame for a whole set: overlapping steel lames on a gold band, a crested helm above, a shield below */
(function(){if(typeof FRM==='undefined'||FRM.PF.panoply)return;const R=n=>Math.round(n*100)/100,P=(r,a)=>{const t=a*Math.PI/180;return[R(50+r*Math.sin(t)),R(50-r*Math.cos(t))]},Q=(r,a)=>P(r,a).join(' ');
 const ring=(r1,r2)=>`M${50-r2} 50a${r2} ${r2} 0 1 0 ${2*r2} 0a${r2} ${r2} 0 1 0 ${-2*r2} 0ZM${50-r1} 50a${r1} ${r1} 0 1 1 ${2*r1} 0a${r1} ${r1} 0 1 1 ${-2*r1} 0Z`;
 const lg=(id,st,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${st.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 FRM.PF.panoply={n:'Full Array',d:'Overlapping steel lames on a gold band, with a crested helm above and a shield below.',bar:'#b8995a',draw(u){
  let h=`<defs>${lg(u+'s',[[0,'#f4f6f8'],[.38,'#aeb8c0'],[.72,'#58646c'],[1,'#1e262c']])}${lg(u+'g',[[0,'#fff1b8'],[.35,'#d9a93a'],[.62,'#7a5212'],[.82,'#e8c060'],[1,'#4a300a']])}${lg(u+'n',[[0,'#4a6aa8'],[1,'#141e3c']])}${lg(u+'c',[[0,'#ff8a6a'],[.5,'#c0281a'],[1,'#4a0806']],1,0)}</defs>`;
  for(let i=0;i<20;i++){const a0=i*18+9,a1=a0+21,m=a0+10.5;if(m>335||m<25||(m>155&&m<205))continue;
   h+=`<path d="M${Q(34.6,a0)}L${Q(41.2,a0+1.5)}A41.2 41.2 0 0 1 ${Q(41.2,a1-1.5)}L${Q(34.6,a1)}A34.6 34.6 0 0 0 ${Q(34.6,a0)}Z" fill="url(#${u}s)" stroke="#10161a" stroke-width=".65" stroke-linejoin="round"/>`;
   h+=`<path d="M${Q(40.2,a0+2.5)}A40.2 40.2 0 0 1 ${Q(40.2,a1-2.5)}" stroke="#ffffff" stroke-width=".55" fill="none" opacity=".55"/>`;const[x,y]=P(37.6,m);h+=`<circle cx="${x}" cy="${y}" r="1.05" fill="#e8c878" stroke="#3a2a0a" stroke-width=".45"/>`}
  h+=`<path d="${ring(30,35.2)}" fill="url(#${u}g)" fill-rule="evenodd" stroke="#1a1006" stroke-width="1.1"/><circle cx="50" cy="50" r="34.1" fill="none" stroke="#fff6d0" stroke-width=".7" opacity=".6"/><circle cx="50" cy="50" r="30.9" fill="none" stroke="#000" stroke-width=".8" opacity=".45"/>`;
  /* crested helm at the top */
  h+=`<path d="M50 1.6C47.2 3.4 45.6 6.2 45.2 9.6L54.8 9.6C54.4 6.2 52.8 3.4 50 1.6Z" fill="url(#${u}c)" stroke="#2a0604" stroke-width=".6"/>`+
   `<path d="M41.6 19.2C41.4 12.4 45 8.6 50 8.6S58.6 12.4 58.4 19.2L56.6 20.4L55.2 16.6H44.8L43.4 20.4Z" fill="url(#${u}s)" stroke="#10161a" stroke-width=".8" stroke-linejoin="round"/>`+
   `<path d="M44.8 13.8H55.2M50 8.8V16.4" stroke="#10161a" stroke-width=".75"/><path d="M46.4 10.6C47.4 9.8 48.6 9.4 50 9.3" stroke="#fff" stroke-width=".6" fill="none" opacity=".7"/>`;
  /* shield below, with our tree and stars */
  h+=`<path d="M41.4 80.4H58.6V86.6C58.6 92 54.8 95.8 50 98.4C45.2 95.8 41.4 92 41.4 86.6Z" fill="url(#${u}n)" stroke="#d9a93a" stroke-width="1.2" stroke-linejoin="round"/>`+
   `<path d="M50 94.4V85.2M50 88.6L46.6 85.6M50 88.6L53.4 85.6M50 86.4L47.8 83.8M50 86.4L52.2 83.8" stroke="#f0d890" stroke-width=".85" stroke-linecap="round" fill="none"/>`+
   [[45,82.6],[50,81.8],[55,82.6]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".75" fill="#fff6d0"/>`).join('');
  return h}};
 FRM.PFO.push('panoply')})();

/* ---------- v10.81: virtues (after the user's pictures of a virtue panel). Attribute points are gone: attributes come from race and calling,
   gear and virtues. Sixteen virtues, each with three stats (the first grows most, the third least). A virtue is level 1 to 20, raised by
   experience from deeds; five may be worn at once and only worn ones count; one is progressed at a time. Deed experience with no virtue chosen,
   or with the chosen one at 20, waits unassigned and flows into the next one chosen. S.vt = {lv:{id:level}, xp:{id:n}, slot:[ids], cur, bank}. */
var VSTN={mig:'Might',agi:'Agility',wil:'Will',vit:'Vitality',hpr:'Health regained in combat',pwr:'Power regained in combat',blk:'Block chance',par:'Parry chance'},
 VSHORT={mig:'Might',agi:'Agility',wil:'Will',vit:'Vitality',hpr:'Health regen',pwr:'Power regen',blk:'Block',par:'Parry'};
var VIRT=[
 {id:'courage',n:'Courage',d:'To go first into the dark, and to stand when others break.',st:['mig','blk','vit'],em:[['sword',32,30,0,1.05],['heart',45,47,0,.42,'#e05050']]},
 {id:'ardour',n:'Ardour',d:'A fire in the heart that will not be put out.',st:['mig','agi','pwr'],em:[['flame',32,30,0,1.05],['sword',32,49,90,.42]]},
 {id:'daring',n:'Daring',d:'The quick, bold stroke that wins before the foe can think.',st:['agi','mig','par'],em:[['arrow',32,32,-45,1.05],['wing',46,18,0,.5]]},
 {id:'wit',n:'Wit',d:'Quick thought in a tight place.',st:['agi','wil','pwr'],em:[['eye',32,30,0,1],['swirl',46,46,0,.5]]},
 {id:'wisdom',n:'Wisdom',d:'Knowing what is, and what is to be done.',st:['wil','pwr','hpr'],em:[['book',32,34,0,1],['candle',46,16,0,.5]]},
 {id:'hope',n:'Hope',d:'The light that outlasts the long night.',st:['wil','hpr','vit'],em:[['sun',32,28,0,1],['mountain',32,48,0,.6]]},
 {id:'endurance',n:'Endurance',d:'The long road, walked to its end.',st:['vit','hpr','blk'],em:[['mountain',32,34,0,1.1],['ground',32,52,0,.8]]},
 {id:'fortitude',n:'Fortitude',d:'Strength that does not bend under a heavy load.',st:['vit','blk','mig'],em:[['shield',32,32,0,1.05],['fist',32,30,0,.45]]},
 {id:'mercy',n:'Mercy',d:'To spare and to mend, when you could do otherwise.',st:['hpr','wil','par'],em:[['hand',32,34,0,1],['heart',32,20,0,.45,'#7fd06a']]},
 {id:'kindness',n:'Kindness',d:'A small help, freely given on a hard day.',st:['hpr','vit','agi'],em:[['heart',32,32,0,1,'#e05060'],['leaf',46,46,0,.5]]},
 {id:'patience',n:'Patience',d:'To wait for the right moment, and know it when it comes.',st:['pwr','par','wil'],em:[['moon',32,30,0,1],['candle',45,46,0,.45]]},
 {id:'temperance',n:'Temperance',d:'Enough, and no more.',st:['pwr','vit','wil'],em:[['drop',32,28,0,1,'#8fc4ff'],['waves',32,48,0,.7]]},
 {id:'fidelity',n:'Fidelity',d:'A promise kept, whatever it costs.',st:['blk','par','hpr'],em:[['ring',32,30,0,1],['chain',32,48,0,.6]]},
 {id:'resolve',n:'Resolve',d:'Once begun, never given up.',st:['blk','mig','agi'],em:[['anvil',32,40,0,1],['hammer',32,20,-30,.6]]},
 {id:'vigilance',n:'Vigilance',d:'Eyes open through the long watch.',st:['par','agi','blk'],em:[['tower',32,34,0,1.05],['eye',32,14,0,.45]]},
 {id:'discipline',n:'Discipline',d:'The drilled hand that does not falter.',st:['par','pwr','mig'],em:[['sword',25,32,-28,.9],['sword',39,32,28,.9]]}];
/* the five each calling starts by wearing (any five may be worn instead) */
var VDEF={captain:['courage','fortitude','resolve','hope','endurance'],guardian:['fortitude','courage','fidelity','endurance','resolve'],warden:['fidelity','fortitude','resolve','courage','vigilance'],
 champion:['ardour','courage','daring','fortitude','discipline'],ranger:['daring','wit','vigilance','patience','endurance'],burglar:['wit','daring','vigilance','discipline','kindness'],
 loremaster:['wisdom','hope','patience','temperance','mercy'],minstrel:['hope','wisdom','mercy','patience','wit'],runekeeper:['wisdom','hope','temperance','patience','endurance']};
/* how much: an attribute steps up (first stat +1 at level 1 to +5 at 17, second +1 at 4 to +3 at 20, third +1 at 8 to +2 at 20);
   regeneration and block/parry grow every level to their value at 20 */
var VMX={p:[.3,.2,.12],c:[.04,.025,.015]};
function vKind(k){return k==='hpr'||k==='pwr'?'p':k==='blk'||k==='par'?'c':'a'}
function vVal(k,i,L){const K=vKind(k);if(K==='a')return i===0?Math.floor((L+3)/4):i===1?Math.floor((L+4)/8):Math.floor((L+4)/12);return VMX[K][i]*L/20}
function vFmt(k,v){const K=vKind(k);return K==='a'?'+'+Math.round(10*LVNS()*v):'+'+(K==='p'?Math.round(v*100):Math.round(v*1000)/10)+'%'}
/* experience: level L to L+1 costs 30 + 15 L (3,420 from 1 to 20); deeds give 100 to 400 by how long they take */
var VNEED=L=>30+15*L;
var VXPR={tales:300,wolf1:100,wolf2:200,orc1:100,orc2:200,und1:100,und2:200,spi1:100,trl1:150,men1:150,bst1:100,lair1:150,lair2:300,exp1:100,exp2:300,qst1:150,qst2:300,
 epc1:300,epc2:400,crf1:100,crf2:200,crf3:100,rep1:150,rep2:300,lvl1:200,lvl2:400,set1:150,set2:300},VXPZ={x:150,q:250,s:100,a:150};
function dVxp(D){return VXPR[D.id]||VXPZ[D.cat]||100}
function vBy(id){return VIRT?VIRT.find(q=>q.id===id):null}
function vInit(){if(S.vt&&S.vt.lv)return;const V={lv:{},xp:{},slot:(VDEF[S.call]||VDEF.captain).slice(),cur:null,bank:0};for(const q of VIRT){V.lv[q.id]=1;V.xp[q.id]=0}S.vt=V}
function virtSum(){const o={mig:0,agi:0,wil:0,vit:0,hpr:0,pwr:0,blk:0,par:0};const V=typeof S!=='undefined'&&S&&S.vt;if(!V||!V.slot||!VIRT)return o;
 for(const id of V.slot){const q=vBy(id);if(!q)continue;const L=V.lv[id]||1;q.st.forEach((k,i)=>{o[k]+=vVal(k,i,L)})}return o}
var VUPS=[];
function vGain(n){if(!S.vt)vInit();const V=S.vt;n=Math.max(0,Math.round(n||0));if(!n)return;const id=V.cur;if(!id||!vBy(id)||(V.lv[id]||1)>=20){V.bank+=n;return}
 V.xp[id]=(V.xp[id]||0)+n;const from=V.lv[id]||1;while(V.lv[id]<20&&V.xp[id]>=VNEED(V.lv[id])){V.xp[id]-=VNEED(V.lv[id]);V.lv[id]++}
 if(V.lv[id]>=20){V.bank+=V.xp[id];V.xp[id]=0}
 if(V.lv[id]>from){VUPS.push([id,V.lv[id]]);recalc()}}
function vAfterDeeds(got){if(!got.length||!S.vt)return;const V=S.vt,ups={};for(const[id,l]of VUPS)ups[id]=l;VUPS.length=0;const ks=Object.keys(ups);
 if(ks.length)DQ.push(`${ks.map(id=>`<b>${vBy(id).n}</b> ${ups[id]>=20?'reaches level 20':'rises to level '+ups[id]}`).join(', ')}<br><span style="font-size:14px">${ks.some(id=>V.slot.includes(id))?'A virtue you wear: your stats rise with it.':'Wear it on the Virtues page to have its stats.'}</span>`);
 else if(!V.cur&&V.bank)DQ.push(`${V.bank} virtue experience is waiting<br><span style="font-size:14px">Choose a virtue to progress on the Virtues page.</span>`)}
const vFight=()=>typeof W3!=='undefined'&&!!W3.fighting&&!!W3.fighting();
function vPick(id){const V=S.vt;if(!vBy(id)||(V.lv[id]||1)>=20)return;V.cur=id;const b=V.bank;V.bank=0;VUPS.length=0;if(b)vGain(b);VUPS.length=0;recalc();save()}
function vWear(id){const V=S.vt;if(vFight()||!vBy(id)||V.slot.includes(id)||V.slot.length>=5)return;V.slot.push(id);recalc();save()}
function vOff(id){const V=S.vt;if(vFight())return;V.slot=V.slot.filter(x=>x!==id);recalc();save()}
if(window.SKI_ADD)for(const q of VIRT)SKI_ADD('v_'+q.id,q.em);
function vIcon(id){return typeof skIcon==='function'?skIcon({id:'v_'+id,virt:1,t:'Virtue'}):''}
/* where an attribute comes from, for the Character page */
function aSrc(k){const n=10*LVNS(),g=S.gear?gearAttr(k):0,v=VSUM?VSUM[k]:0,b=attrBk(k);return ` · race and calling ${Math.round(S.at[k]*n)}${g?' · gear +'+g:''}${b?' · book +'+Math.round(b*n):''}${v?' · virtues +'+Math.round(v*n):''}`}
/* old characters: their attribute points are taken back (attributes start again from race and calling), and the deeds they have done
   are paid in virtue experience, waiting unassigned until they choose a virtue to progress */
function migrate1081(){if(S.v1081)return;S.v1081=1;initAttrs();S.ap=0;if(S.spent)S.spent.at={};vInit();
 let xp=0;S.dd=S.dd||{};try{for(const D of DEEDS.concat(zAll()))if(S.dd[D.id])xp+=dVxp(D)}catch(e){}S.vt.bank+=xp;
 setTimeout(()=>toast(`Attribute points are gone: attributes now come from your race and calling, your gear and your virtues.<br><span style="font-size:14px">${xp?`The deeds you have done earned ${xp} virtue experience. `:''}Open the Virtues page in your book to choose the five virtues you wear and the one you progress.</span>`,'quest'),3200)}
PNI.virt='<path d="M7 19.5c-3-3-3.6-8.6-.6-12.6M17 19.5c3-3 3.6-8.6.6-12.6"/><path d="M5.9 11.6c-1.6-.4-2.6-1.4-2.8-2.9 1.6.1 2.7.9 2.8 2.9zM6.5 15.7c-1.6.2-2.8-.4-3.5-1.8 1.6-.3 2.9.3 3.5 1.8zM18.1 11.6c1.6-.4 2.6-1.4 2.8-2.9-1.6.1-2.7.9-2.8 2.9zM17.5 15.7c1.6.2 2.8-.4 3.5-1.8-1.6-.3-2.9.3-3.5 1.8z"/><path d="M12 7.6l1.2 2.4 2.6.4-1.9 1.8.45 2.6L12 13.6l-2.35 1.2.45-2.6-1.9-1.8 2.6-.4z"/>';
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-vgo]');if(!b)return;const n=document.querySelector('#book nav button[data-v=virt]');if(n)n.click()});
let vSel=null;
function drawVirt(){const el=$('#v-virt');if(!el||!S)return;if(!S.vt)vInit();const V=S.vt,F=vFight();if(!vSel||!vBy(vSel))vSel=V.cur||V.slot[0]||VIRT[0].id;
 const q=vBy(vSel),L=V.lv[vSel]||1,worn=V.slot.includes(vSel),cur=V.cur===vSel,need=VNEED(L),xp=V.xp[vSel]||0,sum=VSUM||virtSum();
 let h=`<div class="skp-top"><div class="skp-who"><b>Virtues</b><span>${V.slot.length} of 5 worn${V.cur?' · progressing '+vBy(V.cur).n:' · none progressing'}${V.bank?' · '+V.bank+' experience unassigned':''}</span></div></div>`;
 h+=`<div class="vt-slots">${[0,1,2,3,4].map(i=>{const id=V.slot[i];return id?`<button class="vt-slot${id===vSel?' sel':''}" data-vid="${id}" aria-label="${vBy(id).n}, level ${V.lv[id]||1}">${vIcon(id)}<b>${V.lv[id]||1}</b></button>`:'<div class="vt-slot empty" aria-label="An empty place">+</div>'}).join('')}</div>`;
 h+=`<div class="card vt-det"><div class="vt-dh">${vIcon(vSel)}<div class="dmid"><b>${q.n}</b><div class="skp-ty">Level ${L} of 20${worn?' · worn':''}${cur?' · progressing':''}</div><div class="skp-ty"><i>${q.d}</i></div></div></div>`+
  (L<20?`<div class="xpbar"><i style="width:${Math.min(100,xp/need*100).toFixed(1)}%"></i><span>${xp} / ${need} to level ${L+1}</span></div>`:'<div class="skp-ty">Level 20: this virtue is complete.</div>')+
  `<table class="vt-st"><tr><th></th><th>Now</th><th>At 20</th></tr>${q.st.map((k,i)=>`<tr><td>${VSTN[k]}</td><td>${vFmt(k,vVal(k,i,L))}</td><td>${vFmt(k,vVal(k,i,20))}</td></tr>`).join('')}</table>`+
  `<div class="vt-btns">${cur?'<button class="use" disabled>Progressing</button>':L>=20?'':`<button class="use" data-vp="${vSel}">Progress this virtue</button>`}`+
  (worn?`<button class="use" data-voff="${vSel}"${F?' disabled':''}>Take off</button>`:`<button class="use" data-vw="${vSel}"${F||V.slot.length>=5?' disabled':''}>${V.slot.length>=5?'Five worn: take one off first':'Wear'}</button>`)+`</div>`+
  (F?'<div class="skp-ty">Virtues cannot be changed in a fight.</div>':'')+(!cur&&V.bank&&L<20?`<div class="skp-ty">Progress it and the ${V.bank} unassigned experience goes into it.</div>`:'')+`</div>`;
 h+=`<div class="vt-grid">${VIRT.map(v=>{const l=V.lv[v.id]||1,w=V.slot.includes(v.id);return `<button class="vt-card${v.id===vSel?' sel':''}${w?' worn':''}" data-vid="${v.id}">${vIcon(v.id)}<span class="vt-tx"><span class="vt-n">${v.n}</span><span class="vt-l">Level ${l}${V.cur===v.id?' · progressing':''}</span><span class="vt-s">${v.st.map(k=>VSHORT[k]).join(' · ')}</span></span>${w?'<i class="vt-tag">worn</i>':''}</button>`}).join('')}</div>`;
 const tot=Object.keys(VSTN).filter(k=>sum[k]).map(k=>`${VSHORT[k]} ${vFmt(k,sum[k])}`);
 h+=`<div class="card"><b class="vt-h">Your worn virtues give</b><div class="skp-ty">${tot.length?tot.join(' · '):'Nothing yet: wear up to five.'}</div></div>`;
 h+=`<div class="skp-note">Deeds give virtue experience. It all goes to the one virtue you progress; with none chosen, or once it reaches level 20, it waits unassigned and goes into the next one you choose. Only the five you wear count, and they cannot be changed in a fight.</div>`;
 el.innerHTML=h;
 el.querySelectorAll('[data-vid]').forEach(b=>b.onclick=()=>{vSel=b.dataset.vid;drawVirt();const d=el.querySelector('.vt-det');if(d&&d.scrollIntoView)d.scrollIntoView({block:'nearest'})});
 el.querySelectorAll('[data-vp]').forEach(b=>b.onclick=()=>{vPick(b.dataset.vp);render()});
 el.querySelectorAll('[data-vw]').forEach(b=>b.onclick=()=>{vWear(b.dataset.vw);render()});
 el.querySelectorAll('[data-voff]').forEach(b=>b.onclick=()=>{vOff(b.dataset.voff);render()})}

function drawDeeds(){const el=$('#v-deeds');S.dd=S.dd||{};const ZA=zAll(),all=DEEDS.concat(ZA),done=all.filter(D=>S.dd[D.id]).length,frs=FRM.PFO.filter(k=>k==='gilded'||(DFR[k]&&S.dd[DFR[k].id])),me=$('#pfimg').src,cur=S.pfr&&FRM.PF[S.pfr]?S.pfr:'gilded';
 if(!dZone)dZone=S.reg||1;
 const pv=(k,big)=>`<span class="dfp${big?' big':''}"><img src="${me}" alt="">${FRM.player(k)}</span>`;
 const dBt=D=>DT.ON&&(D.cat==='s'||D.cat==='a')&&!S.dd[D.id]?`<div class="dtk"><button data-dtk="${D.id}" class="${dtrGet().includes(D.id)?'on':''}">${dtrGet().includes(D.id)?'Tracking':'Track'}</button><button data-dmap="${D.id}">Where they roam</button></div>`:'';
 const row=(D,ic,extra)=>{const n=dNeed(D),v=Math.min(n,D.prog()|0),ok=!!S.dd[D.id];extra=(extra||'')+dBt(D);return`<div class="drow${ok?' ok':''}">${ok&&!D.rew.fr?dIco('ok'):ic}
   <div class="dmid"><b>${D.n}</b><div class="skp-ty">${D.d}</div>${n>1&&!ok?`<div class="xpbar"><i style="width:${v/n*100}%"></i><span>${v} / ${n}</span></div>`:''}${extra||''}</div>
   <span class="drew${D.rew.fr?' fr':''}">${ok?'Done · ':''}${dRew(D)}</span></div>`};
 let h=`<div class="skp-top"><div class="skp-who"><b>Deeds</b><span>${done} done · ${frs.length-1} of ${FRM.PFO.length-1} portrait frames · <button class="dvgo" data-vgo="1">Virtues</button></span></div>
  <div class="skp-tabs"><button data-dt="zones" class="${dTab==='zones'?'on':''}">Zones</button><button data-dt="renown" class="${dTab==='renown'?'on':''}">Renown</button><button data-dt="frames" class="${dTab==='frames'?'on':''}">Frames<i>${frs.length}</i></button><button data-dt="sets" class="${dTab==='sets'?'on':''}">Sets</button></div></div>`;
 if(dTab==='sets'){h+=sxTab()}
 else if(dTab==='frames'){h+=`<div class="dfr-grid">${FRM.PFO.map(k=>{const F=FRM.PF[k],D=DFR[k],own=k==='gilded'||(D&&S.dd[D.id]),on=k===cur;let how='';if(D&&!own){const v=Math.min(dNeed(D),D.prog()|0);how=`<div class="dfr-how">${D.n}: ${D.d}${dNeed(D)>1?` <b>${v} / ${dNeed(D)}</b>`:''}</div>`}
   return`<div class="dfr${own?'':' lock'}${on?' on':''}">${pv(k,1)}<b>${F.n}</b><div class="skp-ty">${F.d}</div>${how}<button class="skp-act${own&&!on?' go':''}" data-pf="${k}" ${own&&!on?'':'disabled'}>${on?'Worn':own?'Wear this frame':'Locked'}</button></div>`}).join('')}</div>`}
 else if(dTab==='renown'){h+=`<div class="skp-note dintro">Deeds of renown span the whole land. Eleven of them award a portrait frame.</div>`;for(const[c,cn]of DCAT){const L=DEEDS.filter(D=>D.cat===c);h+=`<h3 class="dcat">${cn}</h3><div class="dlist">`;
  for(const D of L)h+=row(D,D.rew.fr?pv(D.rew.fr):dIco('m'));h+='</div>'}}
 else{const r=dZone,R=REGN[r],Z=ZA.filter(D=>D.reg===r);
  h+=`<div class="dzs">${[1,2,3,4,5,6,7,8].map(z=>{const zd=ZA.filter(D=>D.reg===z);return`<button data-dz="${z}" class="${z===r?'on':''}">${zNm(z)}<small>${zd.filter(D=>S.dd[D.id]).length} / ${zd.length}</small></button>`}).join('')}</div>
   <h3 class="dcat dzh">${R.n}<small>levels ${R.lo}–${R.hi} · ${Z.filter(D=>S.dd[D.id]).length} of ${Z.length} deeds done</small></h3><div class="dlist dzl">`;
  const X=Z.find(D=>D.cat==='x'),Q=Z.find(D=>D.cat==='q');
  h+=row(X,dIco('x'),`<div class="dlm">${X.lms.map(L=>{const g=lmHas(L);return`<span class="${g?'ok':''}">${g?'✓':'○'} ${lmName(L)}${g?'':`<i>${lmDir(L)}</i>`}</span>`}).join('')}</div>`);
  const left=Q.qs.filter(q=>!qDone(q.id)),lep=left.filter(q=>q.ep).length,ls=left.filter(q=>!q.ep);
  h+=row(Q,dIco('q'),left.length&&!S.dd[Q.id]?`<details class="dql"${dOpen.q?' open':''}><summary>Still to do: ${left.length}</summary>${ls.map(q=>`<span>${q.n}${qOn(q.id)?' <i>(in your journal)</i>':''}</span>`).join('')}${lep?`<span class="ep">${lep} Epic chapter${lep>1?'s':''}</span>`:''}</details>`:'');
  h+='</div><h3 class="dcat">Slayer</h3>';const sl=Z.filter(D=>D.cat==='s');
  if(!sl.length)h+=`<div class="skp-note dintro">Defeat an enemy in ${zNm(r)} to open its slayer deeds: one for 75 of its kind, then one for 150.</div>`;
  else{h+='<div class="dlist">';for(const D of sl){const A=Z.find(x=>x.cat==='a'&&x.t===D.t);h+=row(D,dIco('s'));if(S.dd[D.id])h+=row(A,dIco('a'))}h+=`</div><div class="skp-note dintro">New slayer deeds open with the first kill of each kind of enemy here.</div>`}}
 if(dTab==='zones')h+=sxZoneCard(dZone);
 el.innerHTML=h;sxWire(el);
 el.querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{dTab=b.dataset.dt;drawDeeds()});
 el.querySelectorAll('[data-dz]').forEach(b=>b.onclick=()=>{dZone=+b.dataset.dz;drawDeeds()});
 const dq=el.querySelector('.dql');if(dq)dq.ontoggle=()=>{dOpen.q=dq.open};
 el.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{S.pfr=b.dataset.pf;setPF();SFX.pick();save();drawDeeds()});
 el.querySelectorAll('[data-dtk]').forEach(b=>b.onclick=()=>{const on=dtrToggle(b.dataset.dtk);DOC=null;SFX.pick();if(on){const D=dFind(b.dataset.dtk);if(D)toast(`Tracking <b>${D.n}</b>`,'note')}save();drawDeeds();W3.objNow&&W3.objNow()});
 el.querySelectorAll('[data-dmap]').forEach(b=>b.onclick=()=>{DT.show=b.dataset.dmap;SFX.pick();openBook('map')})}
/* ---------- the Skills page: its own page, opened from the HUD menu ----------
   Left: your path's skills in rows by what they do (attacks, support, companions, passive), each a framed icon with its rank.
   Right: the chosen skill in full, with Learn / Raise, and the skill bar (two sets of five) to arrange. Attributes have their own tab. */
let skSel=null,skTab='skills',skPv=null;
const SKGRP=[['atk','Attacks'],['sup','Support'],['ally','Companions'],['pas','Passive']];
const skGrp=s=>s.pas?'pas':(s.t==='Summon'||s.t==='Command')?'ally':(s.t==='Heal'||s.t==='Buff'||s.t==='Defence'||s.t==='Trick'||s.t==='Camp')?'sup':'atk';
const SKTY={Melee:'Melee attack',Ranged:'Ranged attack',Spell:'Spell',Area:'Attack on all around',Heal:'Healing',Buff:'Strengthening',Defence:'Defence',Summon:'Companion',Command:'Command',Trick:'Trick',Camp:'Camp'};
const skPips=(r,mx)=>`<em class="pp">${'<i class="on"></i>'.repeat(r)}${'<i></i>'.repeat(Math.max(0,mx-r))}</em>`;
function skBarFix(){barMig16();S.bar=(S.bar||[]).slice(0,BARN);while(S.bar.length<BARN)S.bar.push(null)}
function drawSkills(){if(S.spNag){S.spNag=0;spNagHide()}
 const el=$('#v-skills'),cost=10*S.lvl,K=CALL[S.call],P=curPath(),paths=PATHS[S.call];
 const shown=(skPv&&pathOf(S.call,skPv))||P||paths[0],mine=!!P&&shown.id===P.id;
 if(!skSel||!shown.list.some(s=>s.id===skSel))skSel=(shown.list.find(s=>mine&&skHas(s.id))||shown.list[0]).id;
 const sel=shown.list.find(s=>s.id===skSel);
 let h=`<div class="skp-top"><div class="skp-who"><b>${S.name}</b><span>${ANC[S.anc].n} ${K.n}${P?' · '+P.n:''} · Level ${S.lvl}</span></div>
  <div class="skp-pts"><span class="${S.sp&&P?'have':''}">Skill points <b>${S.sp}</b></span></div>
  <div class="skp-tabs"><button data-tab="skills" class="${skTab==='skills'?'on':''}">Skills</button><button data-vgo="1">Virtues</button></div></div>`;
 if(skTab==='attr'){
  h+=`<div class="skp-attr">${Object.keys(ATTR).map(k=>`<div class="skp-at"><div class="skp-av">${attrE(k)}</div><div class="skp-ai"><b>${ATTR[k][0]}</b><div class="skp-ad">${ATTR[k][1]}</div><div class="skp-now">${attrNow(k)}</div></div><button class="skp-plus" data-at="${k}" ${S.ap&&S.at[k]<40?'':'disabled'} aria-label="Raise ${ATTR[k][0]}">+</button></div>`).join('')}
   <div class="skp-note">Each level brings 3 attribute points and 1 skill point. ${ANC[S.anc].perk}</div></div>`;
  el.innerHTML=h;
  el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{skTab=b.dataset.tab;drawSkills()});
  el.querySelectorAll('[data-at]').forEach(b=>b.onclick=()=>{if(!S.ap)return;const k=b.dataset.at;S.ap--;S.at[k]++;S.spent.at[k]=(S.spent.at[k]||0)+1;afterSpend()});
  return}
 if(P)skBarFix();
 const node=s=>{const r=mine?(S.rk[s.id]||0):0,open=S.lvl>=s.lv,mx=skMax(s),bi=mine&&S.bar?S.bar.indexOf(s.id):-1,can=mine&&open&&S.sp>0&&r<mx;
  return `<button class="skn${s.id===skSel?' sel':''}${r?'':' unl'}${open?'':' lock'}" data-s="${s.id}" aria-label="${s.n}"><span class="ic">${skIcon(s)}</span>${bi>=0?`<b class="bs${bi>=8?' b2':''}">${bi%8+1}</b>`:''}${can?'<i class="up">+</i>':''}<span class="rk">${mine&&open?skPips(r,mx):'Lv '+s.lv}</span></button>`};
 h+=`<div class="skp-main"><div class="skp-tree"><div class="skp-paths">${paths.map(p=>`<button data-pv="${p.id}" class="${p.id===shown.id?'on':''}">${p.n}<small>${P?(p.id===P.id?'your path':'other path'):'a path to choose'}</small></button>`).join('')}</div>`;
 if(!P)h+=`<div class="skp-pd note"><b>${S.pathNote?'Skills have changed: choose a path.':'Choose your path.'}</b> Every ${K.n} follows one of two paths, each with its own skills that open as you level.${S.pathNote?` Your skill points have all been returned (${S.sp} to spend).`:''}</div>`;
 if(!mine)h+=`<div class="skp-pd">${shown.d}</div>`;
 for(const[gk,gn]of SKGRP){const L=shown.list.filter(s=>skGrp(s)===gk);if(L.length)h+=`<div class="skp-row"><div class="skp-rl">${gn}</div><div class="skp-nodes">${L.map(node).join('')}</div></div>`}
 if(mine){const nx=P.list.find(s=>s.lv>S.lvl);h+=`<div class="skp-foot"><span>${P.list.filter(s=>skHas(s.id)).length} of ${P.list.length} learned${nx?` · next new skill at level ${nx.lv}`:''}</span><button id="respec">${respecArm?'Tap again to unlearn everything':'Unlearn all · '+cost+'p'}</button></div>`}
 h+='</div><div class="skp-side">';
 {const s=sel,r=mine?(S.rk[s.id]||0):0,open=S.lvl>=s.lv,mx=skMax(s),show=Math.max(1,r),m=1+.15*(show-1),bi=mine&&S.bar?S.bar.indexOf(s.id):-1;let a='';
  if(mine){if(!open)a=`<button class="skp-act" disabled>Opens at level ${s.lv}</button>`;else if(r===0)a=`<button class="skp-act go" data-learn="${s.id}" ${S.sp?'':'disabled'}>Learn · 1 skill point</button>`;else if(r<mx)a=`<button class="skp-act go" data-sk="${s.id}" ${S.sp?'':'disabled'}>Raise to rank ${r+1} · 1 skill point</button>`;else a=`<button class="skp-act" disabled>Highest rank reached</button>`;
   if(s.t==='Summon'&&r>0){const cur=(S.pn&&S.pn[s.id])||'';a+=skNaming===s.id?`<div class="skp-nm"><input id="pnm" maxlength="16" value="${cur}" placeholder="${W3.allyKind(s.id)}" autocomplete="off"><button id="pnok">Save</button></div>`:`<button class="skp-act2" id="pname">${cur?`Rename ${cur}`:`Name your ${W3.allyKind(s.id).toLowerCase()}`}</button>`}
   if(!s.pas&&r>0)a+=bi>=0?`<button class="skp-act2" data-unbar="${s.id}">Take off the bar (set ${bi<8?'I':'II'}, slot ${bi%8+1})</button>`:`<button class="skp-act2" data-put="${s.id}">Put on the bar</button>`}
  else if(P)a=`<button class="skp-act go" id="chpath">${pathArm==='x'?'Tap again to change path':'Change to this path · '+cost+' pennies'}</button><div class="skp-note">All skill points come back, and you start the new path with its two first skills.</div>`;
  else a=`<button class="skp-act go" data-choose="${shown.id}">${pathArm===shown.id?'Tap again to follow this path':'Follow the path of the '+shown.n}</button><div class="skp-note">You learn its two first skills at once. You can change path later for ${cost} pennies.</div>`;
  h+=`<div class="skp-det"><div class="skp-dh"><span class="ic">${skIcon(s)}</span><div><h3>${s.n}</h3><div class="skp-ty">${s.pas?'Passive · always working':(SKTY[s.t]||s.t)+' · '+(s.cost?s.cost+' Power':'no Power')+' · '+(s.cd>=120?Math.round(s.cd/60)+' min':s.cd+' s')+' cooldown'+(s.ind?' · '+(s.ind*(ST.indMul||1)).toFixed(1)+' s induction':' · instant')}</div><div class="skp-rk">${mine&&r?`Rank ${r} of ${mx} ${skPips(r,mx)}`:!open?'Opens at level '+s.lv:mine?'Not learned yet':'Opens at level '+s.lv}</div></div></div><div class="skp-d">${s.d(show,m)}</div><div class="skp-acts">${a}</div></div>`}
 if(P){const sr=S.rk[sel.id]||0,pick=mine&&!sel.pas&&sr>0;
  const slot=i=>{const s=barSkill(i);return `<button class="skp-slot${pick?' drop':''}${s&&s.id===skSel?' cur':''}" data-bs="${i}" aria-label="Set ${i<8?'I':'II'}, slot ${i%8+1}">${s?skIcon(s,'hud'):''}<em>${i%8+1}</em></button>`};
  h+=`<div class="skp-bar"><div class="skp-bl">Skill bar</div><div class="skp-set"><span>I</span>${[0,1,2,3,4,5,6,7].map(slot).join('')}</div><div class="skp-set"><span>II</span>${[8,9,10,11,12,13,14,15].map(slot).join('')}</div>
   <div class="skp-bh">${pick?`Tap a slot to put <b>${sel.n}</b> there.`:'Choose a learned skill, then tap a slot to place it.'} In battle eight show at a time; the round button by them switches sets.</div></div>`}
 h+='</div></div>';
 el.innerHTML=h;
 el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{skTab=b.dataset.tab;drawSkills()});
 el.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{const v=b.dataset.pv;skPv=P&&v===P.id?null:v;skSel=null;pathArm=null;respecArm=false;drawSkills()});
 el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{skNaming=null;skSel=b.dataset.s;pathArm=null;respecArm=false;drawSkills()});
 el.querySelectorAll('[data-learn]').forEach(b=>b.onclick=()=>{const s=skOf(b.dataset.learn);if(!s||S.sp<1||S.lvl<s.lv||skHas(s.id))return;S.sp--;S.rk[s.id]=1;if(!s.pas)barPut(s.id);toast(`Learned ${s.n}${s.pas?'':(S.bar.includes(s.id)?' · on your skill bar':' · your bar is full: tap a slot to place it')}`,'quest');afterSpend()});
 el.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{const s=skOf(b.dataset.sk);if(!s||!S.sp||(S.rk[s.id]||0)>=skMax(s))return;S.sp--;S.rk[s.id]++;afterSpend()});
 el.querySelectorAll('[data-put]').forEach(b=>b.onclick=()=>{skBarFix();const i=S.bar.indexOf(null);if(i<0){toast('The bar is full. Tap a slot to choose which skill to replace.','note');return}S.bar[i]=b.dataset.put;barChanged()});
 el.querySelectorAll('[data-unbar]').forEach(b=>b.onclick=()=>{const i=S.bar.indexOf(b.dataset.unbar);if(i>=0)S.bar[i]=null;barChanged()});
 el.querySelectorAll('[data-bs]').forEach(b=>b.onclick=()=>{const i=+b.dataset.bs,s=skOf(skSel);skBarFix();
  if(mine&&s&&!s.pas&&skHas(s.id)){const old=S.bar.indexOf(s.id);if(old===i){S.bar[i]=null}else{if(old>=0)S.bar[old]=S.bar[i];S.bar[i]=s.id}barChanged()}
  else if(S.bar[i]){skPv=null;skSel=S.bar[i];drawSkills()}});
 el.querySelectorAll('[data-choose]').forEach(b=>b.onclick=()=>{const p=b.dataset.choose;if(pathArm!==p){pathArm=p;return drawSkills()}pathArm=null;skPv=null;skSel=null;choosePath(p);if(W3.allyClear)W3.allyClear();delete S.pathNote;toast(`You follow the path of the ${pathOf(S.call,p).n}.<br><span style="font-size:14px">${skList().filter(s=>s.lv===1).map(s=>s.n).join(' and ')} learned</span>`,'quest');afterSpend()});
 const pay=()=>{if(S.coin<cost){toast(`That costs ${cost} pennies, and you have ${S.coin}.`,'note');return false}S.coin-=cost;const sp=S.spent;for(const k in sp.at){S.at[k]-=sp.at[k];S.ap+=sp.at[k]}S.spent={at:{},rk:{}};return true};
 const Q=s_=>el.querySelector(s_);
 if(Q('#pname'))Q('#pname').onclick=()=>{skNaming=sel.id;drawSkills();const i=$('#pnm');if(i)i.focus()};
 if(Q('#pnok')){const ok=()=>{const v=Q('#pnm').value.replace(/[<>&"`]/g,'').trim().slice(0,16);S.pn=S.pn||{};if(v)S.pn[sel.id]=v;else delete S.pn[sel.id];skNaming=null;if(W3.allyNm)W3.allyNm();save();toast(v?`${W3.allyKind(sel.id)} named ${v}.`:'Name cleared.','quest');drawSkills()};Q('#pnok').onclick=ok;Q('#pnm').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')ok()};Q('#pnm').onkeyup=e=>e.stopPropagation()}
 if(Q('#respec'))Q('#respec').onclick=()=>{pathArm=null;if(!respecArm){respecArm=true;return drawSkills()}respecArm=false;if(!pay())return drawSkills();choosePath(S.path);skSel=null;if(W3.allyClear)W3.allyClear();toast('You set aside what you had learned, to learn it afresh.','note');afterSpend()};
 if(Q('#chpath'))Q('#chpath').onclick=()=>{respecArm=false;if(pathArm!=='x'){pathArm='x';return drawSkills()}pathArm=null;if(!pay())return drawSkills();const to=shown.id;skPv=null;skSel=null;choosePath(to);if(W3.allyClear)W3.allyClear();toast(`You follow the path of the ${pathOf(S.call,to).n} now.`,'quest');afterSpend()}}

let pathArm=null;
function barChanged(){SFX.pick();if(typeof W3!=='undefined'&&W3.sbSetup)W3.sbSetup();save();drawSkills()}
function afterSpend(){SFX.pick();respecArm=false;recalc();if(typeof W3!=='undefined'&&W3.sbSetup)W3.sbSetup();render();save();drawSkills()}
function migrateSkills(){
 if(!S.v2){const oa={barding:'man',beorning:'man',dunadan:'man',rohir:'man'},oc={wander:'ranger',scholar:'loremaster',warrior:'guardian',burglar:'ranger'};
  S.anc=oa[S.anc]||S.anc;if(!ANC[S.anc])S.anc='man';S.call=oc[S.call]||S.call;if(!CALL[S.call])S.call='guardian';const K=CALL[S.call];
  S.sk={battle:0,stealth:0,lore:0,heal:0,travel:0,speech:0};S.tr={};S.rk={};initAttrs();S.ap=3*S.lvl;S.sp=S.lvl;S.spent={at:{},rk:{}};S.hpBase=ANC[S.anc].hp+K.hp;
  if(S.arm===2)S.arm=3;if(!K.heavy&&S.arm>=2){put('a:'+S.arm);S.arm=1}if(!K.heavy&&S.shield){put('shield');S.shield=0}if(S.wpn==='bow'){put('w:bow');S.wpn='shortsword'}
  if(S.call==='loremaster'&&!has('book'))put('book');if(S.call==='captain'&&!S.shield&&!S.banner)S.banner=1;S.v2=1}
 S.rk=S.rk||{};S.spent=S.spent||{at:{},rk:{}};S.spent.rk=S.spent.rk||{};S.ally=S.ally||{};recalc()}
/* ---------- LEVELS ---------- */
/* ---------- v11.13 (samples): Skirmishes, Valour Marks and the Muster-masters ----------
   From level 10 the menu has Skirmishes: a board of twenty-four fights, three in each region (a survival, a hunt and an assault), each with the
   region's lowest level as its own. A skirmish takes the hero to a fenced ground in that region (world.js SKR) and back to where he stood after.
   Its foes are made at his level, so an early ground stays a fair fight. A victory gives experience (a share of the level) and Valour Marks; the
   first victory at each ground gives ten more. The Muster-masters in Aldmere and Frostholt trade the marks for fifteen sets of armour, light,
   medium and heavy at levels 10, 20, 30, 40 and 50: a set's pieces are made at the buyer's level, from its own level up to nine above. */
const SKKIND={surv:{n:'Survival',xp:.15,vm:12,tip:'Hold the ring through five waves. Your health comes back between them.',
  ic:'<path d="M16 3.5l9.5 3.6v7.4c0 6.6-4 11.2-9.5 13.9-5.5-2.7-9.5-7.3-9.5-13.9V7.1z"/><path d="M11 13.5h10M11 18h10"/>'},
 hunt:{n:'Hunt',xp:.15,vm:10,tip:'Search the ground for three clues. They lead to the raider’s hideout.',
  ic:'<circle cx="14" cy="14" r="7.5"/><path d="M19.5 19.5L27 27M14 10.5v7M10.5 14h7"/>'},
 assault:{n:'Assault',xp:.15,vm:14,tip:'Break the bands between you and the chief, or go straight for him and fight them all at once.',
  ic:'<path d="M5 27V12l4-3 4 3v-5h6v5l4-3 4 3v15z"/><path d="M13 27v-6h6v6M10 15h2M20 15h2"/>'}};
const SKI_MARK='<svg viewBox="0 0 24 24" class="skmk" aria-hidden="true"><path d="M7.6 1.8h8.8l-2.3 6.4h-4.2z" fill="#8a2420"/><path d="M9.9 1.8l2.1 5.4 2.1-5.4" fill="none" stroke="#d8b060" stroke-width=".9"/><circle cx="12" cy="14.6" r="7" fill="#c9a24e" stroke="#5a4020" stroke-width="1.2"/><circle cx="12" cy="14.6" r="5.2" fill="none" stroke="#8a6a2a" stroke-width=".8"/><path d="M12 10.4l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#fff3d0"/></svg>';
const SKI_SW='<path d="M6 25L21 10M21 10l2-5 5-2-2 5-5 2M8.5 22.5l-3 3M26 25L11 10M11 10L9 5 4 3l2 5 5 2M23.5 22.5l3 3" />';
/* the board: every skirmish. at is its ground's centre on the map, r its radius in metres, ang the side the hero comes in from (0 south, 90 east) */
const SKIRM=[
 // the Greenmarch
 {id:'gm_s',reg:1,type:'surv',lv:10,n:'The Barley-field Stand',at:[99,98],r:44,ang:200,place:'the fields east of Malun',
  d:'Vagils from the ridges have found the barley above Malun, and the wolves follow wherever vagils go. The millers ask for someone to hold the field until the harvest is in.',
  go:'Hold the field. They come from the ridges.',waves:[['gob3','wolf2'],['gobscouts','wolves'],['gobarch','bandit3','wolf2'],['gobspear','eraid','wolves'],['gob4','ebrig']],guard:'gob3',boss:{k:'gobchief',n:'Zhurkik Ridgetooth',hp:4}},
 {id:'gm_h',reg:1,type:'hunt',lv:10,n:'Wanted: Degvin Ashhand',at:[71,301],r:78,ang:0,place:'the downs by Avin',
  d:'Degvin Ashhand and his raiders fired the shepherds’ huts at Avin and drove off the flock. The Wardens have put a price on him. He has not gone far.',
  go:'Find three signs of Degvin Ashhand, then find him.',bands:['eraid','ebrig','bandit3','eamb'],guard:'ebrig',call:['eraid','bandit2'],boss:{k:'eraid',n:'Degvin Ashhand',hp:5,sc:1.1},
  clues:['A burnt-out torch, dropped in the grass. The ash is still warm.','A split sack of fleece from Avin, left where it fell.','A red cloak torn on a thorn-stake. Degvin wears red.']},
 {id:'gm_a',reg:1,type:'assault',lv:10,n:'Assault on the Black Fold',at:[42,254],r:62,ang:67.5,place:'The Black Fold',
  d:'The Black Fold has a new master. Avila Shear took her brother’s knife and his camp, and twice as many cut-purses with them. Break the camp and bring her down.',
  go:'Fight through the camp to Avila Shear.',bands:['bandit3','bandit2','ebrig'],guard:'bandit3',boss:{k:'brigchief',n:'Avila Shear',hp:4.5}},
 // the Mirkwold
 {id:'mw_s',reg:2,type:'surv',lv:10,n:'Stand at the Glade’s Edge',at:[253,301],r:44,ang:20,place:'the woods by Lakstin',
  d:'Something has stirred the deep wood. Spiders and Vilkar are coming up out of it toward Lakstin, and the Elves ask for a blade at the edge of their glade until they can close the paths.',
  go:'Hold the edge of the glade.',waves:[['spiders','wolf3'],['dire','spiders'],['wargs','gobarch'],['dspiders','gobwitch'],['wolfpack','spiders']],guard:'wargs',boss:{k:'warbear',n:'Bramblemaw',hp:3.5,sc:1.08}},
 {id:'mw_h',reg:2,type:'hunt',lv:11,n:'Wanted: Zibik Lampthief',at:[246,70],r:78,ang:140,place:'the woods north of Karklin',
  d:'A vagil called Zibik Lampthief broke into Karklin’s granary by night, set the lamps to the straw and carried off what he could. Half the village saw him run for the trees.',
  go:'Find three signs of Zibik Lampthief, then find him.',bands:['gob3','gobarch','gobscouts','gobwitch'],guard:'gobzerks',call:['gob3','gobspear'],boss:{k:'gobchief',n:'Zibik Lampthief',hp:5,sc:1.15},
  clues:['A cracked lamp, still smelling of oil. Karklin’s mark is on its base.','Barley spilled from a torn sack, a long trail of it.','A scrap of vagil hide caught on a stake, fresh.']},
 {id:'mw_a',reg:2,type:'assault',lv:12,n:'Assault on the Grey Hide',at:[216,150],r:62,ang:67.5,place:'the Grey Hide',
  d:'The Tollmen of the Grey Hide have a new captain, Takvin the Pathfinder, who sends them out to watch every road to Brastav. Take the camp and its captain.',
  go:'Fight through the camp to Takvin the Pathfinder.',bands:['eamb','eraid','eburg'],guard:'ebrig',boss:{k:'ecapt',n:'Takvin the Pathfinder',hp:4.5}},
 // the Stonereach
 {id:'sr_s',reg:3,type:'surv',lv:13,n:'Hold the Kujar Road',at:[421,91],r:44,ang:180,place:'the road below Kujar',
  d:'The Dwarves’ ore-wagons come down this road, and the fells have noticed. Vagils, Alkar and their Vilkar are gathering for the next train, and a hill Grobar with them.',
  go:'Hold the road until the wagons are through.',waves:[['gob4','wargs'],['orcpat','gobarch'],['orcscouts','gobwar'],['orcband','wargs'],['orcmage','gob4']],guard:'orcpat',boss:{k:'troll',n:'Grumbleback',hp:3.2,sc:1.05}},
 {id:'sr_h',reg:3,type:'hunt',lv:15,n:'Wanted: Surik Saltjaw',at:[407,196],r:78,ang:270,place:'the fells east of Skaldun',
  d:'Surik Saltjaw’s Alkar fell on the salt-wagons bound for Skaldun and killed the drivers. Skaldun wants his head on its gate.',
  go:'Find three signs of Surik Saltjaw, then find him.',bands:['orcpat','orcscouts','wargs','gobarch'],guard:'orcpat',call:['orcscouts','warg'],boss:{k:'orcvan',n:'Surik Saltjaw',hp:5},
  clues:['A wagon-wheel, hacked off and rolled into the grass.','Salt spilled in a long white line across the stones.','A torn rag-banner with a jaw daubed on it. Surik’s mark.']},
 {id:'sr_a',reg:3,type:'assault',lv:17,n:'Assault on Kennel Camp',at:[396,274],r:62,ang:180,place:'Kennel Camp',
  d:'Iltak Fangrider has gathered the Vilkar-riders of Kennel for a raid on the south road. Break the camp before they ride.',
  go:'Fight through the camp to Iltak Fangrider.',bands:['orcband','wargs','orcmage'],guard:'orcpat',boss:{k:'orcvan',n:'Iltak Fangrider',hp:5.5,sc:1.18}},
 // the Duskmoor
 {id:'dm_s',reg:4,type:'surv',lv:20,n:'The Night of Graves',at:[498,189],r:44,ang:90,place:'the moor north of Ziburin',
  d:'The wardens say that something is going round the barrows tonight and eating the lamps. Ziburin cannot spare one for the moor, so somebody has to stand out there in the dark and keep the dead from the camp.',
  go:'Stand until the graves are quiet.',waves:[['ghouls','skels'],['uwolves','shades'],['wight','skelarch'],['umen','shades3'],['wights','udead']],guard:'shades',boss:{k:'wight',n:'The Lamp-eater',hp:4,sc:1.1}},
 {id:'dm_h',reg:4,type:'hunt',lv:21,n:'Wanted: Sarvan the Grave-thief',at:[554,77],r:78,ang:200,place:'the barrow-fields by Sventak',
  d:'Kapvag the Grave-thief broke open the tombs at Sventak and carried off the grave-goods of the old kings. They have got up, naturally, and gone to look for them. The wardens want it all put back, and Kapvag with it.',
  go:'Find three signs of Sarvan, then find him.',bands:['ezerks','eamb','eburg','ecap'],guard:'ebrig',call:['eraid','ezerks'],boss:{k:'ecapt',n:'Sarvan the Grave-thief',hp:5},
  clues:['A grave-spade, its blade still black with barrow-earth.','A grave-shroud, cut open for the rings sewn into it.','A gold cup from a king’s tomb, dropped in a hurry.']},
 {id:'dm_a',reg:4,type:'assault',lv:23,n:'Assault on the Third Watch',at:[536,238],r:62,ang:157.5,place:'the Third Watch',
  d:'The Third Watch has a marshal now, Vidnak, and he tells them that it will be morning when they have marched far enough. Ziburin asks for him to be put back in the ground before they set out.',
  go:'Fight through the Third Watch to its marshal.',bands:['umen','skels','udead'],guard:'skelarch',boss:{k:'uman',n:'Marshal Vidnak',hp:6,sc:1.2}},
 // the Rimefells
 {id:'rf_s',reg:5,type:'surv',lv:25,n:'Krosnin’s Long Night',at:[505,-91],r:44,ang:0,place:'the snowfields by Krosnin',
  d:'A storm has driven every hungry thing of the fells down toward Krosnin’s fires. Hold the snowfield below the camp until morning.',
  go:'Hold the snowfield until morning.',waves:[['snowwolves','frostgobs'],['hawks','snowwargs'],['frostorcs','snowwolves'],['frostwar','snowwargs'],['frostorcs','frostgobs']],guard:'frostgobs',boss:{k:'frosttroll',n:'Old Rimeback',hp:3.2,sc:1.05}},
 {id:'rf_h',reg:5,type:'hunt',lv:27,n:'Wanted: Shaltak Rimehand',at:[547,-231],r:78,ang:270,place:'the frozen hollows west of Serksha’s Hollow',
  d:'Shaltak Rimehand’s frost Alkar raided the springs at Siltver and took the camp’s fuel and furs. Without them Siltver will not last the winter.',
  go:'Find three signs of Shaltak Rimehand, then find him.',bands:['frostorcs','snowwargs','frostgobs','frostwar'],guard:'frostorcs',call:['frostgobs','snowwolves'],boss:{k:'frostorc',n:'Shaltak Rimehand',hp:5},
  clues:['A cold firepit, Siltver’s peat still in it.','A bundle of stolen furs, dropped when it grew too heavy.','A white cloak on a stake, marked with Shaltak’s red hand.']},
 {id:'rf_a',reg:5,type:'assault',lv:29,n:'Assault on Rawfinger Camp',at:[571,-134],r:62,ang:202.5,place:'Rawfinger Camp',
  d:'Chieftain Varvik has made Rawfinger Camp the den of every frost vagil in the east fells. Break it and its chieftain.',
  go:'Fight through the camp to Chieftain Varvik.',bands:['frostgobs','snowwolves','frostgobs'],guard:'frostgobs',boss:{k:'frostgob',n:'Chieftain Varvik',hp:6,sc:1.25}},
 // the Sallowmire
 {id:'sm_s',reg:6,type:'surv',lv:31,n:'The Causeway Watch',at:[337,-308],r:44,ang:90,place:'the causeway of the Road Below',
  d:'The mire is rising over the Road Below, and everything that lives in it rises too. Keep the causeway open while the reed-cutters cross.',
  go:'Keep the causeway open.',waves:[['slugs','flies'],['mudgobs','bogspiders'],['flies3','slugspit'],['bogdead','bogspiders'],['bogdead','mudgobs']],guard:'mudgobs',boss:{k:'bogtroll',n:'Sump',hp:3.2,sc:1.05}},
 {id:'sm_h',reg:6,type:'hunt',lv:33,n:'Wanted: Gurklik Mudgrin',at:[365,-175],r:70,ang:180,place:'the reed-beds north of Poliar',
  d:'Gurklik Mudgrin’s bog vagils came up the stilts at Poliar in the dark and emptied the smokehouses. The fishers want their winter back.',
  go:'Find three signs of Gurklik Mudgrin, then find him.',bands:['mudgobs','bogspiders','mudgobs','slugs'],guard:'mudgobs',call:['mudgobs','flies'],boss:{k:'mudgob',n:'Gurklik Mudgrin',hp:6,sc:1.25},
  clues:['Smoked fish, dropped in the mud and trodden on.','A fishing-net from Poliar, slashed to pieces.','A stilt-post, chewed and pulled down. Gurklik’s teeth.']},
 {id:'sm_a',reg:6,type:'assault',lv:35,n:'Assault on Leechjar Camp',at:[426,-166],r:62,ang:45,place:'Leechjar Camp',
  d:'Bogmother Raista farms leeches and sells them dear, and her vagils collect the price at knife-point. Break her camp.',
  go:'Fight through the camp to Bogmother Raista.',bands:['mudgobs','slugspit','mudgobs'],guard:'mudgobs',boss:{k:'mudgob',n:'Bogmother Raista',hp:6,sc:1.25}},
 // the Grimweald
 {id:'fw_s',reg:7,type:'surv',lv:37,n:'The Siege of Pastog',at:[232,-119],r:44,ang:315,place:'the glades north of Pastog',
  d:'The outlaws of the wood want Pastog, and they mean to take it by the glade road. Hold the glade.',
  go:'Hold the glade road.',waves:[['wealdwolves','outlaws'],['thornboars','thieves'],['cutthroats','outlaws'],['ambush','wealdwolves'],['banditcamp','thieves']],guard:'cutthroats',boss:{k:'mossback',n:'Old Mossgut',hp:3.5,sc:1.05}},
 {id:'fw_h',reg:7,type:'hunt',lv:39,n:'Wanted: Varnel Harrowgate',at:[176,-217],r:78,ang:90,place:'the woods west of Juodar',
  d:'Varnel Harrowgate robbed the cider-carts of Juodar and left the carters tied to a tree. He has done it three times this autumn.',
  go:'Find three signs of Varnel Harrowgate, then find him.',bands:['outlaws','cutthroats','thieves','wealdwolves'],guard:'cutthroats',call:['thieves','outlaws'],boss:{k:'brigchief',n:'Varnel Harrowgate',hp:4.5},
  clues:['A stove-in cider cask, Juodar’s brand on the lid.','A cut rope, the knots still tight. The carters were tied with it.','A black rook’s feather pinned to a stake. He wants to be found.']},
 {id:'fw_a',reg:7,type:'assault',lv:41,n:'Assault on Keyhole Glade',at:[280,-162],r:62,ang:22.5,place:'Keyhole Glade',
  d:'Big Stambin has made Keyhole Glade a fortress of snares and archers. The wood’s deer will not last the year. Break the glade.',
  go:'Fight through the glade to Big Stambin.',bands:['outlaws','thornboars','outlaws'],guard:'outlaws',boss:{k:'outlaw',n:'Big Stambin',hp:6,sc:1.2}},
 // the Blackreach
 {id:'br_s',reg:8,type:'surv',lv:43,n:'Sargin’s Outer Wall',at:[113,-147],r:44,ang:0,place:'the black fields north of Sargin',
  d:'The black Alkar are coming for Sargin. They have noticed that there are people in it, and that the people have got things. The walls are thin on the north side. Make them thicker, with yourself.',
  go:'Stand before Sargin.',waves:[['blackorcs','shadowwargs'],['gravewraiths','blackguards'],['blackorcs','blacktroll'],['blackhost','shadowwargs'],['blackguards','gravewraiths']],guard:'blackorcs',boss:{k:'blacktroll',n:'Cinderjaw',hp:3,sc:1.05}},
 {id:'br_h',reg:8,type:'hunt',lv:45,n:'Wanted: Sir Melag the Faithless',at:[120,-98],r:66,ang:180,place:'the ash-fields just north of Sargin',
  d:'Sir Melag the Faithless burned the outer camp of Sargin and hung its banner upside down. Once he wore the tree and stars. Now he wears nothing that he would want seen.',
  go:'Find three signs of Sir Melag, then find him.',bands:['blackguards','blackorcs','shadowwargs','gravewraiths'],guard:'blackguards',call:['blackorcs','shadowwargs'],boss:{k:'blackcapt',n:'Sir Melag the Faithless',hp:4.5},
  clues:['Embers from Sargin’s tents, carried out on a torch.','Sargin’s banner, trampled into the ash.','A broken sword. The hilt still shows the tree he swore by.']},
 {id:'br_a',reg:8,type:'assault',lv:47,n:'Assault on the Black Coats',at:[132,-126],r:58,ang:180,place:'the Black Coats',
  d:'Pelena Ashmane has charge of the Black Coats’ camp while its captain is away. Break it while it is leaderless, save for her.',
  go:'Fight through the camp to Pelena Ashmane.',bands:['blackguards','blackorcs','gravewraiths'],guard:'blackguards',boss:{k:'blackorc',n:'Pelena Ashmane',hp:5,sc:1.15}}];
const SKBY=Object.fromEntries(SKIRM.map(D=>[D.id,D]));
/* the Valour sets (v11.13, round 2): fifteen of the game's own sets, moved to the Muster-masters at the user's word (18 Dec 2026): light, medium and
   heavy at levels 10, 20, 30, 40 and 50. They keep their looks, pieces and their people's full-set gift; they are no longer earned in the zones or
   taught as crafting patterns (the Epic's sets stay with the Epic). Pieces already earned stay their owners'. */
const VSN={h:[['mw',10],['wr',20],['bs',30],['sb',40],['ag',50]],m:[['cp',10],['tc',20],['gw',30],['nw',40],['ds',50]],l:[['rw',10],['tw',20],['sw',30],['mf',40],['gl',50]]};
const VSID=new Set();for(const w in VSN)for(const[id,b]of VSN[w])if(SETS[id]){SETS[id].band=b;SETS[id].valour=1;VSID.add(id)}
for(const r in SXZ)for(const w in SXZ[r])if(VSID.has(SXZ[r][w]))delete SXZ[r][w];
SXC=SXC.filter(id=>!VSID.has(id));
const VSPR={head:40,sh:40,chest:60,hands:30,belt:25,legs:45,feet:30,back:35},VSBM={10:.6,20:.8,30:1,40:1.2,50:1.4};
const vsPrice=(id,t)=>Math.round(VSPR[GTJ(t).slot]*VSBM[SETS[id].band]),vsLv=id=>Math.max(SETS[id].band,Math.min(LVMAX,Math.min(SETS[id].band+9,S.lvl||1)));
/* the Muster-masters: joined to NPC by world.js once the world is made, so the world's layout (its dice) is as it was */
const SKNPC=({muster_al:{n:'Muster-master Tautvil Drum',r:'keeper of the Valour Marks',at:'aldmere',dx:-8,dz:-6,face:.93,lv:30,tr:'skirm',look:{tunic:'#7d2020',sleeve:'#80868e',heavy:2,cloak:'#2b2a30',hair:'#5a3a22',bs:3,w:1.12,wpn:'sword'},
  lines:['“The board is in your menu. Pick a fight, win it, and come to me with the marks.”','“Every set that I keep was made for somebody who stood where he had been put and did not move. Earn it the same way.”']},
 muster_fh:{n:'Muster-master Kova',r:'keeper of the Valour Marks',at:'frostholt',dx:2,dz:-2,face:-.79,lv:30,tr:'skirm',look:{tunic:'#7d2020',sleeve:'#a8a29a',cloak:'#d8d2c4',hood:1,hair:'#d8c890',long:1,fem:1,heavy:2},
  lines:['“Marks spend the same up here as in Baltamur. The cold costs extra.”','“Pick a fight from the board. Win it. Then we talk.”']}});
TRADE.skirm={n:'Muster-master',btn:'Valour goods'};TRCOL.skirm=['#b0322a','#3a0e0c'];TRGL.skirm=['M30 92 L82 40 L90 48 L38 100Z','M98 92 L46 40 L38 48 L90 100Z','M76 34 L94 24 L88 42 Z','M52 34 L34 24 L40 42 Z'];
/* the marks and the wins */
const skSt=()=>{S.vm=S.vm||0;S.skw=S.skw||{};return S};
function skMenuUpd(){const b=document.querySelector('#mlist [data-b=skirm]');if(!b)return;const on=W3.skrOn&&W3.skrOn();b.style.display=(S&&(S.lvl||1)>=10)||on?'':'none';
 b.lastChild.textContent=on?'Skirmish: leave':'Skirmishes'}
let skTb='all',skSl=null;
function openSkirm(){if(bookOpen)return;skSt();bookOpen=true;W3.pause(true);$('#shop').classList.remove('hid');skSl=skSl&&SKBY[skSl]?skSl:null;drawSkirm(1)}
const skIco=(t,c)=>`<svg viewBox="0 0 32 32" fill="none" stroke="${c||'currentColor'}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${SKKIND[t].ic}</svg>`;
function skWhy(D){if(W3.skrOn&&W3.skrOn())return'You are already in a skirmish.';if((S.lvl||1)<D.lv)return`Needs level ${D.lv}`;if(W3.inDeep&&W3.inDeep())return'Not from below ground. Come up first.';if(W3.fighting&&W3.fighting())return'Not while you are fighting.';return''}
function drawSkirm(top){skSt();const on=W3.skrOn&&W3.skrOn(),cur=on&&S.skr?SKBY[S.skr.id]:null;
 let h=`<div class="trwin skwin"><div class="trhd"><svg class="trbadge" viewBox="0 0 128 128" aria-hidden="true"><circle cx="64" cy="64" r="56" fill="#6a1a14" stroke="#1a120a" stroke-width="9"/><circle cx="64" cy="64" r="56" fill="none" stroke="#f0d9a0" stroke-width="5"/><g transform="translate(16 16) scale(3)" fill="none" stroke="#fff6e0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${SKI_SW}</g></svg>
 <div class="trti"><h3>Skirmishes</h3><small>Fights on fenced grounds all over the land</small></div><span id="shopx" role="button" aria-label="Close">×</span></div>
 <div class="trtabs" role="tablist">${[['all','All'],['surv','Survival'],['hunt','Hunt'],['assault','Assault']].map(([k,n])=>`<button data-tab="${k}" role="tab" class="${skTb===k?'on':''}">${n}</button>`).join('')}</div>
 <div class="trmain"><div class="trbody"><div class="trmoney"><span>Valour Marks</span><b>${SKI_MARK}${S.vm}</b><span class="trrep">Trade them with the Muster-masters in Baltamur${CTYD.ON?', Krosnin and Pelun':' and Krosnin'}</span></div>`;
 if(cur)h+=`<div class="skcur"><b>In the field:</b> ${cur.n}. Leave from here, or finish the fight.</div>`;
 for(let r=1;r<=9;r++){const L_=SKIRM.filter(D=>(r===9?!!D.hero:D.reg===r&&!D.hero)&&(skTb==='all'||D.type===skTb));if(!L_.length)continue;const R=r===9?{n:'Heroic, from Pelun',lo:50,hi:50}:REGN[r];
  h+=`<h4 class="trsec">${R.n}<small> · ${R.lo===R.hi?'level '+R.lo:`levels ${R.lo}–${R.hi}`}</small></h4><div class="sklist">`;
  for(const D of L_){const T=SKKIND[D.type],w=S.skw[D.id]||0,lock=(S.lvl||1)<D.lv;
   h+=`<button class="skrow${skSl===D.id?' on':''}${lock?' lock':''}" data-k="${D.id}"><span class="skic sk_${D.type}">${skIco(D.type)}</span><span class="sktx"><b>${D.n}</b><small>${T.n} · level ${D.lv}+${w?` · won ${w}×`:''}</small></span><span class="skrw">${lock?`<em>Level ${D.lv}</em>`:`+${(T.vm+(w?0:10))*(D.hero?2:1)}${SKI_MARK}`}</span></button>`;
   if(skSl===D.id&&!cur)h+=`<div class="skdet">${skDet(D)}</div>`}
  h+='</div>'}
 h+='</div><div class="trft">';const D=skSl&&SKBY[skSl];
 if(cur)h+=`<div class="skside"><p>You are in the field. Leaving now ends the fight with no marks and no experience for it, and takes you back to where you were.</p></div><div class="skfoot"><span class="skic sk_${cur.type}">${skIco(cur.type)}</span><span class="sktx"><b>${cur.n}</b><small>Leaving ends the fight: no marks, no experience for it</small></span><button id="skleave" class="skgo warn">Leave</button></div>`;
 else if(D){const why=skWhy(D);h+=`<div class="skside">${skDet(D)}</div><div class="skfoot"><span class="skic sk_${D.type}">${skIco(D.type)}</span><span class="sktx"><b>${D.n}</b><small>${SKKIND[D.type].n} · ${REGN[D.reg].n} · level ${D.lv}+</small></span><button id="skgo" class="skgo"${why?' disabled':''}>${why||'Enter'}</button></div>`}
 else h+=`<div class="trhint">Tap a skirmish to see it. Fights are made for your level, so every ground is worth a visit.</div>`;
 h+='</div></div></div>';
 const el=$('#shop'),ob=el.querySelector('.trbody'),y0=top||!ob?0:ob.scrollTop;el.innerHTML=h;const nb=el.querySelector('.trbody');if(nb)nb.scrollTop=y0;
 $('#shopx').onclick=closeBook;
 el.querySelectorAll('.trtabs button').forEach(b=>b.onclick=()=>{if(skTb===b.dataset.tab)return;skTb=b.dataset.tab;SFX.pick&&SFX.pick();drawSkirm(1)});
 el.querySelectorAll('.skrow').forEach(b=>b.onclick=()=>{skSl=b.dataset.k;SFX.pick&&SFX.pick();drawSkirm()});
 if($('#skgo'))$('#skgo').onclick=()=>skGo(skSl);
 if($('#skleave'))$('#skleave').onclick=()=>{closeBook();W3.skrLeave();chron(`Left the skirmish ${cur.n} unfinished.`);setTimeout(()=>toast('You left the skirmish. No marks for an unfinished fight.','note'),900)}}
function skDet(D){const T=SKKIND[D.type],w=S.skw[D.id]||0;return`<p>${D.d}</p><ul class="skul"><li>${D.type==='surv'?'Five waves, the last with ':D.type==='hunt'?'His raiders roam the ground. The quarry: ':'Its bands, and its chief: '}<b>${D.boss.n}</b>.</li><li>Foes match your level, wherever the ground is.</li><li>Victory: +${T.vm} Valour Marks${w?'':', <b>+10 for the first win here</b>'}, and experience.</li></ul><small>${T.n} · ${REGN[D.reg].n} · ${D.place}</small>`}
function skGo(id){const D=SKBY[id];if(!D)return;const why=skWhy(D);if(why)return toast(why,'note');
 const R=REGN[D.reg],T=SKKIND[D.type],X=Object.assign({},D,{tn:T.n,tip:T.tip,sub:`${R.n} · ${T.n} · foes at your level`});closeBook();
 if(!W3.skrEnter(X))toast('The skirmish cannot begin just now.','note');else if(W3.mp&&W3.mp.pt&&W3.mp.pt())setTimeout(()=>toast('Your party is asked to join you.','note'),2600)}
/* v11.20 (MP4): joining a party member's skirmish, on their ground */
function skJoin(id,host){const D=SKBY[id];if(!D)return;const why=skWhy(D);if(why)return toast(why,'note');if(bookOpen)closeBook();
 const R=REGN[D.reg],T=SKKIND[D.type],X=Object.assign({},D,{tn:T.n,tip:T.tip,sub:`${R.n} · ${T.n} · with your party`});if(!W3.skrEnter(X,host))toast('You cannot join just now.','note')}
/* falling in a skirmish with a party member still standing in it: up again after 8 s */
function skRise(){toast('You are down<br><span style="font-size:14px">Your party fights on. You get up in a few seconds.</span>','danger','skd');
 setTimeout(()=>{if(!(W3.skrOn&&W3.skrOn()))return;if(W3.mp&&W3.mp.skMates&&W3.mp.skMates()>0){S.hp=Math.max(1,Math.ceil(S.hpMax*.4));if(W3.wake)W3.wake();render();toast('Back on your feet.','good','skd')}else skrLost()},8000)}
function skrBegun(D){chron(`Began the skirmish ${D.n}.`)}
/* the end of a skirmish: the rewards, and a card with the way home */
function skrResult(D,won,st){skSt();const T=SKKIND[D.type],first=won&&!S.skw[D.id];let vm=0,xp=0;
 if(won){vm=(T.vm+(first?10:0))*(D.hero?2:1);S.vm+=vm;S.skw[D.id]=(S.skw[D.id]||0)+1;xp=S.lvl>=LVMAX?0:Math.round(xpNeed()*T.xp*(D.hero?1.5:1));if(xp)gainXP(xp);chron(`Won the skirmish ${D.n}${first?' for the first time':''}.`)}
 else chron(`Was beaten in the skirmish ${D.n}.`);
 save();if(bookOpen)closeBook();bookOpen=true;W3.pause(true);const el=$('#shop');el.classList.remove('hid');
 const tm=`${Math.floor(st.time/60)}:${String(st.time%60).padStart(2,'0')}`,back=S.skr&&LOC[S.skr.rl]?LOC[S.skr.rl].n:'the road';
 el.innerHTML=`<div class="trwin skres ${won?'won':'lost'}"><div class="skresh">${won?`<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#3a1410" stroke="#c9a24e" stroke-width="3"/><g transform="translate(8 8) scale(1.5)" fill="none" stroke="#f0d898" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${SKI_SW}</g></svg>`:''}<h2>${won?'Victory':'The skirmish is lost'}</h2><small>${D.n} · ${SKKIND[D.type].n}</small></div>
 <div class="trmain"><div class="trbody"><div class="skstats"><div><b>${st.kills}</b><small>foes slain</small></div><div><b>${tm}</b><small>time</small></div>${D.type==='surv'?`<div><b>${won?st.waves:Math.max(0,st.wave-1)} / ${st.waves}</b><small>waves beaten</small></div>`:D.type==='hunt'?`<div><b>${st.cf} / 3</b><small>clues found</small></div>`:''}</div>
 ${won?`<div class="skrew"><div>${SKI_MARK}<b>+${vm} Valour Marks</b>${first?'<small>ten of them for your first victory here</small>':''}</div>${xp?`<div><svg viewBox="0 0 24 24" fill="none" stroke="#3f7a2a" stroke-width="1.8"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg><b>+${xp} experience</b></div>`:''}<p class="mini">You hold ${S.vm} Valour Marks. The Muster-masters in Baltamur and Krosnin trade them for armour.</p></div>`
  :`<p class="sklost">You were beaten. You lose nothing but the fight: no coin and no day. The ground will be there when you are ready.</p>`}
 </div><div class="trft"><button id="skback" class="skgo">Return to ${back}</button></div></div></div>`;
 $('#skback').onclick=()=>{closeBook();const lost=!won;W3.skrLeave();setTimeout(()=>{if(lost){S.hp=Math.max(S.hp,Math.ceil(S.hpMax/2));if(W3.wake)W3.wake();render()}toast(`Back at ${back}.`,'')},700)}}
function skrLost(){const st=W3.skrNow?W3.skrNow():{kills:0,time:0,wave:0,waves:0,cf:0},id=S.skr&&S.skr.id;skrResult(SKBY[id]||SKIRM[0],false,st)}
/* the Muster-master's goods: the sets of your weight, by level */
let vsSel=null;
function openSkShop(k){bookOpen=true;W3.pause(true);$('#shop').classList.remove('hid');vsSel=null;drawSkShop(k,1)}
function drawSkShop(k,top){skSt();const N=NPC[k],w=sxW(),X=sxS(),secs=[];
 for(const[id,b]of VSN[w]){const n=SETS[id].n,ok=(S.lvl||1)>=b,P=sxPieces(id),lv=vsLv(id),o=X.own[id]||{};
  secs.push({id,n,b,ok,lv,c:P.map(t=>{const G=genSet(t,lv,id),p=vsPrice(id,t);return{key:id+':'+t,id,t,G,p,n:G.n,sub:ok?`Level ${lv}${o[t]?' · owned':''}`:`Needs level ${b}`,ok}})})}
 const all=secs.flatMap(s=>s.c),sel=all.find(c=>c.key===vsSel)||null;if(!sel)vsSel=null;
 const pr=(p)=>`<span class="trp">${SKI_MARK}${p}</span>`;
 let h=`<div class="trwin"><div class="trhd">${trBadge('skirm')}<div class="trti"><h3>${N.n}</h3><small>Muster-master · ${LOC[N.at].n}</small></div><span id="shopx" role="button" aria-label="Close">×</span></div>
 <div class="trmain"><div class="trbody"><div class="trmoney"><span>Valour Marks</span><b>${SKI_MARK}${S.vm}</b><span class="trrep">Won in skirmishes: open the menu, then Skirmishes</span></div>
 <div class="trnote">Sets for a ${CALL[S.call].n}: ${WTN[w]} armour. Each piece is Epic, made at your level from the set’s own level up to nine above. Two pieces of a set worn give +4% health, four +3% damage, and the whole set its people’s gift.</div>`;
 for(const s of secs){const D=SETS[s.id];h+=`<h4 class="trsec">${s.ok?'':'🔒 '}Level ${s.b} · ${s.n.replace(/^The /,'')}</h4><div class="trnote">${FAC[D.fac]} · all ${sxPieces(s.id).length} worn: ${SXFB[D.fac][0]}</div><div class="trgrid">`;
  for(const c of s.c){const dear=S.vm<c.p;h+=`<button class="trc${c.key===vsSel?' on':''}${dear?' dear':''}${c.ok?'':' off'}" data-k="${c.key}"><span class="tric" style="color:${RARC[3]||'inherit'}">${iico('g:',c.G)}</span><span class="trtx"><b style="color:${RARD[3]}">${c.n}</b><small>${c.sub}</small>${pr(c.p)}</span></button>`}
  h+='</div>'}
 h+='</div><div class="trft">';
 if(sel){const can=sel.ok&&S.vm>=sel.p;const D_=GTJ(sel.t)||{};h+=`<div class="trsel"><span class="tric" style="color:${RARC[3]||'inherit'}">${iico('g:',sel.G)}</span><div><b style="color:${RARD[3]}">${sel.n}</b><small>${gearStat(sel.G)}</small>${cmpLine({_g:sel.G,gear:1,slot:D_.slot,two:D_.two,gt:sel.t})}</div></div>
  <div class="trgo"><button id="trdo"${can?'':' disabled'}>${!sel.ok?sel.sub:S.vm<sel.p?'Not enough marks':`Buy · ${pr(sel.p)}`}</button></div>`}
 else h+=`<div class="trhint">Tap a piece to see it closer, then buy it here with Valour Marks.</div>`;
 h+='</div></div></div>';
 const el=$('#shop'),ob=el.querySelector('.trbody'),y0=top||!ob?0:ob.scrollTop;el.innerHTML=h;const nb=el.querySelector('.trbody');if(nb)nb.scrollTop=y0;
 $('#shopx').onclick=closeBook;el.querySelectorAll('.trc').forEach(b=>b.onclick=()=>{vsSel=b.dataset.k;drawSkShop(k)});
 if($('#trdo'))$('#trdo').onclick=()=>{if(!sel||!sel.ok||S.vm<sel.p)return;if(Object.keys(S.inv).length>=BAGMAX)return toast('Your pack is full.','note');
  S.vm-=sel.p;const G=genSet(sel.t,vsLv(sel.id),sel.id);S.gear=S.gear||{};S.gearN=(S.gearN||0)+1;S.gear[S.gearN]=G;gain('g:'+S.gearN);
  const X_=sxS();X_.own[sel.id]=X_.own[sel.id]||{};X_.own[sel.id][sel.t]=day()||1;chron(`Bought the ${G.n} for ${sel.p} Valour Marks.`);sxAfter(sel.id);toast(`Bought: ${G.n}`,'good');SFX.coin();render();save();drawSkShop(k)}}

/* ---------- v11.15 (STB): stable-masters, and a home to return to once an hour ---------- */
const STB={ON:!/[?&]stb=0/.test(location.search),CD:3600e3};
const STS=[['st_al','aldmere','Arklin Straw',-21.1,58,2.79,-23.6,57.1,0,'#6a4a2a','#8a6a44','#4a3a2a'],['st_bf','brackenford','Kumela Bridle',21.1,58,-2.79,18.7,58.9,1,'#4a5a32','#7a6a4a','#5a3a22'],
 ['st_gs','greystead','Avizha Oats',34.1,0,-1.57,34.1,2.6,1,'#6a5a44','#8a7a5a','#a08060'],['st_lw','lanternwatch','Balnin Girth',-24.4,8.9,1.92,-25.3,6.4,0,'#3a3a44','#5a5a62','#2a2420'],
 ['st_fh','frostholt','Sheina Hay',-11,-19.1,.52,-8.7,-20.4,1,'#5a6a74','#c8c0b0','#d8c890'],['st_sb','stiltby','Bridin',32,11.7,-1.92,31.2,14.1,0,'#4a5a44','#6a6a52','#3a2a1a'],
 ['st_gh','greenhearth','Karchin',7.5,-20.7,-.35,10,-19.8,0,'#3e5a2e','#6a7a4a','#6a4a2a'],['st_ll','lastlight','Juodber',20.7,-7.5,-1.22,21.6,-5.1,0,'#3a2e2a','#5a4a40','#1a1410']];
var STNPC={};
if(STB.ON)for(const[id,at,n,dx,dz,face,pdx,pdz,fem,tu,sl,hr]of STS)STNPC[id]={n:'Stable-master '+n,r:'keeper of the horses',at,dx,dz,face,lv:20,tr:'stable',pony:[pdx,pdz],gT0:12,
 look:Object.assign({tunic:tu,sleeve:sl,hair:hr,w:1.06},fem?{fem:1,long:1}:{bs:2}),
 lines:['“Speak to me once and I keep a horse saddled for you. After that, any stable-master can send you here.”','“The roads are long and the horses know them better than you. Pay the fee and sit tight.”','“Mind the saddle-bags. The last rider left a cheese in one.”']};
TRADE.stable={n:'Stable-master',btn:'Ride'};TRCOL.stable=['#8a5a24','#2e1c0c'];TRGL.stable=['M38 34 C30 98 98 98 90 34 L78 34 C82 82 46 82 50 34 Z','M34 30 h20 v8 h-20 Z','M74 30 h20 v8 h-20 Z'];
PNI.home='<path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>';{const b=document.querySelector('#mlist [data-b="home"] svg');if(b)b.innerHTML=PNI.home}
const stKnown=()=>{S.stb=S.stb||{};return S.stb};
function stPos(k){const N=NPC[k],l=W3.GM.L[N.at];return[l.wx+N.dx,l.wz+N.dz]}
function stTrip(a,b){const A=stPos(a),B=stPos(b),d=Math.hypot(A[0]-B[0],A[1]-B[1]);return{d,fee:5+Math.round(d/100),min:Math.max(10,Math.round(d/250))}}
let stSel=null;
function openStable(k){stKnown();if(!S.stb[k]){S.stb[k]=1;toast(`<b>${NPC[k].n.replace('Stable-master ','')}</b> will keep a horse for you here.<br><span style="font-size:14px">You can ride here now from any stable-master you have spoken to.</span>`,'quest');chron(`Spoke with the stable-master at ${LOC[NPC[k].at].n}.`);save()}
 if(window.LRH)LRH.tab=!S.horse&&S.lvl>=LRH.RULE.level?1:0;bookOpen=true;W3.pause(true);$('#shop').classList.remove('hid');stSel=null;drawStable(k)}
function drawStable(k){if(window.LRH&&LRH.tab)return LRH.page(k);const N=NPC[k],kn=stKnown();
 let h=`<div class="trwin"><div class="trhd">${trBadge('stable')}<div class="trti"><h3>${N.n}</h3><small>Stables · ${LOC[N.at].n}</small></div><span id="shopx" role="button" aria-label="Close">×</span></div>${window.LRH?LRH.tabs(0):''}
 <div class="trmain"><div class="trbody"><div class="trmoney"><span>Pennies</span><b>${S.coin}</b><span class="trrep">${Object.keys(kn).filter(x=>STNPC[x]).length} of ${STS.length} stables open to you</span></div>
 <div class="trnote">Ride to any stable whose master you have spoken to. A ride costs 5 pennies and one more for each 100 m, and takes some time on the road.</div><div class="stlist">`;
 for(const[id,at]of STS){if(id===k)continue;const ok=!!kn[id],t=stTrip(k,id);
  h+=`<button class="strow${ok?'':' off'}${stSel===id?' on':''}" data-st="${id}"><b>${LOC[at].n}</b><small>${ok?`${(t.d/1000).toFixed(1)} km · about ${t.min} minutes on the road`:`Speak to ${NPC[id].n} at ${LOC[at].n} first`}</small><span class="trp">${ok?t.fee+' p':''}</span></button>`}
 h+='</div></div><div class="trft">';
 if(stSel&&kn[stSel]){const t=stTrip(k,stSel),can=S.coin>=t.fee;h+=`<div class="trsel"><div><b>${LOC[NPC[stSel].at].n}</b><small>${(t.d/1000).toFixed(1)} km · about ${t.min} minutes · ${t.fee} pennies</small></div></div><div class="trgo"><button id="trdo"${can?'':' disabled'}>${can?`Ride · ${t.fee} pennies`:'Not enough pennies'}</button></div>`}
 else h+=`<div class="trhint">Choose a stable to ride to.</div>`;
 h+='</div></div></div>';const el=$('#shop');el.innerHTML=h;$('#shopx').onclick=closeBook;
 el.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{if(!kn[b.dataset.st])return;stSel=b.dataset.st;SFX.pick&&SFX.pick();drawStable(k)});
 if(window.LRH)LRH.tabsOn(k);if($('#trdo'))$('#trdo').onclick=()=>stRide(k,stSel)}
function stRide(k,to){const t=stTrip(k,to);if(S.coin<t.fee)return;if(W3.skrOn&&W3.skrOn())return toast('Not during a skirmish.','note');if(CB_on())return toast('Not while you are in a fight.','note');
 S.coin-=t.fee;const N=NPC[to],at=N.at,P=stPos(to);closeBook();chron(`Rode from ${LOC[NPC[k].at].n} to ${LOC[at].n}.`);
 fade(`You ride for ${LOC[at].n}…`,()=>{advance(t.min);const fx=P[0]+Math.sin(N.face)*2.2,fz=P[1]+Math.cos(N.face)*2.2;W3.tele(fx,fz,at);S.loc=at;S.known[at]=1},()=>toast(`<b>${LOC[at].n}</b><br><span style="font-size:14px">${t.fee} pennies to ${NPC[to].n}.</span>`,'note'))}
/* home */
function homeHere(){const id=W3.place?W3.place():null,L_=id&&LOC[id];return L_&&!L_.site&&!L_.dg&&/^(city|town|village|camp)$/.test(L_.kind||'')?id:null}
function homeWhy(){if(!S.home)return'You have no home yet.';if(W3.skrOn&&W3.skrOn())return'Not during a skirmish.';if(W3.inDeep&&W3.inDeep())return'Not below ground.';if(CB_on())return'Not while you are in a fight.';
 const left=STB.CD-(Date.now()-(S.homeT||0));if(left>0)return`You can return home again in ${Math.ceil(left/60000)} minute${Math.ceil(left/60000)>1?'s':''}.`;if(homeHere()===S.home)return'You are home.';return''}
const CB_on=()=>!!(W3.fighting&&W3.fighting());
function openHome(){bookOpen=true;W3.pause(true);$('#shop').classList.remove('hid');drawHome()}
function drawHome(){const here=homeHere(),why=homeWhy();
 let h=`<div class="trwin hmwin"><div class="trhd"><span class="hmic"><svg viewBox="0 0 24 24">${PNI.home}</svg></span><div class="trti"><h3>Home</h3><small>Return once an hour</small></div><span id="shopx" role="button" aria-label="Close">×</span></div>
 <div class="trmain"><div class="trbody"><div class="trmoney"><span>Your home</span><b>${S.home&&LOC[S.home]?LOC[S.home].n:'none yet'}</b></div>
 <div class="trnote">Make any town, village or camp of the free folk your home by standing in it. From anywhere in the open you can return home, once an hour.</div>
 ${here&&here!==S.home?`<div class="hmset"><button id="hmset">Make ${LOC[here].n} your home</button></div>`:here?'<div class="trnote">You are in your home.</div>':'<div class="trnote">Stand in a town, village or camp to make it your home.</div>'}
 </div><div class="trft"><div class="trhint">${why||`Return to ${LOC[S.home].n}.`}</div><div class="trgo"><button id="trdo"${why?' disabled':''}>Return home</button></div></div></div></div>`;
 const el=$('#shop');el.innerHTML=h;$('#shopx').onclick=closeBook;
 if($('#hmset'))$('#hmset').onclick=()=>{S.home=here;SFX.pick&&SFX.pick();chron(`Made ${LOC[here].n} home.`);toast(`<b>${LOC[here].n}</b> is your home now.`,'note');save();drawHome()};
 $('#trdo').onclick=()=>{if(homeWhy())return;const to=S.home;S.homeT=Date.now();closeBook();chron(`Went home to ${LOC[to].n}.`);fade(`You turn for home, and ${LOC[to].n}…`,()=>{W3.teleport(to);S.loc=to;S.known[to]=1},()=>toast(`Home: <b>${LOC[to].n}</b><br><span style="font-size:14px">You can return home again in an hour.</span>`,'note'))}}

/* ---------- v11.15 (CITY): Ashenhold, the free folk's great hold in the Blackreach, a hub for the end of the road ----------
   Its place, people, quests and Heroic skirmishes are data here; world.js lays it in after the world is built (no dice) and builds the
   hold the first time you come within sight of it. ?city=0 in the address leaves it out. */
var CTYD={ON:!/[?&]city=0/.test(location.search),id:'ashenhold',x:-1332,z:-2964,r:68,plan:{"wall":[[-50,-38],[-20,-48],[12,-48],[42,-38],[62,-16],[66,8],[54,28],[34,40],[8,46],[-18,48],[-40,38],[-58,20],[-66,-4],[-62,-24]],"road":[[-70,5.0],[-66,5.0],[-62,5.0],[-58,3.666666666666668],[-54,1.0],[-50,1.0],[-46,-0.33333333333333215],[-42,-3.0],[-38,-3.0],[-34,-3.0],[-30,-3.0],[-26,-5.666666666666668],[-22,-7.0],[-18,-7.0],[-14,-7.0],[-10,-8.333333333333336],[-6,-11.0],[-2,-11.0],[2,-11.0],[6,-11.0],[10,-11.0],[14,-11.0],[18,-11.0],[22,-11.0],[26,-9.666666666666664],[30,-7.0],[34,-7.0],[38,-7.0],[42,-7.0],[46,-4.333333333333332],[50,-3.0],[54,-3.0],[58,-0.33333333333333215],[62,1.0],[66,1.0],[70,3.666666666666668]],"B":[["hall",0,-34,26,12,0,9],["house",27,-32,10,9,0,6.5],["house",-24,-31,10,9,0,6.5],["house",-40,-26,9,8,0.35,6],["house",40,-23,9,8,-0.45,6],["inn",30,12,16,11,0,8],["forge",-24,4,10,8,0,4.6],["stable",-46,-17,12,7,0.12,4.2],["house",24,34,10,8,-0.42,6],["house",40,22,9,8,-0.9,5.5],["house",47,4,8,8,-1.3,5.5],["house",-26,38,9,8,0.5,6],["house",-44,26,9,7,0.85,5.5],["house",8,38,9,7,0,5.5]],"stall":[[7,15,-1.57],[-19,15,1.57],[-6,2,0],[-6,28,3.14]],"mon":[-6,15],"yard":[16,27],"lamps":[[-50,-5.8],[-36,3.8],[-22,-13.8],[-8,-2.8666666666666645],[6,-17.8],[20,-4.2],[34,-13.8],[48,3.8]]},
 loc:{n:'Pelun',reg:8,kind:'city',safe:1,fac:'wardens',inn:{n:'the Last Ember',bed:12},
  d:'A walled town of grey stone on a black hill above the throne, and the last town in Degesar. Every trade that the land still has is carried on under its walls. Nobody here has a garden. A good many of them have a pot with nothing in it, on the sill.',
  nt:'The braziers on the walls burn all night. From the towers you can see a chair, a long way off, with somebody sitting in it.'}};
var CTYNPC={};
if(CTYD.ON){const P=(o)=>Object.assign({at:'ashenhold',lv:50},o);
 Object.assign(CTYNPC,{
  ah_marshal:P({n:'Marshal Zvaiga',r:'marshal of Pelun',dx:0,dz:-25,face:0,look:{tunic:'#3a3a44',sleeve:'#8a8f98',heavy:2,cloak:'#5a1a18',hair:'#2a2420',fem:1,long:1,wpn:'sword'},
   lines:['“Every road in Degesar ends at a wall. This one is ours.”','“If you came this far, you came to fight. Good. I have fights.”']}),
  ah_arm:P({n:'Sarvan Blackhand',r:'armourer',tr:'arm',dx:4,dz:15,face:-1.57,look:{tunic:'#4a3a2a',sleeve:'#6a5a4a',hair:'#1a1410',bs:3,w:1.18}}),
  ah_prov:P({n:'Aruoda',r:'provisioner',tr:'prov',dx:-6,dz:5,face:0,look:{tunic:'#6a5a3a',sleeve:'#8a7a5a',hair:'#8a6a4a',fem:1,long:1}}),
  ah_heal:P({n:'Brother Vaistin',r:'healer',tr:'heal',dx:-6,dz:25,face:3.14,look:{tunic:'#e0d8c4',sleeve:'#c8c0ac',hair:'#a0a0a0',skirt:1}}),
  ah_jewel:P({n:'Perla Soot',r:'jeweller',tr:'jewel',dx:-16,dz:15,face:1.57,look:{tunic:'#4a2a4a',sleeve:'#6a4a6a',hair:'#3a2a1a',fem:1,long:1}}),
  ah_vault:P({n:'Spynis',r:'vault-keeper',tr:'vault',dx:20,dz:-24.5,face:0,look:{tunic:'#2a3a4a',sleeve:'#4a5a6a',hair:'#5a4a3a',bs:1}}),
  ah_craft:P({n:'Master Amata',r:'Master of Crafts',tr:'craft',dx:-19.5,dz:10.5,face:-2.7,look:{tunic:'#5a3a22',sleeve:'#7a5a3a',hair:'#c8a060',fem:1}}),
  ah_qm:P({n:'Warden Tiekin',r:'quartermaster of the Wardens',rshop:'wardens',dx:-20,dz:-24.5,face:0,look:{tunic:'#2c3e2c',sleeve:'#4a5a4a',cloak:'#1e2a1e',hair:'#3a2a1a',bs:2}}),
  muster_ah:P({n:'Muster-master Rikin',r:'keeper of the Valour Marks',tr:'skirm',dx:8,dz:23,face:-2.1,lv:30,look:{tunic:'#7d2020',sleeve:'#80868e',heavy:2,cloak:'#2b2a30',hair:'#2a2420',bs:3,w:1.12,wpn:'sword'},
   lines:['“The Heroic grounds are on the board now. Win there and the marks come double.”','“Every set I keep is open to you here, as in Baltamur.”']})});
 for(const k in CTYNPC){const N=CTYNPC[k];N.gT0=12;if(!N.lines)N.lines=['“Pelun stands. That is more than most places out here can say.”','“Mind the walls at night. The wraiths try them.”']}
 /* the wardens' quartermaster sells what the Wardens sell elsewhere */
 if(typeof NPC!=='undefined'&&NPC.qm_wardens&&NPC.qm_wardens.rshop)CTYNPC.ah_qm.rshop=NPC.qm_wardens.rshop;
 /* the Blackreach's stable-master keeps her horses here, in the hold, instead of at Lastlight */
 if(typeof STS!=='undefined'){const i=STS.findIndex(s=>s[0]==='st_ll');if(i>=0){STS[i]=['st_ll','ashenhold','Juodber',-41.5,-9.5,1.2,-46,-10.5,0,'#3a2e2a','#5a4a40','#1a1410'];
  if(typeof STNPC!=='undefined'&&STNPC.st_ll)Object.assign(STNPC.st_ll,{at:'ashenhold',dx:-41.5,dz:-9.5,face:1.2,pony:[-46,-10.5]})}}
 /* endgame quests from the Marshal (they join when the hold does) */
 const XPc=(lv,f)=>Math.round(xpNeedL(lv)*f/5)*5;
 var CTYQ={
  ah_q1:{n:'The Night Watch',giver:'ah_marshal',reg:8,lv:49,min:48,type:'kill',k:['gravewraith'],n_:14,area:[78,-262],xp:XPc(49,.45),coin:120,rep:['wardens',3],
   offer:'“The burnt dead walk the ash below the walls every night and try the gates. Fourteen of them, and the night watch can sleep for once.”',prog:'“The burnt dead drift over the ash below Pelun. Fourteen.”',end:'Zvaiga counts the cold marks on your blade without a word, then nods to the gate-captain. “Double the watch, and send half of them to bed.”'},
  ah_q2:{n:'Break the Black Coats',giver:'ah_marshal',reg:8,lv:50,min:49,req:['ah_q1'],type:'kill',k:['blackguard'],n_:12,area:[104,-300],xp:XPc(50,.5),coin:150,rep:['wardens',3],
   offer:'“The Black Coats drill on the plain, where we can see them. They have done it every morning since my great-grandmother’s day. I should like one morning without it. Twelve of them.”',prog:'“The Black Coats drill on the plain below the walls. Twelve.”',end:'“They have stopped,” says Zvaiga. She stands at the window for some time. “It is very quiet, isn’t it?” she says.'},
  ah_q3:{n:'Stone that Walks',giver:'ah_marshal',reg:8,lv:50,min:49,req:['ah_q2'],type:'kill',k:['blacktroll'],n_:5,area:[54,-312],xp:XPc(50,.6),coin:200,rep:['wardens',4],
   offer:'“Black Grobars come up from the pits to batter the north wall. Five of them, and the masons can finish what the Grobars keep breaking.”',prog:'“Black Grobars roam between the pits and the hold. Five.”',end:'The masons cheer from the scaffolding. Zvaiga does not, but she sends you a cup of the good wine.'},
  ah_q4:{n:'Ash on the Wind',giver:'ah_marshal',reg:8,lv:50,min:50,req:['ah_q3'],type:'kill',k:['shadowwarg','blackorc'],n_:20,area:[100,-268],xp:XPc(50,.7),coin:260,rep:['wardens',4],
   offer:'“The queen’s hunters come by the old road, shadow Vilkar with black Alkar behind them. Twenty of them, Vilkar or Alkar, and the road is ours again.”',prog:'“Shadow Vilkar and black Alkar on the old road below the walls. Twenty.”',end:'Zvaiga unrolls a map and draws a line through the old road. “Ours,” she says. “For now. That is all that anything is, out here.”'}};
 for(const k in CTYQ){const q=CTYQ[k];q.id=k;q.cnt=q.n_||1}Object.assign(QUESTS,CTYQ);HAVENS.push('ashenhold');
 /* Heroic skirmishes: three of the Blackreach's grounds, fought harder from level 50: foes two levels above you, a stronger named foe,
    and double Valour Marks and half again the experience */
 if(typeof SKIRM!=='undefined'){for(const[src,id,n]of[['br_s','ah_s','Heroic: Sargin’s Last Stand'],['br_h','ah_h','Heroic: The Faithless Returns'],['br_a','ah_a','Heroic: The Black Coats’ Last Camp']]){const B=SKIRM.find(D=>D.id===src);if(!B)continue;
   const D=Object.assign({},B,{id,n,lv:50,hero:1,boss:Object.assign({},B.boss,{hp:(B.boss.hp||4)*1.4,dm:1.3}),d:B.d+' Heroic: the foes stand two levels above you and fight harder; the marks are doubled.'});SKIRM.push(D);if(typeof SKBY!=='undefined')SKBY[id]=D}}}
/* every trader and stable-master has words of his own (the lore of Dovaine, 27 Dec 2026) */
{const NL7={"aldprov": ["“Flux, vials, thread, string: whatever your craft needs that the land won’t give you.”", "“They named me Shortweight because of a cheese. It was thirty years ago, and it was a very hot day. A cheese shrinks.”"], "aldjewel": ["“Rings, earrings, a chain or two. Every stone has a story. I charge for the stone.”", "“At a wedding each of the two gives the other the thing that they can least spare, and they never tell anybody what it was. I am not supposed to know. You would be surprised how few of them come to me for it.”"], "aldvault": ["“What you leave with me stays with me until you want it back. Not a day sooner.”", "“A thing that is kept goes bad. My grandmother used to say it. I run a vault, and I think about it more than you would suppose.”"], "hbprov": ["“Candles, flux, vials and thread. Bread and honey cakes too. Nobody fights well hungry.”", "“I sold more candles in the week that the fires went out than I did in the ten years before it. I did not enjoy it at all.”"], "shheal": ["“Tonics for cuts, draughts for poison. For better than that, find somebody who brews.”", "“Sit down. Let me look at that. No, the other one. The one that you are hiding.”"], "wwprov": ["“Flux, thread, lamp-oil. I used to do a good trade up here. Nobody looks at the road now if they can help it.”", "“Take a honey cake. Everybody on this watch is off their food, and I have made forty.”"], "bfarm": ["“Good steel and honest prices. Nothing fancy, and nothing that breaks on you.”", "“Feeling lucky? The sealed chest holds whatever came off the forge this week. It could be rubbish. It could be a blade with a name.”"], "bfjewel": ["“River-pearls. They come up in the ferry nets. Lietis wept those, they say, on a good day.”", "“I make little birds in silver. People buy them and put them in a drawer.”"], "bfvault": ["“Sign there. And there. What you leave is in the book, and what is in the book is there when you want it.”", "“I am in charge of the reeve’s papers as well. There is one box that I have been asked not to open. I have been asked by four reeves.”"], "awheal": ["“Tonics for cuts, draughts for poison. For better than that, find somebody who brews.”", "“You will have a ringing in your ears by the second night in this wood. There is nothing wrong with your ears.”"], "fharm": ["“A good bow and honest prices. It will not creak. I would not sell you one that creaked, out here.”", "“Feeling lucky? The sealed chest holds whatever I finished this week. It could be rubbish. It could be a bow with a name.”"], "egprov": ["“Thread, vials, honey cakes. We make them ourselves. They are rather plain. We have been busy.”", "“Ours is the swallow. It goes away in the autumn, so I have the winters off.”"], "gsprov": ["“Flux, vials, thread and string. Mind the shelf. It has started to lean.”", "“I had eleven cups in the spring. I have six. I do not put them away any more. They only walk back.”"], "hfjewel": ["“I cut them so that they give the light back. It would be tight-handed not to.”", "“This is my second-best. The best one went to a goatherd’s widow in Skaldun. She keeps her thimbles in it.”"], "ftjewel": ["“Blue glass, blue beads. It is the only colour that we have got any of.”", "“Saltin asked me to make him his flower. I did it four times. He was very polite each time, and he cried at the last one, so I expect that it was close.”"], "sbheal": ["“Tonics for cuts, draughts for bog-rot. For better than that, find somebody who brews.”", "“Keep your feet dry. I say it to everybody. I have never once seen it done.”"], "llarm": ["“Good steel and honest prices. It has all been tested, by people who were very sorry about it.”", "“Feeling lucky? The sealed chest holds whatever came off the forge this week. It could be rubbish. It could be a blade with a name.”"], "bg1": ["“It is strange, standing on this side of the road. There is a view.”"], "bg2": ["“The pay is worse. The food is better. I will take it.”"], "skrit": ["“Tap, tap, crack. Tap, tap, crack. Skelt makes the edges. Titnag takes the credit.”"], "urzhak": ["“My mother is Baltnaga. Remember the name, small-face. You will hear it again.”"], "urzhak_w": ["“Small-face! You kept your promise. My mother says that it is rare among your kind. And ours.”"], "ulka_w": ["“Furs for salt. Meat for iron. Baltnaga keeps her word. Keep yours.”", "“The Alkar gave up everything that they had. Baltnaga was carrying something at the time, and she did not mention it. He is taller than she is now.”"], "ah_marshal": ["“Every road in Degesar ends at a wall. This one is ours.”", "“If you have come this far, then you have come to fight. Good. I have fights.”"], "ah_arm": ["“I beat it out of what is lying about. There is a good deal of iron in the ash. Hinges, mostly.”", "“Feeling lucky? The sealed chest holds whatever came off the forge this week.”"], "ah_prov": ["“It all comes in over the hills on somebody’s back. The apples are eleven days old when we get them, and people stand round and smell the box.”", "“My family has always lived here. Always. We do not talk about it much.”"], "ah_heal": ["“Tonics for burns. I have a great many tonics for burns.”", "“Sit down. You are the third today who has told me that it is only a scratch. The other two were right.”"], "ah_jewel": ["“It is glass. When a whole country burns, the sand runs. I pick it up along the Glasshouses and cut it, and people wear it at weddings.”"], "ah_vault": ["“What you leave with me stays with me. I ought to tell you that we have had people here before now who would not let anything out again.”"], "ah_craft": ["“Anybody can make a thing here. The hard part is making something that you would mind losing.”", "“Metal, lore or wood. I will teach you any of the three. I would like to see somebody take up wood.”"], "ah_qm": ["“The wardens of the Break look after their own. We have had a thousand years to learn how.”", "“Sign for it. Yes, I know. Sign for it.”"], "muster_ah": ["“The Heroic grounds are on the board now. Win there and the marks come double.”", "“Every set that I keep is open to you here, as it is in Baltamur.”"], "st_al": ["“Speak to me once and I keep a horse saddled for you. After that, any stable-master can send you here.”", "“Horses will not put a foot on that white road. I had one yesterday that lay down.”"], "st_bf": ["“Speak to me once and I keep a horse saddled for you. After that, any stable-master can send you here.”", "“Ride in the middle of the road through the wood, and watch his ears. He will not hear anything either. But he will know.”"], "st_gs": ["“Speak to me once and I keep a horse saddled for you. After that, any stable-master can send you here.”", "“They can feel it through their feet, the digging. I have had to put down straw a yard deep.”"], "st_lw": ["“Speak to me once and I keep a horse saddled for you. After that, any stable-master can send you here.”", "“The horses sleep. They come from Vejulan, and nobody asked them. I like to sit with them. You can hear them doing it.”"], "st_fh": ["“Speak to me once and I keep a horse saddled for you. After that, any stable-master can send you here.”", "“They call me Hay. There has not been any hay here for sixteen hundred years. It is a family name.”"], "st_sb": ["“Speak to me once and I keep a horse saddled for you. After that, any stable-master can send you here.”", "“A horse does not like planks. You have to walk in front of him and look as if you believed in them.”"], "st_gh": ["“Speak to me once and I keep a horse saddled for you. After that, any stable-master can send you here.”", "“I do not ask where people are going. I just look at which way they are facing.”"], "st_ll": ["“Speak to me once and I keep a horse saddled for you. After that, any stable-master can send you here.”", "“There is a trough out there by the road with a thousand years of ash in it. They all stop at it. I do not know who tells them.”"]};for(const k in NL7)if(NPC[k])NPC[k].lines=NL7[k]}
