'use strict';
let spell=null;
function forecastEffects(c,s,forecast,primary,t){
  if(!forecast)return;
  for(const e of forecast.events){
    if(e.type==='slide'){
      const a=project(e.from),b=project(e.at);
      const theta=Math.atan2(b.y-a.y,b.x-a.x);
      local(c,b.x,b.y,1,()=>{
        line(c,[-26,0,5,0],'#321e2a',9);
        line(c,[-26,0,5,0],'#ffe0a3',4.6);
        poly(c,[11,0,-3,-9,-3,9],'#ffe0a3','#523847',1.7);
      },theta);
    }
    if(e.type==='hurt'&&e.unit!==primary){
      const u=s.units[e.unit],p=project(u.pos);
      diamond(c,p.x,p.y,.93,'#fc5f5952','#ffb273',2);
      star(c,p.x+31,p.y-8,8+Math.sin(t*4)*2,'#ffe7a8');
    }
    if(e.type==='heal'||e.type==='guard'){
      const p=project(e.at);
      diamond(c,p.x,p.y,.95,'#43c7e43a','#78e7fe',2.6);
    }
  }
}
async function castAnimation(s,skillIndex,id){
  const u=actor(s),target=s.units[id];
  if(!target||!u.hp||!validTarget(s,u,skillOf(u,skillIndex),target))return;
  const key=KIN[u.kind].skills[skillIndex],ability=SKILLS[key];
  const color=ability.heal?'#8cffff':ability.shield?'#b5ddff':u.foe?'#ff8259':key==='shower'?'#efb0ff':'#ffe484';
  const ms=u.foe?490:365;
  spell={key,from:u.pos,to:target.pos,start:timeNow(),ms,color,foe:u.foe,preview:previewSkill(s,skillIndex,id)};
  chime('cast');
  await pauseFor(ms);
  spell=null;
}
function drawCast(c,clock){
  if(!spell||reduced)return;
  const {from,to,key,ms,color,foe,preview}=spell;
  const t=Math.min(1,Math.max(0,(clock-spell.start)/ms));
  const a=project(from),b=project(to);
  if(foe){
    diamond(c,b.x,b.y,.94,'#ff7c4b4d','#ffae75',3);
    callout(c,b.x,b.y-113,SKILLS[key].name+'  ·  −'+preview.total+' HP','#ffd099');
  }
  c.save();c.globalCompositeOperation='lighter';
  if(key==='well'||key==='canopy'||key==='shower'||key==='reign'){
    const r=(key==='canopy'?180:109)*(1-(1-t)**3);
    oval(c,b.x,b.y,r,r*.52,null,color+'99',3.5);
    oval(c,b.x,b.y,r*.83,r*.41,null,color+'66',1.8);
    for(let i=0;i<12;i++){
      const angle=i*TAU/12+1.3*t;
      const x=b.x+Math.cos(angle)*r,y=b.y+Math.sin(angle)*r*.52;
      const dir=foe||key==='shower'?1-t:t;
      line(c,[x,y-dir*68,x,y-dir*68+13],color+'90',2);
      star(c,x,y-dir*68,7,color);
    }
  }
  const hump=key==='bump'||key==='reel'?18:92;
  for(let j=0;j<14;j++){
    const t1=Math.max(0,t-j*.017),q=1-t1;
    const x=a.x*q+b.x*t1,y=a.y*q+b.y*t1-30-4*hump*t1*q;
    if(j===0){
      light(c,x,y,41,color+'cc');star(c,x,y,17,'#ffffff');
    }else oval(c,x,y,(14-j)*.57,(14-j)*.57,color+'a2');
  }
  c.restore();
}
function forecastSummary(f,skill){
  const extras=f.events.filter(e=>e.type==='hurt'&&e.why==='splash');
  if(extras.length)return 'Splash '+extras.reduce((n,e)=>n+e.amount,0)+' · '+(extras.length+1)+' targets';
  if(f.events.some(e=>e.why==='thorns'))return 'Thorns +2';
  if(f.events.some(e=>e.why==='impact'))return 'Impact bonus';
  if(f.events.some(e=>e.type==='burst'))return 'Pollen burst +2';
  if(skill.heal)return 'Party heal +'+f.total;
  if(skill.shield)return 'Ward for '+f.affected.length+' keepers';
  return '';
}
function arrangeForecast(c,s,target,t,text,bonus){
  // Find a readable space for the forecast, including when several units form a column.
  const {x,y}=project(target.pos);
  c.font='bold 15px "Avenir Next",Arial';
  const half=18+Math.max(c.measureText(text).width,bonus?c.measureText(bonus).width:0)/2;
  const height=bonus?37:18,base=y-(target.kind==='crown'?150:117)-(bonus?37:0);
  const list=living(s).map(a=>({...project(a.pos),id:a.id,height:a.kind==='crown'?130:105}));
  const toward=x>476?-1:1;
  let best=null;
  for(const gap of [0,65,130,195,260])for(const sign of gap?[toward,-toward]:[1]){
    for(const pos of [base,base-45,y+45+(bonus?18:0),y-50,y+110,base-87]){
      const px=Math.max(12+half,Math.min(930-half,x+sign*gap));
      const py=Math.max(110+height,Math.min(686-height,pos));
      const blocked=list.filter(a=>(a.id!==target.id||py>base)&&Math.abs(a.x-px)<half+37&&py-height<a.y+15&&py+height>a.y-a.height);
      let cost=blocked.length*850+Math.abs(py-base)*.81+Math.abs(px-x);
      if(px-half<253&&py-height<150)cost+=350;
      if(!best||cost<best.cost)best={cost,px,py};
    }
  }
  const {px,py}=best;
  if(Math.abs(px-x)>40||py>y){
    const left=px>x?px-half+4:px+half-4;
    const end=Math.abs(px-x)>75?left:px;
    const startY=py>y?y+13:y-57;
    const stopY=py>y?py-height:py+height;
    line(c,[x,startY,end,stopY],'#12212e',4);
    line(c,[x,startY,end,stopY],'#ffdfa7',1.5);
  }
  const color=target.foe?'#ffb590':'#adffdb';
  if(!bonus){callout(c,px,py,text,color);return}
  c.beginPath();c.roundRect(px-half,py-31,half*2,62,11);
  finishPath(c,'#091928f7',color,1.7);
  lettering(c,text,px,py-11,'bold 15px "Avenir Next",Arial',color);
  lettering(c,bonus,px,py+12,'bold 14px "Avenir Next",Arial','#ffe190');
}
