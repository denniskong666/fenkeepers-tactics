'use strict';
// The orchard's map key: . moss, ~ stream, ^ thorns, + nectar, # boulder, * stump, space void.
const GROVES = [
  {
    name:'Lantern Fen', sky:0, limit:8,
    lines:[' ..#... ', '...~..+.', '..+~....', '.*...^#.', '...#....', '...~~.+.', ' ..^..# '],
    friends:[[1,2],[2,4],[1,5]],
    foes:[['ember',4,2],['hornet',5,1],['cap',5,4],['ember',7,4]],
    note:'Tag a foe with Luma’s pollen. A second hit makes the mark burst.'
  },
  {
    name:'Flooded Steps', sky:1, limit:9,
    lines:['  ..#.. ', '..~...+.', '.#~.^...', '..+..~..', '..#~.~#.', '.^..+~..', ' ..#... '],
    friends:[[1,1],[2,3],[1,4]],
    foes:[['hornet',4,1],['cap',5,2],['ember',6,3],['hornet',6,5],['ember',4,6]],
    note:'Streams slow ground units. Wings cross water for a single step.'
  },
  {
    name:'Briar Chapel', sky:2, limit:9,
    lines:[' ....#. ', '.+.^....', '.#...^..', '..^#~..*', '...+.^..', '..#..+..', ' ..^..# '],
    friends:[[1,3],[2,4],[1,5]],
    foes:[['thorn',4,2],['ember',4,4],['hornet',5,1],['cap',6,3],['cap',5,6]],
    note:'Push or pull a foe onto the thorns to deal two extra damage.'
  },
  {
    name:'Amber Narrows', sky:3, limit:10,
    lines:[' #...+. ', '...#~...', '..^.+.#.', '.~.  ...', '.~.+.^..', '.#.~~...', ' ...#.. '],
    friends:[[1,1],[2,3],[1,6]],
    foes:[['thorn',4,2],['hornet',5,1],['cap',5,3],['hornet',6,5],['ember',5,6],['ember',6,4]],
    note:'A blocked shove deals collision damage to both enemies. Guard between strikes.'
  },
  {
    name:'Crown of Night', sky:4, limit:11,
    lines:[' ..^+.. ', '.#...#..', '..+~..^.', '.*...~..', '..^#..+.', '...~.#..', ' .+.^.. '],
    friends:[[1,2],[2,3],[1,5]],
    foes:[['crown',5,3],['thorn',4,1],['cap',5,4],['ember',6,1],['hornet',6,5]],
    note:'The Crown cleaves nearby allies. Spread out, then chain pollen bursts.'
  }
];
const SKILLS = {
  stitch:{name:'Star pollen',icon:'pollen',range:4,power:2,mark:true,desc:'Mark for a burst on next hit'},
  well:{name:'Moonwell',icon:'well',range:4,heal:4,cost:1,desc:'Heal a friend and soothe allies nearby'},
  bump:{name:'Shell rush',icon:'rush',range:1,power:3,shift:1,desc:'Shove one tile · impact +2'},
  canopy:{name:'Canopy',icon:'canopy',range:0,shield:3,cost:1,desc:'Shield friends within 3 tiles'},
  reel:{name:'Silk tether',icon:'tether',range:3,power:2,shift:-1,desc:'Pull one tile · thorns +2'},
  shower:{name:'Seed storm',icon:'storm',range:4,power:3,area:1,cost:1,desc:'Splash 2 to adjacent enemies'},
  lick:{name:'Cinder touch',icon:'pollen',range:1,power:2},
  sting:{name:'Fire dust',icon:'storm',range:3,power:2},
  spore:{name:'Spore toss',icon:'tether',range:2,power:2},
  crush:{name:'Briar ram',icon:'rush',range:1,power:3,shift:1},
  reign:{name:'Night tide',icon:'storm',range:2,power:3,area:1}
};
const KIN = {
  moth:{name:'Luma',role:'Moon moth',hp:7,move:4,fly:true,skills:['stitch','well'],color:'#a9f7e4'},
  beetle:{name:'Bram',role:'Moss beetle',hp:11,move:3,skills:['bump','canopy'],color:'#d3ed82'},
  sprig:{name:'Pip',role:'Fern fox',hp:8,move:4,skills:['reel','shower'],color:'#ffcd7a'},
  ember:{name:'Cinder',role:'Ash imp',hp:5,move:3,skills:['lick'],color:'#ff965f'},
  hornet:{name:'Vesper',role:'Dusk wasp',hp:4,move:3,fly:true,skills:['sting'],color:'#ffcb80'},
  cap:{name:'Morel',role:'Sporeling',hp:6,move:2,skills:['spore'],color:'#ff807c'},
  thorn:{name:'Burr',role:'Briar husk',hp:8,move:2,skills:['crush'],color:'#ff9c6d'},
  crown:{name:'Ruin',role:'Thorn crown',hp:15,move:2,skills:['reign'],color:'#ffa1a4'}
};
const TERRAIN={
 '.':['Moss','1 step'], '~':['Stream','2 steps on foot'], '^':['Thorns','2 damage on entry'],
 '+':['Nectar bloom','+1 dew · +1 damage'], '#':['Stone','Blocks movement'], '*':['Stump','Blocks movement'], ' ':['Mist','Impassable']
};
