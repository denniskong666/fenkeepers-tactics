'use strict';
// Small drawing primitives shared by the stage, the field guide and the portraits.
const TAU=Math.PI*2;
function randomStream(seed){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
function surface(w,h,scale=1){
  const el=document.createElement('canvas');
  el.width=Math.round(w*scale);el.height=Math.round(h*scale);
  const ctx=el.getContext('2d');
  ctx.scale(scale,scale);
  return ctx;
}
function local(c,x,y,scale,draw,rot=0){
  c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);
  draw();c.restore();
}
function linear(c,x,y,w,h,...colors){
  const g=c.createLinearGradient(x,y,x+w,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
}
function light(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function finishPath(c,fill,edge,width=1,p){
  if(fill){c.fillStyle=fill;p?c.fill(p):c.fill()}
  if(edge){
    c.lineJoin='round';c.lineCap='round';c.lineWidth=width;c.strokeStyle=edge;
    p?c.stroke(p):c.stroke();
  }
}
const paths=new Map();
function shape(c,d,fill,edge,width){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  finishPath(c,fill,edge,width,paths.get(d));
}
function oval(c,x,y,rx,ry,fill,edge,width=1,angle=0){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);finishPath(c,fill,edge,width);
}
function poly(c,pts,fill,edge,width=1,open=false){
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  if(!open)c.closePath();
  finishPath(c,fill,edge,width);
}
function line(c,pts,stroke,width=1){poly(c,pts,null,stroke,width,true)}
function curve(c,x,y,cx,cy,endX,endY,color,width=1){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,endX,endY);finishPath(c,null,color,width);
}
function star(c,x,y,r,fill){
  poly(c,[x,y-r,x+r*.2,y-r*.18,x+r*.72,y,x+r*.17,y+r*.16,x,y+r,x-r*.17,y+r*.16,x-r*.72,y,x-r*.19,y-r*.16],fill);
}
function leaf(c,x,y,r,a,fill,vein){
  c.save();c.translate(x,y);c.rotate(a);
  c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-r*.48,-r*.35,0,-r);
  c.quadraticCurveTo(r*.48,-r*.5,0,0);c.fillStyle=fill;c.fill();
  if(vein)line(c,[0,0,0,-r*.72],vein,r*.045);
  c.restore();
}
function flower(c,x,y,r,color,center,petals=5){
  for(let i=0;i<petals;i++){
    const a=i*TAU/petals;
    oval(c,x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.48,r*.58,r*.32,color,null,0,a);
  }
  oval(c,x,y,r*.29,r*.24,center);
}
function lettering(c,text,x,y,font,color,align='center',stroke=null,w=3){
  c.font=font;c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.strokeText(text,x,y)}
  c.fillStyle=color;c.fillText(text,x,y);
}
