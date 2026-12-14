'use strict';
const WIDTH=8, HEIGHT=7;
const cell=(x,y)=>x<0||x>=WIDTH||y<0||y>=HEIGHT?-1:y*WIDTH+x;
const col=p=>p%WIDTH, row=p=>Math.floor(p/WIDTH);
const distance=(a,b)=>Math.abs(col(a)-col(b))+Math.abs(row(a)-row(b));
function neighbors(p){
  const x=col(p),y=row(p);
  return [cell(x+1,y),cell(x,y+1),cell(x-1,y),cell(x,y-1)].filter(n=>n>=0);
}
const living=s=>s.units.filter(u=>u.hp>0);
const occupant=(s,p)=>s.units.find(u=>u.pos===p&&u.hp>0);
const walkable=(s,p)=>p>=0&&p<s.tiles.length&&'.~^+'.includes(s.tiles[p]);
const stepCost=(s,u,p)=>s.tiles[p]==='~'&&!KIN[u.kind].fly?2:1;
function pathsWithinStride(s,u,budget=KIN[u.kind].move){
  // Integer-bucket Dijkstra. Among equal-cost paths choose the least harmful one.
  const layers=Array.from({length:budget+1},()=>[]);
  const paths=new Map([[u.pos,{route:[],cost:0,pain:0}]]);
  layers[0].push(u.pos);
  for(let cost=0;cost<budget;cost++){
    for(const p of layers[cost]){
      const via=paths.get(p);
      if(via.cost!==cost) continue;
      for(const n of neighbors(p)){
        if(!walkable(s,n)||occupant(s,n)) continue;
        const w=cost+stepCost(s,u,n), pain=via.pain+(s.tiles[n]==='^'?2:0);
        const prior=paths.get(n);
        if(w>budget||prior&&(prior.cost<w||prior.cost===w&&prior.pain<=pain)) continue;
        paths.set(n,{route:[...via.route,n],cost:w,pain});
        layers[w].push(n);
      }
    }
  }
  return paths;
}
function inReach(pos,target,ability){
  return distance(pos,target)<=ability.range;
}
function displacement(s,from,target,direction){
  const dx=col(target)-col(from),dy=row(target)-row(from);
  const horizontal=Math.abs(dx)>=Math.abs(dy);
  const x=col(target)+(horizontal?direction*Math.sign(dx):0);
  const y=row(target)+(horizontal?0:direction*Math.sign(dy));
  return cell(x,y);
}
function futureStride(s,unit,targets){
  // Reverse multi-source distances help the enemy route around long walls.
  const dist=Array(WIDTH*HEIGHT).fill(Infinity),todo=[];
  for(const t of targets){dist[t.pos]=0;todo.push(t.pos)}
  while(todo.length){
    todo.sort((a,b)=>dist[b]-dist[a]);
    const p=todo.pop();
    for(const n of neighbors(p)){
      if(!walkable(s,n))continue;
      const score=dist[p]+stepCost(s,unit,p)+(s.tiles[n]==='^'?2:0);
      if(score<dist[n]){dist[n]=score;todo.push(n)}
    }
  }
  return dist;
}
