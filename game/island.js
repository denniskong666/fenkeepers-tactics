'use strict';
const DX=58,DY=33;
const tileOrder=Array.from({length:56},(_,i)=>i).sort((a,b)=>col(a)+row(a)-col(b)-row(b));
function project(p){
  return {x:479+(col(p)-row(p)-.5)*DX,y:409+(col(p)+row(p)-6.5)*DY};
}
function cellUnderPointer(x,y){
  const a=(x-479)/DX+.5,b=(y-409)/DY+6.5;
  return cell(Math.round((a+b)/2),Math.round((b-a)/2));
}
function diamond(c,x,y,r,fill,edge=null,width=1){
  const w=DX*r,h=DY*r;
  poly(c,[x-w,y,x,y-h,x+w,y,x,y+h],fill,edge,width);
}
function stoneFaces(c,s,p,rand){
  const {x,y}=project(p);
  const h=64+rand()*49;
  const rock=linear(c,0,y,0,h,'#2b5660','#18283f','#0b1c2c');
  poly(c,[x-DX,y,x+DX,y,x+DX,y+h*.5,x+8,y+h,x-DX,y+h*.73],rock,'#0b1725',1.5);
  for(let i=0;i<8;i++){
    const xx=x-DX+i*DX*.25,yy=y+DY-Math.abs(xx-x)*DY/DX;
    const bottom=y+h*(.62+rand()*.42);
    const w=DX*.25+3;
    poly(c,[xx,yy-10,xx+w,yy-10,xx+w,bottom-13,xx+w*.4,bottom,xx-2,bottom-9],
      linear(c,0,yy-2,0,Math.max(5,bottom-yy),i%3?'#344f57':'#253c4d','#1b3444','#102235'));
    line(c,[xx+1,yy+3,xx+1,bottom-9],'#4360716e',1.4);
  }
  for(const side of [-1,1]){
    const below=cell(col(p)+(side===1?1:0),row(p)+(side===-1?1:0));
    if(below>=0&&s.tiles[below]!==' ')continue;
    for(let i=1;i<11;i++){
      const xx=x+side*i*DX/11,yy=y+DY-i*DY/11;
      if(s.tiles[p]==='~'){
        c.fillStyle=linear(c,0,yy,0,h+56,'#85eada','#36b5c4a8','#36b5c400');
        c.fillRect(xx-4,yy-4,8,h+56);
      }else{
        oval(c,xx,yy,7,rand()*11+4,'#285d47');
        if(i%3===1){
          const len=rand()*65+18;
          curve(c,xx,yy,xx+6,yy+len*.5,xx-2,yy+len,'#1f574f',2.5);
          for(let j=0;j<len/7;j++)leaf(c,xx+1,yy+j*7,9,(j%2?1:-1)*2.6,j%3?'#448360':'#3c9d72');
          if(i===1)flower(c,xx,yy+len,4,'#ff9474','#ffe195');
        }
      }
    }
  }
}
const mossTones=[
  ['#70a36b','#407d5e','#285948'],['#76a98a','#407e71','#245957'],['#988061','#755963','#523956'],
  ['#ada467','#797b47','#4d5445'],['#706d8f','#584974','#423054']
];
function paintTile(c,s,p,rand){
  const {x,y}=project(p),code=s.tiles[p],stream=code==='~',thorn=code==='^';
  const [a,b,d]=mossTones[s.stage];
  const colors=stream?['#28617a','#238998','#44bfbd']:thorn?['#9b6b55','#834846','#50313e']:[a,b,d];
  diamond(c,x,y+4,1,'#162f37','#122a31',2);
  diamond(c,x,y,.996,linear(c,x-6,y-DY,15,64,...colors),'#17383a',1.8);
  diamond(c,x,y,.91,rand()>.52?'#e7ffbf08':'#00161c08',stream?'#9cf9e978':'#e8ffb83d',1);
  for(let j=0;j<42;j++){
    const u=rand()-.5,v=rand()-.5;
    const xx=x+(u-v)*DX*.91,yy=y+(u+v)*DY*.91;
    if(stream){
      if(j%3===0)oval(c,xx,yy,rand()*8+2,rand()+.5,'#b4ffff6b');
    }else{
      const dark=j%3===0;
      oval(c,xx,yy,rand()*3+.4,rand()*1.3+.35,dark?'#142c3040':'#d9f49d31');
      if(j%7===0){
        const k=rand()*4+3;
        poly(c,[xx-3,yy,xx-3,yy-k,xx,yy-2,xx+3,yy-k-2,xx+2,yy],dark?'#113b3a80':'#e4ed8d76');
      }
    }
  }
  if(stream){
    for(let i=0;i<3;i++){
      const xx=x+rand()*42-20,yy=y+rand()*18-9;
      oval(c,xx,yy+2,7,4,'#0a525b');oval(c,xx,yy,7,4,'#80c170');
      if(i===0)flower(c,xx,yy-3,5,i%2?'#ff87ae':'#ffd2db','#ffc665');
    }
  }else if(thorn){
    for(let i=0;i<9;i++){
      const u=rand()-.5,v=rand()-.5;
      const xx=x+(u-v)*33,yy=y+(u+v)*17;
      poly(c,[xx-6,yy,xx+1,yy-14-rand()*8,xx+5,yy,xx-1,yy+4],'#803242','#422635',1.4);
      poly(c,[xx-5,yy-2,xx+1,yy-17,xx+1,yy-4],'#ff7860');
    }
  }else{
    for(let j=0;j<3;j++){
      const xx=x+(j?1:-1)*(rand()*13+20),yy=y+(rand()-.6)*14;
      if(rand()<.54)flower(c,xx,yy,1.4+rand()*2.5,rand()<.4?'#fff6b3':'#c9db8a','#eda45d');
    }
  }
  if(code==='#'||code==='*')obstacle(c,x,y,rand,code==='*');
}
function obstacle(c,x,y,rand,stump){
  local(c,x,y+6,1,()=>{
    oval(c,0,7,38,15,'#10263966');
    if(stump){
      shape(c,'M-38 7 L-24 -9 L-27 -37 L-10 -42 L19 -40 L25 -34 L23 -10 L38 6 L24 5 L13 15 L-3 11 L-21 16 L-22 8Z',
        linear(c,-30,0,62,0,'#693e39','#996446','#59343a'),'#182938',2);
      for(let j=-2;j<3;j++)line(c,[j*9,-29,j*9-1,-8,j*11,6],'#482c3970',3);
      oval(c,-1,-36,26,12,'#d79d6d','#452936',2.4);
      oval(c,-1,-36,17,7,'#b97954','#f1ba80',1.5);
      oval(c,-1,-36,9,4,'#a6604a','#efb373',1.6);
      flower(c,24,-24,7,'#fd9c6d','#ffe782');
    }else{
      shape(c,'M-35 -4 L-22 -38 L1 -49 L25 -41 L36 -9 L25 6 L-4 14 L-26 8Z',
        linear(c,0,-47,7,56,'#92aba0','#4f7880','#34495a'),'#192f3d',2);
      shape(c,'M-34 -4 L-22 -37 L-9 -22 L-15 -2 L-7 11 L-24 6Z','#416574');
      shape(c,'M-8 -21 L24 -36 L35 -8 L15 -17 L-6 3Z','#679298');
      shape(c,'M-21 -36 L2 -49 L25 -40 L-10 -24Z','#9bb9a5');
      shape(c,'M-17 -36 L0 -47 L26 -40 L17 -34 L9 -35 L-11 -29Z','#658f5d');
    }
    for(let i=0;i<14;i++){
      const xx=(i%2?1:-1)*(rand()*11+22);
      leaf(c,xx,rand()*11+1,rand()*16+6,rand()*2-1,i%3?'#87b762':'#387652','#a1cb72');
    }
    for(let i=0;i<6;i++)flower(c,rand()*18-25,rand()*14,rand()*3+2,'#ffba73','#fff3b3');
  });
}
function drawBloom(c,x,y,t){
  local(c,x,y-5+Math.sin(t)*1.7,1,()=>{
    light(c,0,-2,35,'#ffda5c9c');
    oval(c,0,6,24,10,'#61432d8a','#efbc60',1.1);
    for(let i=0;i<7;i++)leaf(c,0,6,23,i*TAU/7,'#adca51','#d8ee6a');
    flower(c,0,-1,16,'#f6a531','#c06a34',7);
    flower(c,0,-5,11,'#ffde77','#fffdcf',7);
    star(c,0,-16,9,'#ffffd2');
  });
}
function renderIsland(s){
  const c=surface(1280,800,1.5);
  drawForest(c,s.stage);
  const rand=randomStream(301+s.stage*379);
  oval(c,480,558,375,148,'#081c2c66');
  for(const p of tileOrder)if(s.tiles[p]!==' ')stoneFaces(c,s,p,rand);
  for(const p of tileOrder)if(s.tiles[p]!==' ')paintTile(c,s,p,rand);
  leafyFrame(c,s.stage);
  return c.canvas;
}
