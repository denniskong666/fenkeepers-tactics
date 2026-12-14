'use strict';
// Each spirit is drawn in its own 100-unit square with the feet at the origin.
const outline='#10182c',butter='#ffedba',warm='#ffb750',foam='#c7fff2';
function spiritEyes(c,x,y,gap=9,size=1,tint=foam,angry=false){
  for(const side of [-1,1]){
    const u=x+side*gap;
    c.save();c.translate(u,y);c.rotate(angry?-.45*side:0);
    light(c,0,0,10*size,tint+'80');
    oval(c,0,0,(angry?5:3.3)*size,(angry?3:5.6)*size,tint);
    oval(c,-.6,-1.7,1.45*size,1.65*size,'#ffffff');c.restore();
  }
}
function drawMoonMoth(c,beat){
  for(const side of [-1,1]){
    c.save();c.scale(side,1);c.rotate(.055*beat);
    shape(c,'M4 -31 C19 -54 28 -67 54 -71 Q55 -38 27 -26 Q47 -23 41 -6 Q16 -4 4 -31Z',
      linear(c,30,-70,0,65,'#ffffd9','#9df8da','#32b5b4','#324e77'),outline,3);
    shape(c,'M17 -31 Q42 -48 52 -68 M22 -25 Q37 -28 45 -39 M13 -25 Q27 -14 40 -10',null,'#387e8f',1.7);
    shape(c,'M43 -59 Q44 -48 33 -46 Q33 -57 43 -59Z','#396884','#eeffde',1.8);
    oval(c,30,-16,4,3,'#ffdc8c',null,0,.46);
    for(let i=0;i<3;i++)oval(c,46-i*4,-43+i*4,1.3,2,butter);
    c.restore();
  }
  oval(c,-8,-5,6,6,outline);oval(c,10,-5,6,6,outline);
  shape(c,'M-15 -41 Q-11 -19 -25 -10 L-10 -12 L-4 -3 L6 -11 L18 -6 L15 -18 L27 -15 Q10 -37 17 -42Z',
    linear(c,0,-40,0,34,'#2e738b','#38bca8','#99ecc2'),outline,3);
  shape(c,'M-12 -40 L0 -10 L15 -40Z','#e7e8a1',outline,2);
  shape(c,'M-21 -37 C-34 -51 -25 -74 -9 -79 L-13 -89 Q-5 -88 1 -82 Q12 -90 18 -88 L15 -79 C33 -66 31 -42 18 -35Z',
    linear(c,0,-84,14,49,'#fffde5','#fff2c6','#cca582'),outline,3.4);
  shape(c,'M-17 -58 Q-9 -75 18 -64 Q31 -54 19 -40 Q6 -31 -12 -42 Q-20 -48 -17 -58Z','#17273c','#e8ad69',2);
  spiritEyes(c,5,-52,8.2,1.06);
  shape(c,'M-25 -37 Q-31 -32 -19 -30 L-23 -24 L-6 -27 L1 -22 L9 -28 L23 -24 L20 -32 L28 -35 L19 -41 Q9 -33 -4 -38 L-18 -42Z',
    '#fff4d1',outline,2.3);
  oval(c,2,-29,5.7,6.4,'#ffb238','#603345',1.8);star(c,2,-29,5,'#fff9b0');
  for(const side of [-1,1]){
    curve(c,side*11,-77,side*12,-95,side*28,-95,outline,4.7);
    curve(c,side*11,-77,side*12,-95,side*28,-95,'#ffcd69',2.1);
    oval(c,side*28,-95,4.6,3.8,'#ffdd89',outline,1.6);
  }
  shape(c,'M4 -80 Q-3 -74 7 -69 Q-9 -67 -6 -77 Q-4 -82 4 -80Z','#dda053');
  light(c,31,-69,25,'#ffe7a47a');star(c,32,-69,8,'#fff3bb');
}
function drawMossBeetle(c,beat){
  for(const s of [-1,1]){
    oval(c,s*16,-7,10,7,'#40394a',outline,3);
    oval(c,s*25,-25,11,16,'#576557',outline,3.4,s*-.25);
  }
  shape(c,'M-34 -17 Q-48 -59 -18 -66 Q3 -70 16 -39 L18 -16 Q-3 -5 -34 -17Z',
    linear(c,-30,-64,27,52,'#d4dd66','#689043','#315657'),outline,3);
  for(let i=0;i<3;i++)curve(c,-35,-48+i*12,-24,-58+i*14,-12,-52+i*14,'#30463a',3);
  shape(c,'M-13 -37 Q-17 -6 3 -5 Q29 -4 25 -37Z','#3d5655',outline,3);
  shape(c,'M-9 -29 Q5 -23 21 -29 M-9 -20 Q6 -13 20 -20',null,'#98ae67',3);
  oval(c,4,-47,29,23,'#172735',outline,2.7);
  spiritEyes(c,8,-42,10,1,'#ffef82');
  shape(c,'M-29 -43 Q-32 -73 -6 -77 Q25 -82 35 -54 Q32 -48 21 -49 L8 -54 L-9 -45 L-16 -37Z',
    linear(c,-8,-80,0,41,'#f8eb83','#8fbe5b','#377159'),outline,3.2);
  shape(c,'M-9 -49 Q-13 -67 -4 -75 L2 -80 Q6 -67 3 -55Z','#ebd782','#374736',1.5);
  shape(c,'M-3 -66 Q4 -78 1 -92 L13 -83 L25 -95 Q24 -69 7 -62Z',
    linear(c,0,-96,0,36,'#fff6c3','#c9bb61','#678441'),outline,2.6);
  shape(c,'M-21 -26 Q-29 -39 -42 -29 L-45 -15 L-37 -6 L-20 -12Z','#c6b669',outline,2.3);
  flower(c,-30,-65,7,'#fff8cd','#ff9b49');leaf(c,-27,-68,18,-.7,'#bada65','#436c49');
  leaf(c,-26,-68,14,.23+beat*.08,'#c2e785','#436c49');
}
function drawFernFox(c,beat){
  c.save();c.rotate(beat*.055);
  shape(c,'M-2 -11 Q-51 3 -53 -58 Q-35 -41 -22 -41 Q-5 -33 -2 -11Z',
    linear(c,-48,-45,29,33,'#fff6d0','#f3ab45','#d25634'),outline,3.2);
  shape(c,'M-51 -53 L-38 -26 L-35 -33 L-27 -28 L-28 -40Z','#fff4cf');
  c.restore();
  oval(c,-7,-5,7,6,outline);oval(c,12,-5,7,6,outline);
  shape(c,'M-12 -43 Q-29 -4 -4 -6 Q18 -1 20 -22 L14 -42Z','#e4803d',outline,3);
  shape(c,'M-7 -35 L3 -10 L18 -33Z',butter);
  shape(c,'M-19 -50 Q-32 -69 -26 -89 Q-10 -85 -3 -72 Q4 -76 13 -73 Q21 -88 32 -90 L28 -59 L36 -50 L26 -45 L30 -40 L8 -30 L-23 -37 L-19 -42 L-31 -47Z',
    linear(c,-12,-80,4,48,'#ffd26c','#f79e42','#de5639'),outline,3);
  shape(c,'M-21 -81 L-18 -60 L-9 -71Z M25 -81 L17 -68 L23 -63Z','#753939');
  shape(c,'M-23 -49 Q-10 -52 6 -42 Q17 -52 30 -49 Q23 -34 7 -33 Q-11 -34 -23 -49Z','#fff2cb');
  oval(c,7,-43,4,2.8,outline);
  for(const s of [-1,1]){
    oval(c,6+s*11,-54,3.8,5.1,outline);oval(c,5+s*11,-56,1.3,1.6,'#faffef');
  }
  shape(c,'M-20 -35 L-39 -30 L-32 -24 L-44 -16 Q-23 -13 -14 -27 Q3 -23 23 -32 L22 -37 Q1 -29 -20 -35Z','#3a9e82',outline,2);
  for(let i=0;i<3;i++)leaf(c,-11,-66,20-i*3,-.9+i*.48,['#62b568','#b7d653','#fce583'][i],'#397554');
}
function drawEmber(c,beat){
  shape(c,'M-19 -9 Q-34 -22 -25 -42 L-32 -60 L-14 -51 Q-16 -69 -6 -81 Q-1 -65 10 -64 L25 -74 L21 -53 L34 -56 L27 -36 Q35 -3 5 -5Z',
    linear(c,-2,-77,8,72,'#ffdc69','#ff7741','#be2b42','#652044'),outline,3.5);
  shape(c,'M-24 -37 L-30 -43 L-15 -42 Q-5 -55 16 -45 L26 -47 L19 -37 Q23 -16 -5 -17 Q-25 -18 -24 -37Z','#351934',outline,2);
  spiritEyes(c,-5,-33,10,1.1,'#ffb856',true);
  shape(c,'M-11 -24 L-6 -20 L-2 -25 L2 -20 L6 -24',null,'#ffba77',1.6);
  for(const s of [-1,1]){
    oval(c,s*13,-6,8,5,'#542247',outline,2.5);
    oval(c,s*26,-15+beat*2,7.4,10,'#873047',outline,2.5,s*.3);
  }
  star(c,-6,-61,6,'#ffef9a');
}
function drawVesper(c,beat){
  for(const s of [-1,1]){
    c.save();c.scale(s,1);c.rotate(.16*beat);
    shape(c,'M4 -46 Q21 -88 51 -82 Q54 -54 11 -39Z M9 -39 Q44 -58 47 -31 Q34 -25 9 -39Z',
      linear(c,5,-33,40,-44,'#ed684b','#ffa98c','#fff0b6'),outline,2.8);
    shape(c,'M13 -46 Q41 -62 50 -81 M19 -41 L42 -37',null,'#b34253',1.8);
    c.restore();
  }
  shape(c,'M9 -44 Q36 -30 31 -7 L25 -2 L19 -11 Q-5 -13 -10 -34Z','#ffb832',outline,3);
  shape(c,'M-4 -22 L6 -38 L19 -32 L7 -17Z M13 -13 L24 -25 L30 -17 L24 -9Z','#482240');
  shape(c,'M-30 -41 Q-37 -61 -24 -67 L-30 -80 L-9 -69 Q8 -75 22 -57 L29 -62 L22 -44 Q12 -28 -4 -30Z','#ee6546',outline,3.1);
  shape(c,'M-32 -55 L-8 -50 L14 -58 Q12 -34 -9 -34 Q-32 -32 -32 -55Z','#341e38',outline,2);
  spiritEyes(c,-11,-45,9,.92,'#ffdd67',true);
  for(const s of [-1,1])curve(c,s*10-5,-62,s*17-5,-81,s*30-5,-77,outline,3);
}
function drawMorel(c,beat){
  oval(c,-10,-5,8,5,outline);oval(c,13,-5,8,5,outline);
  shape(c,'M-21 -46 Q-16 -28 -24 -12 Q4 3 24 -12 Q16 -28 21 -46Z',
    linear(c,0,-43,0,39,'#a53d56','#ffc6a3'),outline,3);
  oval(c,-3,-26,17,12,'#411d37');
  spiritEyes(c,-6,-26,8,.87,'#ffbd69',true);
  c.save();c.translate(0,beat*2);
  shape(c,'M-42 -38 C-40 -60 -26 -83 -3 -81 Q27 -85 42 -43 Q28 -25 -42 -38Z',
    linear(c,0,-80,0,50,'#ffae6a','#f85b5a','#98284e'),outline,3.5);
  shape(c,'M-41 -38 Q-6 -49 42 -43 Q14 -26 -41 -38Z','#ffd18d',outline,2);
  for(const [x,y,r] of [[-23,-58,5],[-12,-68,6],[9,-62,8],[28,-51,4],[-4,-51,3]]){
    oval(c,x,y,r,r*.74,'#ffdcab',null,0,x*.02);
  }
  c.restore();
}
function drawBurr(c,beat,boss){
  const body=boss?'#9b304d':'#7c4761';
  const edge=boss?'#ffe284':'#ffb174';
  for(const s of [-1,1]){
    c.save();c.scale(s,1);
    shape(c,'M11 -23 Q38 -15 42 -59 L49 -33 L55 -38 Q53 -2 23 -8Z',body,outline,3);
    shape(c,'M17 -49 Q44 -63 39 -86 L29 -76 L27 -96 Q9 -81 6 -61Z',
      linear(c,0,-90,0,42,edge,'#e44b51','#682643'),outline,3);
    oval(c,17,-7,11,8,'#542542',outline,3);
    c.restore();
  }
  shape(c,'M-32 -20 L-39 -40 L-25 -62 Q-8 -74 21 -65 L37 -44 L29 -16 L6 -6Z',body,outline,3.2);
  shape(c,'M-27 -48 L-33 -58 L0 -45 L31 -57 L23 -32 L0 -17 L-23 -32Z','#251732',outline,2);
  spiritEyes(c,-3,-37,11,1.15,edge,true);
  if(boss){
    shape(c,'M-21 -59 L-28 -94 L-9 -79 L0 -107 L11 -81 L26 -96 L21 -61 L0 -53Z',
      linear(c,0,-101,0,51,'#fff3b0','#e77333','#85213b'),outline,3);
    star(c,0,-69,10,'#fffcc9');
    light(c,0,-68,20,'#ffb73b99');
  }
}
const creatureDrawers={moth:drawMoonMoth,beetle:drawMossBeetle,sprig:drawFernFox,
  ember:drawEmber,hornet:drawVesper,cap:drawMorel,thorn:drawBurr,crown:(c,b)=>drawBurr(c,b,true)};
