'use strict';
const canPlay=()=>!state.over&&!busy&&!actor(state).foe&&byId('modal').hidden;
const pauseFor=ms=>new Promise(resolve=>setTimeout(resolve,reduced?10:ms));
function eventPosition(e){
  const rect=field.getBoundingClientRect();
  const x=(e.clientX-rect.x)*1280/rect.width,y=(e.clientY-rect.y)*800/rect.height;
  const direct=cellUnderPointer(x,y);
  if(direct>=0){
    const center=project(direct);
    if(occupant(state,direct)||Math.abs(center.x-x)/DX+Math.abs(center.y-y)/DY<.46)return direct;
  }
  const entries=living(state).sort((a,b)=>project(b.pos).y-project(a.pos).y);
  for(const a of entries){
    const p=project(a.pos);
    if(((p.x-x)/31)**2+((p.y-y-30)/37)**2<1)return a.pos;
  }
  return direct;
}
async function playEvents(events){
  for(const event of events){
    if(event.type==='walk'||event.type==='slide'){
      const points=[event.from,...(event.route||[event.at])];
      const length=(points.length-1)*145;
      nowMotion={points,start:timeNow(),length,id:event.unit};
      chime('walk');await pauseFor(length);nowMotion=null;
    }else if(event.type==='cast'){
      continue;
    }else{
      chime(event.type);spawnEffect(event);
    }
  }
}
function resetInput(){
  field.focus({preventScroll:true});pointer=-1;mode=0;highlight=-1;targetForecast=null;
}
async function endInput(){
  resetInput();oldState=null;
  while(!state.over&&actor(state).foe){
    statusPanel();
    const action=planTurn(state);
    await pauseFor(330);
    if(action.path.route.length)await playEvents(moveAlong(state,action.path));
    if(state.over)break;
    if(!actor(state).foe)break;
    const target=action.victim;
    if(target!==null)await castAnimation(state,action.skill,target);
    await playEvents(target===null?guardAndPass(state):useSkill(state,action.skill,target));
    await pauseFor(420);
  }
  busy=false;statusPanel();remember();
  if(state.over){chime(state.over);showResult()}
}
async function selectCell(p){
  if(!canPlay()||p<0)return;
  const s=state,u=actor(s),t=occupant(s,p),skill=skillOf(u,mode);
  if(t&&validTarget(s,u,skill,t)){
    busy=true;oldState=null;targetForecast=null;
    await castAnimation(s,mode,t.id);
    const events=useSkill(s,mode,t.id);
    mode=0;pointer=-1;
    await playEvents(events);await pauseFor(300);await endInput();
  }else if(t){
    if(t===u&&s.moved){undoMove();return}
    advise(t.foe?'Move closer or choose a different skill':'Follow the turn order at the top');
  }else if(!s.moved&&walkOptions.has(p)){
    busy=true;oldState=cloneState(s);pointer=-1;targetForecast=null;
    await playEvents(moveAlong(s,walkOptions.get(p)));
    if(!u.hp){await endInput();return}
    busy=false;statusPanel();remember();
  }else advise(s.moved?'Choose a target, guard or undo your move':'Choose a highlighted tile');
}
async function passTurn(){
  if(!canPlay())return;
  busy=true;oldState=null;resetInput();
  await playEvents(guardAndPass(state));await pauseFor(320);await endInput();
}
function undoMove(){
  if(!canPlay()||!oldState)return;
  state=oldState;oldState=null;hits=[];particles=[];pulses=[];
  resetInput();statusPanel();remember();chime('select');advise('Move undone');
}
function showThreats(){
  threats=!threats;
  byId('threat').classList.toggle('on',threats);
  byId('threat').setAttribute('aria-pressed',String(threats));
  advise(threats?'Coral tiles are in enemy reach':'Threat overlay hidden');
}
function keyboard(e){
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  const k=e.key.toLowerCase();
  if(!byId('modal').hidden){
    if(k==='escape'){e.preventDefault();closeDialog()}
    if(k==='tab'){
      const list=[...byId('dialog').querySelectorAll('button:enabled')];
      const i=list.indexOf(document.activeElement);
      e.preventDefault();list[(i+(e.shiftKey?-1:1)+list.length)%list.length]?.focus();
    }
    return;
  }
  if(e.repeat&&!k.startsWith('arrow'))return;
  if(k==='m'){toggleSong();return}
  if(!canPlay())return;
  if(k==='h'||k==='?'){fieldGuide();return}
  if(k==='r'){confirmStage(state.stage,state.difficulty);return}
  if(k==='z'||k==='backspace'){e.preventDefault();undoMove();return}
  if(k==='t'){showThreats();return}
  if(k==='1'||k==='2'){selectAbility(Number(k)-1);field.focus({preventScroll:true});return}
  if(k==='escape'){resetInput();statusPanel();return}
  if(k==='enter'&&document.activeElement?.tagName==='BUTTON')return;
  if(k===' '){e.preventDefault();passTurn();return}
  if(k==='enter'){e.preventDefault();if(pointer>=0)selectCell(pointer);return}
  const dir={arrowright:[1,0],arrowleft:[-1,0],arrowup:[0,-1],arrowdown:[0,1]}[k];
  if(dir){
    e.preventDefault();field.focus({preventScroll:true});
    const p=pointer<0?actor(state).pos:pointer;
    const next=cell(col(p)+dir[0],row(p)+dir[1]);
    if(next>=0)pointTo(next);
  }
}
function begin(){
  scaleToScreen();inkIcons();resumeCampaign();statusPanel();requestAnimationFrame(frame);
  if(state.over)showResult();
}
window.addEventListener('resize',scaleToScreen);
window.addEventListener('keydown',keyboard);
field.addEventListener('pointermove',e=>pointTo(eventPosition(e)));
field.addEventListener('pointerleave',()=>pointTo(-1));
field.addEventListener('click',e=>selectCell(eventPosition(e)));
byId('undo').onclick=undoMove;
byId('sound').onclick=toggleSong;
byId('menu').onclick=()=>campaignMenu();
byId('guide').onclick=()=>fieldGuide();
byId('pass').onclick=passTurn;
byId('threat').onclick=showThreats;
byId('modal').onclick=e=>{if(e.target===byId('modal'))closeDialog()};
begin();
