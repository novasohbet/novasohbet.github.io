'use strict';
const Art=(()=>{
const {rooms,edges,tasks,area,ventAt,vents,bad,team,crew,clamp,route,dist}=KN
const world=document.querySelector('#world');let c=world.getContext('2d',{alpha:false})
const imgs=['art0.jpg','art1.jpg','art2.jpg','art3.jpg','art4.jpg'].map(src=>{let i=new Image();i.src=src;return i})
let W,H,dpr,scale=1,camera={x:0,y:0},t=0,poses={},sparks=[]
// Hareketi azalt tercihi: darbe anındaki kamera sarsıntısı kapanır
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const orange='#ffb132',cyan='#66f2df',red='#ff5a69',ink='#051424'
function resize(){
 dpr=Math.min(devicePixelRatio,2);W=innerWidth;H=innerHeight;world.width=W*dpr;world.height=H*dpr
 c.setTransform(dpr,0,0,dpr,0,0)
}
resize();addEventListener('resize',resize)
function box(g,x,y,w,h,r,col,stroke,width=1){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill()
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function dot(g,x,y,w,h,col,stroke,width=1){
 g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fillStyle=col;g.fill()
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function shape(g,d,f,s='',w=2){
 const path=new Path2D(d)
 if(f){g.fillStyle=f;g.fill(path)}
 if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(path)}
}
function label(g,x,y,str,col='#fff',size=13){
 g.textAlign='center';g.textBaseline='middle';g.font='800 '+size+'px Text,Arial';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#030e19e6';g.strokeText(str,x,y);g.fillStyle=col;g.fillText(str,x,y)
}
function glow(x,y,r,col){
 const a=c.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)
}
const blinkEye=(t,i)=>(t+.72*i)%3.7<.11
function cat(g,x,y,p,k=1,run=0,time=t,gesture=false){
 const id=KN.colors.indexOf(p.color)
 const fur=[null,'#fbf2df','#f2803f','#a5abbc','#7dd965','#fff9ec','#b07343','#a3664c','#ffa431','#936245','#814538','#d8bc8e'][id]||'#080e1a'
 const col=p.color,dk='#080e1a',shine='#fff3c8',v=run?Math.sin(run):0,bounce=run?Math.abs(v)*4:Math.sin(time*2.7+p.id)*1.25
 g.save();g.translate(x,y);g.scale(p.flip?-k:k,k);g.lineCap='round';g.lineJoin='round'
 if(p.ghost||p.hidden)g.globalAlpha*=.53
 if(!p.fallen)dot(g,0,0,30,7,'#0108177a')
 g.save();g.translate(-16,-16);g.rotate(-.16+Math.sin(time*4)*.26)
 if(id===1)dot(g,-9,-2,9,9,fur,dk,2)
 else if(id===2||id===3||id===8){shape(g,'M0 0Q-28 11 -33 -28Q-20 -17 -14 -18Q-2 -15 0 0Z',fur,dk,3)
 shape(g,'M-30 -23l12 6 -6 6Z',id===2?shine:dk);if(id!==2)shape(g,'M-19 -5L-13 -16M-11 -3L-6 -11',null,dk,4)}
 else if(![4,5,7,10].includes(id)){
 shape(g,'M0 0Q-26 8 -24 -15Q-22 -24 -30 -25',null,fur,10)
 shape(g,'M-27 -24L-30 -25',null,col,7)}g.restore()
 for(const s of [-1,1]){
  g.save();g.translate(10*s+v*7*s,-7-Math.max(0,v*s)*8);g.rotate(v*s*.3)
  box(g,-7,-13,15,20,5,dk);box(g,-6,-2,16,7,3,'#213044',dk,2);g.restore()
 }
 g.translate(0,-bounce);g.rotate(v*.04)
 shape(g,'M-16 -40Q-22 -27 -22 -12Q-2 -6 22 -12Q22 -30 16 -40Z',col,dk,3)
 shape(g,'M-17 -36L-22 -13L-6 -11L-11 -37','#1a13244a')
 shape(g,'M-19 -19Q0 -15 20 -19',null,shine,3)
 shape(g,'M2 -33V-11',null,dk,1.3)
 for(const s of [-1,1]){
  if(s===1&&p.armed)continue
  g.save();g.translate(18*s,-32);g.rotate(s*(-.26+v*.63)+(gesture&&s===1?-2.25:0))
  dot(g,0,14,7,8,dk);box(g,-7,-5,14,18,6,col,dk,2);box(g,-6,6,12,4,1,shine);g.restore()
 }
 g.save();g.translate(-8,-34);g.rotate(.15+Math.sin(time*6)*.18)
 shape(g,'M0 0L-26 -5L-20 1L-29 5L-4 9Z','#198080',dk,2);g.restore()
 dot(g,0,-36,23,7,'#207e81',dk,2)
 g.translate(1,-53);g.rotate(-v*.055)
 shape(g,'M-30 9 Q-33 -23 0 -26 Q29 -25 31 9 Q18 21 0 20 Q-18 20 -30 9Z',col,dk,3)
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  if(id===1){
   g.translate(14,-16);g.rotate(.26+.13*v*s);dot(g,0,-12,7,18,fur,dk,2);dot(g,0,-14,3,11,'#fcafaf')
  }else if([5,8,9,10].includes(id)){
   dot(g,22,-17,id===9?7:10,id===9?7:10,id===5?dk:fur,dk,2);dot(g,22,-17,4,4,'#603640')
  }else if(id===6){
   shape(g,'M12 -18Q30 -29 34 -3Q37 21 24 11L17 -5Z','#58372b',dk,2)
  }else if(id===4){
   dot(g,17,-17,12,12,fur,dk,2);dot(g,17,-17,8,8,shine);dot(g,18,-17,4,blinkEye(time,p.id)?1:5,dk)
  }else{
   shape(g,'M7 -14Q12 -23 22 -29Q26 -24 25 -6Z',fur,dk,2)
   shape(g,'M14 -15L21 -24L22 -11Z',id===0?'#733d49':'#633837')
   if(id===11)shape(g,'M21 -26L24 -36L15 -26Z',dk)
  }
  g.restore()
 }
 dot(g,2,2,25,16,fur,dk,2)
 if(id===4){dot(g,2,9,19,7,'#d3ed8b');shape(g,'M-12 4Q4 14 18 4',null,dk,2)}
 if([2,3,6,8,9,10,11].includes(id))dot(g,4,10,id===2||id===8?18:12,7,'#ffdfb1')
 if(id===8||id===11)for(let k=-1;k<=1;k++)shape(g,'M'+(k*6)+' -12l2 9l4 -8Z',dk)
 shape(g,'M-26 -4 Q-12 -20 11 -15 Q20 -14 28 -4 Q-1 -13 -26 -4',col,dk,1.6)
 const blink=p.fallen||blinkEye(time,p.id)
 for(const s of [-1,1]){
  const x=4+s*11
  if(id===5||id===3)dot(g,x,2,id===5?8:11,id===5?9:7,dk)
  if(id===7){dot(g,x,2,11,11,'#ffcc6d',dk,1.8);dot(g,x,2,7,8,shine)}
  if(id!==4){
   dot(g,x,2,4.6,blink?1:6.7,[0,3,5].includes(id)?shine:dk)
   if(!blink&&![0,3,5].includes(id))dot(g,x+1,0,1.7,2,'white')
  }
  if([0,8,11,9,2].includes(id))shape(g,'M'+(4+19*s)+' 5l'+8*s+' -1m'+(-8*s)+' 4l'+7*s+' 1',null,'#f9dfb1',1)
  if(id===8)shape(g,'M'+(4+19*s)+' 5l'+5*s+' -6l'+(-10*s)+' 3Z',dk)
 }
 if(id===7)shape(g,'M-1 6L4 14L9 6Z','#ff9e13',dk,1)
 else if(id!==4)dot(g,4,8,id===6?5:3,2,[0,1].includes(id)?'#f58486':dk)
 if(p.fallen){
  for(const s of [-1,1]){
   const x=id===4?17*s:4+s*11,y=id===4?-17:2
   g.save();g.translate(x,y)
   for(const [color,width] of [[dk,4],['#fff2dc',1.9]])shape(g,'M-3 -3L3 3M-3 3L3 -3',null,color,width)
   g.restore()
  }
 }
 if(!p.fallen) {dot(g,3,-15,7,7,'#ce8834',dk,2);dot(g,4,-16,4.4,4.6,'#fffaaf')}
 g.restore()
}
function badge(el,id,color){
 const g=el.getContext('2d');el.width=el.height=200;cat(g,100,183,{id,color},1.76,0,2.1,true)
}
function cover(){
 c.fillStyle='#061522';c.fillRect(0,0,W,H)
 const m=imgs[0],portrait=W/H<1
 if(m.naturalWidth){
  const h=portrait?Math.max(W/1.6,H*.75):Math.max(W/1.777,H),w=h*1.777
  c.drawImage(m,(W-w)*(portrait?.99:.78),portrait?0:(H-h)/2,w,h)
 }
 let grad=portrait?c.createLinearGradient(0,H*.24,0,H*.9):c.createLinearGradient(0,0,W*.58,0)
 grad.addColorStop(0,portrait?'#02132500':'#020b17b3');grad.addColorStop(.58,portrait?'#041425ab':'#020d1b6b');grad.addColorStop(1,portrait?'#061522':'#05162400')
 c.fillStyle=grad;c.fillRect(0,0,W,H)
 for(let i=0;i<115;i++){
  const y=(i*679+t*(265+i%9*17))%(H+55),x=((i*793-y*.38)%W+W)%W
  c.fillStyle='#a5eaff26';c.save();c.translate(x,y);c.rotate(.36);c.fillRect(0,0,1,12+i%20);c.restore()
 }
 if(!portrait)for(let i=0;i<45;i++){
  let a=(t*.42+i*.165)%1
  dot(c,W*.61+a*W*.27*Math.sin(i)+17*Math.sin(a*7+i),H*(.27-a*.38),1+i%2,1.7,'rgba(255,157,48,'+(1-a)+')')
 }
}
// Draw each path from room to room in one pass. The floor covers every
// internal joint, so short bends never leave seams or stacked cover plates.
const runs=KN.passages.map(nodes=>{
 const path=new Path2D()
 path.moveTo(nodes[0].x,nodes[0].y)
 for(const n of nodes.slice(1))path.lineTo(n.x,n.y)
 const xs=nodes.map(n=>n.x),ys=nodes.map(n=>n.y),lo=Math.min(...xs),top=Math.min(...ys)
 const w=Math.max(...xs)-lo,h=Math.max(...ys)-top
 return {path,x:lo+w/2,y:top+h/2,w:w+194,h:h+194}
})
let metal
function floorTexture(){
 const el=document.createElement('canvas');el.width=el.height=144
 const g=el.getContext('2d')
 for(let x=0;x<144;x+=72)for(let y=0;y<144;y+=72){
  const grad=g.createLinearGradient(x,y,x+72,y+72)
  grad.addColorStop(0,'#2a4457');grad.addColorStop(.52,'#233c50');grad.addColorStop(1,'#1a3043')
  g.fillStyle=grad;g.fillRect(x,y,72,72)
  g.fillStyle='#132738';g.fillRect(x,y,72,1.3);g.fillRect(x,y,1.3,72)
  g.fillStyle='#7393a73b';g.fillRect(x,y+1.6,72,1);g.fillRect(x+1.6,y,1,72)
  for(const a of [6,66])for(const b of [6,66])dot(g,x+a,y+b,1.4,1.4,'#0d2130')
 }
 for(let i=0;i<1950;i++){g.fillStyle=i%2?'#01182626':'#c3e8ff0e';g.fillRect(Math.random()*144,Math.random()*144,Math.random()*3,1)}
 return c.createPattern(el,'repeat')
}
function decks(visible){
 if(!metal)metal=floorTexture()
 c.save()
 c.lineJoin='round';c.lineCap='butt'
 const list=runs.filter(visible)
 for(const [w,col] of [[177,'#030d17'],[169,'#354f5d'],[165,'#0d1d2b'],[158,'#774c32'],[155,'#e1a052'],[152,'#442e25'],[148,'#091625'],[141,'#668190'],[137,'#182c3a'],[129,metal],[113,'#102a4030']]){
  c.lineWidth=w;c.strokeStyle=col
  for(const r of list)c.stroke(r.path)
 }
 c.setLineDash([22,17]);c.lineWidth=118;c.strokeStyle='#e7a64092'
 for(const r of list)c.stroke(r.path)
 c.setLineDash([]);c.lineWidth=111;c.strokeStyle=metal
 for(const r of list)c.stroke(r.path)
 c.restore()
 for(const e of edges){
  const len=e.horizontal?e.w:e.h
  if(len<375||!visible(e))continue
  const side=e.a<rooms.length?1:-1
  c.save();c.translate(e.x,e.y);if(!e.horizontal)c.rotate(Math.PI/2)
  const x=side*(len/2-110)
  for(const s of [-1,1]){
   box(c,x-20,74*s-6,40,12,4,ink,'#648094')
   box(c,x-15,74*s-2,30,4,2,'#bafff7')
   glow(x,74*s,55,'#44e3fc55')
  }
  c.restore()
 }
}
function devices(s,visible){
 for(const j of KN.cams){
  const x=j.x-53,y=j.y-39,col=s.watching?red:cyan
  box(c,x-12,y-23,24,44,5,'#abc3c9',ink,3)
  dot(c,x,y,13,13,'#445868',ink,3);dot(c,x,y,8,8,ink);dot(c,x+2,y,4,4,col)
  glow(x,y,36,col+'8a');label(c,j.x,j.y+41,'KAM 0'+(KN.cams.indexOf(j)+1),col,11)
 }
 for(const j of KN.relays){
  const x=j.x+36,y=j.y-32
  box(c,x-25,y-24,50,48,7,'#405661',ink,4)
  box(c,x-21,y-20,42,38,4,'#14283c',ink,2)
  for(let i=-1;i<=1;i++)box(c,x+i*11-3,y-10,6,18,3,s.dark?orange:cyan)
  glow(x,y,45,(s.dark?orange:cyan)+'50')
  label(c,j.x,j.y+38,'RÖLE · E',s.dark?orange:cyan,12)
 }
}
function room(r,s){
 let {x,y,w,h,id}=r
 box(c,x-w/2-5,y-h/2-5,w+10,h+10,22,'#061323','#102c3c',5)
 const im=imgs[1+Math.floor(id/6)]
 if(id===15&&imgs[4].naturalWidth)c.drawImage(imgs[4],x-w/2,y-h/2,w,h)
 else if(im.naturalWidth)c.drawImage(im,id%3*512,Math.floor(id%6/3)*512,512,512,x-w/2,y-h/2,w,h)
 for(const other of r.doors){
  const a=Math.atan2(other.y-y,other.x-x)
  c.save();c.translate(x+Math.cos(a)*w/2,y+Math.sin(a)*h/2);c.rotate(a)
  box(c,-16,-61,32,122,2,'#273b48','#05111d',3)
  for(let n=-11;n<=11;n+=7)box(c,n,-60,3,120,1,'#162a38')
  for(let s of [-1,1]){box(c,-15,s*61-4,33,8,3,'#103142',ink,2);box(c,-9,s*61-2,18,4,1,cyan)}
  c.restore()
 }
 if(vents.includes(id)){
  grate(ventAt(id),s)
 }
}
function panel(r,s){
 const {id,x,y}=r,m=s.me,danger=s.sabotage?.id===id
 let active=m.todo.includes(id)||m.role===11&&!m.todo.length&&id===13
 const color=danger||id===0?red:active?orange:cyan
 if(id===15){
  for(let k=0;k<4;k++){
   let sx=x+(-1.5+k)*81,sy=y-210
   glow(sx,sy,70,'#08e9f430')
   box(c,sx-33,sy-19+(t*20+k*9)%39,66,2,1,'#affaff42')
   dot(c,sx+29,sy+22,2.1,2.1,s.watching?red:cyan)
  }
  if(dist(s.players.find(p=>p.id===s.me.id),r)>80){
   dot(c,x,y,32,28,'#00cccc0d','#5ddacc66',1.8)
   label(c,x,y+48,'E  ·  GÖZETİM',cyan,13)
  }
  return
 }
 if(id===0){
  c.save();c.translate(x,y)
  dot(c,0,10,109,66,'#030f19b0')
  for(const [dy,w,col] of [[8,94,'#08101d'],[3,94,'#a56535'],[-3,94,'#e7ab61'],[-5,88,'#102d40'],[-5,78,'#194960']])dot(c,0,dy,w,w*.57,col,ink,2)
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   dot(c,82*Math.cos(a),46*Math.sin(a)-5,2,2,i%2?cyan:orange)
  }
  for(const k of [1,2,3])dot(c,0,-5,24*k,13*k,'transparent','#74d7ce88')
  c.save();c.scale(1,.55);c.rotate(t);shape(c,'M0 0L70 0',null,cyan,2);c.restore()
  glow(0,-12,56,'#ff524680')
  dot(c,0,-7,31,20,ink,'#e9b470',3);dot(c,0,-14,24,15,'#a02037');dot(c,0,-21,23,14,'#ff4353')
  dot(c,-6,-26,11,4,'#ffa28f');label(c,0,30,'KONSEY','#bbeae4',11)
  c.restore();return
 }
 const a=1
 c.save();c.translate(x,y);c.scale(a,a)
 if(active||danger||!id)glow(0,0,90,color+'55')
 dot(c,0,6,35,23,'#020a16a1')
 box(c,-26,-20,52,36,8,'#243444','#08131e',3)
 box(c,-26,-24,52,31,7,'#546879','#08131e',3)
 if(id===0){dot(c,0,-8,20,11,ink);dot(c,0,-9,16,9,'#a32a38');dot(c,0,-14,16,9,'#ff5257');dot(c,-4,-16,7,3,'#ff9b88')}
 else{
  box(c,-19,-19,38,19,3,'#041728');box(c,-14,-15,17,3,1,color);box(c,-14,-9,26,3,1,color)
  dot(c,15,-14,2,2,color)
 }
 if(active||danger){
  const y=-52+Math.sin(t*4)*4
  dot(c,0,y,15,15,color,ink,3);label(c,0,y,'!', '#fff',18)
 }
 c.restore()
}
const unit=x=>clamp(x,0,1)
const ease=x=>{x=unit(x);return x*x*(3-2*x)}
const lerp=(a,b,k)=>a+(b-a)*k
function grate(v,s){
 const f=s.effects.find(o=>(o.type==='surface'||o.type==='dive')&&dist(o,v)<3)
 const age=f?(f.type==='surface'?.56:.62)-f.ttl:0
 const opening=f?ease(age/.14)*ease(f.ttl/.16):0
 const watches=s.me.duct&&dist(v,ventAt(vents[s.me.duct.n]))<3&&!f
 c.save();c.translate(v.x,v.y)
 if(watches)glow(0,0,82,'#32ebe744')
 dot(c,0,3,40,25,'#051324','#030d1a',4)
 dot(c,0,0,38,24,'#1d3345',watches?cyan:'#7794a1',2)
 dot(c,0,0,32,19,'#010811')
 if(f){
  const u=unit((age-.08)/.38),out=f.type==='surface',q=out?1-u:u
  const dx=out?0:(f.origin.x-v.x)*(1-ease(u*2.7)),dy=out?0:(f.origin.y-v.y)*(1-ease(u*2.7))
  const jump=-31*Math.sin(Math.PI*q)
  c.save()
  c.beginPath();c.rect(-180,-225,360,240+Math.max(0,dy));c.clip()
  c.translate(dx,dy+jump+98*q*q)
  c.rotate((out?-.18:.2)*Math.sin(q*Math.PI))
  cat(c,0,0,{color:f.coat,id:f.actor,flip:f.flip},.94-.36*q,age*16,t,true)
  c.restore()
 }
 c.save();c.translate(0,-19)
 c.scale(1,1-opening*1.35)
 if(Math.abs(1-opening*1.35)>.015){
  dot(c,0,19,32,19,'#0b1823bb','#577282',2)
  for(let i=-2;i<=2;i++){let w=30-i*i*2.25;box(c,-w,17+i*6,w*2,3.8,2,'#536c7d',ink,.8)}
 }
 c.restore()
 for(const a of [-1,1]){box(c,a*34-3,-3,6,6,2,'#de993d');box(c,a*11-6,-23,12,6,2,'#b67a44',ink)}
 if(watches){
  const dx=Math.cos(t*1.7)*3
  for(const a of [-1,1])dot(c,dx+a*7,-.5,2.4,2.7,'#fff2af')
  if(s.me.role!==12){
   for(const a of [-1,1]){
    c.save();c.translate(a*(61+3*Math.sin(t*4)),0);c.scale(a,1)
    shape(c,'M-6 -9L4 0L-6 9',null,cyan,3);c.restore()
   }
   label(c,0,46,W<650?'‹   Dokun ve geç   ›':'A    ‹    Menfez    ›    D',cyan,13)
  }
 }
 c.restore()
}
function remains(b,s,near=false){
 const age=s.time-b.at,side=b.side
 if(age<.48)return
 const bloom=.12+.88*ease((age-.48)/1.44)
 c.save();c.translate(b.x,b.y);c.scale(side,1)
 c.save();c.translate(16,0);c.scale(bloom,bloom)
 const pool='M-53 4C-51 -6 -37 -6 -35 -14Q-39 -25 -19 -23C-7 -20 2 -35 15 -29C26 -21 44 -30 47 -16Q64 -12 61 -2Q76 10 54 14C47 26 34 14 29 24Q23 34 1 28C-6 35 -24 32 -23 24Q-62 28 -53 4Z'
 shape(c,pool,'#701831','#3c1223',2)
 shape(c,'M-46 6Q-25 16 -9 14T20 15Q37 8 53 10Q47 20 29 17Q21 29 5 23T-19 22Q-42 23 -46 6','#ac2b43')
 shape(c,'M-36 17q8 3 14 1M9 24l9 0M47 13l6 -2',null,'#f16a6b',1.4)
 for(let i=0;i<13;i++){
  const a=i*2.39+b.victim
  dot(c,Math.cos(a)*(59+i%4*6),Math.sin(a)*(32+i%3*4),2+i%4,1+i%3,'#942239','#470e20',1)
 }
 c.restore()
 dot(c,12,2,53,14,'#03060db0')
 if(age>=.78){
  c.save();c.translate(16,-20);c.rotate(1.55);c.translate(0,36)
  cat(c,0,0,{id:b.victim,color:b.coat,flip:side<0?!b.flip:b.flip,fallen:true},.94,0,0,true)
  c.restore()
 }
 const drop=ease((age-.48)/.54)
 c.save();c.translate(32+drop*29,-42+52*drop-18*Math.sin(drop*Math.PI));c.rotate(drop*5)
 dot(c,0,0,9,9,'#b48144',ink,2);dot(c,0,0,6,6,'#54312f',ink,1)
 const pulse=(1+Math.sin(t*5))/2
 glow(0,0,16+18*pulse,'#ff56378a');dot(c,0,0,4,4,pulse>.5?'#ffebae':'#ff623f')
 shape(c,'M-3 -6L1 -1L-2 2L3 6',null,ink,1.3);c.restore()
 c.restore()
 if(near){
  c.save();c.translate(b.x+side*22,b.y-78+Math.sin(t*3)*2)
  box(c,-41,-13,82,26,10,'#280f1ded','#fb6175',1.4)
  label(c,0,0,W<650?'Bildir':'R  ·  Bildir','#ffdfdf',13)
  shape(c,'M-5 13H5L0 19Z','#fb6175')
  c.restore()
 }
}
function strike(f,s){
 const u=1.6-f.ttl
 const from=f.origin,side=Math.sign(f.x-from.x)||1
 if(u>=.78)return soul(f,u)
 const progress=ease((u-.24)/.54),lift=26*Math.sin(progress*Math.PI)
 const fallen={id:f.victim,color:f.coat,flip:f.flip,fallen:u>.26}
 c.save();c.translate(f.x,f.y)
 if(u>.23)dot(c,side*progress*15,2,34,8,'#020a1780')
 c.save();c.globalAlpha=unit((1.28-u)/.48)
 c.translate(side*progress*16,-lift-20*progress)
 c.rotate(side*progress*1.55)
 c.translate(0,36*progress)
 cat(c,0,0,fallen,.94,0,t,u>.21)
 c.restore()
 if(u>.24){
  const z=unit((u-.24)/.94)
  c.save();c.globalAlpha=1-z
  for(let j=0;j<9;j++){
   const angle=j*2.4,len=20+(j%8)*10
   c.save();c.translate(Math.cos(angle)*len*z,-23+Math.sin(angle)*len*z+50*z*z)
   c.rotate(angle);box(c,-5,-1,12*(1-z)+1,3,1,j%3?'#ffc465':'#fff5b8');c.restore()
  }
  c.restore()
 }
 soul(f,u,true)
 c.restore()
}
function soul(f,u,local=false){
 if(!local){c.save();c.translate(f.x,f.y)}
 if(u>.63){
  const z=unit((u-.63)/.97)
  c.save();c.globalAlpha=Math.sin(z*Math.PI)*.82;c.translate(0,-65*z)
  glow(0,-22,65,'#71e2f257')
  shape(c,'M-21 -31Q-21 -59 0 -59T21 -31L20 -6Q9 -16 0 -4Q-9 -16 -21 -6Z','#afeff5')
  for(let a of [-1,1])dot(c,a*8,-35,2.8,5,'#0a334e')
  c.restore()
 }
 if(!local)c.restore()
}
function attacker(p,a,f){
 const u=1.6-f.ttl,wind=ease(u/.135),thrust=ease((u-.135)/.112),recover=ease((u-.32)/.4)
 const k=thrust*(1-recover),draw=wind*(1-thrust),side=f.x>=f.origin.x?1:-1
 const x=lerp(a.x,f.x-side*82,k)-side*draw*7,y=lerp(a.y,f.y+3,k)
 c.save();c.translate(x,y);c.scale(side,1)
 c.rotate(.165*k-.125*draw)
 cat(c,0,0,{...p,flip:false,armed:true},.96,u*14,t)
 // Shoulder, folded elbow and wrist follow the thrust independently.
 const hx=18-9*draw+20*k,hy=-19-4*draw-11*k
 const arm='M14 -32Q'+(8+20*k)+' '+(-12-23*k)+' '+hx+' '+hy
 shape(c,arm,null,ink,17);shape(c,arm,null,p.color,12)
 c.translate(hx,hy);c.rotate(-.8*draw-.08*k+.72*recover)
 c.scale(.18+.82*ease(u/.1)*(1-ease((u-.54)/.17)),1)
 box(c,-13,-4,25,8,2,'#67462c',ink,2)
 shape(c,'M9 -6L40 -4L47 -2Q34 7 9 6Z','#becfdb',ink,2)
 shape(c,'M10 1L46 -2Q33 6 10 5Z','#f4ffff')
 shape(c,'M12 -4L39 -3L12 0Z','#63839b')
 box(c,7,-9,4,18,2,'#efaa43',ink,1.3)
 dot(c,-1,0,8,8,'#1c2b40',ink,2)
 c.restore()
}
function shaft(d){
 if(!d||d.enter||d.cool<=0)return
 const a=ventAt(vents[d.from]),b=ventAt(vents[d.n]),k=ease(1-d.cool/.68)
 c.save()
 c.globalAlpha=Math.sin(Math.PI*k)*.83
 c.translate(a.x,a.y);c.rotate(Math.atan2(b.y-a.y,b.x-a.x))
 const l=dist(a,b)
 for(const [w,col] of [[43,'#07131d'],[37,'#425865'],[30,'#102038'],[25,'#173842']]){
  c.fillStyle=col;c.fillRect(0,-w/2,l,w)
 }
 for(let x=14;x<l;x+=70){box(c,x,-20,7,40,2,'#597788',ink);box(c,x+2,-7,3,14,1,'#a4fff7')}
 const grad=c.createLinearGradient(l*k-158,0,l*k,0)
 grad.addColorStop(0,'#52dce000');grad.addColorStop(1,cyan)
 box(c,l*k-158,-3,158,6,2,grad)
 glow(l*k,0,45,'#83fff4a8');dot(c,l*k,0,10,10,cyan,ink,2)
 c.restore()
}
function shotView(s,me,self){
 const d=s.me.duct
 const pos={x:self.x,y:self.y}
 const hit=s.effects.find(o=>o.type==='strike'&&o.victim===me.id)||s.effects.find(o=>o.type==='strike'&&o.attacker===me.id)
 if(hit){
  const u=1.6-hit.ttl,focus=ease(u/.23)*ease(hit.ttl/.48)
  const shake=calm.matches?0:6*unit((.48-u)/.22)*(u>.23?1:0)
  pos.x=lerp(pos.x,hit.x,.42*focus)+Math.sin(t*96)*shake
  pos.y=lerp(pos.y,hit.y,.42*focus)+Math.cos(t*86)*shake
  scale*=1+focus*.36
 }
 if(d){
  const f=s.effects.find(e=>e.type==='dive'&&e.actor===me.id)
  const from=d.enter?(f?.origin||self):ventAt(vents[d.from])
  const z=1-d.cool/(d.enter?.62:.68),k=ease(z)
  pos.x=lerp(from.x,self.x,k);pos.y=lerp(from.y,self.y,k)
  scale*=d.enter?1-.12*k:.88-.29*Math.sin(Math.PI*z)
 }
 const out=s.effects.find(e=>e.type==='surface'&&e.actor===me.id)
 if(out)scale*=1-.12*ease(out.ttl/.56)
 return pos
}
function effect(f,s){
 if(f.type==='strike')return strike(f,s)
 if(f.type==='surface'||f.type==='dive')return
 const a=(1.4-f.ttl)/1.4,h=f.type==='hit',color=h?red:f.type==='smoke'?'#dca4ff':cyan
 c.save();c.translate(f.x,f.y-26);c.globalAlpha=clamp(1-a,0,1)
 if(h)glow(0,0,60,'#ffb04166')
 dot(c,0,0,80*a+2,80*a+2,'transparent',color,4)
 for(let i=0;i<12;i++){
  c.rotate(.524)
  dot(c,15+a*(60+Math.sin(i*81)*37),0,f.type==='smoke'?20:5,5,color)
 }
 c.restore()
}
function target(s){
 return rooms[s.sabotage&&!s.me.dead?s.sabotage.id:s.me.todo[0]??(s.me.role===11?13:-1)]
}
function verdict(s){
 const u=5.6-s.left,who=s.players.find(o=>o.id===s.exiled)
 c.save();c.fillStyle='#010309';c.fillRect(0,0,W,H)
 c.globalAlpha=ease((u-.24)/.78)*ease(s.left/.6)
 const z=Math.min(W/680,H/510,1.42)
 c.translate(W/2,H*.49);c.scale(z,z)
 const w=W/z,h=H/z
 glow(0,0,410,'#14547488')
 for(let j=0;j<90;j++)dot(c,Math.sin(j*812)*w*.53,-(j*83%(h*.62)),1,1,'#87cfec88')
 const sail=ease((u-1.42)/2.3)
 c.save();c.rotate(.06*Math.sin(u*2))
 shape(c,'M-12 -500L12 -500L148 63L-148 63Z','#a0e3ff19')
 dot(c,0,60,148,19,'#7ae8fe33');c.restore()
 for(let n=0;n<6;n++){
  let y=63+n*17
  c.beginPath();c.moveTo(-w,h)
  for(let x=-w;x<=w+14;x+=12)c.lineTo(x,y+5*Math.sin(x*.038+u*3+n))
  c.lineTo(w,h);c.fillStyle=['#113c54','#0b3047','#0a263b','#081e32','#061524','#040e19'][n];c.fill()
  if(n===1&&who){
   c.save();c.translate((w*.6+170)*sail,40+4*Math.sin(u*4));c.rotate(.04*Math.sin(u*3));c.scale(1.48,1.48)
   cat(c,0,0,{...who,ghost:false},1,0,t,true)
   shape(c,'M-78 -17Q0 -7 78 -17L57 13H-57Z','#d2652c',ink,4)
   shape(c,'M-74 -13Q0 -4 74 -13',null,'#ffb950',5)
   for(const x of [-45,45]){dot(c,x,-4,12,12,'#eae3bf',ink,2);dot(c,x,-4,6,6,'#163648')}
   c.restore()
  }
 }
 if(!who){dot(c,0,-13,46,46,'#143044','#69dfd5',4);label(c,0,-16,'=',cyan,56)}
 c.textAlign='center';c.fillStyle='#99cbdc';c.font='bold 14px Text';c.fillText('F E N E R   0 9     /     K O N S E Y   K A R A R I',0,-199)
 const votes=Object.values(s.votes),count=who?votes.filter(id=>id===who.id).length:votes.filter(id=>id===-1).length
 c.font='43px Title';c.fillStyle='#fff4db'
 c.fillText(who?who.name+' istasyondan gönderildi':'Kimse elenmedi',0,166,610)
 c.fillStyle=orange;c.font='bold 17px Text'
 c.fillText(who?count+' oy'+(u>2.36?'   /   '+s.reason.split(' · ').at(-1):''):'Pas veya eşitlik   /   Vardiya devam ediyor',0,202)
 c.restore()
}
function render(s,dt,speaking){
 t=performance.now()/1000
 if(!s||s.phase==='lobby'){cover();return}
 if(s.phase==='result')return verdict(s)
 const me=s.players.find(o=>o.id===s.me.id)
 scale=clamp(Math.min(W/1070,H/690),.72,1.6)
 if(W<650)scale=.81
 for(const p of s.players){
  if(p.x==null){delete poses[p.id];continue}
  let a=poses[p.id]
  if(!a||dist(a,p)>95)a=poses[p.id]={x:p.x,y:p.y,step:0}
  const amount=Math.min(1,dt*17)
  const speed=dist(a,p)
  a.x+=(p.x-a.x)*amount;a.y+=(p.y-a.y)*amount
  a.step=speed>1.3?a.step+dt*14:0
 }
 // Separate silhouettes on shared waypoints without moving hitboxes or the camera.
 const actors=s.players.filter(p=>p.x!=null&&!(s.me.duct&&p===me))
 for(const p of actors){
  const a=poses[p.id]
  let shift=0
  for(const q of actors){
   if(q===p)continue
   const other=poses[q.id],gap=dist(a,other)
   if(gap>=66)continue
   shift+=(p.id<q.id?-1:1)*27*ease(1-gap/66)
  }
  shift=clamp(shift,-48,48)
  if(shift&&!KN.walk({x:a.x+shift,y:a.y}))shift=0
  a.offset=(a.offset||0)+(shift-(a.offset||0))*Math.min(1,dt*16)
 }
 const self=shotView(s,me,poses[me.id]);camera=self
 const hw=W/scale/2,hh=H/scale/2
 c.save();c.translate(W/2,H/2);c.scale(scale,scale);c.translate(-self.x,-self.y)
 c.fillStyle='#041521';c.fillRect(self.x-hw-1,self.y-hh-1,hw*2+2,hh*2+2)
 for(let i=0;i<180;i++){
  const px=(i*631.12+t*8)%1900,py=i*131%1500
  box(c,px+Math.floor((self.x-px+950)/1900)*1900,py+Math.floor((self.y-py+750)/1500)*1500,12+i%40,2,1,'#1b4c5a50')
 }
 const visible=r=>Math.abs(self.x-r.x)<hw+r.w/2+12&&Math.abs(self.y-r.y)<hh+r.h/2+12
 decks(visible)
 devices(s,visible)
 for(const r of rooms)if(visible(r)){room(r,s);panel(r,s)}
 shaft(s.me.duct)
 for(const b of s.bodies)remains(b,s,!me.dead&&!s.me.duct&&dist(me,b)<142&&!s.effects.some(e=>e.type==='strike'))
 for(const p of actors.sort((a,b)=>a.y-b.y)){
  const a=poses[p.id],x=a.x+a.offset,y=a.y,own=p===me
  if(own&&s.me.duct||s.effects.some(e=>(e.type==='surface'||e.type==='dive')&&e.actor===p.id||e.type==='strike'&&e.victim===p.id))continue
  const dash=s.effects.find(e=>e.type==='strike'&&e.attacker===p.id&&e.ttl>.88)
  if(dash){attacker(p,a,dash);continue}
  c.save()
  if(!own&&!s.me.dead)c.globalAlpha*=ease((s.vision-dist(me,p))/Math.min(84,s.vision*.24))
  if(own||p.protected||p.id===s.me.target||speaking.has(p.id)){
   const col=speaking.has(p.id)?'#79fa94':p.id===s.me.target?red:cyan
   dot(c,x,y,35,12,col+'30',col,2)
   if(p.protected)dot(c,x,y-37,43,51,'#44e3ff1c',cyan,1.6)
  }
  cat(c,x,y,{...p,hidden:own&&s.me.hidden},.94,a.step,t,p.working)
  label(c,x,y-(KN.colors.indexOf(p.color)===1?107:91),(speaking.has(p.id)?' ))  ':'')+p.name,own?orange:p.ally?red:'#fff',14)
  c.restore()
 }
 for(const f of s.effects)effect(f,s)
 c.restore()
 if(s.sabotage){
  const level=H*(.04+Math.max(0,1-s.sabotage.ttl/48)*.24)
  for(let n=0;n<2;n++){
   c.beginPath();c.moveTo(0,H)
   for(let x=0;x<=W+10;x+=10)c.lineTo(x,H-level+9*Math.sin(x/54+t*(n?2:-2))+n*14)
   c.lineTo(W,H);c.fillStyle=n?'#14768c5c':'#24c7d539';c.fill()
  }
 }
 const radius=s.vision*scale
 const vign=c.createRadialGradient(W/2,H/2,radius*.46,W/2,H/2,radius*1.18)
 vign.addColorStop(0,'#01071600');vign.addColorStop(.64,'#01071650');vign.addColorStop(1,s.vision<200?'#020713fa':'#010715ce')
 c.fillStyle=vign;c.fillRect(0,0,W,H)
 const harm=s.effects.find(e=>e.type==='strike'&&e.victim===me.id)
 if(harm){
  const u=1.6-harm.ttl
  if(u>.23){
   const grad=c.createRadialGradient(W/2,H/2,36,W/2,H/2,Math.max(W,H)*.65)
   grad.addColorStop(0,'#920a1e00');grad.addColorStop(1,'#cd0926')
   c.save();c.globalAlpha=.87*ease(harm.ttl);c.fillStyle=grad;c.fillRect(0,0,W,H);c.restore()
  }
 }
 if(s.me.duct||harm)return
 const goal=s.me.travel||target(s)
 if(goal&&dist(me,goal)>125){
  const next=route(me,goal)[0]||goal
  const angle=Math.atan2(next.y-me.y,next.x-me.x)
  c.save();c.translate(W/2,H/2);c.rotate(angle);c.translate(Math.min(146,Math.min(W,H)*.29)+4*Math.cos(t*4),0)
  shape(c,'M13 0L-9 -10L-5 0L-9 10Z',s.sabotage?red:orange,ink,2);c.restore()
 }
}
function chart(el,s){
 const g=el.getContext('2d');el.width=1200;el.height=828
 g.scale(.226,.226)
 g.lineJoin='round';g.lineWidth=152;g.strokeStyle='#426073'
 for(const r of runs)g.stroke(r.path)
 const m=s.me
 
 for(const j of KN.relays)label(g,j.x,j.y,'ϟ',cyan,62)
 for(const j of KN.cams)dot(g,j.x,j.y,32,32,s.watching?red:'#91b4ca',ink,6)
 for(const r of rooms){
  const x=r.x,y=r.y,w=r.w,h=r.h,task=m.todo.includes(r.id)||m.role===11&&!m.todo.length&&r.id===13
  const col=s.sabotage?.id===r.id?red:task?orange:r.id===0?cyan:'#597689'
  box(g,x-w/2,y-h/2,w,h,46,'#142d40',col,11)
  label(g,x,y-62,r.name,'#fff',77)
  if(task||s.sabotage?.id===r.id)label(g,x,y+76,'!',col,94)
  if(vents.includes(r.id)&&KN.enters(m))dot(g,x-w*.32,y+h*.29,34,34,'#c186ff')
 }
 for(const [a,col] of [[m.track,'#b791ff'],[s.flash,red],[s.players.find(q=>q.id===m.id),cyan]]){
  if(a)dot(g,a.x,a.y,49,49,col,ink,12)
 }
}
function ground(x,y){return {x:camera.x+(x-W/2)/scale,y:camera.y+(y-H/2)/scale}}
function feeds(el,s){
 if(!el||!s.feeds)return
 const prev=c
 try{
  c=el.getContext('2d')
  for(const [i,cam] of KN.cams.entries()){
   c.save();c.translate(i%2*680,Math.floor(i/2)*410);c.beginPath();c.rect(0,0,680,410);c.clip();c.fillStyle='#061728';c.fillRect(0,0,680,410)
   c.save();c.translate(340-cam.x,205-cam.y)
   const visible=o=>Math.abs(cam.x-o.x)<340+o.w/2&&Math.abs(cam.y-o.y)<205+o.h/2
   decks(visible)
   devices(s,visible)
   for(const r of rooms)if(visible(r)){room(r,s);panel(r,s)}
   for(const p of s.feeds[i]){
    if(p.trace)continue
    cat(c,p.x,p.y,p,.96)
    label(c,p.x,p.y-98,p.name)
   }
   for(const b of s.feeds[i].filter(p=>p.trace))remains(b,s)
   c.restore();c.fillStyle='#68fff114';c.fillRect(0,0,680,410)
   for(let j=0;j<410;j+=6)box(c,0,j,680,2,0,'#0002')
   box(c,0,0,680,410,0,'transparent',ink,10)
   dot(c,26,29,8,8,red);label(c,163,29,'0'+(i+1)+'   '+cam.name,'#fff',21)
   c.restore()
  }
 }finally{c=prev}
}
return {render,chart,feeds,ground,badge,reset(){poses={}}}
})()
