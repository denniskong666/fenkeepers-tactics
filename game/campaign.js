'use strict';
const slot='nightbloom.campaign.1';
let progress={cleared:0,stars:{},difficulty:'story'},dialogMode='',chosenDifficulty='story';
const presets={gentle:'Dawn',story:'Dusk',wild:'Eclipse'};
let persistent=true;
function remember(){
  try{
    localStorage.setItem(slot,JSON.stringify({progress,battle:state,oldState}));
  }catch{persistent=false}
}
function validSave(s){
  if(!s||!Number.isInteger(s.stage)||!GROVES[s.stage]||!Object.hasOwn(presets,s.difficulty))return false;
  const ref=newBattle(s.stage,s.difficulty);
  if(!Array.isArray(s.units)||s.units.length!==ref.units.length||!Array.isArray(s.tiles)||s.tiles.length!==56)return false;
  if(s.tiles.some((v,i)=>v!==ref.tiles[i]&&!(v==='.'&&ref.tiles[i]==='+')))return false;
  if(!Array.isArray(s.order)||s.order.join(',')!==ref.order.join(',')||!actor(s))return false;
  if(!Number.isInteger(s.round)||s.round<1||s.round>GROVES[s.stage].limit+1)return false;
  if(!Number.isInteger(s.dew)||s.dew<0||s.dew>4||typeof s.moved!=='boolean')return false;
  if(![null,'won','lost'].includes(s.over)||!Array.isArray(s.history))return false;
  const occupied=new Set();
  for(const [i,u] of s.units.entries()){
    const base=ref.units[i];
    if(!u||u.kind!==base.kind||u.id!==i||u.foe!==base.foe||u.max!==base.max||!Number.isInteger(u.hp)||u.hp<0||u.hp>u.max)return false;
    if(!Number.isInteger(u.pos)||!walkable(s,u.pos)||!Number.isInteger(u.guard)||u.guard<0||u.guard>3)return false;
    if(u.hp>0){
      if(occupied.has(u.pos))return false;
      occupied.add(u.pos);
    }
  }
  return s.over||(!actor(s).foe&&actor(s).hp>0);
}
function carryBlessing(battle){
  // Keep a run saved by the first release. Restore the bonus only to living party members.
  if(!battle||!Array.isArray(battle.units)||!GROVES[battle.stage])return;
  const gain=groveBlessing(battle.stage,battle.difficulty);
  if(!gain)return;
  for(const u of battle.units.slice(0,3)){
    if(u&&u.max===KIN[u.kind]?.hp&&Number.isInteger(u.hp)){
      u.max+=gain;
      if(u.hp>0)u.hp+=gain;
    }
  }
}
function resumeCampaign(){
  try{
    const save=JSON.parse(localStorage.getItem(slot));
    if(!save)return;
    carryBlessing(save.battle);carryBlessing(save.oldState);
    if(!validSave(save.battle))return;
    const p=save.progress;
    if(!Number.isInteger(p.cleared)||p.cleared<0||p.cleared>GROVES.length||!p.stars)return;
    progress={cleared:p.cleared,stars:{},difficulty:save.battle.difficulty};
    for(const [k,v] of Object.entries(p.stars))if(/^\d-(gentle|story|wild)$/.test(k)&&[1,2,3].includes(v))progress.stars[k]=v;
    state=save.battle;
    if(state.moved&&validSave(save.oldState)&&save.oldState.stage===state.stage&&save.oldState.turn===state.turn)oldState=save.oldState;
    backdrop=renderIsland(state);
  }catch{persistent=false}
}
function showDialog(kind,title,body,close=true,mark='crest'){
  dialogMode=kind;
  const modal=byId('modal');
  modal.hidden=false;
  const x=close?'<button class="exit" id="close" aria-label="Return to battle">'+icon('close')+'</button>':'';
  html('dialog',x+'<div class="emblem">'+icon(mark)+'</div><h2 id="dialogtitle">'+title+'</h2>'+body);
  if(close)byId('close').onclick=closeDialog;
  byId('dialog').querySelector('button:enabled')?.focus({preventScroll:true});
}
function closeDialog(){
  if(state.over&&dialogMode!=='result'){showResult();return}
  if(state.over)return;
  byId('modal').hidden=true;dialogMode='';field.focus({preventScroll:true});
}
function fieldGuide(page='basic'){
  if(busy||state.over)return;
  const sheets={
    basic:[
      ['move','One move, one action','Choose a mint tile to walk, or use a skill from here. Shooting first ends your turn. Z undoes a move before you act.'],
      ['pollen','Pollen chain','Luma marks a foe. The next hit deals +2 to it and 1 to adjacent foes. Pip can add another splash with Seed storm.'],
      ['guard','Guard & pass','Gain 2 ward until your next turn. Ward absorbs incoming damage before health. Shields do not stack.'],
      ['blight','Clear the blight','Defeat every enemy before the last round ends. Attack ranges count grid edges, even over rocks. All attacks hit.']
    ],
    terrain:[
      ['drop','Nectar and dew','Cross a gold flower for 1 shared dew and +1 to your next damaging skill. The charge lasts until used.'],
      ['move','Streams and obstacles','Water costs 2 steps for ground units. Wings pay 1. Nobody crosses occupied tiles, stumps, rocks or gaps.'],
      ['rush','Briar collision','Thorns deal 2 damage on every entry. Shove into a wall for 2 impact damage, or into another foe to hurt both.'],
      ['eye','Read the field','T shows tiles under threat from a move and attack. The enemy may choose a different target when the board changes.']
    ],
    team:[
      ['pollen','Luma · Moon moth','Star pollen marks a target. Moonwell restores 4 HP to a friend and 2 to adjacent allies, including Luma.'],
      ['canopy','Bram · Moss beetle','Shell rush shoves an adjacent enemy away. Select Canopy, then Bram to give 3 ward to all friends within 3.'],
      ['tether','Pip · Fern fox','Silk tether pulls an enemy one tile closer along the longer axis. Seed storm splashes 2 damage in a cross.'],
      ['blight','The blight','Imps and husks close in. Wasps strike from 3, sporelings from 2. The Thorn Crown splashes adjacent units.']
    ]
  };
  const nav=Object.entries({basic:'How to play',terrain:'Terrain',team:'Creatures'}).map(([k,v])=>'<button data-page="'+k+'" class="'+(k===page?'chosen':'')+'">'+v+'</button>').join('');
  const lines=sheets[page].map(([i,t,d])=>'<div>'+icon(i)+'<span><b>'+t+'</b><small>'+d+'</small></span></div>').join('');
  showDialog('guide','Field guide','<div class="pages">'+nav+'</div><div class="rows">'+lines+'</div><p class="keys">Arrows + Enter · Move or aim &nbsp; / &nbsp; 1, 2 · Skills &nbsp; / &nbsp; Space · Guard<br>Z · Undo move &nbsp; / &nbsp; T · Threats &nbsp; / &nbsp; M · Sound &nbsp; / &nbsp; Esc · Back</p>',true,'book');
  for(const el of byId('dialog').querySelectorAll('[data-page]'))el.onclick=()=>fieldGuide(el.dataset.page);
}
function campaignMenu(level=state.difficulty){
  if(busy)return;
  chosenDifficulty=level;
  const buttons=Object.entries(presets).map(([k,v])=>'<button data-level="'+k+'" class="'+(level===k?'chosen':'')+'">'+v+'</button>').join('');
  const rows=GROVES.map((g,i)=>{
    const stars=progress.stars[i+'-'+level],locked=i>progress.cleared;
    return '<button data-grove="'+i+'" '+(locked?'disabled':'')+'><span class="number">'+two(i+1)+'</span><span><b>'+g.name+'</b><small>'+g.foes.length+' enemies · '+g.limit+' rounds</small></span><span class="right">'+
      (locked?icon('lock'):stars?'✦'.repeat(stars):i===state.stage?'Restart':'Play')+'</span></button>';
  }).join('');
  const desc={gentle:'Enemies lose 1 HP. Gain 1 HP in grove 4 and 3 in grove 5.',story:'Standard enemies. +1 HP in grove 4 and +2 in grove 5.',wild:'Enemies gain 2 HP. No late-game blessing.'}[level];
  showDialog('campaign','The five groves','<div class="pages">'+buttons+'</div><p>'+desc+'</p><div class="rows">'+rows+'</div><p class="fine">'+
    (persistent?'Progress is saved on this device.':'Storage unavailable. Progress lasts until you close the page.')+'</p>',!state.over);
  for(const b of byId('dialog').querySelectorAll('[data-level]'))b.onclick=()=>campaignMenu(b.dataset.level);
  for(const b of byId('dialog').querySelectorAll('[data-grove]'))b.onclick=()=>confirmStage(Number(b.dataset.grove),level);
}
function confirmStage(n,level){
  if(!state.over&&(state.actions||state.moved)){
    showDialog('confirm','Enter '+GROVES[n].name+'?','<p>Your current battle will restart. Cleared groves and stars are kept.</p><div class="choices"><button class="outline" id="back">Keep playing</button><button class="gold" id="go">Start battle</button></div>');
    byId('back').onclick=closeDialog;byId('go').onclick=()=>startStage(n,level);
  }else startStage(n,level);
}
function startStage(n,level){
  state=newBattle(n,level);oldState=null;pointer=-1;mode=0;busy=false;threats=false;
  particles=[];hits=[];pulses=[];highlight=-1;nowMotion=null;
  backdrop=renderIsland(state);progress.difficulty=level;
  closeDialog();statusPanel();remember();chime('select');advise(GROVES[n].note);
}
function showResult(){
  const s=state,win=s.over==='won',last=s.stage===GROVES.length-1;
  const party=living(s).filter(u=>!u.foe).length;
  const stars=win?1+(party===3)+(s.round<=Math.ceil(GROVES[s.stage].limit*.6)):0;
  const key=s.stage+'-'+s.difficulty;
  if(win){
    progress.cleared=Math.max(progress.cleared,s.stage+1);
    progress.stars[key]=Math.max(stars,progress.stars[key]||0);
  }
  remember();
  const title=win?(last?'The forest awakens':'Grove restored'):'The blight spreads';
  const text=win?(last?(s.difficulty==='wild'?'All five groves are free. The keepers have outlasted the eclipse.':'All five groves are free. Try Eclipse for a tougher journey.'):'Keep every spirit and finish early to earn all three stars.'):
    (party?'The last round has ended. Chain pollen attacks to finish sooner.':'Try keeping Luma behind Bram. Guard before a heavy attack.');
  const grades=win?'<div class="badges">'+[0,1,2].map(i=>'<span class="'+(i>=stars?'empty':'')+'">'+icon('pollen')+'</span>').join('')+'</div>':'';
  showDialog('result',title,'<div class="overline">'+GROVES[s.stage].name+' · '+presets[s.difficulty]+'</div>'+grades+
    '<div class="tally">'+[[Math.min(s.round,GROVES[s.stage].limit),'Rounds'],[s.eliminated,'Banished'],[s.bursts,'Bursts'],[party+'/3','Keepers']].map(([n,y])=>'<div><b>'+n+'</b><small>'+y+'</small></div>').join('')+
    '</div><p>'+text+'</p><div class="choices"><button id="choose" class="outline">All groves</button><button id="advance" class="gold">'+
    (win&&!last?'Next grove':'Play again')+'</button></div>',false,win?'win':'blight');
  if(win){
    const pic=document.createElement('canvas');
    pic.width=1060;pic.height=248;pic.className='party-banner';
    byId('dialog').querySelector('.emblem').replaceWith(pic);triumph(pic);
  }
  byId('advance').onclick=()=>startStage(s.stage+(win&&!last?1:0),s.difficulty);
  byId('choose').onclick=()=>campaignMenu();
}
