'use strict';
// NOVA: masa sahibinin bilgisayarında oyunu yürüten işçi. server.cjs'in yaptığını yapar; ağ yerine
// NOVA'nın uçtan uca şifreli masa verisini kullanır (aktarımı ana sayfa yapar).
// Ayrı işçide çalışır: NOVA penceresi arkada kalsa ya da sohbet sekmesi değişse de oyun durmaz.
importScripts('engine.js')
const {Game,colors,clamp}=KN
let g=null,host='',seats=new Map(),last=0,pending=0,tick=0,dirty=false
const limits=new Map()
const size=n=>clamp(Math.round(n)||8,4,12)

function open(n){g=new Game(size(n));seats.clear();dirty=true}
function reset(){
 const old=[...seats.entries()]
 g=new Game(g.size);seats.clear()
 for(const [uid,p] of old){
  const q=g.add(p.name,false,colors.indexOf(p.color))
  if(q){q.participant=uid;seats.set(uid,q)}
 }
 dirty=true
}
function join(m){
 const known=seats.get(m.uid)
 if(known){dirty=true;return}
 if(g.phase!=='lobby'||g.players.length>=12)return postMessage({t:'full',uid:m.uid})
 const p=g.add(m.name,false,Number.isInteger(m.avatar)?m.avatar:-1)
 if(!p)return postMessage({t:'full',uid:m.uid})
 p.participant=m.uid;seats.set(m.uid,p);dirty=true
}
function gone(uid){
 const p=seats.get(uid)
 if(!p)return
 seats.delete(uid)
 // Lobide koltuk boşalır; oyun sürerken yerine bot geçer (server.cjs ile aynı)
 if(g.phase==='lobby')g.players=g.players.filter(q=>q!==p)
 else Object.assign(p,{bot:true,busy:null,travel:null,dx:0,dy:0})
 dirty=true
}
function input(uid,a){
 const p=seats.get(uid)
 if(!p||p.bot||!a||typeof a.t!=='string')return
 // Saniyede en çok 60 girdi (bozuk ya da kötü niyetli istemci oyunu boğmasın)
 const now=Date.now(),l=limits.get(uid)||{at:now,n:0}
 if(now-l.at>1000){l.at=now;l.n=0}
 limits.set(uid,l)
 if(++l.n>60)return
 if(a.t==='start'){
  if(uid!==host||g.phase!=='lobby')return
  // Rol seçimi yalnız tek insan oyuncuyken (sahip ilk koltuktaysa) geçerli
  const alone=seats.size===1&&g.players[0]===p
  g.start(alone&&Number.isInteger(a.force)?a.force:-1);dirty=true;return
 }
 if(a.t==='size'){if(uid===host&&g.phase==='lobby'){g.size=size(a.n);dirty=true}return}
 if(a.t==='again'){if(uid===host&&g.phase==='end')reset();return}
 g.input(p,a)
}
onmessage=e=>{
 const m=e.data||{}
 if(m.t==='open'){host=m.host;open(m.size);return}
 if(!g)return
 if(m.t==='host'){host=m.host;return}
 if(m.t==='join')return join(m)
 if(m.t==='gone')return gone(m.uid)
 if(m.t==='in')return input(m.uid,m.a)
}
// 30 Hz benzetim. Sahibin kendi görünümü her adımda, diğer oyunculara 15 Hz;
// lobide ve oyun sonunda yalnız değişince ya da yarım saniyede bir.
setInterval(()=>{
 if(!g)return
 const now=performance.now();pending+=Math.min(.2,(now-(last||now))/1000);last=now
 const steps=Math.floor(pending*30);pending-=steps/30
 for(let i=0;i<steps;i++)g.tick(1/30)
 tick++
 const idle=g.phase==='lobby'||g.phase==='end'
 const all=idle?dirty||tick%15===0:tick%2===0
 dirty=false
 const out=[]
 for(const [uid,p] of seats)if(!p.bot&&(all||uid===host))out.push([uid,g.view(p)])
 if(out.length)postMessage({t:'views',views:out})
},1000/30)
