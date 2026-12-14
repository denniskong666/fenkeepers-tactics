'use strict';
const two=n=>String(n).padStart(2,'0');
const html=(id,v)=>{byId(id).innerHTML=v};
const label=(id,v)=>{byId(id).textContent=v};
let toastTimer=0;
function advise(message){
  clearTimeout(toastTimer);label('toast',message);byId('toast').classList.add('show');
  toastTimer=setTimeout(()=>byId('toast').classList.remove('show'),1950);
}
function recount(){
  const s=state,u=actor(s);
  walkOptions=pathsWithinStride(s,u,s.moved?0:KIN[u.kind].move);
  danger=new Set();
  for(const e of living(s))if(e.foe)for(const p of threatZone(s,e))danger.add(p);
  pointTo(pointer,true);
}
function turnStrip(s){
  const parent=byId('queue');parent.replaceChildren();
  let last=s.round;
  for(const {unit:u,round} of turnForecast(s,Math.min(7,living(s).length))){
    const node=document.createElement('div'),canvas=document.createElement('canvas');
    if(last!==round){
      const marker=document.createElement('span');marker.className='divider';parent.append(marker);
    }
    node.className='token'+(u.foe?' foe':'')+(u.id===actor(s).id?' now':'');
    const k=KIN[u.kind];node.title=k.name+' · '+u.hp+'/'+u.max+' HP · '+(u.foe?'Blight':'Keeper');
    node.setAttribute('aria-label',node.title);
    node.onpointerenter=()=>{highlight=u.id;pointTo(u.pos,true)};
    node.onpointerleave=()=>{highlight=-1;pointTo(-1,true)};
    canvas.width=canvas.height=104;medallion(canvas,u.kind);
    node.append(canvas);parent.append(node);last=round;
  }
}
function panelAbility(s,u,k,index){
  const skill=skillOf(u,index),isOff=s.dew<(skill.cost||0);
  const status=skill.heal?'Heal '+skill.heal:skill.shield?'Shield '+skill.shield:(skill.power+(u.boost?1:0))+' damage';
  const reach=skill.shield?'Area 3':'Range '+skill.range;
  const cost=skill.cost?' · '+skill.cost+' dew':'';
  const node=document.createElement('button');
  node.className='ability'+(mode===index?' chosen':'');node.dataset.action=index;
  node.disabled=busy||u.foe||isOff;
  node.setAttribute('aria-pressed',String(mode===index));
  node.innerHTML='<span class="seal">'+icon(skill.icon)+'</span><span class="copy"><strong>'+skill.name+
    '</strong><small class="meta">'+status+' · '+reach+cost+'</small><small>'+(skill.desc||'Choose a keeper to strike')+
    '</small></span><kbd>'+(index+1)+'</kbd>';
  node.onclick=()=>selectAbility(index);
  return node;
}
function statusPanel(){
  const s=state,u=actor(s),k=KIN[u.kind],grove=GROVES[s.stage];
  label('chapter',two(s.stage+1)+'   /   '+grove.name);
  label('round','Round '+Math.min(s.round,grove.limit)+' / '+grove.limit);
  label('kills',s.eliminated+' / '+grove.foes.length);
  turnStrip(s);
  byId('sheet').classList.toggle('enemy',u.foe);
  medallion(byId('hero'),u.kind,true);
  label('phase',u.foe?'Blight turn':s.moved?'Choose action':'Your turn');
  const gain=groveBlessing(s.stage,s.difficulty);
  byId('blessing').hidden=u.foe||!gain;
  label('blessing','+'+gain+' HP');
  byId('blessing').title='Grove blessing · extra starting health';
  label('name',k.name);label('role',k.role);
  label('hp',u.hp+' / '+u.max);
  html('health',Array.from({length:u.max},(_,i)=>'<i class="'+(i<u.hp?'full':'')+'"></i>').join(''));
  html('stats','<div>'+icon('move')+(s.moved?'Moved':'Move <b>'+k.move+'</b>')+'</div><div>'+icon('range')+
    'Range <b>'+skillOf(u,mode).range+'</b></div><div>'+icon('guard')+'Ward <b>'+u.guard+'</b></div>');
  label('actionLabel',u.foe?'Next intent':'Actions');
  byId('abilities').replaceChildren(...k.skills.map((_,i)=>panelAbility(s,u,k,i)));
  html('dew',Array.from({length:4},(_,i)=>icon('drop').replace('<svg','<svg class="'+(i<s.dew?'filled':'')+'"')).join(''));
  label('dewlabel','Dew '+s.dew+' / 4');
  byId('pass').disabled=busy||u.foe;
  byId('undo').disabled=!oldState||busy||u.foe;
  byId('threat').classList.toggle('on',threats);
  byId('threat').setAttribute('aria-pressed',String(threats));
  recount();
}
function pointTo(p,force=false){
  if(!force&&p===pointer)return;
  pointer=p;
  const s=state,u=actor(s),t=occupant(s,p),skill=skillOf(u,mode);
  targetForecast=!busy&&!u.foe&&t?previewSkill(s,mode,t.id):null;
  let title,detail,glyph='move';
  const path=walkOptions.get(p);
  if(busy||u.foe){
    title=KIN[u.kind].name+' is acting';detail='Watch the turn order to plan your next move.';glyph='eye';
  }else if(t){
    title=KIN[t.kind].name+' · '+t.hp+'/'+t.max+' HP';
    glyph=t.foe?'blight':'heart';
    detail=(t.marked?'Pollen burst +2 · ':'')+(t.guard?'Ward '+t.guard+' · ':'');
    if(targetForecast){
      const next=targetForecast.next.units[t.id];
      detail+='Click to cast '+skill.name+'  ·  '+(next.hp?t.hp+' → '+next.hp+' HP':'Defeat');
    }else if(t===u)detail+=u.boost?'Nectar charged · +1 damage':'Move once, then act. Attacking ends your turn.';
    else detail+='Move '+KIN[t.kind].move+' · Range '+skillOf(t).range+' · '+skillOf(t).power+' damage';
  }else if(walkable(s,p)){
    [title,detail]=TERRAIN[s.tiles[p]];
    if(path&&path.route.length&&!s.moved)detail+=' · Click to move · Z to undo';
    else detail+=s.moved?' · You already moved':' · Outside movement range';
  }else if(p>=0&&s.tiles[p]!==' '){
    [title,detail]=TERRAIN[s.tiles[p]];detail+=' · Magic can pass over it.';
  }else{
    glyph=skill.icon;
    title=s.moved?'Choose a target':mode===1?'Special ability':'Move or cast';
    detail=skill.shield?'Select Bram to shield the team.':skill.heal?'Select an ally in range.':
      s.moved?'Use a skill or guard to end the turn.':'Click a mint tile to move or a coral foe to attack.';
  }
  html('readout',icon(glyph)+'<div><b>'+title+'</b><br>'+detail+'</div>');
  field.style.cursor=targetForecast||path&&path.route.length?'pointer':'default';
}
function selectAbility(i){
  if(!canPlay()||!skillOf(actor(state),i))return;
  if(state.dew<(skillOf(actor(state),i).cost||0)){advise('Collect nectar to recharge dew');return}
  mode=i;pointer=-1;statusPanel();chime('select');
}
