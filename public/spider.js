// Shared site-wide loader. ANANSI's single-file page already owns its spider.
if(!document.getElementById('spider')){
const canvas=document.createElement('canvas');canvas.id='spider';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:fixed;left:0;top:0;width:112px;height:112px;pointer-events:none;z-index:2147483000;contain:strict';
const button=document.createElement('button');button.id='spider-toggle';button.type='button';button.style.cssText='position:fixed;bottom:18px;right:18px;z-index:2147483001;background:#111114e8;border:1px solid #d6cbb640;color:#d6cbb6;padding:10px 13px;font:9px monospace;cursor:pointer;min-height:36px';
document.body.append(canvas,button);

/* One tiny procedural jumping spider. No WebGL, sprites or external runtime. */
(()=>{'use strict';
const canvas=document.querySelector('#spider'),toggle=document.querySelector('#spider-toggle');
if(!canvas||!toggle)return;
const ctx=canvas.getContext('2d');if(!ctx)return;
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
let enabled=!reduced.matches&&fine.matches,raf=0,last=0,w=innerWidth,h=innerHeight,dpr=1;
let saved={};try{saved=JSON.parse(sessionStorage.getItem('anansi-spider')||'{}');}catch{}
if(typeof saved.enabled==='boolean'&&!reduced.matches&&fine.matches)enabled=saved.enabled;
let x=Number.isFinite(saved.x)?saved.x:w*.77,y=Number.isFinite(saved.y)?saved.y:Math.min(h*.65,480),angle=Number.isFinite(saved.angle)?saved.angle:-1.8,state='idle',clock=0,elapsed=0,vx=0,vy=0,jump=0,group=0,snap=0,cooldown=0;
const pointer={x:w*.55,y:h*.45,active:false,time:0},attack={x:0,y:0,sx:0,sy:0},escape={x:0,y:0};
const feet=Array.from({length:8},(_,i)=>({side:i<4?-1:1,row:i%4,x:0,y:0,fromX:0,fromY:0,toX:0,toY:0,progress:1,lift:0,group:(i%4+(i<4?0:1))%2}));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function world(lx,ly){return{x:x+Math.cos(angle)*lx-Math.sin(angle)*ly,y:y+Math.sin(angle)*lx+Math.cos(angle)*ly};}
function target(leg){const forward=[16,7,-3,-14][leg.row],spread=[19,25,25,21][leg.row]*(state==='crouch'?.7:1);return world(forward,leg.side*spread);}
function plant(){feet.forEach(leg=>{const t=target(leg);Object.assign(leg,{x:t.x,y:t.y,progress:1,lift:0});});}
function change(next){
 if(state==='pounce'){jump=0;plant()}
 if(next==='wrap'){attack.start=angle;pointer.caught=true}
 canvas.setAttribute?.('data-phase',next);state=next;clock=0;}
function flee(){let dx=x-pointer.x,dy=y-pointer.y,len=Math.hypot(dx,dy)||1;escape.x=clamp(x+dx/len*150,42,w-42);escape.y=clamp(y+dy/len*150,42,h-42);change('flee');cooldown=1.8;}
function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,2);canvas.width=112*dpr;canvas.height=112*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);x=clamp(x,35,w-35);y=clamp(y,35,h-35);plant();}
function update(dt){elapsed+=dt;clock+=dt;cooldown=Math.max(0,cooldown-dt);const dx=pointer.x-x,dy=pointer.y-y,distance=Math.hypot(dx,dy);let tx=pointer.x,ty=pointer.y,speed=0;
if(!pointer.active&&state!=='flee') {if(state!=='idle')change('idle');}
if(state==='idle'){if(pointer.active&&!pointer.caught){snap-=dt;if(snap<=0){angle+=clamp(wrap(Math.atan2(dy,dx)-angle),-.65,.65);snap=.3+Math.random()*.55;}if(distance>75&&clock>.8&&cooldown===0)change('stalk');else if(distance<=75&&cooldown===0&&clock>.7)change('crouch');}}
else if(state==='stalk'){speed=Math.min(186,36+distance*.21)*(.82+.18*Math.sin(elapsed*13));if(distance<72&&cooldown===0)change('crouch');}
else if(state==='crouch'){if(distance>105){change('stalk');return}if(clock>.33){attack.sx=x;attack.sy=y;attack.x=pointer.x;attack.y=pointer.y;angle=Math.atan2(attack.y-y,attack.x-x);change('pounce');}}
else if(state==='pounce'){const t=clamp(clock/.19,0,1),ease=1-(1-t)**2;x=attack.sx+(attack.x-attack.sx)*ease;y=attack.sy+(attack.y-attack.sy)*ease;jump=Math.sin(t*Math.PI)*8;if(t>=1)change(Math.hypot(pointer.x-attack.x,pointer.y-attack.y)<19?'wrap':'stalk')}
else if(state==='wrap'){
 const t=clock/2.35,turn=attack.start+Math.min(1,t)*Math.PI*2.35;
 const radius=18*Math.min(1,clock*5);
 x=attack.x+radius*Math.cos(turn);y=attack.y+radius*Math.sin(turn);
 angle=turn+Math.PI*.33;
 if(t>=1||Math.hypot(pointer.x-attack.x,pointer.y-attack.y)>34){
  escape.x=clamp(x+Math.cos(turn)*88,35,w-35);escape.y=clamp(y+Math.sin(turn)*88,35,h-35);
  change('retreat');cooldown=3.8;
 }
}
else if(state==='retreat'||state==='flee'){tx=escape.x;ty=escape.y;speed=state==='flee'?240:100;if(Math.hypot(tx-x,ty-y)<8||clock>1.1)change('idle');}
if(speed){const heading=Math.atan2(ty-y,tx-x);angle+=wrap(heading-angle)*Math.min(1,dt*9);vx=Math.cos(heading)*speed;vy=Math.sin(heading)*speed;x+=vx*dt;y+=vy*dt;}else{vx=0;vy=0;}
x=clamp(x,5,w-5);y=clamp(y,5,h-5);
if(state==='pounce'){plant();return}
// Feet are world-space anchors; alternate tetrapod groups lift together.
if(!feet.some(leg=>leg.progress<1)) {const stretched=feet.some(leg=>{const t=target(leg);return Math.hypot(t.x-leg.x,t.y-leg.y)>9;});if(stretched){group=1-group;feet.filter(leg=>leg.group===group).forEach(leg=>{const t=target(leg);Object.assign(leg,{fromX:leg.x,fromY:leg.y,toX:t.x+vx*.10,toY:t.y+vy*.10,progress:0});});}}
feet.forEach(leg=>{if(leg.progress<1){leg.progress=Math.min(1,leg.progress+dt/(state==='flee'?.065:.13));const t=leg.progress,e=t*t*(3-2*t);leg.x=leg.fromX+(leg.toX-leg.fromX)*e;leg.y=leg.fromY+(leg.toY-leg.fromY)*e;leg.lift=Math.sin(t*Math.PI)*4;}else leg.lift=0;});
}
function segment(ax,ay,bx,by,width,color){ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.lineCap='round';ctx.stroke();}
function ellipse(ex,ey,rx,ry,fill){ctx.beginPath();ctx.ellipse(ex,ey,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();}
// Silk is anchored to the landing point. A moving pointer breaks free.
function weave(){
 const t=clock/2.35;
 ctx.save();ctx.translate(attack.x-x,attack.y-y);
 ctx.globalAlpha=Math.min(1,clock*6,(1-t)*6);
 const point=(i,r)=>{
  const a=attack.start+i*Math.PI/5;
  return [Math.cos(a)*r,Math.sin(a)*r*.9];
 };
 for(let i=0;i<10;i++){
  const end=point(i,(29+3*Math.sin(i*7))*clamp(clock*6-i*.14,0,1));
  segment(0,0,...end,.63,'#fff3d4b8');
 }
 let last=point(0,3);
 for(let i=1;i<=Math.min(55,Math.floor(t*74));i++){
  const r=3+i*.39,end=point(i,r),mid=point(i-.5,r*.73);
  ctx.beginPath();ctx.moveTo(...last);ctx.quadraticCurveTo(...mid,...end);
  ctx.strokeStyle=i%3?'#ffefd2d0':'#fffdf9';ctx.lineWidth=.65;ctx.stroke();
  if(i%4===0)ellipse(...end,.82,.82,'#fff9e6');
  last=end;
 }
 segment(...last,x-attack.x-13*Math.cos(angle),y-attack.y-13*Math.sin(angle),.8,'#fff6db');
 ctx.restore();
}
function draw(){ctx.clearRect(0,0,112,112);canvas.style.transform=`translate3d(${(x-56).toFixed(2)}px,${(y-56).toFixed(2)}px,0)`;ctx.save();ctx.translate(56,56);if(state==="wrap")weave();ctx.rotate(angle);const crouch=state==='crouch'?1-Math.min(clock/.4,1)*.08:1;ctx.scale(crouch,crouch);
// Contact shadow grows and separates during the jump.
ctx.save();ctx.translate(2+jump*.25,3+jump*.6);ctx.filter='blur(2px)';ellipse(-3,0,17+jump*.3,12+jump*.2,'rgba(0,0,0,.7)');ctx.restore();ctx.scale(1+jump*.024,1+jump*.024);
const lx=-Math.cos(angle)-.55*Math.sin(angle),ly=Math.sin(angle)-.55*Math.cos(angle);
function shell(u,v,w,h,tones){
 const g=ctx.createRadialGradient(u+w*lx*.34,v+h*ly*.36,.2,u,v,w);
 tones.forEach((tone,i)=>g.addColorStop(i/(tones.length-1),tone));
 ellipse(u,v,w,h,g);
}
feet.forEach(leg=>{const hip={x:[7,3,-2,-6][leg.row],y:leg.side*5};const dx=leg.x-x,dy=leg.y-y;let fx=Math.cos(angle)*dx+Math.sin(angle)*dy,fy=-Math.sin(angle)*dx+Math.cos(angle)*dy;fy-=leg.side*leg.lift*.8;
// Analytic two-bone IK; the knee is the intersection of two reach circles.
const a=14,b=16,ux=fx-hip.x,uy=fy-hip.y,d=clamp(Math.hypot(ux,uy),.01,a+b-.01),dir=Math.atan2(uy,ux),offset=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));const bend=dir+leg.side*(leg.row<2?-1:1)*offset;const kx=hip.x+Math.cos(bend)*a,ky=hip.y+Math.sin(bend)*a;
// Broad femora, narrow tarsi and short reflective bands at the joints.
const thick=leg.row===0?3.9:leg.row===3?3.2:2.7;
const ankleX=kx+(fx-kx)*.74,ankleY=ky+(fy-ky)*.74;
function bone(ax,ay,bx,by,width){
 segment(ax+1,ay+2,bx+1,by+2,width+1,'#0006');
 segment(ax,ay,bx,by,width,'#211d19');
 segment(ax+lx*.36,ay+ly*.36,bx+lx*.36,by+ly*.36,width*.68,'#716052');
 segment(ax+lx*.74,ay+ly*.74,bx+lx*.74,by+ly*.74,.48,'#eedfc4');
 for(const f of [.18,.77]){
  const u=ax+(bx-ax)*f,v=ay+(by-ay)*f;
  segment(u,v,u+(bx-ax)*.1,v+(by-ay)*.1,width*.89,'#cab694');
 }
 for(let j=1;j<7;j++){
  const t=j/7,u=ax+(bx-ax)*t,v=ay+(by-ay)*t;
  segment(u,v,u+(bx-ax)*.13-lx,v+leg.side*(1.3+j%3*.45),.34,'#eadac297');
 }
}
bone(hip.x,hip.y,kx,ky,thick);
bone(kx,ky,ankleX,ankleY,thick*.66);
segment(ankleX,ankleY,fx,fy,1.24,'#ae9980');
ellipse(fx,fy,.85,.7,'#433c35');
shell(kx,ky,1.65,1.52,['#dac8a3','#796551','#28221f']);
});
ctx.save();
ctx.rotate(.032*Math.sin(elapsed*3));
ctx.scale(1,1+.023*Math.sin(elapsed*4));
shell(-8,0,9.7,7.35,['#927866','#655246','#443830','#1b1918','#08090b']);
for(const side of [-1,1]){
 for(let j=0;j<4;j++){
  const u=-14+j*3.1,v=side*(2.5+j*.66);
  segment(u,v,u+1.6,v-side*1.35,1.45,j===2?'#f3e5c7':'#bdab91');
 }
}
ellipse(-7,0,2.4,1.65,'#efdfbf');
function fur(cx,w,h,count){
 for(let i=1;i<=count;i++){
  const a=i*2.399963,r=Math.sqrt(i/count),u=Math.cos(a)*r,v=Math.sin(a)*r;
  const light=u*lx+v*ly;
  segment(cx+w*u,h*v,cx+w*u-1.1+u*.75,h*v+v*1.65,.43,
   i%4===0?'#100e0ab0':light>.42?'#fff3d4b8':'#d6b99b52');
 }
}
fur(-8,9.5,7.1,170);ctx.restore();
shell(4,0,8.9,8.1,['#857261','#4a413a','#232322','#100f10','#050505']);
fur(4,8.65,7.85,130);
for(const side of [-1,1]){
 segment(3,side*6.6,8,side*5.7,1.4,'#e2d4b9');
 shell(12,side*1.5,2.65,1.5,['#90b7a3','#335451','#141820']);
 const twitch=Math.sin(elapsed*17+side)*(.25+.75*Math.pow(Math.sin(elapsed*2),8));
 segment(10,side*4,15+twitch,side*5,2,'#766655');
 shell(15+twitch,side*5,2.35,1.55,['#fff3d4','#c4b397','#473e33']);
 for(const [u,v,r] of [[10.5,2.35,2.24],[8.65,5.25,1.27],[5.3,6.6,.64],[2,6.3,.86]]){
  ellipse(u,v*side,r+.36,r+.36,'#b3a68e');
  shell(u,v*side,r,r,['#657786','#10131a','#010203','#15191c']);
  ellipse(u+lx*r*.39,v*side+ly*r*.39,r*.23,r*.23,'#fffdf7');
 }
}
ctx.restore();}
function frame(time){if(!enabled||document.hidden){raf=0;return;}if(time-last<(state==='idle'&&!pointer.active?65:15)){raf=requestAnimationFrame(frame);return}const dt=Math.min((time-last)/1000||.016,.04);last=time;update(dt);draw();raf=requestAnimationFrame(frame);}
function sync(){toggle.setAttribute('aria-pressed',String(enabled));toggle.textContent='SPIDER / '+(enabled?'ON':'OFF');canvas.hidden=!enabled;if(!enabled){cancelAnimationFrame(raf);raf=0;}else if(!document.hidden&&!raf){last=performance.now();raf=requestAnimationFrame(frame);}}
addEventListener('pointermove',event=>{if(event.pointerType!=='mouse')return;const now=performance.now(),dt=Math.max(16,now-pointer.time),speed=Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)/dt*1000;if(Math.hypot(event.clientX-attack.x,event.clientY-attack.y)>34)pointer.caught=false;pointer.x=event.clientX;pointer.y=event.clientY;pointer.active=true;pointer.time=now;if(speed>1600&&Math.hypot(pointer.x-x,pointer.y-y)<130&&state!=='flee')flee();},{passive:true});
addEventListener('pointerdown',event=>{if(Math.hypot(event.clientX-x,event.clientY-y)<36)flee();},{passive:true});document.documentElement.addEventListener('pointerleave',()=>{pointer.active=false;});
function remember(){try{sessionStorage.setItem('anansi-spider',JSON.stringify({x,y,angle,enabled}));}catch{}}
addEventListener('pagehide',remember);addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',()=>{enabled=!reduced.matches&&fine.matches;sync();});toggle.addEventListener('click',()=>{enabled=!enabled;remember();sync();});resize();sync();
})();


}
