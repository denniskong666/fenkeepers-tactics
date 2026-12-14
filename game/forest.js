'use strict';
const SCENES=[
  ['#0b1c34','#245475','#53b5ab','#152b45','#81f6cd','#e7fff4'],
  ['#101d40','#3b477a','#479db6','#151c39','#74e7fb','#d9ffff'],
  ['#211e42','#764579','#df8479','#281f41','#ffad7a','#fff1c4'],
  ['#1c2544','#8c595d','#daa064','#291d39','#ffc569','#fff3b8'],
  ['#140e28','#51346c','#ad4884','#211333','#e698f3','#ffe0e9']
];
function drawForest(c,index){
  const rand=randomStream(927+index),colors=SCENES[index];
  c.fillStyle=linear(c,0,0,0,800,colors[0],colors[1],colors[2],colors[3],'#071525');
  c.fillRect(0,0,1280,800);
  lightRibbons(c,index);
  const moonX=282+index*36,moonY=163;
  light(c,moonX,moonY,240,colors[4]+'7f');
  for(let i=0;i<340;i++){
    const x=rand()*1280,y=rand()*420;
    if(i%15===0)star(c,x,y,rand()*4+2,'#fefcd991');
    else oval(c,x,y,rand()*1.4,1,'#d1fff39c');
  }
  for(let i=0;i<3;i++){
    c.beginPath();c.arc(moonX,moonY,63+i*8,0,TAU);finishPath(c,null,'#c9ffef43',1);
  }
  oval(c,moonX,moonY,54,54,linear(c,0,105,0,114,colors[5],colors[4]));
  if(index===4)oval(c,moonX-6,moonY-3,51,51,"#251c3a");
  for(let i=0;i<24;i++){
    const y=moonY+rand()*85-20;
    oval(c,moonX+(rand()-.5)*245,y,rand()*97+20,1+rand()*3,'#f8fff527');
  }
  for(let layer=0;layer<4;layer++){
    const far=['#3b697f99','#244b66aa','#143150d9','#102441ec'][layer];
    const rise=50+layer*56;
    for(let x=-140;x<1460;x+=45+rand()*120){
      const gap=Math.abs(x+40-moonX)<130?62:0;
      const y=150+layer*65+Math.sin(x/125+layer)*35+rand()*90+gap;
      const size=9+rand()*26;
      c.beginPath();c.moveTo(x,680);
      c.bezierCurveTo(x+size*.5,y+rise,x-size,y+rise*.6,x,y);
      c.quadraticCurveTo(x+size,y-55,x+size*2,y);
      c.bezierCurveTo(x+size*3,y+rise*.3,x+size*1.7,y+240,x+size*4,680);
      c.closePath();finishPath(c,far);
      for(let i=0;i<22;i++){
        const xx=x+size+rand()*size*3-size*1.5;
        oval(c,xx,y+rand()*40-42,size*(.4+rand()*.6),size*(.3+rand()*.7),far);
      }
      if(layer>0&&rand()<.7){
        for(let j=0;j<6;j++){
          const xx=x+size+rand()*size;
          c.fillStyle=linear(c,0,y+21,0,320,colors[4]+'66',colors[4]+'00');
          c.fillRect(xx,y+21,rand()*7+1,320);
        }
      }
    }
    light(c,325+layer*140,360,365,colors[4]+'1a');
  }
  groveLandmarks(c,index);
  c.fillStyle=linear(c,0,410,0,390,'#09112600','#09243799','#081326');c.fillRect(0,410,1280,390);
  for(let i=0;i<220;i++){
    const x=rand()*1280,y=485+rand()*365;
    oval(c,x,y,3+rand()*39,.25+rand()*1.1,rand()<.45?'#78d9d329':'#6fc0d41f');
  }
  for(let k=0;k<2;k++){
    const at=k?899:0;
    c.save();c.translate(at,0);c.scale(k?-1:1,1);
    shape(c,'M-88 -90 L123 -60 Q80 89 123 163 Q171 175 266 112 Q186 220 111 223 Q40 375 137 507 L-69 634Z',
      linear(c,0,0,120,0,'#061524','#0c2135','#15374a'));
    shape(c,'M57 -25 Q45 97 78 211 Q40 337 78 435 M106 181 Q124 192 181 164 M17 112 Q6 339 38 391',
      null,'#25506488',5);
    for(let i=0;i<67;i++){
      const x=rand()*298,y=rand()*128-58+Math.sin(x*.016)*36;
      oval(c,x,y,23+rand()*62,25+rand()*55,i%3?'#0a2332':'#0a1a2b');
    }
    for(let i=0;i<66;i++){
      const x=rand()*328,y=rand()*100-8+Math.sin(x*.016)*36;
      leaf(c,x,y,18+rand()*44,Math.PI+(rand()-.5)*2,'#113040',i%2?'#215057':null);
    }
    for(let i=0;i<11;i++){
      const x=rand()*146+23,y=122+rand()*198;
      curve(c,x-21,35,x-12,y*.8,x,y,'#0b2835',2+rand()*2);
      for(let j=0;j<(y-100)/14;j++){
        const side=j%2?1:-1;
        leaf(c,x-j*1.5,y-j*13,9+rand()*17,side*2.4,j%3?'#21665d':'#17484f','#56926b');
      }
      if(i%4===1)bellLantern(c,x,y+15,.85+rand()*.35);
    }
    c.restore();
  }
  c.fillStyle=linear(c,0,0,0,157,'#040f20ee','#081728a3','#0a1d2900');c.fillRect(0,0,1280,157);
  for(let i=0;i<80;i++){
    const x=rand()*1100,y=160+rand()*510;
    light(c,x,y,rand()*14+2,'#9ef6cf59');oval(c,x,y,1.3,1.3,'#b6ffdb9d');
  }
}
function bellLantern(c,x,y,size){
  local(c,x,y,size,()=>{
    light(c,0,0,36,'#ffb94b91');
    shape(c,'M0 -15 Q-14 -11 -11 2 L-8 11 L0 15 L8 11 L11 2 Q14 -11 0 -15Z',
      linear(c,0,-15,0,31,'#e06a3a','#ffc555','#ffeaa5'),'#5e3f36',1.5);
    shape(c,'M0 -15 Q-9 -5 -3 13 M0 -15 Q8 -4 3 13',null,'#e49148',1);
    oval(c,0,-13,6,2,'#9e7740');oval(c,0,13,6,2,'#76422e');
    line(c,[0,15,0,25],'#ea934b',2);star(c,0,1,6,'#fff8bc');
  });
}
function leafyFrame(c,index){
  const rand=randomStream(119+index);
  for(const side of [1,-1]){
    c.save();c.translate(side<0?962:0,800);c.scale(side,1);
    shape(c,'M-10 -288 C94 -260 37 -150 190 -133 Q230 -110 304 -94 L444 -32 L451 33 L-19 24Z','#071724');
    for(let i=0;i<170;i++){
      const x=rand()*395,y=-166*Math.exp(-x/140)-rand()*56+34;
      const tone=['#0b242c','#163944','#0f4144','#20605a','#207068'][i%5];
      leaf(c,x,y,22+rand()*72,(rand()-.35)*2.5,tone,'#39857c72');
    }
    for(let i=0;i<19;i++){
      const x=rand()*220,y=-155*Math.exp(-x/140)-rand()*50-22;
      flower(c,x,y,2+rand()*5,i%3?'#80cda9':'#ffbb87','#ffd673');
    }
    for(let i=0;i<8;i++){
      const x=rand()*152,y=-183+rand()*74;
      local(c,x,y,.42+rand()*.65,()=>{
        curve(c,0,0,3,-22,-8,-32,'#76b4a2',5);
        light(c,-7,-35,37,'#55efffa1');
        shape(c,'M-28 -31 Q-18 -60 -6 -55 Q6 -52 13 -34 Q-6 -26 -28 -31Z',
          linear(c,0,-54,0,25,'#377ead','#48dac7','#d1ffb8'),'#112c43',1.5);
        oval(c,-14,-43,3.2,2.1,foam);oval(c,-4,-48,2.2,1.7,foam);
      },rand()*.55-.25);
    }
    c.restore();
  }
  c.fillStyle=linear(c,0,679,0,121,'#07122000','#07121cd8');c.fillRect(0,679,1280,121);
}
function lightRibbons(c,index){
  const tint=SCENES[index][4];
  for(let i=0;i<46;i++){
    const x=i*21,y=188+Math.sin(i*.27+index)*49;
    c.fillStyle=linear(c,0,y-118,0,171,tint+'00',tint+'15',tint+'00');
    c.fillRect(x,y-118,19,171);
  }
}
function groveLandmarks(c,index){
  if(!index)return;
  const rand=randomStream(index+777);
  if(index===1){
    for(const x of [138,177,739,800]){
      const y=224+rand()*86;
      for(let i=0;i<18;i++){
        c.fillStyle=linear(c,0,y,0,310,'#bbf9fa7a','#57defd4d','#388aef00');
        c.fillRect(x+i*2,y+rand()*16,1+rand()*3,310);
      }
      for(let j=0;j<23;j++)oval(c,x+rand()*61-10,y+2,rand()*14,rand()*15,'#103448');
    }
  }else if(index===2||index===3){
    for(const side of [-1,1]){
      for(let i=0;i<6;i++){
        const x=(side===1?762:104)+rand()*84,y=191+rand()*80;
        curve(c,x,465,x+32,255,x,y,'#301e42',10);
        for(let j=0;j<28;j++){
          const dx=rand()*82-41,dy=rand()*63-35;
          oval(c,x+dx,y+dy,rand()*22+4,rand()*12+7,
           index===2?['#944166','#b64c6b','#522748','#da7a89'][j%4]:['#794339','#a65c39','#592e36','#e68b45'][j%4]);
        }
      }
    }
  }else if(index===4){
    for(let i=0;i<42;i++){
      const a=rand()*TAU,rad=58+rand()*23;
      star(c,426+Math.cos(a)*rad,163+Math.sin(a)*rad,1+rand()*3,'#ffe0ee8a');
    }
    for(const x of [154,231,694,780]){
      const y=189+rand()*45;
      light(c,x,y,64,'#b548b18a');
      poly(c,[x-27,447,x-18,y+69,x,y,x+19,y+68,x+25,447],'#271e40');
      line(c,[x,y+30,x,y+107],'#c763a0',2.5);
      star(c,x,y+42,9,'#ffbccb');
    }
  }
}
function triumph(canvas){
  const c=canvas.getContext('2d');
  c.scale(2,2);
  const random=randomStream(83);
  light(c,265,85,164,'#79edb94c');
  for(let j=0;j<58;j++){
    const x=16+random()*495,y=10+random()*101;
    star(c,x,y,random()*4+1,j%2?'#ffe3a5':'#aaf6df');
  }
  for(let i=0;i<2;i++){
    const x=i?376:154,side=i?1:-1;
    curve(c,x,106,x+side*72,85,x+side*64,28,'#caac6c',2);
    for(let k=0;k<6;k++){
      const u=k/6,v=1-u;
      const xx=x+side*(144*u*v+64*u*u),yy=106*v*v+170*u*v+28*u*u;
      leaf(c,xx,yy,18,side*(1.69-u*.78),'#e6c17a');
      leaf(c,xx,yy,15,side*(.3-u*1.2),'#96c88a');
    }
  }
  paintCreature(c,'beetle',182,110,.92,.2);
  paintCreature(c,'sprig',350,110,.93,.3,true);
  paintCreature(c,'moth',266,107,1.04,.6);
  for(let i=0;i<29;i++){
    const x=145+random()*245,y=103+random()*9;
    flower(c,x,y,2+random()*6,i%2?'#ffb86b':'#ffd395','#fff8c8');
  }
}
