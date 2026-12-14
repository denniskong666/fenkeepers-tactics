'use strict';
// A little pentatonic music box. The only audio source is the browser oscillator.
let audioContext=null,sounding=false,melodyClock=null,beatNumber=0;
function tone(hz,delay,length,volume=.05,wave='sine',end=null){
  if(!sounding||!audioContext)return;
  const t=audioContext.currentTime+delay;
  const source=audioContext.createOscillator(),gain=audioContext.createGain();
  source.type=wave;source.frequency.setValueAtTime(hz,t);
  if(end)source.frequency.exponentialRampToValueAtTime(end,t+length);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(volume,t+.014);
  gain.gain.exponentialRampToValueAtTime(.0001,t+length);
  source.connect(gain);gain.connect(audioContext.destination);
  source.start(t);source.stop(t+length+.02);
}
function chime(type){
  if(type==='hurt'){tone(178,0,.25,.09,'triangle',52);return}
  if(type==='walk'){tone(270,0,.1,.04,'sine',155);return}
  const notes={select:[660],guard:[293.66,440],heal:[523,660,784],won:[392,493.88,587.33,784,987.77],lost:[330,294,220],cast:[523,784],burst:[880,987.77,1318.5]};
  (notes[type]||[]).forEach((hz,i)=>tone(hz,i*.085,.53));
}
function nightSong(){
  if(document.hidden||!sounding)return;
  const pattern=[0,2,4,6,4,3,2,1,0,2,5,3,6,4,5,2];
  const tones=[293.66,329.63,392,440,493.88,587.33,659.25];
  const key=tones[pattern[beatNumber%16]];
  tone(key,0,1.8,.014);
  if(beatNumber%4===0)tone(key/4,0,3.7,.033,'triangle');
  beatNumber++;
}
function toggleSong(){
  if(!window.AudioContext)return;
  if(!audioContext)audioContext=new AudioContext();
  sounding=!sounding;
  if(sounding){audioContext.resume();nightSong();melodyClock=setInterval(nightSong,720)}
  else{clearInterval(melodyClock);audioContext.suspend()}
  byId('sound').innerHTML=icon(sounding?'sound':'mute');
  byId('sound').setAttribute('aria-pressed',String(sounding));
}
