'use strict';
// Restoring the first three groves strengthens the team as the enemy formations grow.
function groveBlessing(stage,difficulty){
  if(difficulty==='wild'||stage<3)return 0;
  if(stage===3)return 1;
  return difficulty==='gentle'?3:2;
}
function newBattle(stage=0,difficulty='story'){
  const grove=GROVES[stage], units=[];
  function add(kind,x,y,foe){
    const bonus=foe?(difficulty==='wild'?2:difficulty==='gentle'?-1:0):groveBlessing(stage,difficulty);
    const hp=KIN[kind].hp+bonus;
    units.push({id:units.length,kind,foe,hp,max:hp,pos:cell(x,y),marked:false,guard:0,boost:false});
  }
  grove.friends.forEach(([x,y],i)=>add(['moth','beetle','sprig'][i],x,y,false));
  grove.foes.forEach(([k,x,y])=>add(k,x,y,true));
  const order=[];
  for(let i=0;i<Math.max(3,grove.foes.length);i++){
    if(i<3)order.push(i);
    if(i<grove.foes.length)order.push(3+i);
  }
  return {stage,difficulty,units,tiles:[...grove.lines.join('')],order,turn:0,round:1,dew:2,
    moved:false,over:null,eliminated:0,bursts:0,history:[],actions:0};
}
const actor=s=>s.units[s.order[s.turn]];
const skillOf=(u,index=0)=>SKILLS[KIN[u.kind].skills[index]];
const cloneState=s=>({...s,tiles:[...s.tiles],units:s.units.map(u=>({...u})),history:[...s.history]});
function turnForecast(s,amount=7){
  const queue=[];
  for(let i=s.turn;i<s.turn+s.order.length*amount&&queue.length<amount;i++){
    const unit=s.units[s.order[i%s.order.length]];
    if(unit.hp>0)queue.push({unit,round:s.round+Math.floor(i/s.order.length)});
  }
  return queue;
}
function finishIfNeeded(s){
  if(!living(s).some(u=>u.foe))s.over='won';
  else if(s.round>GROVES[s.stage].limit||!living(s).some(u=>!u.foe))s.over='lost';
  return !!s.over;
}
function dealDamage(s,target,power,events,why='hit'){
  if(!target||target.hp<=0)return;
  const saved=Math.min(power,target.guard);
  target.guard-=saved;
  const amount=Math.min(target.hp,power-saved);
  target.hp-=amount;
  events.push({type:'hurt',unit:target.id,at:target.pos,amount,saved,why});
  if(!target.hp){
    events.push({type:'vanish',at:target.pos,unit:target.id});
    if(target.foe)s.eliminated++;
  }
}
function land(s,u,events){
  if(s.tiles[u.pos]==='^')dealDamage(s,u,2,events,'thorns');
  if(!u.foe&&s.tiles[u.pos]==='+'){
    s.tiles[u.pos]='.';
    u.boost=true;
    s.dew=Math.min(4,s.dew+1);
    events.push({type:'nectar',at:u.pos,unit:u.id});
  }
}
function moveAlong(s,path){
  const u=actor(s),events=[];
  if(s.moved||s.over||!path||!path.route.length)return events;
  const from=u.pos,route=[];
  for(const p of path.route){
    u.pos=p;route.push(p);land(s,u,events);
    if(!u.hp)break;
  }
  events.unshift({type:'walk',unit:u.id,from,route});
  s.moved=true;
  if(!u.hp&&!finishIfNeeded(s))endActivation(s);
  return events;
}
function validTarget(s,u,skill,target){
  if(!target||!target.hp||!u.hp||s.over||!skill||s.dew<(skill.cost||0))return false;
  if(skill.shield)return target.id===u.id;
  return (skill.heal?target.foe===u.foe:target.foe!==u.foe)&&inReach(u.pos,target.pos,skill);
}
function pushOrTether(s,u,t,skill,events){
  if(!skill.shift||!t.hp)return;
  const next=displacement(s,u.pos,t.pos,skill.shift);
  const other=occupant(s,next);
  if(walkable(s,next)&&!other){
    events.push({type:'slide',unit:t.id,from:t.pos,at:next});
    t.pos=next;
    land(s,t,events);
  }else if(skill.shift>0){
    dealDamage(s,t,2,events,'impact');
    if(other&&other.foe===t.foe)dealDamage(s,other,2,events,'impact');
  }
}
function healUnit(t,points,events){
  const amount=Math.min(points,t.max-t.hp);
  t.hp+=amount;
  events.push({type:'heal',at:t.pos,unit:t.id,amount});
}
function shieldUnit(t,points,events){
  t.guard=Math.max(t.guard,points);
  events.push({type:'guard',at:t.pos,unit:t.id,amount:t.guard});
}
function useSkill(s,index,targetId){
  const u=actor(s),t=s.units[targetId],skill=skillOf(u,index),events=[];
  if(!validTarget(s,u,skill,t))return events;
  events.push({type:'cast',unit:u.id,from:u.pos,at:t.pos,skill:KIN[u.kind].skills[index]});
  s.dew-=skill.cost||0;
  if(skill.heal){
    for(const a of living(s))if(a.foe===u.foe&&distance(a.pos,t.pos)<=1)
      healUnit(a,t===a?skill.heal:2,events);
  }else if(skill.shield){
    for(const a of living(s))if(a.foe===u.foe&&distance(a.pos,u.pos)<=3)
      shieldUnit(a,skill.shield,events);
  }else{
    const burst=t.marked;
    t.marked=false;
    const empowered=u.boost?1:0;
    const extra=burst?2:0;
    const impact=t.pos;
    dealDamage(s,t,skill.power+extra+empowered,events,burst?'burst':'hit');
    if(burst){
      s.bursts++;events.push({type:'burst',at:impact,unit:t.id});
    }
    if(skill.area||burst){
      for(const e of living(s))if(e.foe===t.foe&&e!==t&&distance(impact,e.pos)===1)
        dealDamage(s,e,(skill.area?2:0)+(burst?1:0),events,'splash');
    }
    if(skill.mark&&t.hp){
      t.marked=true;events.push({type:'mark',at:t.pos,unit:t.id});
    }
    pushOrTether(s,u,t,skill,events);
    u.boost=false;
  }
  if(!finishIfNeeded(s))endActivation(s);
  return events;
}
function guardAndPass(s){
  if(s.over)return [];
  const events=[];
  shieldUnit(actor(s),2,events);
  endActivation(s);
  return events;
}
function endActivation(s){
  s.moved=false;s.actions++;
  do {
    s.turn=(s.turn+1)%s.order.length;
    if(!s.turn)s.round++;
    if(finishIfNeeded(s))return;
  }while(!actor(s).hp);
  actor(s).guard=0;
}
function previewSkill(s,index,id){
  const next=cloneState(s);
  const events=useSkill(next,index,id);
  if(!events.length)return null;
  const affected=events.filter(e=>['hurt','heal','guard'].includes(e.type));
  return {next,events,affected,total:affected.reduce((n,e)=>n+e.amount,0)};
}
