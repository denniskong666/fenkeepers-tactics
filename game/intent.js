'use strict';
function planTurn(s,smart=true){
  // See only the visible board. Simulate a move and its immediate consequences.
  const u=actor(s), rivals=living(s).filter(v=>v.foe!==u.foe);
  const paths=pathsWithinStride(s,u,s.moved?0:KIN[u.kind].move);
  const costs=futureStride(s,u,rivals);
  let best={score:-Infinity,to:u.pos,path:paths.get(u.pos),victim:null,skill:0};
  for(const [to,path] of paths){
    const copy=cloneState(s);
    if(path.route.length)moveAlong(copy,path);
    if(!copy.units[u.id].hp)continue;
    const us=copy.units[u.id];
    const nearby=rivals.filter(t=>distance(to,t.pos)<=skillOf(t).range).length;
    const travel= -Math.min(60,costs[to])*.53-path.cost*.12-(u.hp-us.hp)*4;
    const danger=smart?nearby*(u.hp<4?1.1:.27):0;
    const boost=us.boost?.8:0;
    const base=travel-danger+boost;
    if(base>best.score)best={score:base,to,path,victim:null,skill:0};
    const skillCount=KIN[u.kind].skills.length;
    for(let i=0;i<skillCount;i++){
      const skill=skillOf(us,i);
      for(const t of living(copy)){
        if(!validTarget(copy,us,skill,t))continue;
        const trial=previewSkill(copy,i,t.id);
        let score=base;
        if(skill.heal){
          score+=trial.total*(t.hp<4?2.7:1.25)-2;
        }else if(skill.shield){
          score+=u.hp<4?3:0;
        }else{
          const deaths=trial.events.filter(e=>e.type==='vanish').length;
          const sweetSpot=Math.min(distance(to,t.pos),skill.range);
          score+=trial.total*2.3+(smart?deaths*6+sweetSpot*.45-t.hp*.08:0);
          if(skill.mark&&!t.marked&&trial.next.units[t.id].hp)score+=1.4;
          if(skill.cost)score-=1.3;
          if(trial.next.over==='won'&&!u.foe)score+=1000;
        }
        if(score>best.score)best={score,to,path,victim:t.id,skill:i};
      }
    }
  }
  return best;
}
function threatZone(s,enemy){
  const cells=new Set();
  const skill=skillOf(enemy);
  for(const [pos,path] of pathsWithinStride(s,enemy)){
    if(path.pain>=enemy.hp+enemy.guard)continue;
    for(let p=0;p<s.tiles.length;p++){
      if(walkable(s,p)&&inReach(pos,p,skill))cells.add(p);
    }
  }
  return cells;
}
