'use strict';
const byId=id=>document.getElementById(id);
const stage=byId('stage'),field=byId('field'),scene=field.getContext('2d');
let state=newBattle(),backdrop=renderIsland(state),mode=0,pointer=-1,threats=false,oldState=null;
let walkOptions=new Map(),danger=new Set(),busy=false,highlight=-1,targetForecast=null,nowMotion=null;
let particles=[],hits=[],pulses=[],reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const teamColor=u=>u.foe?'#ff8e73':'#85ffcf';
const timeNow=()=>performance.now();
function scaleToScreen(){
  const ratio=Math.min(innerWidth/1280,innerHeight/800);
  stage.style.transform='translate(-50%, -50%) scale('+ratio+')';
  const dpr=Math.min(2,Math.max(1,Math.round(ratio*devicePixelRatio*2)/2));
  field.width=1280*dpr;field.height=800*dpr;scene.setTransform(dpr,0,0,dpr,0,0);
}
function unitAnchor(u,clock){
  const coord=project(u.pos);
  if(nowMotion&&u.id===nowMotion.id){
    const phase=Math.max(0,Math.min(1,(clock-nowMotion.start)/nowMotion.length));
    const a=nowMotion.points;
    const index=Math.min(a.length-2,Math.floor(phase*(a.length-1)));
    const portion=phase*(a.length-1)-index;
    const from=project(a[index]),to=project(a[index+1]);
    coord.x=from.x+(to.x-from.x)*portion;coord.y=from.y+(to.y-from.y)*portion-10*Math.sin(Math.PI*portion);
  }
  const pulse=pulses.find(p=>p.id===u.id&&clock-p.time<260);
  if(pulse&&!reduced)coord.x+=Math.sin((clock-pulse.time)*.12)*6*(1-(clock-pulse.time)/260);
  return coord;
}
function fillRanges(c,s,unit,ability){
  for(const p of tileOrder){
    if(!walkable(s,p))continue;
    const {x,y}=project(p),a=occupant(s,p);
    if(threats&&danger.has(p)){
      diamond(c,x,y,.91,'#e5514745','#ff998a',1.8);
      line(c,[x-6,y+15,x,y+9,x+6,y+15],'#ffafa0',2);
    }
    if(unit.foe||busy||s.over)continue;
    if(validTarget(s,unit,ability,a)){
      const friendly=!a.foe;
      diamond(c,x,y,.97,friendly?'#35f5c46b':'#f04f5361',friendly?'#94ffcd':'#ff9473',2.8);
      for(const side of [-1,1]){
        const xx=x+side*46;
        line(c,[xx-side*10,y-5,xx,y,xx-side*10,y+5],friendly?foam:'#ffac86',3);
      }
    }else if(walkOptions.has(p)&&p!==unit.pos&&!s.moved){
      diamond(c,x,y,.94,'#22dcb638','#65f4d8b8',1.8);
      oval(c,x,y,3.5,2.3,'#baffee','#175a56',1);
    }else if(!a&&!threats&&inReach(unit.pos,p,ability)){
      diamond(c,x,y,.86,null,'#ffe5a670',1.4);
    }
  }
}
function aimingArc(c,unit,target,t){
  const from=project(unit.pos),to=project(target.pos);
  const side=Math.abs(from.x-to.x)<80?(from.x<470?-1:1):0;
  const x=(from.x+to.x)/2+side*125,y=Math.min(from.y,to.y)-(side?48:132);
  c.save();c.setLineDash([7,6]);c.lineDashOffset=-t*17;
  curve(c,from.x,from.y-50,x,y,to.x,to.y-30,'#082133bb',5);
  curve(c,from.x,from.y-50,x,y,to.x,to.y-30,'#fff2b9',2.7);c.restore();
  const a=reduced?.51:(t*.61)%1,b=1-a;
  const u=from.x*b*b+2*a*b*x+a*a*to.x,v=(from.y-50)*b*b+2*a*b*y+a*a*(to.y-30);
  light(c,u,v,19,'#ffb944ba');star(c,u,v,8,'#fffddc');
}
function drawPath(c,s,u,t){
  const p=walkOptions.get(pointer);
  if(busy||u.foe||s.over)return;
  if(p&&p.route.length&&!s.moved){
    const points=[u.pos,...p.route].map(project);
    line(c,points.flatMap(v=>[v.x,v.y]),'#0b615b',7);
    c.save();c.setLineDash([5,7]);c.lineDashOffset=-t*20;
    line(c,points.flatMap(v=>[v.x,v.y]),'#fff5bd',3.6);c.restore();
    const {x,y}=project(pointer);diamond(c,x,y,.96,'#94ffe74a','#faffdb',2.6);
    paintCreature(c,u.kind,x,y+6,.42,0);
  }else if(walkable(s,pointer)) {
    const {x,y}=project(pointer);
    diamond(c,x,y,.95,'#ffea9c21','#fff2c1',2.6);
  }
}
function unitRing(c,u,x,y,active,t){
  const color=teamColor(u);
  oval(c,x,y+5,35,14,'#0b1a2bbf');
  if(active){
    light(c,x,y-4,60,'#ffe38963');
    oval(c,x,y+2,44,20,'#ffe27b35','#ffeea2',2.4);
    for(let k=0;k<6;k++){
      const a=t*.9+k*TAU/6;
      star(c,x+44*Math.cos(a),y+2+20*Math.sin(a),4,'#fff2b1');
    }
  }
  oval(c,x,y+3,32,12,u.foe?'#652e32':'#165850',color,2);
  oval(c,x,y+2,26,9,'#112a30aa');
}
function lifeBar(c,u,x,y,active,loss){
  const w=u.max>11?74:58,h=8;
  c.save();c.translate(Math.round(x),Math.round(y));
  c.beginPath();c.roundRect(-w/2-3,-2.5,w+6,h+5,5);finishPath(c,'#091522',active?'#ffe7a0':'#688687',1.2);
  const size=w/u.max;
  for(let i=0;i<u.max;i++){
    c.fillStyle=i>=u.hp?'#3b3b4b':i>=u.hp-loss?'#fff3c1':u.foe?'#ff7969':'#67ebbd';
    c.fillRect(-w/2+i*size+.55,0,size-1.1,h);
  }
  if(u.marked||u.boost){
    const xx=w/2+11;
    oval(c,xx,3,10,10,'#2b2530','#ffcf6a',1.6);star(c,xx,3,8,'#ffdf73');
  }
  if(u.guard)lettering(c,'+'+u.guard,-w/2-13,4,'bold 13px Arial','#a2e9ff','center','#072338',3);
  if(active){
    poly(c,[-8,-14,8,-14,0,-6],'#ffde86','#4e3520',1.3);
  }
  c.restore();
}
function drawTroops(c,s,u,clock,t){
  const bars=[],units=living(s).sort((a,b)=>project(a.pos).y-project(b.pos).y);
  for(const a of units){
    const {x,y}=unitAnchor(a,clock),active=a.id===u.id;
    const scale=a.kind==='crown'?.99:a.foe?.79:.84;
    const fly=KIN[a.kind].fly,beat=Math.sin(t*(fly?4.6:2.5)+a.id*1.7);
    const lift=fly?5+3*beat:0;
    unitRing(c,a,x,y,active,t);
    if(highlight===a.id||pointer===a.pos)light(c,x,y-35,65,teamColor(a)+'83');
    c.save();
    c.translate(x,y+5-lift);c.scale(1,1+beat*.016);
    paintCreature(c,a.kind,0,0,scale,beat,false);
    c.restore();
    const barY=y-({moth:94,beetle:86,sprig:84,thorn:84,ember:73,hornet:82,cap:74,crown:119}[a.kind]);
    const loss=targetForecast?Math.max(0,a.hp-targetForecast.next.units[a.id].hp):0;
    bars.push({a,x,y:barY,active,loss});
  }
  for(const b of bars){
    for(const a of bars)if(a!==b&&Math.abs(a.x-b.x)<37&&a.y<b.y&&b.y-a.y<86){
      b.x+=b.x<480?-54:54;break;
    }
    lifeBar(c,b.a,b.x,b.y,b.active,b.loss);
  }
}
function callout(c,x,y,caption,color){
  c.font='bold 15px "Avenir Next",Arial';
  const w=c.measureText(caption).width+32;
  x=Math.max(18+w/2,Math.min(926-w/2,x));y=Math.max(109,y);
  c.beginPath();c.roundRect(x-w/2,y-16,w,32,10);
  finishPath(c,'#091826f7',color,1.7);
  poly(c,[x-6,y+15,x+6,y+15,x,y+21],color);
  lettering(c,caption,x,y+1,'bold 15px "Avenir Next",Arial',color);
}
function targetNotice(c,s,u,t){
  if(busy||s.over)return;
  const target=occupant(s,pointer);
  if(targetForecast&&target){
    if(target!==u)aimingArc(c,u,target,t);
    const {x,y}=project(target.pos);
    const remaining=targetForecast.next.units[target.id].hp;
    const power=target.hp-remaining;
    const amount=power>0?'−'+power+' HP':power<0?'+'+(-power)+' HP':skillOf(u,mode).shield?'Shield':'Blocked';
    const ability=skillOf(u,mode);
    const suffix=remaining===0?' · KO':target.marked?' · Burst':ability.mark?' · Mark':'';
    const bonus=forecastSummary(targetForecast,ability);
    arrangeForecast(c,s,target,t,KIN[target.kind].name+'  '+amount+suffix,bonus);
  }else if(walkOptions.get(pointer)?.route.length){
    const {x,y}=project(pointer),path=walkOptions.get(pointer);
    callout(c,x,y-68,path.cost+' step'+(path.cost===1?'':'s')+(path.pain?'   −'+path.pain+' HP':''),path.pain?'#ffad99':'#acffdf');
  }
}
function spawnEffect(event){
  const pt=project(event.at),clock=timeNow();
  const color={heal:'#a6ffc5',hurt:'#ff9f83',nectar:'#ffdf85',guard:'#9edffd',mark:'#ffe791',burst:'#fff18d'}[event.type]||'#ffebcc';
  if(event.type==='hurt')pulses.push({id:event.unit,time:clock});
  const caption={hurt:event.saved&&!event.amount?'Blocked':'−'+event.amount,
    heal:'+'+event.amount,guard:'Guard +'+event.amount,nectar:'+1 dew',mark:'Marked',burst:'Burst!'}[event.type];
  if(caption){
    const earlier=hits.filter(h=>h.at===event.at&&clock-h.start<400).length;
    hits.push({...pt,start:clock,at:event.at,tint:color,text:caption,shift:earlier*24});
  }
  if(reduced)return;
  for(let i=0;i<(event.type==='burst'||event.type==='vanish'?34:12);i++){
    const angle=TAU*Math.random(),v=16+Math.random()*75;
    particles.push({...pt,start:clock,vx:Math.sin(angle)*v,vy:Math.cos(angle)*v-36,radius:2+Math.random()*6,tint:color});
  }
}
function drawMagic(c,clock){
  particles=particles.filter(p=>clock-p.start<700);
  hits=hits.filter(p=>clock-p.start<1020);
  pulses=pulses.filter(p=>clock-p.time<260);
  c.save();
  for(const p of particles){
    const t=Math.max(0,clock-p.start)/700;
    c.globalAlpha=1-t;star(c,p.x+p.vx*t,p.y-32+p.vy*t+25*t*t,p.radius*(1-t),p.tint);
  }
  for(const h of hits){
    const t=Math.max(0,clock-h.start)/1020;
    c.globalAlpha=Math.min(1,(1-t)*4);
    lettering(c,h.text,h.x,h.y-64-h.shift-38*t,'800 23px "Avenir Next",Arial',h.tint,'center','#101923',5);
  }
  c.restore();
}
function frame(clock){
  const s=state,u=actor(s),t=reduced?0:clock*.001,c=scene;
  c.drawImage(backdrop,0,0,1280,800);
  for(let i=0;i<55;i++){
    const a=t*.6+i*67;
    const x=425+Math.sin(i*17)*447+Math.sin(a)*18,y=387+Math.cos(i*25)*265+Math.cos(a*.6)*26;
    const intensity=(Math.sin(a)+1)*.46;
    c.globalAlpha=intensity;light(c,x,y,10,'#ffff9796');oval(c,x,y,1.7,1.7,'#fffca1');
  }
  c.globalAlpha=1;
  fillRanges(c,s,u,skillOf(u,mode));
  for(const p of tileOrder)if(s.tiles[p]==='+'){
    const {x,y}=project(p);drawBloom(c,x,y,t*2+p);
  }
  drawPath(c,s,u,t);
  if(targetForecast)forecastEffects(c,s,targetForecast,occupant(s,pointer)?.id,t);
  drawTroops(c,s,u,clock,t);
  targetNotice(c,s,u,t);
  drawCast(c,clock);
  drawMagic(c,clock);
  requestAnimationFrame(frame);
}
