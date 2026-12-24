'use strict'
// Each instrument owns its state. Detached instruments cannot send completion.
const Workshop=(()=>{
const deck=[
 ['Sera','Fideleri sula','Her saksıya göstergedeki kadar su ver. Her dokunuş bir damla.','#7ce69b'],
 ['Telsiz','Frekansı ayarla','Turuncu yayını kesik çizgili hedef dalgayla üst üste getir.','#5ce4ff'],
 ['Revir','Numuneleri eşle','Dosyadaki işarete sahip tüpü seç. Üç dosyayı tamamla.','#ff8dac'],
 ['Mutfak','Erzakları sırala','Tarif şeridini soldan sağa takip et. Malzemeleri tencereye ekle.','#ffb751'],
 ['Sonar','Yankıyı tekrarla','Dört yankıyı izle. Ardından aynı sırayla radara dokun.','#5cf0bd'],
 ['Türbin','Basıncı ayarla','Vanaların − ve + düğmeleriyle ibreleri yeşil bölgeye taşı.','#ffc36a'],
 ['Ambar','Kasaları sırala','İstifi dengele. En ağır kasadan başlayarak vinci yükle.','#ffb354'],
 ['Analiz','Bileşikleri eşle','Üstteki formüle göre iki sıvıyı seç. Üç karışımı da hazırla.','#c2a1ff'],
 ['Dalış','Kaçakları kapat','Su borularını çevir. Girişten çıkışa kesintisiz bir hat kur.','#5dd6ff'],
 ['Kamara','Dolapları şifrele','Anahtardaki simgeleri soldan sağa oku. Eşleşen rakamları tuşla.','#f2bf75'],
 ['Elektrik','Devreyi bağla','Soldan bir uç seç. Sağdaki aynı simgeye bağla.','#ffb244'],
 ['Köprü','Rotayı çiz','Yanındaki karelere dokun. Kayalara çarpmadan bayrağı al ve limana var.','#76e4d7'],
 ['İskele','Şamandıraları yak','Yanan şamandıraya dokun. Altı lambayı da etkinleştir.','#ff9965'],
 ['Buzluk','Soğutmayı ayarla','Sağdaki hücrelere dokunarak soldaki buz desenini kopyala.','#88dcff'],
 ['Kaçakçı','Eseri kurtar','Hane düğmelerine dokunarak kasadaki üç rakamı şifreyle eşleştir.','#ebbb63'],
 ['Acil durum','Sızıntıyı durdur','Su püskürten noktaları sırayla mühürle. Beş kelepçeyi kapat.','#ff775f']
]
const ink='#041423',white='#eaf8ff',mint='#62f3c6',amber='#ffba53',steel='#4d6c80',dim='#91aabd'
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rect=(x,y,w,h,r,c,stroke='none',sw=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'
const dot=(x,y,r,c,s='none',w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const path=(d,c='none',s='none',w=3)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const g=(x,y,s,extras='')=>'<g transform="translate('+x+' '+y+')" '+extras+'>'+s+'</g>'
const txt=(x,y,v,c=white,n=19)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+n+'" text-anchor="middle" dominant-baseline="central">'+v+'</text>'
const tap=(i,x,y,s,label)=>g(x,y,s,'data-k="'+i+'" role="button" tabindex="0" aria-label="'+label+'" class="hot"')
const rot=(a,s)=>'<g transform="rotate('+a+')">'+s+'</g>'
const lamp=(x,y,c)=>dot(x,y,14,c+'20')+dot(x,y,7,c,ink)+dot(x-2,y-2,2,white)
const screen=(x,y,w,h)=>rect(x,y,w,h,12,'#071823','#3e596b',3)
const bolts=(x,y,w,h)=>times(4,i=>dot(x+(i%2)*w,y+Math.floor(i/2)*h,4,'#526d7d',ink))
const segment=(x,y,n,k,c)=>times(n,i=>rect(x+i*18,y,13,9,3,i<k?c:'#142d3c',i<k?c:'#91abb9',1.8))
const marks=['◆','●','▲','✚','★','■']
const paints=['#ff788d','#5ad5fc','#ffcc57','#97ee8e','#bb8cff','#ff9961']
const mark=(i,x,y)=>txt(x,y,marks[i],paints[i],30)
const defs='<defs><pattern id="grid9" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 30V0H30" fill="none" stroke="#709ab8" opacity=".15"/></pattern><linearGradient id="steel9" x2="0" y2="1"><stop stop-color="#385568"/><stop offset="1" stop-color="#142539"/></linearGradient><linearGradient id="sea9" x2="0" y2="1"><stop stop-color="#19556b"/><stop offset="1" stop-color="#062337"/></linearGradient></defs>'
const ocean=rect(0,0,600,340,0,'url(#sea9)')+times(45,i=>g((i*167)%595,12+(i*79)%323,path('M-16 0q8 6 16 0t16 0','none','#88e6ef33',2)))
const dial=(x,y,val,goal)=>g(x,y,dot(0,0,79,'url(#steel9)',ink,4)+dot(0,0,69,ink,steel)+times(21,i=>rot(-120+i*12,path('M0 -62V-'+(i%2?55:48),'none',i===goal*2?mint:steel,i===goal*2?9:3)))+rot(val*24-120,path('M-5 4L0 -56L5 4Z',val===goal?mint:amber))+dot(0,0,8,'#ccb982',ink)+txt(0,30,val,white,28))
function mount(root,id,seed,finish){
 const [place,title,help,accent]=deck[id-1]
 root.style.setProperty('--tone',accent)
 root.innerHTML=`<div class="serial"><i></i> ${place.toLocaleUpperCase('tr')} <span>F09 &nbsp; / &nbsp; ${('0'+id).slice(-2)}</span></div>
 <p>${help}</p><div class="display"><svg viewBox="0 0 600 340" aria-label="${title}"></svg></div>
 <div class="sliders"></div><footer><strong role="status"></strong><b></b></footer><div class="level"><i></i></div>`
 const svg=root.querySelector('svg'),status=root.querySelector('strong'),score=root.querySelector('b'),bar=root.querySelector('.level i')
 let n=0,done=false,busy=false,pressed=[],active=-1,timer,act=()=>{},draw
 const rnd=m=>{seed=(seed*1664525+1013904223)>>>0;return seed%m}
 function shuffle(count){let a=Array.from({length:count},(_,i)=>i);for(let i=count-1;i;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const later=(ms,fn)=>setTimeout(()=>{if(root.isConnected&&!done)fn()},ms)
 function fail(reason){
  AudioKit.cue('wrong');root.classList.remove('oops');void root.offsetWidth;root.classList.add('oops')
  status.textContent=reason;clearTimeout(timer);timer=later(1100,()=>{root.classList.remove('oops');draw()})
 }
 function display(scene,text,count,total){
  if(done)return
  svg.innerHTML=defs+rect(0,0,600,340,0,'url(#grid9)')+scene
  status.textContent=text;score.textContent=count+' / '+total
  bar.style.width=100*count/total+'%'
  if(count===total){
   done=true;status.textContent='Tamamlandı';root.classList.remove('oops');root.classList.add('cleared')
   AudioKit.tone(740,.2);AudioKit.tone(985,.3,.11,'sine',.09)
   setTimeout(()=>{if(root.isConnected)finish()},650)
  }
 }
 function trigger(e){
  const btn=e.target.closest('[data-k]')
  if(!btn||busy||done)return
  clearTimeout(timer);root.classList.remove('oops')
  const k=+btn.dataset.k
  if(id!==5)AudioKit.tone([6,7,9,15,16].includes(id)?156+k*8:300+(k%10)*36,.12,.08,[6,7,9,15,16].includes(id)?'triangle':'sine')
  act(k)
  const next=svg.querySelector('[data-k="'+k+'"]')
  if(!root.classList.contains('oops')&&next&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const b=next.getBBox()
   const ring=document.createElementNS(svg.namespaceURI,'ellipse')
   const attrs={cx:b.x+b.width/2,cy:b.y+b.height/2,rx:Math.min(b.width/2,54),ry:Math.min(b.height/2,48),fill:'none',stroke:accent,'stroke-width':3,'pointer-events':'none',class:'ripple'}
   for(const [key,value] of Object.entries(attrs))ring.setAttribute(key,value)
   next.append(ring)
   ring.addEventListener('animationend',()=>ring.remove(),{once:true})
  }
  if(e.type==='keydown')svg.querySelector('[data-k="'+k+'"]')?.focus()
 }
 svg.onclick=trigger
 svg.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();trigger(e)}}
 if(id===1){
  const goals=shuffle(4).map(i=>i%3+1),level=[0,0,0,0]
  draw=()=>display(rect(0,258,600,82,0,'#112b2a')+rect(0,28,600,17,3,'#46767c',ink,4)+times(4,i=>{
   const full=level[i]===goals[i],h=level[i]*12,c=full?mint:'#78cbfb'
   return tap(i,86+i*143,0,rect(-64,10,128,317,10,'transparent')+rect(-11,20,22,44,4,steel,ink)+rect(-27,52,54,16,6,'#a1bcc2',ink)+
    (active===i?times(4,j=>g(j*10-15,73,path('M0 0Q-9 13 0 14Q9 13 0 0','#65defd'),'class="drip" style="animation-delay:'+j*.055+'s"')):'')+
    g(0,208,rect(-3,full?-88:-48-h,6,full?96:56+h,2,'#8fd468')+times(2+level[i],j=>g(0,-12-j*16,rot(j%2?-8:8,path(j%2?'M0 0Q-45 0 -43 -32Q-8 -35 0 0':'M0 0Q42 3 44 -26Q9 -37 0 0',j%2?'#59b987':'#9ade69','#123f30'))))+(full?g(0,-88,g(0,0,times(6,j=>rot(j*60,dot(0,-10,8,'#ffb444')))+dot(0,0,7,'#8c452e'),'class="bloom"')):''))+
    path('M-49 199H49L37 262H-37Z','#af563d',ink)+rect(-56,192,112,19,4,'#eb9262',ink)+txt(0,233,full?'✓':'0'+(i+1),white,22)+
    segment(-goals[i]*9,289,goals[i],level[i],c),'Saksı '+(i+1)+' · '+level[i]+'/'+goals[i])
  }),'Eksik damlaları tamamla',level.reduce((a,b)=>a+b),goals.reduce((a,b)=>a+b))
  act=i=>{if(level[i]<goals[i]){active=i;level[i]++}draw()}
 }
 if(id===2){
  const target=[3+rnd(5),4+rnd(5)],v=[1,1]
  function wave(a){return times(241,i=>(i?'L':'M')+(36+i*2.2)+' '+(165+Math.sin(i/240*Math.PI*2*a[0])*a[1]*12).toFixed(2))}
  draw=()=>display(screen(14,14,572,310)+rect(29,55,542,222,2,'url(#grid9)')+txt(104,40,'RX / 09',mint)+txt(490,40,'HEDEF  '+target[0]+' MHz',mint)+
   path('M30 165H569','none',steel,1)+'<g stroke-dasharray="6 7">'+path(wave(target),'none',mint,4)+'</g>'+path(wave(v),'none',amber,3)+txt(300,299,v[0]+' MHz    /    '+v[1]+' dB',amber,24),
   'Hedef güç  '+target[1]+' dB',v.filter((x,i)=>x===target[i]).length,2)
  const lower=root.querySelector('.sliders')
  lower.innerHTML=['Frekans','Güç'].map(a=>'<label>'+a+'<input type="range" min="1" max="9" value="1"></label>').join('')
  lower.querySelectorAll('input').forEach((el,i)=>el.oninput=()=>{if(done)return;v[i]=+el.value;AudioKit.tone(120*v[0],.1,.02*v[1]);draw()})
 }
 if(id===3){
  const tubes=shuffle(6),order=shuffle(6).slice(0,3)
  draw=()=>display(screen(32,18,536,72)+txt(146,54,'NUMUNE   0'+Math.min(n+1,3),dim)+mark(order[Math.min(2,n)],300,54)+segment(444,51,3,n,mint)+
    rect(28,244,544,66,8,'url(#steel9)',ink)+times(6,i=>{
     let k=tubes[i],used=pressed.includes(i)
     return tap(i,85+i*86,108,rect(-30,13,60,158,30,'#1f4257','#98b4bf',4)+rect(-24,73,48,93,22,used?'#244154':paints[k])+rect(-33,0,66,26,6,used?mint:'#b2becd',ink)+rect(-26,84,52,45,5,ink)+(used?txt(0,106,'✓',mint):mark(k,0,106))+rect(-20,36,6,39,3,'#fff6')+txt(0,185,'0'+(i+1),dim,16),'Tüp '+marks[k])
    }),'Dosyayı eşle',n,3)
  act=i=>{if(pressed.includes(i))return;if(tubes[i]!==order[n])return fail('Numune işareti farklı');pressed.push(i);n++;draw()}
 }
 if(id===4){
  const order=shuffle(4).concat(rnd(4)),foods=['Domates','Havuç','Mantar','Balık']
  const food=i=>[
   dot(0,2,22,'#ff5846',ink)+path('M0 -12L-17 -21L-4 -21L1 -29L6 -19L17 -19L6 -11Z','#93c454')+dot(-9,-5,4,'#ffad94'),
   path('M-22 25L-5 -19Q7 -28 19 -8Z','#ff9c34',ink)+path('M8 -14L10 -31M11 -12L25 -22','none','#83d268',8),
   rect(-9,0,18,26,6,'#eacda9',ink)+path('M-26 4Q-24 -24 0 -24Q24 -22 27 4Z','#c2825d',ink)+dot(-8,-11,4,'#fff5b4'),
   path('M-16 0L-29 -14V14ZM-17 0Q1 -29 30 0Q1 28 -17 0','#72cadf',ink)+dot(16,-2,3,ink)
  ][i]
  draw=()=>display(screen(29,16,542,75)+times(5,i=>g(100+i*100,54,(i===n?rect(-41,-32,82,64,10,'#61431e',amber):'')+(i<n?txt(0,0,'✓',mint,31):food(order[i]))))+
   g(300,183,rect(-120,-24,240,20,7,'#bea47a',ink)+path('M-90 -28H90Q87 44 59 44H-59Q-87 44 -90 -28','url(#steel9)',ink)+rect(-96,-34,192,17,8,'#e69a51',ink)+txt(0,12,n+' / 5',white,25)+times(3,i=>g(i*41-40,-42,path('M0 0q-10 -10 0 -20t0 -20','none','#cedee076',5),'class="steam"')))+
   times(4,i=>tap(i,88+i*141,281,rect(-59,-43,118,88,10,'#614233','#b3814a')+g(0,-8,food(i))+txt(0,26,foods[i],white,16),foods[i])),'Tarife göre ekle',n,5)
  act=i=>{if(i!==order[n])return fail('Sırada '+foods[order[n]]+' var');n++;draw()}
 }
 if(id===5){
  const seq=shuffle(6).slice(0,4)
  draw=()=>display(dot(300,171,160,'#042d2a','#376a61',6)+times(4,i=>dot(300,171,36+i*38,'none','#227061'))+g(300,171,times(6,i=>rot(60*i,path('M0 0V-153','none','#236458',2)))+g(0,0,path('M0 0L-84 -125A150 150 0 0 1 0 -150Z','#5dffbe2d')+path('M0 0V-150','none',mint,2),'class="sweep"'))+
   times(6,i=>tap(i,300+Math.sin(i*Math.PI/3)*110,171-Math.cos(i*Math.PI/3)*110,dot(0,0,34,i===active?'#ceff85':pressed.includes(i)?'#167456':'#08362f',i===active?white:mint,3)+txt(0,0,i+1,i===active?ink:white,25),'Yankı '+(i+1)))+
   tap(6,525,276,rect(-57,-26,114,52,10,'#143937',mint)+txt(0,0,'Tekrar',mint),'Tekrar dinle'),busy?'Sinyali dinle…':'Sıra sende',n,4)
  const replay=()=>{busy=true;pressed=[];n=0;active=-1;draw()
   seq.forEach((v,i)=>later(510+610*i,()=>{active=v;AudioKit.tone(330+v*85,.4);draw();later(462,()=>{active=-1;draw()})}))
   later(2950,()=>{busy=false;draw()})}
  act=i=>{if(i===6)return replay();if(i!==seq[n]){AudioKit.cue('wrong');replay();return}pressed.push(i);n++;AudioKit.tone(330+i*85,.28);draw()}
  return replay()
 }
 if(id===6){
  const goals=[2+rnd(2),7+rnd(2),4+rnd(3)],val=[6,4,2]
  draw=()=>display(rect(0,144,600,27,6,'#865233',ink)+times(3,i=>g(112+i*188,137,txt(0,-104,'VANA 0'+(i+1),dim)+dial(0,0,val[i],goals[i])+lamp(0,97,val[i]===goals[i]?mint:amber)+times(2,j=>tap(2*i+j,(j?1:-1)*46,137,rect(-37,-28,74,56,11,'url(#steel9)',steel)+txt(0,0,j?'+':'−',white,36),j?'Artır':'Azalt')))),'Yeşil bölgeye getir',val.filter((v,i)=>v===goals[i]).length,3)
  act=k=>{const i=k>>1;val[i]=KN.clamp(val[i]+(k%2?1:-1),0,10);draw()}
 }
 if(id===7){
  const weights=shuffle(6).map(v=>v*5+5)
  draw=()=>display(rect(0,0,600,340,0,'#29292a')+times(13,i=>rect(i*49,0,3,340,1,'#443933'))+rect(10,12,580,22,3,'#ae7435',ink)+times(6,i=>{
   const x=119+(i%3)*181,y=109+Math.floor(i/3)*142
   return tap(i,x,y,pressed.includes(i)?rect(-76,-58,152,116,8,'#101d23','#344858')+txt(0,0,'✓',mint,28):rect(-76,-58,152,116,4,'#784a2b',ink,4)+path('M-69 -52L69 52M-69 52L69 -52','none','#b5773d',12)+rect(-74,-57,148,114,4,'none','#df9e53',6)+bolts(-62,-45,124,90)+rect(-54,-23,108,46,3,'#efd5a1',ink)+txt(0,0,weights[i]+' kg','#291c16',24),'Kasa '+weights[i]+' kg')
  }),'Önce en ağır kasa',n,6)
  act=i=>{if(pressed.includes(i))return;if(weights[i]!==30-5*n)return fail('Daha ağır bir kasa var');pressed.push(i);n++;draw()}
 }
 if(id===8){
  const mixes=[[0,1],[1,2],[0,2]],colors=['#bc8aff','#7fe3ab','#ff9e59'],order=shuffle(3)
  draw=()=>{
   const q=order[Math.min(n,2)],pick=mixes[q]
   display(screen(35,17,530,88)+mark(pick[0],162,61)+txt(215,60,'+',dim,28)+mark(pick[1],268,61)+txt(332,60,'→',dim,29)+dot(410,61,24,colors[q],white)+
   times(3,i=>tap(i,122+178*i,210,
    path('M-16 -75V-22L-61 47Q-71 75 -44 75H44Q71 75 61 47L16 -22V-75Z',pressed.includes(i)?'#477081':'#14283e',pressed.includes(i)?mint:'#aacad6',4)+rect(-26,-83,52,15,4,'#748d9c',ink)+
    path('M-29 9Q-14 3 0 9T29 9L55 52Q61 68 45 68H-45Q-61 68 -55 52Z',paints[i])+
    dot(-11,46,5,'#fff9')+dot(11,26,4,'#fff7')+dot(0,39,20,ink)+mark(i,0,39)+
    (pressed.includes(i)?txt(0,101,'✓',mint,26):''),'Bileşen '+marks[i])),
   pressed.length?'İkinci bileşeni ekle':'İki bileşen seç',n,3)
  }
  act=i=>{
   if(pressed.includes(i))return
   if(!mixes[order[n]].includes(i))return fail('Bu bileşen karışıma ait değil')
   pressed.push(i)
   if(pressed.length===2){n++;pressed=[];AudioKit.cue('ok')}
   draw()
  }
 }
 if(id===9){
  // Quarter turns connect a single continuous pipe. Check connectivity from the inlet.
  const pathOrder=[0,1,5,4,8,9,10,6,2,3,7,11],ports=[1,2,4,8]
  const dir=(a,b)=>b-a===4?2:b-a===-4?0:b>a?1:3
  const rotate=k=>(k<<1&15)|(k>>3)
  const cells=Array(12)
  pathOrder.forEach((v,i)=>{
   const inDir=i===0?3:dir(v,pathOrder[i-1]),outDir=i===11?1:dir(v,pathOrder[i+1])
   cells[v]=ports[inDir]|ports[outDir]
   if(i%2===0){
    const turns=(seed%3===0||!(i%4))?1:3
    for(let k=0;k<turns;k++)cells[v]=rotate(cells[v])
   }
  })
  const pipe=d=>path(d,'none',ink,30)+path(d,'none','#668695',23)+path(d,'none','#b8dae5',12)
  draw=()=>{
   const live=new Set()
   const flow=(i,entry)=>{
    if(i<0||i>11||live.has(i)||!(cells[i]&ports[entry]))return
    live.add(i)
    for(let d=0;d<4;d++)if(d!==entry&&cells[i]&ports[d]){
     if((d===1&&i%4===3)||(d===3&&i%4===0))continue
     flow(i+[-4,1,4,-1][d],(d+2)%4)
    }
   }
   flow(0,3)
   const complete=cells[11]&2&&live.has(11)
   display(ocean+pipe('M34 68H102M498 272H565')+lamp(46,68,mint)+lamp(551,272,complete?mint:amber)+txt(47,114,'GİRİŞ',white,16)+txt(552,227,'ÇIKIŞ',white,16)+times(12,i=>{
    const col=live.has(i)?'#5aefff':'#496c7b'
    return tap(i,147+(i%4)*102,68+Math.floor(i/4)*102,
     rect(-49,-49,98,98,8,'url(#steel9)',ink)+bolts(-39,-39,78,78)+
     times(4,k=>cells[i]&ports[k]?rot(90*k,pipe('M0 0V-50')+path('M0 0V-51','none',col,12)):'')+
     dot(0,0,15,col,'#729ba9',4),'Boru '+(i+1)+' döndür')
   }),'Borulara dokunarak döndür',complete?12:Math.min(11,live.size),12)
  }
  act=i=>{cells[i]=rotate(cells[i]);draw()}
 }
 if(id===10){
  const key=shuffle(6),code=shuffle(6).slice(0,4)
  draw=()=>display(rect(22,18,556,304,16,'url(#steel9)',ink,4)+bolts(36,33,528,274)+
    screen(57,42,486,68)+times(4,i=>g(138+108*i,76,(i===n?rect(-41,-26,82,52,6,'#293631',amber):'')+(i<n?txt(0,0,code[i]+1,mint,31):mark(key[code[i]],0,0))))+
    times(6,i=>tap(i,151+(i%3)*149,168+Math.floor(i/3)*86,rect(-64,-35,128,70,10,pressed.includes(i)?'#23403d':'#081621','#617483',3)+mark(key[i],-25,0)+txt(24,0,i+1,white,30),'Tuş '+(i+1))),'Kilit kodu',n,4)
  act=i=>{if(i!==code[n])return fail('Sıradaki işarete bak');pressed.push(i);n++;draw()}
 }
 if(id===11){
  const right=shuffle(4)
  if(right.every((v,i)=>v===i))right.reverse()
  draw=()=>display(times(2,j=>rect(18+438*j,10,126,320,12,'url(#steel9)',ink))+
   times(4,i=>{
    if(!pressed.includes(i))return ''
    const y=52+i*79,z=52+right.indexOf(i)*79,d='M110 '+y+' C275 '+y+' 325 '+z+' 490 '+z
    return path(d,'none',ink,18)+path(d,'none',paints[i],11)+path(d,'none','#ffffff66',2)
   })+times(8,i=>{
    const v=i<4?i:right[i-4]
    return tap(i,i<4?90:510,52+(i%4)*79,
     rect(-56,-34,112,68,8,active===i?'#405669':'#0a1a2b',active===i?paints[v]:ink,3)+dot(0,0,28,ink,paints[v],4)+mark(v,0,0)+lamp(i<4?-41:41,0,pressed.includes(v)?mint:'#475164'),'Hat '+marks[v])
   }),active<0?'Sol uçtan başla':'Eşleşen ucu seç',n,4)
  act=i=>{
   if(i<4){if(!pressed.includes(i))active=i;draw();return}
   if(active<0||right[i-4]!==active)return fail('Uçlar eşleşmiyor')
   pressed.push(active);active=-1;n++;draw()
  }
 }
 if(id===12){
  const rocks=[[1,8,13,16,18],[2,6,10,13,17],[1,7,10,9,18]][seed%3],flag=3,port=19
  let ship=15,trail=[15],picked=false
  const xy=i=>[100+(i%5)*100,47+Math.floor(i/5)*81]
  const boat=path('M-30 6H32L20 24H-20Z','#ff9626',ink)+path('M0 4V-29L23 1H3M-5 -21L-20 1H-5Z','#fff2c7',ink)
  const close=i=>Math.abs(i%5-ship%5)+Math.abs(Math.floor(i/5)-Math.floor(ship/5))===1
  draw=()=>display(ocean+'<g stroke-dasharray="4 10">'+path(trail.map((i,k)=>(k?'L':'M')+xy(i).join(' ')).join(''),'none','#c7f7ff',4)+'</g>'+
   times(20,i=>tap(i,...xy(i),rect(-47,-38,94,76,9,close(i)&&!rocks.includes(i)?'#ffffff1c':'transparent',close(i)&&!rocks.includes(i)?mint:'#81dbed35')+
   (i===ship?boat:rocks.includes(i)?path('M-32 19L-16 -20L-9 -6L4 -25L29 20Z','#668190',ink)+path('M-15 -15L-7 12L4 -20L26 18H-11Z','#384f64'):i===flag&&!picked?path('M-12 24V-23H24L12 -8L24 4H-12','#ffbf44',ink):i===port?rect(-38,-19,76,38,7,ink)+txt(0,0,'LİMAN',mint,17):dot(0,0,4,'#a8e8ec88')),'Kare '+(i+1))),
    picked?'Limana dön':'Bayrağı al',picked?ship===port?2:1:0,2)
  act=i=>{
   if(!close(i)||rocks.includes(i))return fail('Açık renkli komşu kareye ilerle')
   ship=i;trail.push(i);if(trail.length>25)trail.shift()
   if(i===flag)picked=true
   draw()
  }
 }
 if(id===13){
  const order=shuffle(6)
  draw=()=>display(ocean+path('M-10 89Q154 12 304 87T610 84V0H-10Z','#111c34')+dot(470,42,28,'#ffecbe')+
   g(87,97,path('M-19 0L-10 -58H10L21 0Z','#ffd4b5',ink)+rect(-13,-46,27,13,0,'#e7684f')+rect(-12,-72,24,16,3,amber)+path('M-20 -71L0 -86L19 -71Z','#ee6640'))+
   (n<6?path('M87 30L'+(87+(order[n]%3)*194-24)+' '+(126+Math.floor(order[n]/3)*125)+'h48Z','#ffc7564d'):'')+
   times(6,i=>tap(i,87+(i%3)*194,144+Math.floor(i/3)*125,
    rect(-63,-50,126,115,8,'transparent')+g(0,0,dot(0,-16,44,order[n]===i?'#ffcd5159':'#00142d1f')+path('M-22 26L-8 -17H8L22 26Z','#ef6746',ink)+rect(-14,1,28,9,1,white)+rect(-34,19,68,18,8,'#ce4c31',ink)+lamp(0,-21,pressed.includes(i)?mint:order[n]===i?amber:'#273747')+txt(0,54,'0'+(i+1),white,16),'class="bob" style="animation-delay:-'+i*.27+'s"'),'Şamandıra '+(i+1))),
   n<6?'Sinyal 0'+(order[n]+1):'Sinyal',n,6)
  act=i=>{if(order[n]!==i)return fail('Fener ışığını takip et');pressed.push(i);n++;draw()}
 }
 if(id===14){
  const pattern=shuffle(9).slice(0,5)
  draw=()=>display(times(2,j=>g(15+j*300,10,screen(0,0,270,318)+txt(135,26,j?'SOĞUTUCU':'REFERANS',j?amber:dim)+times(9,i=>{
   const lit=(j?pressed:pattern).includes(i),x=52+(i%3)*83,y=85+Math.floor(i/3)*84
   const tile=rect(-37,-37,74,74,9,lit?'#25688c':'#142b3c',lit?'#87e6ff':'#264456')+
    (lit?times(6,k=>rot(k*60,path('M0 0V-24M-7 -18L0 -11L7 -18','none','#cbf6ff',3))):dot(0,0,4,steel))
   return j?tap(i,x,y,tile,'Buz hücresi '+(i+1)):g(x,y,tile)
  }))), 'Eşleşen hücreler',Array.from({length:9},(_,i)=>i).filter(i=>pressed.includes(i)===pattern.includes(i)).length,9)
  act=i=>{if(pressed.includes(i))pressed.splice(pressed.indexOf(i),1);else pressed.push(i);draw()}
 }
 if(id===15){
  const code=[1+rnd(7),2+rnd(6),2+rnd(7)],v=[0,0,0]
  draw=()=>display(rect(19,14,562,310,25,'url(#steel9)',steel,5)+bolts(42,40,516,260)+screen(82,40,436,62)+txt(205,71,'KASA KODU',dim)+txt(395,71,code.join('  '),amber,31)+
   times(3,i=>tap(i,152+i*148,206,rect(-60,-84,120,164,14,ink,steel,4)+txt(0,-57,(v[i]+1)%10,steel,23)+txt(0,53,(v[i]+9)%10,steel,23)+rect(-56,-38,112,76,4,v[i]===code[i]?'#174b42':'#34495a')+txt(0,0,v[i],white,43)+lamp(0,90,v[i]===code[i]?mint:amber),'Hane '+(i+1))),'Şifreyi çevir',v.filter((x,i)=>x===code[i]).length,3)
  act=i=>{v[i]=(v[i]+1)%10;draw()}
 }
 if(id===16){
  const order=shuffle(5)
  draw=()=>display(rect(0,260+n*15,600,100,1,'#1c84ac88')+rect(0,151,600,63,0,'url(#steel9)',ink,4)+rect(0,161,600,4,0,'#7d9bac')+
   times(5,i=>tap(i,76+112*i,180,rect(-30,-52,60,106,5,pressed.includes(i)?'#217869':'#725040',ink,4)+dot(0,0,37,ink,steel,5)+
    (pressed.includes(i)?txt(0,0,'✓',mint,34):order[n]===i?times(5,j=>g(0,-17,rot(18*j-36,path('M0 0Q15 -32 0 -99','none','#62dfff',7)),'class="jet"'))+txt(0,0,'!',amber,32):dot(0,0,17,steel))+txt(0,80,'0'+(i+1),white),'Kelepçe '+(i+1))),'Aktif sızıntıyı kapat',n,5)
  act=i=>{if(i!==order[n])return fail('Önce sızdıran hattı kapat');pressed.push(i);n++;draw()}
 }
 draw()
}
return {deck,mount}
})()