function paintCreature(c,kind,x,y,scale=1,beat=0,reverse=false){
  local(c,x,y,scale,()=>{
    if(reverse)c.scale(-1,1);
    creatureDrawers[kind](c,beat);
  });
}
function medallion(canvas,kind,wide=false){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const color=KIN[kind].color;
  c.clearRect(0,0,w,h);
  c.fillStyle=linear(c,0,0,0,h,'#091725','#173c45',color+'99');c.fillRect(0,0,w,h);
  light(c,w*.5,h*.48,w*.45,color+'ad');
  if(wide){
    const rand=randomStream(500);
    for(let i=0;i<20;i++){
      const x=rand()*w,y=rand()*h;
      star(c,x,y,2+rand()*6,'#fcdf9f92');
    }
    for(const k of [-1,1])for(let i=0;i<18;i++){
      const x=(k==1?w:0)-k*rand()*w*.4;
      leaf(c,x,h+8,h*(.25+rand()*.63),-k*(rand()*1.5-.5),i%2?'#143d40':'#28575a','#427364');
    }
    c.beginPath();c.arc(w*.5,h*.57,h*.47,0,TAU);finishPath(c,null,'#ffdf9c88',2);
  }
  paintCreature(c,kind,w*.5,h*(wide?1.03:1.24),h/(wide?96:82),.3);
}
