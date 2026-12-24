'use strict';
const KN = (() => {
const crew='Vardiya', enemy='Gölge', lone='Bağımsız'
const roles=[
 [crew,'Pusulacı','İz sür','Yakınındaki birinin vericisini 20 saniye boyunca haritanda gör. Toplantıda iz silinir.',34],
 [crew,'Nabızcı','Tara','Tüm bileklikleri yokla. Kimin sinyalinin kesildiğini ve hangi bölümde kesildiğini öğren.',23],
 [crew,'Dalgıç','Tünele gir','V ile gir. İçeride A ve D ile kapaklar arasında geç. V ile çık. En fazla 9 saniyen var. Çıkış yaptıktan sonra yeniden dalmak için 12 saniye bekle.',12],
 [crew,'Kalkan','Koru','En yakın arkadaşına 20 saniyelik bir kalkan ver. İlk saldırıyı engeller.',32],
 [crew,'Kriminal','İncele','Yakınındaki oyuncunun bu toplantıdan beri birini eleyip elemediğini öğren.',22],
 [crew,'Bekçi','Müdahale','Oyun boyunca tek atışın var. En yakın oyuncuyu elersin. Bir Vardiya üyesini vurursan sen de elenirsin.',0],
 [crew,'Fenerci','İmdat ışığı','Saldırıyla elenirsen yerin 14 saniye boyunca herkesin haritasında parlar. Pasif yetenek.',0],
 [enemy,'Pus','Kaybol','8 saniyeliğine gözden kaybolursun. Ayak sesin duyulur. Saldırmak veya tünele girmek seni görünür kılar.',32],
 [enemy,'Suret','Taklit et','F ile listeden yaşayan birini seç. Mesafe sınırı yok. 18 saniye boyunca adını ve karakterini kopyalarsın. Toplantıda kılık sona erer.',36],
 [enemy,'Kıvılcım','Karart','İstasyonun aydınlatmasını 15 saniye kes. Gölgeler karanlıkta da görür.',40],
 [lone,'Günah Keçisi','Şüphe çek','Oylamayla dışarı atılırsan tek başına kazanırsın. Şüphe çekmek için sahte bir darbe efekti yaratabilirsin.',18],
 [lone,'Kaçakçı','Eseri al','Haritandaki dört kasadan eserleri E ile topla. İskeleye dönüp E ile kaçarsan tek başına kazanırsın.',0],
 [crew,'Dinlemeci','Pusuya yat','Bir menfeze V ile gir. 16 saniye saklanıp çevreyi dinle. Yalnızca girdiğin kapaktan çıkabilirsin. Çıkınca 12 saniye bekle.',12]
]
const animals=['Kara kedi','Kutup tavşanı','Kızıl tilki','Rakun','Kurbağa','Panda','Mavi köpek','Baykuş','Kaplan','Su samuru','Bozayı','Vaşak']
const colors=['#ffa61f','#3dd5e4','#fb5570','#ac85ff','#77d875','#ff83c3','#518afe','#f6e8c1','#e36a35','#37c7a2','#dfb655','#acb4cd']
const tasks=[
 ['Alarm masası',-1],['Fideleri sula',5],['Frekansı ayarla',1],['Numuneleri eşle',3],['Erzakları sırala',0],
 ['Yankıyı tekrarla',2],['Basıncı ayarla',1],['Kasaları sırala',0],['Bileşikleri eşle',3],['Kaçakları kapat',5],
 ['Dolapları şifrele',2],['Devreyi bağla',4],['Rotayı çiz',4],['Şamandıraları yak',5],['Soğutmayı ayarla',1]
]
const rooms=['Meydan','Sera','Telsiz','Revir','Mutfak','Sonar','Türbin','Ambar','Analiz','Dalış','Kamara','Elektrik','Köprü','İskele','Buzluk','Gözetim'].map((name,id)=>({id,name,links:[],doors:[]}))
const grid=[[6,1,12,2,5],[11,3,0,4,9],[7,14,8,10,13]]
const passages=[],edges=[],links=[[6,1],[1,12],[12,2],[2,5],[11,3],[3,0],[0,4],[4,9],[7,14],[14,8],[8,10],[6,11],[11,7],[1,3],[12,0],[0,8],[4,10],[5,9],[9,13],[8,15],[10,15]]
grid.forEach((row,j)=>row.forEach((i,k)=>{
 const r=rooms[i];Object.assign(r,{x:[420,1490,2610,3730,4830][k]+[0,85,0][j]*(k%2?1:-1),y:[384,1370,2420][j]+[0,176,0,-94,112][k],w:i===0?748:[540,480,580,520,490][k],h:i===0?646:[480,530,468][j]})
}))
Object.assign(rooms[15],{x:3080,y:3200,w:550,h:480})
const nodes=rooms.map(r=>({x:r.x,y:r.y,id:r.id})),joints=[],cams=[],relays=[]
const point=(x,y)=>{const a={x,y,id:nodes.length};nodes.push(a);joints.push(a);return a}
for(const [i,[a,b]] of links.entries()){
 const r=rooms[a],s=rooms[b],mx=(r.x+s.x)/2,my=(r.y+s.y)/2
 r.links.push(b);s.links.push(a)
 const bends=b===15?[point(r.x,s.y)]:Math.abs(r.x-s.x)>Math.abs(r.y-s.y)?[point(mx,r.y),point(mx,s.y)]:[point(r.x,my),point(s.x,my)]
 const steps=[nodes[a],...bends,nodes[b]]
 passages.push(steps)
 r.doors.push(bends[0]);s.doors.push(bends.at(-1))
 for(let k=1;k<steps.length;k++){
  const u=steps[k-1],v=steps[k]
  edges.push({x:(u.x+v.x)/2,y:(u.y+v.y)/2,w:Math.abs(u.x-v.x)||152,h:Math.abs(u.y-v.y)||152,a:u.id,b:v.id,horizontal:u.y===v.y})
 }
 const device={...bends[0],name:r.name+' / '+s.name}
 if([1,5,7,15].includes(i))cams.push(device)
 if([0,3,10,12,16,19].includes(i))relays.push(device)
}
const vents=[1,5,10,14,11,8],ventAt=i=>({...rooms[i],x:rooms[i].x-100,y:rooms[i].y+36})
const enters=p=>bad(p)||p.role===2||p.role===12
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const within=(p,r,inset=0)=>Math.abs(p.x-r.x)<=r.w/2-inset&&Math.abs(p.y-r.y)<=r.h/2-inset
const area=p=>rooms.find(r=>within(p,r))
function walk(p){
 const r=area(p)
 if(r){
  const u=Math.abs(p.x-r.x)/r.w,v=Math.abs(p.y-r.y)/r.h
  if(u<.426&&v<.426&&(u<.157||v<.16||u+v<.53))return true
 }
 return edges.some(e=>within(p,e,13))||joints.some(n=>(p.x-n.x)**2+(p.y-n.y)**2<=63**2)
}
function sight(a,b){
 const n=Math.ceil(dist(a,b)/18)
 for(let i=1;i<n;i++)if(!walk({x:a.x+(b.x-a.x)*i/n,y:a.y+(b.y-a.y)*i/n}))return false
 return true
}
// Vision follows the continuous deck around an elbow. Interaction and voice
// retain their stricter wall test. A room only shares its aligned door strip.
function onRun(p,run){
 for(let i=1;i<run.length;i++){
  const a=run[i-1],b=run[i]
  const dx=p.x-clamp(p.x,Math.min(a.x,b.x),Math.max(a.x,b.x))
  const dy=p.y-clamp(p.y,Math.min(a.y,b.y),Math.max(a.y,b.y))
  if(dx*dx+dy*dy<=68*68)return true
 }
 return false
}
function deckView(a,b){
 const ra=area(a),rb=area(b)
 if(ra&&ra===rb)return true
 if(ra&&rb)return false
 return passages.some(run=>onRun(a,run)&&onRun(b,run))
}
function nearest(p){
 return area(p)||rooms.slice().sort((a,b)=>dist(p,a)-dist(p,b))[0]
}
const cost=nodes.map(u=>nodes.map(v=>u===v?0:Infinity)),via=nodes.map(()=>nodes.map(v=>v.id))
for(const e of edges)cost[e.a][e.b]=cost[e.b][e.a]=dist(nodes[e.a],nodes[e.b])
for(const k of nodes.keys())for(const i of nodes.keys())for(const j of nodes.keys()){
 if(cost[i][j]>cost[i][k]+cost[k][j]){cost[i][j]=cost[i][k]+cost[k][j];via[i][j]=via[i][k]}
}
function anchor(p){
 const r=area(p);if(r)return r.id
 let id=0,best=Infinity
 for(const n of nodes){let d=(p.x-n.x)**2+(p.y-n.y)**2;if(d<best){best=d;id=n.id}}
 return id
}
function route(p,t){
 if(dist(p,t)<750&&sight(p,t)&&walk(t))return [t]
 let i=anchor(p),j=anchor(t)
 const path=[nodes[i]]
 while(i!==j){i=via[i][j];path.push(nodes[i])}
 path.push(t)
 while(path.length>1&&sight(p,path[1]))path.shift()
 return path
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pick=a=>a[Math.floor(Math.random()*a.length)]
const team=p=>roles[p.role][0],bad=p=>team(p)===enemy
const clamp=(n,m,M)=>Math.max(m,Math.min(M,n))
function move(p,dx,dy,d){
 const l=Math.hypot(dx,dy);if(!l)return
 const x=p.x+dx/l*d,y=p.y+dy/l*d
 if(walk({x,y:p.y}))p.x=x
 if(walk({x:p.x,y}))p.y=y
 if(dx)p.flip=dx<0
}
function steer(p,t,d){
 let a=route(p,t)[0]
 if(!a)return
 if(dist(p,a)<d){p.x=a.x;p.y=a.y;return}
 move(p,a.x-p.x,a.y-p.y,d)
}
function volume(a,b,phase){
 if(!a||!b||a.dead!==b.dead&&phase!=='lobby'&&phase!=='end')return 0
 if(phase!=='play')return 1
 const d=dist(a,b)
 return clamp((620-d)/500,0,1)**1.5*(sight(a,b)?1:.26)
}
const botNames=['Çınar','Pati','Mira','Bulut','Simit','Zeytin','Atlas','Sarmaşık','Limon','Badem','Kivi','Kömür']
const pos=p=>({x:p.x,y:p.y})
const publicID=p=>({id:p.id,name:p.name,bot:p.bot,color:p.color,participant:p.participant})
const base=(size=8)=>({size,phase:'lobby',players:[],time:0})
class Game{
 constructor(size=8){Object.assign(this,base(size));this.seq=0;this.effects=[];this.chat=[];this.bodies=[];this.votes={};this.events=0;this.sabotage=null}
 add(name,bot=false,avatar=-1){
  if(this.phase!=='lobby'||this.players.length>=12)return
  const free=colors.filter(c=>!this.players.some(p=>p.color===c))
  let id=this.seq++,color=free.includes(colors[avatar])?colors[avatar]:pick(free)
  name=String(name||'Kedi').trim().replace(/[<>\u0000-\u001f]/g,'').slice(0,15)||'Kedi'
  while(this.players.some(p=>p.name===name))name=name.slice(0,12)+'·'+id++
  const p={name,id,bot,color,...pos(rooms[0]),dead:false,role:0,dx:0,dy:0}
  this.seq=Math.max(this.seq,id+1);this.players.push(p);return p
 }
 get(id){return this.players.find(p=>p.id===id)}
 get alive(){return this.players.filter(p=>!p.dead)}
 spawn(){
  this.players.forEach((p,i)=>{
   const a=2*Math.PI*i/this.players.length
   Object.assign(p,{x:rooms[0].x+Math.cos(a)*153,y:rooms[0].y+Math.sin(a)*114,dx:0,dy:0,goal:null,duct:null,hunt:null,travel:null,busy:null,wait:0,shield:0,hidden:0,mask:null,track:null,kills:0,witness:null,killCd:18,flip:Math.cos(a)>0})
  })
  this.lock=19
 }
 start(force=-1){
  if(this.phase!=='lobby')return
  while(this.players.length<this.size)this.add(pick(botNames.filter(n=>!this.players.some(p=>p.name===n))),true)
  const n=this.players.length,b=n>=9?2:1,ind=n>=7||[10,11].includes(force)?1:0
  let pool=[]
  for(const [ids,num] of [[[0,1,2,3,4,5,6,12],n-b-ind],[[7,8,9],b],[[10,11],ind]]){
   const list=shuffle(ids.filter(i=>i!==force))
   if(ids.includes(force))list.unshift(force)
   for(let i=0;i<num;i++)pool.push(list[i%list.length])
  }
  pool=shuffle(pool)
  if(pool.includes(force)){pool.splice(pool.indexOf(force),1);pool.unshift(force)}
  this.phase='intro';this.left=6;this.time=0;this.round=1;this.sabCd=32;this.dark=0;this.winner=null;this.note='';this.flash=null
  this.spawn()
  this.players.forEach((p,i)=>{
   p.role=pool[i];p.cd=0;p.calls=1;p.shot=true;p.ventCd=0;p.msg='';p.msgTime=0
   const first=pick(rooms[0].links)
   p.todo=[first,...shuffle(rooms.slice(1,15).map(r=>r.id).filter(k=>k!==first&&tasks[k][1]!==tasks[first][1])).slice(0,4)]
   if(team(p)===lone)p.todo=p.role===11?shuffle([1,2,3,5,6,7,9,10,14]).slice(0,4):[]
   p.done=0
  })
 }
 notify(p,msg,d=3){p.msg=msg;p.msgTime=d}
 fx(type,p,extra={}){this.effects.push({id:++this.events,type,...pos(p),ttl:1.4,...extra})}
 victory(winner,note,solo=null){this.solo=solo;this.phase='end';this.winner=winner;this.note=note;this.left=0}
 check(){
  if(this.phase!=='play'||this.effects.some(e=>e.type==='strike'))return
  const b=this.alive.filter(bad).length
  if(!b)return this.victory(crew,'Bütün Gölgeler açığa çıktı.')
  if(b*2>=this.alive.length)return this.victory(enemy,'Gölgeler istasyonun kontrolünü ele geçirdi.')
  if(this.players.every(p=>team(p)!==crew||!p.todo.length))return this.victory(crew,'Tüm bakım görevleri tamamlandı.')
 }
 nearestPlayer(p,range=145,attack=false){
  return this.alive.filter(q=>q!==p&&!q.duct&&q.hidden<=0&&dist(p,q)<range&&sight(p,q)&&(!attack||!bad(q))).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 }
 kill(p,q){
  if(!q||q.dead||q.duct||p.dead)return
  p.hidden=0;p.killCd=27
  if(q.shield>0){q.shield=0;this.fx('guard',q);this.notify(p,'Kalkan darbeyi engelledi.');this.notify(q,'Kalkanın darbeyi engelledi.');return}
  q.dead=true;q.busy=null;q.where=nearest(q).name;q.goal=null;p.kills++
  this.bodies.push({...pos(q),victim:q.id,coat:q.color,flip:q.flip,side:Math.sign(q.x-p.x)||1,at:this.time})
  p.lockUntil=this.time+.72;q.lockUntil=this.time+1.6
  q.dx=q.dy=0;q.travel=null;p.travel=null
  this.fx('strike',q,{attacker:p.id,victim:q.id,origin:pos(p),coat:q.mask?this.get(q.mask.id).color:q.color,flip:q.flip,ttl:1.6})
  q.mask=null
  if(q.role===6)this.flash={...pos(q),ttl:14}
  this.notify(q,'Yankı oldun. '+(team(q)===crew?'Görevlerine devam edebilirsin.':'Vardiyayı izleyebilirsin.'),5)
  this.witness(p)
 }
 witness(p){
  if(p.dead)return
  for(const o of this.alive)if(o!==p&&o.bot&&!bad(o)&&dist(o,p)<(this.dark?165:355)&&sight(o,p))o.witness=p.mask?.id??p.id
 }
 ability(p,target){
  if(p.cd>0||p.dead||p.duct)return
  const q=p.role===8?this.get(target):this.nearestPlayer(p)
  if(p.role===8&&(!q||q===p||q.dead))return this.notify(p,'Bu oyuncu artık seçilemiyor.')
  if([0,3,4,5].includes(p.role)&&!q)return this.notify(p,'Birine biraz daha yaklaş.')
  switch(p.role){
   case 0:p.track={id:q.id,ttl:20};this.notify(p,'Vericiyi haritadan takip et.');break
   case 1:{const lost=this.players.filter(o=>o.dead);this.notify(p,lost.length?lost.map(o=>o.name+' · '+o.where).join(' / '):'Tüm sinyaller aktif.',7);break}
   case 12:case 2:return this.dive(p)
   case 3:q.shield=20;this.fx('guard',q);this.notify(q,'Kalkan etkin · 20 sn');break
   case 4:this.notify(p,q.name+(q.kills?' bu tur birini eledi.':' bu tur kimseyi elemedi.'),6);break
   case 5:if(!p.shot)return;p.shot=false;this.kill(p,q);if(q.dead&&team(q)===crew)this.kill(p,p);break
   case 7:p.hidden=8;this.fx('smoke',p);break
   case 8:p.msgTime=0;p.mask={id:q.id,ttl:18};this.fx('smoke',p);break
   case 9:this.dark=15;break
   case 10:this.fx('hit',p);this.witness(p);break
   default:return
  }
  p.cd=roles[p.role][4]
  if(![7,8,10].includes(p.role))this.fx('pulse',p)
 }
 dive(p){
  if(!enters(p)||p.ventCd>0||p.dead||p.duct)return
  const n=vents.findIndex(i=>dist(p,ventAt(i))<114)
  if(n<0)return this.notify(p,'Haritadaki mor bir kapağa yaklaş.')
  const lid=ventAt(vents[n])
  this.fx('dive',lid,{actor:p.id,origin:pos(p),coat:p.mask?this.get(p.mask.id).color:p.color,flip:p.flip,ttl:.62})
  Object.assign(p,pos(lid),{duct:{n,ttl:p.role===12?16:9,cool:.62,from:n,enter:true},hidden:0,dx:0,dy:0,travel:null,msgTime:0})
 }
 shiftDuct(p,dir){
  const d=p.duct
  if(!d||p.role===12||d.ttl<.72||(dir!==1&&dir!==-1))return
  if(d.cool>0){if(d.enter||d.cool<.22)d.queued=dir;return}
  d.from=d.n;d.enter=false;d.n=(d.n+dir+vents.length)%vents.length;d.cool=.68
  Object.assign(p,pos(ventAt(vents[d.n])))
 }
 emerge(p){
  if(!p.duct)return
  const n=p.duct.n
  Object.assign(p,pos(ventAt(vents[n])),{duct:null,ventCd:12,lockUntil:this.time+.56})
  this.fx('surface',p,{actor:p.id,coat:p.mask?this.get(p.mask.id).color:p.color,flip:p.flip,ttl:.56})
 }
 use(p){
  if(!p.dead&&relays.some(q=>dist(q,p)<98)){
   if(this.dark>0){this.dark=0;this.fx('ok',p);return this.notify(p,'Aydınlatma rölesi devrede.')}
   const n=this.alive.filter(q=>q!==p&&dist(p,q)<550).length
   this.fx('pulse',p);return this.notify(p,'Röle · Yakında '+n+' başka sinyal var.')
  }
  const r=area(p);if(!r||dist(r,p)>125)return this.notify(p,'Odanın ortasındaki panele yaklaş.')
  if(r.id===15&&!p.dead){p.dx=p.dy=0;p.travel=null;p.busy={mode:'watch'};return}
  if(!p.dead&&this.sabotage?.id===r.id)return this.begin(p,r,4,'repair')
  if(!r.id){
   if(p.dead)return
   if(this.effects.some(e=>e.type==='strike'))return
   if(!p.calls||this.lock>0||this.sabotage)return this.notify(p,this.sabotage?'Önce arızayı gider.':!p.calls?'Toplantı hakkını kullandın.':'Toplantı için '+Math.ceil(this.lock)+' sn bekle.')
   p.calls--;return this.meeting(p)
  }
  if(p.role===11&&!p.dead&&!p.todo.length&&r.id===13)return this.victory(p.name,'Kaçakçı dört eseri iskeleye ulaştırdı.',p.id)
  if(p.todo.includes(r.id)&&(team(p)===crew||!p.dead))return this.begin(p,r,p.role===11?0:tasks[r.id][1],'task')
  if(r.id===5){this.notify(p,rooms.map(m=>[m,this.alive.filter(q=>area(q)===m).length]).filter(([,n])=>n).map(([m,n])=>m.name+' '+n).join(' · ')||'Odalar boş.',6);return}
  this.notify(p,'Bu panelde işin yok. M ile haritaya bak.')
 }
 begin(p,r,kind,mode){
  p.travel=null;p.dx=p.dy=0
  p.busy={id:r.id,kind,mode,seed:Math.floor(Math.random()*99999),since:this.time}
 }
 complete(p,a){
  const b=p.busy
  if(!b||b.mode==='watch'||a.seed!==b.seed||this.time-b.since<.55||dist(p,rooms[b.id])>130)return
  p.busy=null
  if(b.mode==='repair'){if(this.sabotage?.id!==b.id||p.dead)return;this.sabotage=null;this.sabCd=46}
  else {if(!p.todo.includes(b.id))return;p.todo=p.todo.filter(i=>i!==b.id);p.done++}
  this.notify(p,b.mode==='repair'?'Sızıntı durduruldu.':p.role===11?'Eser alındı.':bad(p)?'Görev taklidi tamam.':'Görev tamamlandı!')
  this.fx('ok',p)
 }
 meeting(p,body){
  if(this.effects.some(e=>e.type==='strike')){this.notify(p,'Darbe sona erince bildir.');return}
  this.phase='vote';this.left=this.players.filter(q=>!q.bot).length>1?55:27;this.duration=this.left
  this.reason=p.name+(body?' bildirdi · '+this.get(body.victim).name+' / '+nearest(body).name:' acil toplantı çağrısı yaptı.')
  this.votes={};this.chat=[];this.dark=0;this.flash=null;this.sabotage=null
  for(const q of this.players){q.duct=null;q.mask=null;q.busy=null;q.last=nearest(q).name;q.talkAt=2+Math.random()*5;q.voteAt=7+Math.random()*6}
 }
 say(p,text){
  if(typeof text==='string'&&text.trim()&&(!p.lastSay||this.time-p.lastSay>.6)){
   p.lastSay=this.time;this.chat.push({id:p.id,name:p.name,color:p.color,text:text.trim().slice(0,165)});this.chat=this.chat.slice(-30)
  }
 }
 tally(){
  const counts={}
  for(const id of Object.values(this.votes))if(id===-1||this.get(id)&&!this.get(id).dead)counts[id]=(counts[id]||0)+1
  const order=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])
  const p=counts[order[0]]!==counts[order[1]]&&this.get(+order[0])
  if(p){
   p.dead=true;p.where='Oylama'
   if(p.role===10)this.pendingSolo=p.id
  }
  this.exiled=p?.id??null;this.phase='result';this.left=5.6;this.reason=p?p.name+' elendi · '+roles[p.role][1]:'Kimse elenmedi.'
  this.bodies=[];this.sabotage=null;this.effects=[];this.round++;this.spawn()
 }
 input(p,a){
  if(!p||!a)return
  if(this.phase==='vote'&&!p.dead){
   if(a.t==='say')this.say(p,a.text)
   if(a.t==='vote'&&this.votes[p.id]==null&&(a.id===-1||this.alive.some(o=>o.id===a.id)))this.votes[p.id]=a.id
   return
  }
  if(this.phase!=='play')return
  if(p.lockUntil>this.time&&a.t!=='move')return
  if(p.duct){
   if(a.t==='ductStep')this.shiftDuct(p,a.dir)
   if(['vent','use','exitVent'].includes(a.t)){
    if(p.duct.cool>0)p.duct.queued='out'
    else this.emerge(p)
   }
   return
  }
  if(a.t==='cancel'){p.busy=null;return}
  if(a.t==='done')return this.complete(p,a)
  if(p.busy)return
  if(a.t==='move'&&[a.x,a.y].every(Number.isFinite)){p.dx=clamp(a.x,-1,1);p.dy=clamp(a.y,-1,1);p.travel=null;return}
  if(a.t==='go'&&[a.x,a.y].every(Number.isFinite)&&walk(a)){p.travel=pos(a);p.dx=p.dy=0;return}
  if(a.t==='use')return this.use(p)
  if(p.dead)return
  if(a.t==='report'){
   const body=this.bodies.find(b=>dist(p,b)<142&&sight(p,b))
   return body?this.meeting(p,body):this.notify(p,'Yakında bildirilecek ceset yok.')
  }
  if(a.t==='power')return this.ability(p,a.target)
  if(a.t==='vent')return this.dive(p)
  if(!bad(p))return
  if(a.t==='attack'&&p.killCd<=0){
   const q=this.nearestPlayer(p,122,true)
   return q?this.kill(p,q):this.notify(p,'Hedef menzil dışında.')
  }
  if(a.t==='sabotage'&&!this.sabotage&&this.sabCd<=0){
   this.sabotage={id:pick([6,9,11,12,14]),ttl:48}
   this.sabCd=70
   for(const o of this.players)if(o.bot)o.repair=Math.random()<.32
  }
 }

 bot(p,dt){
  if(p.dead&&team(p)!==crew)return
  if(p.wait>0){p.wait-=dt;return}
  if(!p.dead&&!bad(p)){
   const b=this.bodies.find(b=>dist(p,b)<140&&sight(p,b))
   if(b){
    if(p.saw!==b.victim){p.saw=b.victim;p.wait=1.6;return}
    return this.meeting(p,b)
   }
  }
  if(bad(p)){
   if(this.sabCd<=0&&!this.sabotage&&Math.random()<dt*.043)this.input(p,{t:'sabotage'})
   if(p.cd<=0&&Math.random()<dt*.07)this.ability(p,p.role===8?pick(this.alive.filter(q=>q!==p&&!bad(q)))?.id:undefined)
   if(p.killCd<=0){
    const q=this.nearestPlayer(p,95,true)
    if(q){
     const seen=this.alive.filter(o=>o!==q&&o!==p&&!bad(o)&&sight(o,p)&&dist(o,p)<300)
     if(!seen.length||Math.random()<dt*.17){
      this.kill(p,q);p.hunt=null;p.goal=pick(rooms);p.wait=.35;return
     }
    }
    if(!p.hunt||p.hunt.duct||p.hunt.dead||p.hunt.hidden>0)p.hunt=this.alive.filter(o=>!bad(o)&&!o.hidden&&!o.duct).sort((a,b)=>dist(p,a)-dist(p,b))[0]
    if(p.hunt){steer(p,p.hunt,dt*148);return}
   }
  }else if(!p.dead&&[3,10].includes(p.role)&&p.cd<=0&&Math.random()<dt*.09)this.ability(p)
  const fixing=this.sabotage&&p.repair&&!bad(p)&&!p.dead&&this.sabotage.ttl<34
  if(fixing)p.goal=rooms[this.sabotage.id]
  if(!p.goal){
   if(p.role===11&&!p.todo.length)p.goal=rooms[13]
   else p.goal=p.todo.length&&Math.random()<.78?rooms[pick(p.todo)]:pick(rooms)
  }
  if(dist(p,p.goal)<15){
   const id=p.goal.id
   if(fixing){this.sabotage=null;this.sabCd=48;this.fx('ok',p)}
   else if(p.role===11&&id===13&&!p.todo.length)this.use(p)
   else if(p.todo.includes(id)){
    p.todo=p.todo.filter(i=>i!==id);p.done++
   }
   p.goal=null;p.wait=3+Math.random()*5+(p.role===11?12:0);return
  }
  steer(p,p.goal,dt*(p.dead?106:119+(p.id%5)*8))
 }
 tick(dt){
  if(['lobby','end'].includes(this.phase))return
  this.time+=dt;this.left-=dt
  this.effects=this.effects.filter(f=>(f.ttl-=dt)>0)
  if(['intro','result'].includes(this.phase)){
   if(this.left<=0){
    if(this.pendingSolo!=null)return this.victory(this.get(this.pendingSolo).name,'Günah Keçisi oylamayla elendi.',this.pendingSolo)
    this.phase='play';this.check()
   }return
  }
  if(this.phase==='vote'){
   const elapsed=this.duration-this.left
   for(const p of this.alive)if(p.bot){
    if(elapsed>=p.talkAt){
     let target=this.get(p.witness)
     if(target?.dead)target=null
     if(bad(p)&&Math.random()<.4)target=pick(this.alive.filter(q=>!bad(q)))
     this.say(p,target?target.name+' birine saldırdı, gördüm!':p.role===10?'Bana oy vermeyin. O izi ben bırakmadım…':p.last+' tarafındaydım. '+pick(['Kim geçti oradan?','Bir şey görmedim.','Yanımda biri vardı.','Siz neredeydiniz?']))
     p.talkAt=Infinity
    }
    if(elapsed>=p.voteAt&&this.votes[p.id]==null){
     const tip=this.alive.find(q=>q.witness!=null)?.witness
     const suspect=bad(p)?null:(p.witness??(Math.random()<.73?tip:null))
     const others=this.alive.filter(q=>q!==p&&(!bad(p)||!bad(q)))
     const choice=others.find(q=>q.id===suspect)||(Math.random()<.33?pick(others):null)
     this.votes[p.id]=choice?.id??-1
    }
   }
   if(this.left<=0||this.alive.every(p=>this.votes[p.id]!=null))this.tally()
   return
  }
  for(const k of ['dark','lock','sabCd'])this[k]=Math.max(0,this[k]-dt)
  if(this.sabotage&&(this.sabotage.ttl-=dt)<=0)return this.victory(enemy,'İstasyonu su bastı.')
  if(this.flash&&(this.flash.ttl-=dt)<=0)this.flash=null
  for(const p of this.players){
   for(const k of ['cd','killCd','shield','hidden','ventCd','msgTime'])p[k]=Math.max(0,p[k]-dt)
   for(const k of ['track','mask'])if(p[k]&&(p[k].ttl-=dt)<1e-8){
    p[k]=null
    if(k==='mask'&&!p.duct)this.fx('smoke',p)
   }
   if(p.lockUntil>this.time)continue
   if(p.duct){
    const d=p.duct
    d.cool=Math.max(0,d.cool-dt)
    if((d.ttl-=dt)<=0)this.emerge(p)
    else if(d.cool===0&&d.queued){const next=d.queued;delete d.queued;if(next==='out')this.emerge(p);else this.shiftDuct(p,next)}
    continue
   }
   if(p.bot)this.bot(p,dt)
   else if(!p.busy){
    if(p.travel){if(dist(p,p.travel)<5)p.travel=null;else steer(p,p.travel,dt*212)}
    else move(p,p.dx,p.dy,dt*212)
   }
   if(this.phase!=='play')return
  }
  this.check()
 }
 view(p){
  const play=this.phase==='play',voting=this.phase==='vote',done=this.phase==='end'
  const vision=this.dark>0&&!bad(p)&&!p.dead?165:575
  const can=q=>p.dead||dist(p,q)<vision&&(deckView(p,q)||sight(p,q))
  const players=this.players.map(o=>{
   const masked=play&&o.mask?this.get(o.mask.id):null
   const shown=!play||p===o||((!o.dead||p.dead)&&can(o)&&(!o.hidden&&!o.duct||p.dead))
   return {...publicID(o),...(masked?{color:masked.color,name:masked.name}:{}),
    ...(shown?{...pos(o),flip:o.flip,ghost:o.dead,protected:o.shield>0,working:!!o.busy}:{}),
    dead:!play||p.dead||p===o?o.dead:undefined,
    ally:this.phase!=='lobby'&&bad(p)&&bad(o),role:done?o.role:undefined,
    gain:volume(p,o,this.phase),pan:play&&dist(o,p)<620?clamp((o.x-p.x)/490,-1,1):0,
    voted:this.votes[o.id]!=null}
  })
  const {id,dead,role,cd,killCd,todo,done:count,calls,ventCd,shot,hidden,busy,msgTime,msg,shield,mask}=p
  const group=this.players.filter(o=>team(o)===crew)
  const near=play?this.nearestPlayer(p):null,target=play&&bad(p)?this.nearestPlayer(p,122,true):null
  return {phase:this.phase,time:this.time,left:this.left,duration:this.duration,size:this.size,reason:this.reason,winner:this.winner,solo:this.solo,exiled:this.exiled,note:this.note,round:this.round,
   players,vision,lock:this.lock,progress:group.reduce((n,q)=>n+q.done,0),total:group.length*5,
   watching:play&&this.players.some(q=>q.busy?.mode==='watch'),
   feeds:p.busy?.mode==='watch'?cams.map(cam=>this.alive.filter(o=>!o.hidden&&!o.duct&&Math.abs(o.x-cam.x)<340&&Math.abs(o.y-cam.y)<205).map(o=>({...publicID(o.mask?this.get(o.mask.id):o),...pos(o),flip:o.flip})).concat(this.bodies.filter(b=>dist(b,cam)<330).map(b=>({...b,trace:true})))):undefined,
   me:{faces:play&&p.role===8&&!p.dead&&!p.duct&&p.cd<=0?this.alive.filter(o=>o!==p).map(({id,color,name})=>({id,color,name})):undefined,
    travel:p.travel,duct:p.duct,id,dead,role,cd,killCd,todo,count,calls,ventCd,shot,hidden,busy,msg:msgTime>0?msg:'',shield,mask:mask?.ttl,
   near:near?.id,target:target?.id,track:p.track?{...pos(this.get(p.track.id)),ttl:p.track.ttl}:null},
   bodies:this.bodies.filter(can),flash:this.flash,effects:this.effects.filter(e=>can(e)||e.attacker===p.id||e.victim===p.id),sabCd:this.sabCd,sabotage:this.sabotage,dark:this.dark,
   chat:voting?this.chat:[],vote:this.votes[p.id],votes:this.phase==='result'?this.votes:null}
 }
}
return {Game,passages,cams,joints,relays,enters,animals,roles,crew,enemy,lone,team,bad,colors,rooms,edges,tasks,area,nearest,sight,walk,route,dist,clamp,vents,ventAt,volume,shuffle}
})()
if(typeof module!=='undefined')module.exports=KN
