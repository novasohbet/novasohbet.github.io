'use strict';
(()=>{
const {Game,animals,colors,roles,crew,enemy,lone,bad,team,rooms,tasks,area,ventAt,vents,dist,shuffle,walk}=KN
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const paths={
 play:'M7 4L20 12 7 20Z',arrow:'M4 12H20M14 6L20 12 14 18',
 users:'M3 20v-2q0-5 6-5t6 5v2M9 10a4 4 0 1 1 0-8 4 4 0 0 1 0 8M16 4q6 3 0 6M18 14q4 1 4 6',
 book:'M12 6Q8 3 2 4V19Q8 18 12 21Q16 18 22 19V4Q16 3 12 6V21',
 help:'M12 22A10 10 0 1 0 12 2A10 10 0 1 0 12 22M9 9Q9 6 12 6Q16 6 15 10Q12 12 12 14M12 17v.2',
 mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10q0 8 7 8t7-8M12 18v4',
 audio:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 screen:'M3 9V3H9M15 3H21V9M3 15v6H9M15 21h6v-6',
 map:'M2 5L9 2L15 5L22 2V19L15 22L9 19L2 22ZM9 2v17M15 5v17',
 pause:'M8 5V19M16 5V19',close:'M5 5L19 19M19 5L5 19',
 pin:'M12 22Q4 14 4 10A8 8 0 1 1 20 10Q20 14 12 22ZM12 13a3 3 0 1 1 0-6a3 3 0 1 1 0 6',
 pulse:'M2 12H7L10 3L14 21L17 12H22',
 shield:'M12 2L21 6Q21 19 12 22Q3 19 3 6ZM8 12l3 3 5-6',
 scan:'M12 21A9 9 0 1 1 12 3A9 9 0 1 1 12 21M12 1V7M12 17V23M1 12H7M17 12H23',
 strike:'M3 3l18 18M3 21L21 3M5 14l5 5M14 19l5-5M4 4l5 1M20 4l-1 5',
 eye:'M1 12Q12 -4 23 12Q12 28 1 12ZM12 16a4 4 0 1 0 0-8a4 4 0 1 0 0 8',
 bolt:'M14 2L4 14H11L10 22L20 10H13Z',
 vent:'M3 4H21V20H3ZM7 8H17M7 12H17M7 16H17',
 report:'M12 2L23 21H1L12 2ZM12 9V13M12 17v.1',
 use:'M4 14l6 6 11-15',star:'M12 2L15 9L22 10L17 15L18 22L12 18L6 22L7 15L2 10L9 9Z'
}
const icons=['scan','pulse','vent','shield','eye','strike','report','eye','users','bolt','strike','star','vent']
const icon=(n,off=false)=>'<svg width="21" height="21" viewBox="0 0 24 24" fill="'+(n==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+(off?' M2 2L22 22':'')+'"/></svg>'
$$('[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon))
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
const tc=t=>t===crew?'#5be3d3':t===enemy?'#ff697d':'#ffc35c'
const desc=t=>t===crew?'Bakımı bitirin veya tüm Gölgeleri oylamayla bulun. Elenirsen görevlerini tamamlayabilirsin.':t===enemy?'Sayı üstünlüğü kur veya sızıntıyla istasyonu batır. Q ile saldır, X ile sızıntı başlat. V ile tünel kullan. Görevlerin sahte.':'Kendi hedefini herkesten önce tamamla.'
const modal=$('#modal'),hud=$('#hud'),home=$('#home')
// NOVA içinde açılıyorsa ana menü hiç görünmesin (bağlantı birkaç kare sonra kurulur)
if(location.hash==='#nova')home.hidden=true
let s=null,local=null,player=null,socket=null,pane='',code='',host=false,size=8,name='Deniz',selected=-1,avatarID=0,phase='',timer,micOn=false,settings={},lastLobby='',lastChat='',lastVoice=0,held=new Set(),pending=false
const offline=location.protocol==='file:'
// NOVA kipi: oyun sohbetin Etkinlikler sekmesinde çalışır. Oda, oturma ve ağ NOVA'dadır; oyunu masa sahibi yürütür.
let novaLink=null
function address(){return settings.endpoint||(offline?'ws://127.0.0.1:8787/play':(location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/play')}
const emit=(event,data={})=>{settings.onEvent?.({event,...data});window.dispatchEvent(new CustomEvent('kornokta:'+event,{detail:data}))}
const tool=n=>$('#tools [data-act="'+n+'"]')
function tools(){
 tool('audio').innerHTML=icon('audio',!AudioKit.enabled)
 tool('mic').innerHTML=icon('mic',!micOn)
 tool('mic').classList.toggle('on',micOn)
 tool('mic').hidden=!socket||!!settings.onVoiceMix
 tool('map').hidden=s?.phase!=='play';tool('pause').hidden=!s
}
tools()
function toast(v){clearTimeout(timer);$('#toast').textContent=v;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3600)}
function send(a){
 if(novaLink)return novaLink.input(a)
 if(local)local.input(player,a)
 else if(socket?.readyState===1)socket.send(JSON.stringify(a))
}
function stop(){held.clear();if(s?.phase==='play')send({t:'move',x:0,y:0})}
function hide(){modal.hidden=true;modal.innerHTML='';pane=''}
function show(kind,title,html,wide=false,close=true){
 if(!pane)stop()
 pane=kind;modal.hidden=false
 modal.innerHTML='<section class="card'+(wide?' wide':'')+'" role="dialog" aria-label="'+esc(title)+'"><div class="head"><h2>'+esc(title)+'</h2>'+(close?'<button class="sq" data-act="close" title="Kapat">'+icon('close')+'</button>':'')+'</div>'+html+'</section>'
 $$('canvas[data-id]').forEach(e=>Art.badge(e,+e.dataset.id,e.dataset.color))
}
function roleBox(i){
 const [t,n,a,d,cd]=roles[i]
 return '<div class="plate role" style="--c:'+tc(t)+'">'+icon(icons[i])+'<span class="label">'+t.toLocaleUpperCase('tr')+'</span><h3>'+n+'</h3><p><strong>'+a+(cd?' · '+cd+' sn':'')+'</strong><br>'+d+'</p></div>'
}
function guide(){
 show('guide','Rol rehberi','<div class="stack">'+[crew,enemy,lone].map(t=>'<div><h3 style="color:'+tc(t)+'">'+t+'</h3><p>'+desc(t)+'</p></div><div class="grid">'+roles.map(([a],i)=>a===t?roleBox(i):'').join('')+'</div>').join('')+'</div>',true)
}
function help(){
 show('help','Nasıl oynanır?',`<div class="stack">
 <p>Fener 09 istasyonunda 4–12 mürettebat üyesi, 16 oda ve tek bir fırtına. Rolünü gizli tut. 9 kişiden itibaren iki Gölge, 7 kişiden itibaren bir bağımsız rol var.</p>
 <div class="plate"><h3>01 &nbsp; Gezin</h3><p>WASD, ok tuşları ya da zemine dokunarak ilerle. <kbd>M</kbd> haritasında odayı seçince otomatik yürürsün. Turuncu ok ilk görevine, kırmızı ok sızıntıya yöneltir.</p></div>
 <div class="plate"><h3>02 &nbsp; Görev ve yetenek</h3><p>Oda merkezindeki panelde <kbd>E</kbd> kullan. Sonar boşta ise odalardaki kişi sayısını gösterir. Sızıntıyı 48 saniye içinde onar. <kbd>F</kbd> rol yeteneği, <kbd>Q</kbd> saldırı, <kbd>X</kbd> sabotaj, <kbd>V</kbd> mor kapaktan havalandırmaya giriş. Hedef en yakın uygun oyuncudur.</p></div>
 <div class="plate"><h3>Gözetim ağı</h3><p>Güneydeki Gözetim odasının ortasında E ile dört kamerayı izle. İzlenen kameralar kırmızı yanar. Koridordaki röleler E ile çevredeki sinyalleri sayar veya karartmayı bitirir. Dalgıç ve Gölgeler V ile menfeze girer. A ve D ile geçiş yap, V ile baktığın odada çık. Dokunmatik ekranda sağ veya sol tarafa dokun. Dinlemeci aynı yerde saklanır.</p></div>
 <div class="plate"><h3>03 &nbsp; Şüphe ve oy</h3><p>Cesedin yakınında <kbd>R</kbd> ile bildir veya Meydan panelinde bir kez toplantı çağır. Şüphelendiğin kişiye oy ver ya da pas geç. Eşitlikte kimse elenmez. Ölü oyuncular yalnızca diğer ölüleri duyar.</p></div>
 <p>Arkadaşlarınla oynarken mikrofonu açarsan yakındakiler seni daha yüksek sesle duyar. Kulaklık önerilir. Görüşmelerde yaşayanlar birbirini aynı seviyede duyar. Botlar sesli konuşma yerine kısa miyavlamalar ve toplantı mesajları kullanır.</p>
 ${!s?'<button class="primary" data-act="workshop">Görev atölyesi</button>':''}<button data-act="guide">13 rolü incele</button></div>`)
}
const wardrobe=()=>`<div class="wardrobe">
 <div class="previewCat"></div><div><h3 id="animal"></h3><div class="pickers">${colors.map((color,id)=>'<button data-pick="'+id+'" title="'+animals[id]+'" aria-label="'+animals[id]+'">'+avatar({color,id},40)+'</button>').join('')}</div></div></div>`
function dress(){
 function preview(id){
  avatarID=id;$('#animal').textContent=animals[id]
  const e=$('.previewCat');e.innerHTML=avatar({color:colors[id],id},100);Art.badge(e.firstChild,id,colors[id])
  for(const btn of $$('[data-pick]'))btn.classList.toggle('on',+btn.dataset.pick===id)
 }
 for(const b of $$('[data-pick]'))b.onclick=()=>preview(+b.dataset.pick)
 preview(avatarID)
}
function setup(online){
 show(online?'online':'quick',online?'Arkadaşlarla oyna':'Vardiyayı kur',`<div class="stack">${wardrobe()}
 <div class="row"><label>Oyuncu adı<input maxlength="15" id="name" value="${esc(name)}"></label><label>Toplam oyuncu<select id="size">${Array.from({length:9},(_,i)=>'<option '+(size===i+4?'selected':'')+'>'+(i+4)+'</option>').join('')}</select></label></div>
 ${online?`<button data-act="create" class="primary">Oda oluştur</button><div class="plate stack"><label>Oda kodu<input id="code" maxlength="6" placeholder="6 karakter" autocomplete="off"></label><button data-act="join">Odaya katıl</button></div>
 <p>Oyun başladığında boş koltuklara botlar geçer. Mikrofon isteğe bağlıdır. ${offline?'Çok oyunculu oyun için paketteki sunucuyu başlat.':''}</p>
 <label>Oyun sunucusu<input id="address" value="${esc(address())}"></label>`:`<label>Rolün<select id="role"><option value="-1">Sürpriz rol</option>${roles.map(([t,n],i)=>'<option value="'+i+'" '+(selected===i?'selected':'')+'>'+n+' · '+t+'</option>').join('')}</select></label>
 <div id="roleInfo"></div><p>Diğer oyuncular bot olacak. Haritayı keşfetmek için M tuşunu kullan.</p>
 <button class="primary" data-act="solo">${icon('play')} Vardiyayı başlat</button>`}</div>`)
 dress()
 if(!online){
  const update=()=>{$('#roleInfo').innerHTML=+$('#role').value<0?'':roleBox(+$('#role').value)}
  $('#role').onchange=update;update()
 }
}
function novaSetup(note=''){
 const lead=novaLink.isHost()
 show('nova','Vardiyaya katıl',`<div class="stack">${wardrobe()}
 <div class="plate row"><div><div class="label">OYUNCU</div><strong>${esc(name)}</strong></div><small>${lead?'Odayı sen açıyorsun':'Kurucu oyunu yönetir'}</small></div>
 ${note?'<p class="bad">'+esc(note)+'</p>':''}
 <p>${lead?'Karakterini seç ve odaya gir. Sohbetteki arkadaşların katılınca başlat; boş koltuklara botlar geçer.':'Karakterini seç ve odaya gir. Kurucu başlatınca rolün gelir.'}</p>
 <div class="row"><button data-act="help">Nasıl oynanır?</button><button data-act="guide">Rol rehberi</button></div>
 <button class="primary" data-act="enter">${icon('play')} Odaya gir</button></div>`,false,false)
 dress()
}
function enter(){
 try{localStorage.setItem('kornokta.avatar',String(avatarID))}catch{}
 novaLink.input({t:'join',name,avatar:avatarID})
 show('connect','Odaya giriliyor…','<p>Kurucunun odası açılıyor. Uzun sürerse kurucunun Etkinlikler sekmesinde olduğundan emin ol.</p><button data-act="close">Vazgeç</button>',false,false)
}
function readForm(){name=$('#name').value.trim()||'Deniz';size=+$('#size').value}
function solo(){
 readForm();selected=+$('#role').value;hide();Art.reset()
 local=new Game(size);player=local.add(name,false,avatarID);local.start(selected);update(local.view(player))
}
function connect(create,c,url){
 if(socket)return
 try{
  if(!/^wss?:\/\//i.test(url))throw Error()
  const ws=socket=new WebSocket(url)
  AudioKit.connect((to,signal)=>send({t:'signal',to,signal}),!!settings.onVoiceMix,settings.iceServers)
  show('connect','Bağlanıyor…','<p>İstasyonla bağlantı kuruluyor.</p>')
  ws.onopen=()=>send({t:'join',name,participant:settings.participant,avatar:avatarID,create,code:c,size})
  ws.onmessage=e=>{
   if(socket!==ws)return
   const msg=JSON.parse(e.data)
   if(msg.err){leave();toast(msg.err);return}
   if(msg.signal)return void AudioKit.receive(msg.from,msg.signal).catch(()=>toast('Bir ses bağlantısı kurulamadı.'))
   code=msg.code;host=msg.host;size=msg.size;update(msg.state)
  }
  ws.onclose=()=>{if(ws===socket){leave();toast('Bağlantı kesildi. Sunucu adresini ve ağını kontrol et.')}}
 }catch{leave();toast('Geçerli bir ws:// veya wss:// adresi gir.')}
}
function leave(){
 const old=socket;socket=null;old?.close()
 $('#tools').hidden=false;local=null;s=null;phase='';player=null;held.clear();AudioKit.clear();micOn=false;code='';lastLobby=''
 settings.onVoiceMix?.([]);hide();tools();Art.reset();home.hidden=false;hud.hidden=true;emit('exit')
}
const quit=()=>novaLink?novaLink.leave():leave()
const leaveLabel=()=>novaLink?'Masadan kalk':'Ayrıl'
const avatar=(p,k=38)=>'<canvas width="200" height="200" style="width:'+k+'px;height:'+k+'px" data-id="'+p.id+'" data-color="'+p.color+'"></canvas>'
function lobby(){
 const humans=s.players.filter(p=>!p.bot).length
 const key=JSON.stringify([s.players.map(p=>[p.id,p.name]),host,micOn,size])
 if(lastLobby===key)return
 lastLobby=key
 const head=novaLink?`<div class="plate row"><div><div class="label">SOHBET ODASI</div><strong>Fener 09</strong></div><small>Sohbettekiler Etkinlikler sekmesinden katılır.</small></div>
 ${host?`<div class="row"><label>Toplam oyuncu<select id="lsize">${Array.from({length:9},(_,i)=>i+4).filter(n=>n>=humans).map(n=>'<option '+(size===n?'selected':'')+'>'+n+'</option>').join('')}</select></label>${humans===1?`<label>Rolün<select id="lrole"><option value="-1">Sürpriz rol</option>${roles.map(([t,n],i)=>'<option value="'+i+'" '+(selected===i?'selected':'')+'>'+n+' · '+t+'</option>').join('')}</select></label>`:''}</div>`:''}`
 :`<div class="plate row"><div><div class="label">ODA KODU</div><div id="cw">${code}</div></div><button data-act="copy">Kodu kopyala</button></div>`
 show('lobby','Vardiya odası',`<div class="stack">${head}
 <p>${s.players.length} / ${size} oyuncu · Kalan koltuklar botlarla dolar.</p>
 <div class="grid people">${s.players.map(p=>'<div class="player plate">'+avatar(p,31)+'<span>'+esc(p.name)+'</span></div>').join('')}</div>
 ${settings.onVoiceMix||novaLink?'':'<button data-act="mic" class="'+(micOn?'on':'')+'">'+icon('mic',!micOn)+' Mikrofon '+(micOn?'açık':'kapalı')+'</button>'}
 <div class="row"><button data-act="leave">${leaveLabel()}</button><button class="primary" data-act="start" ${host?'':'disabled'}>${host?'Başlat':'Kurucu bekleniyor'}</button></div></div>`,false,false)
 if($('#lsize'))$('#lsize').onchange=e=>send({t:'size',n:+e.target.value})
 if($('#lrole'))$('#lrole').onchange=e=>{selected=+e.target.value}
}
const me=()=>s.players.find(p=>p.id===s.me.id)
function intro(){
 const p=me(),r=s.me.role
 show('intro','Gizli kimliğin',`<div class="stack"><div class="center">${avatar(p,138)}</div>${roleBox(r)}<p>${desc(team(s.me))}</p><button class="primary" data-act="ready" ${local?'':'disabled'} id="clock"></button></div>`,false,false)
}
function meeting(){
 const mine=s.me.dead
 const roster=[...s.players].sort((a,b)=>a.dead-b.dead)
 show('vote','Vardiya konseyi',`
 <header class="call"><div class="beacon">${icon('pulse')}</div><div><small>FENER 09 &nbsp; / &nbsp; TOPLANTI 0${s.round}</small><h2>Vardiya konseyi</h2></div>
 <div class="counter"><small>KALAN SÜRE</small><strong id="clock"></strong></div></header>
 <div class="ticker"><i></i></div>
 <div class="council">
 <section><div class="brief">${icon('report')}${esc(s.reason)}</div>
 <div class="summary"><span>MÜRETTEBAT</span><strong id="count"></strong></div>
 <div class="ballots">${roster.map(p=>`<button style="--coat:${p.color}" class="seat ${p.dead?'lost':''}" data-vote="${p.id}" ${p.dead||mine?'disabled':''}>
 <div class="headshot">${avatar(p,59)}</div>
 <div><strong>${esc(p.name)}${p.id===s.me.id?' (sen)':''}</strong><small>${p.dead?'ELENDİ':'BEKLİYOR'}</small></div>
 <i>${p.dead?'×':''}</i></button>`).join('')}</div>
 <footer><p id="status"></p><button data-vote="-1" ${mine?'disabled':''}>Pas geç</button></footer>
 </section>
 <aside><div class="radio">${icon('mic')} Telsiz <span>● CANLI</span></div>
 <div id="messages"></div><form id="say"><input maxlength="165" placeholder="${mine?'Yalnızca izliyorsun':'Mesaj yaz…'}" ${mine?'disabled':''}><button class="primary" aria-label="Gönder" ${mine?'disabled':''}>${icon('arrow')}</button></form>
 <footer>${socket&&!settings.onVoiceMix?'<button data-act="mic" id="vmic"></button>':''}<button data-act="leave">${novaLink?'Masadan kalk':'Oyundan ayrıl'}</button></footer>
 </aside></div>`,true,false)
 modal.querySelector('.card').classList.add('assembly')
 $('#say').onsubmit=e=>{e.preventDefault();const el=$('#say input');send({t:'say',text:el.value});el.value=''}
 lastChat=''
}
function votes(){
 const a=JSON.stringify(s.chat)
 if(a!==lastChat){
  lastChat=a;const el=$('#messages')
  el.innerHTML=s.chat.map(v=>`<div class="transmission"><b style="color:${v.color}">${esc(v.name)}</b><div>${esc(v.text)}</div></div>`).join('')||'<div class="quiet">'+icon('pulse')+'<p>İlk sözü sen al.<br>En son kimi gördün?</p></div>'
  el.scrollTop=el.scrollHeight
 }
 const live=s.players.filter(p=>!p.dead)
 $('#count').textContent=live.filter(o=>o.voted).length+' / '+live.length+' oy'
 $('.ticker i').style.width=100*s.left/(s.duration||(local||s.players.filter(o=>!o.bot).length===1?27:55))+'%'
 $('.counter').classList.toggle('urgent',s.left<=8)
 $('#status').textContent=s.me.dead?'İzleyici modundasın.':s.vote!=null?s.vote===-1?'Pas geçtin.':'Oyun kaydedildi.':'Şüphelendiğin kişiyi seç.'
 for(const btn of $$('[data-vote]')){
  let id=+btn.dataset.vote
  if(s.vote!=null)btn.disabled=true
  btn.classList.toggle('on',s.vote===id)
  const p=s.players.find(o=>o.id===id)
  if(!p||p.dead)continue
  btn.classList.toggle('voted',p.voted)
  btn.classList.toggle('speaker',AudioKit.speaking.has(id))
  btn.querySelector('small').textContent=p.voted?'OY VERDİ':'BEKLİYOR'
  btn.querySelector('i').textContent=p.voted?'✓':''
 }
 if($('#vmic'))$('#vmic').textContent=micOn?'Sustur':'Mikrofonu aç'
}
function end(){
 const winners=s.players.filter(p=>s.solo!=null?p.id===s.solo:team(p)===s.winner)
 const won=winners.some(p=>p.id===s.me.id)
 const col=tc(s.solo!=null?lone:s.winner)
 show('end','Vardiya sonu',`<div class="finale" style="--team:${col}">
 <small>FENER 09 &nbsp; / &nbsp; VARDİYA SONU</small>
 <h2>${won?'KAZANDIN':'KAYBETTİN'}</h2><h3>${esc(s.winner)} kazandı</h3>
 <div class="winners">${winners.map((p,i)=>`<div style="animation-delay:${i*.09}s">${avatar(p,108)}<strong>${esc(p.name)}</strong></div>`).join('')}</div>
 <p>${esc(s.note)}</p>
 <div class="grid people">${s.players.map(p=>'<div class="player">'+avatar(p,40)+'<span>'+esc(p.name)+(p.id===s.me.id?' • sen':'')+'<br><b style="color:'+tc(team(p))+'">'+roles[p.role][1]+'</b></span></div>').join('')}</div>
 <div class="row"><button data-act="leave">${novaLink?'Masadan kalk':'Ana menü'}</button><button data-act="again" class="primary" ${!local&&!host?'disabled':''}>${local?'Tekrar oyna':host?'Odaya dön':'Kurucu bekleniyor'}</button></div></div>`,true,false)
 modal.querySelector('.card').classList.add('curtain')
 emit('end',{winner:s.winner,reason:s.note})
}
function map(){
 show('map','Fener 09',`<div class="label">ODAYA DOKUN VE YÜRÜ</div><canvas id="chart"></canvas><p><b>◆</b> Hedef &nbsp; <span style="color:var(--teal)">●</span> Sen &nbsp; <span style="color:#c186ff">●</span> Geçit / verici &nbsp; <span class="bad">●</span> Alarm</p>`,true)
 const chart=$('#chart');Art.chart(chart,s)
 chart.onclick=e=>{
  const r=chart.getBoundingClientRect(),pt={x:(e.clientX-r.left)/r.width*1200/.226,y:(e.clientY-r.top)/r.height*828/.226},room=area(pt)
  if(room){hide();send({t:'go',x:room.x,y:room.y})}
 }
}
function disguise(){
 const faces=s.me.faces
 if(!faces?.length)return
 show('disguise','Kimi taklit edeceksin?',`<div class="stack">
  <p>İstediğin odadan bir oyuncu seç. Adı ve görünümü 18 saniyeliğine senin olacak.</p>
  <div class="grid people costumes">${faces.map(q=>`<button data-copy="${q.id}">${avatar(q,78)}<strong>${esc(q.name)}</strong></button>`).join('')}</div>
  <div class="label">SURET &nbsp; / &nbsp; 18 SN TAKLİT &nbsp; · &nbsp; 36 SN YENİLENME</div>
 </div>`,true)
 modal.querySelector('.card').style.maxWidth='680px'
 for(const b of $$('[data-copy]'))b.onclick=()=>{
  const target=+b.dataset.copy
  hide()
  send({t:'power',target})
 }
}
function pause(){
 show('pause',local?'Oyun duraklatıldı':'Oyun devam ediyor',`<div class="stack">${roleBox(s.me.role)}<p>${desc(team(s.me))}</p><button data-act="close" class="primary">Devam et</button><div class="row"><button data-act="guide">Rol rehberi</button><button data-act="help">Nasıl oynanır?</button></div><button data-act="leave" class="bad">${novaLink?'Masadan kalk':'Ana menüye dön'}</button></div>`)
}

function cameras(){
 show('watch','FENER 09   /   Gözetim',`<div class="scopebar"><span>● &nbsp; CANLI</span><strong>GÜVERTE AĞI</strong><span>04 / 04</span></div><div class="scope"><canvas id="feeds" width="1360" height="820"></canvas></div><div class="scopebar"><span>İZLEME AÇIK</span><small>ESC · KAPAT</small></div>`,true)
 modal.querySelector('.card').classList.add('console')
}
function instrument(id,seed,finish,mode){
 show(mode,Workshop.deck[id-1][1],'<div class="instrument"></div>')
 modal.querySelector('.card').classList.add('rig')
 Workshop.mount($('.instrument'),id,seed,finish)
}
function puzzle(b){
 const id=b.mode==='repair'?16:s.me.role===11?15:b.id
 instrument(id,b.seed,()=>{if(s?.me.busy?.seed===b.seed)send({t:'done',seed:b.seed})},'task')
}
const tried=new Set()
function practice(){
 if(s)return
 show('catalog','Görev atölyesi','<div class="labs">'+Workshop.deck.map(([place,name,,tone],i)=>
  '<button data-lab="'+(i+1)+'" style="--tone:'+tone+'"><small>'+('0'+(i+1)).slice(-2)+'　'+esc(place.toLocaleUpperCase('tr'))+(tried.has(i+1)?' ✓':'')+'</small>'+esc(name)+'</button>').join('')+'</div>',true)
 $$('[data-lab]').forEach(btn=>btn.onclick=()=>{
  const id=+btn.dataset.lab
  instrument(id,Math.floor(Math.random()*99999),()=>{tried.add(id);practice()},'tryout')
 })
}
const change=(sel,str)=>{const e=$(sel);if(e._content!==str){e._content=str;e.innerHTML=str;return true}}
function paintHud(){
 const p=me(),m=s.me,r=roles[m.role],a=area(p),close=a&&dist(p,a)<125
 const goal=team(m)===crew?'Görevler':bad(m)?'Sahte görevler':m.role===11?'Eserler':'Hedefin'
 const todos=m.todo.map(id=>'<div class="mission">'+rooms[id].name+' · '+(m.role===11?'Kasayı aç':tasks[id][0])+'</div>').join('')
 change('#objectives','<header>Vardiya bakımı <b>'+s.progress+' / '+s.total+'</b></header><div class="progress"><i style="width:'+100*s.progress/s.total+'%"></i></div><small>'+goal+'</small><div>'+(todos||'<div class="mission">'+(m.role===11?'İskeleye git ve kaç':m.role===10?'Oylamada elen':'Liste tamamlandı')+'</div>')+'</div>')
 change('#where',icon('pin')+(a?.name||'Geçit'))
 if(pane==='disguise'){
  if(!m.faces?.length)hide()
  else for(const b of $$('[data-copy]'))if(!m.faces.some(q=>q.id===+b.dataset.copy))b.remove()
 }
 change('#hazard',s.sabotage?'SIZINTI · '+rooms[s.sabotage.id].name+' · '+Math.ceil(s.sabotage.ttl)+' sn':s.dark?'KARARTMA · '+Math.ceil(s.dark)+' sn':s.flash?'İmdat işareti · '+KN.nearest(s.flash).name:'')
 $('#msg').textContent=s.effects.some(e=>e.victim===m.id&&e.ttl>.35)?'':m.msg||(m.hidden?'Görünmez · '+Math.ceil(m.hidden)+' sn':m.shield?'Kalkan · '+Math.ceil(m.shield)+' sn':m.track?'İzleniyor · M · '+Math.ceil(m.track.ttl)+' sn':'')
 if(change('#self',avatar(p,44)+'<div><small style="color:'+tc(r[0])+'">'+(m.dead?'Yankı':r[0])+'</small><strong>'+r[1]+'</strong>'+(m.mask?'<div class="maskTime"></div>':'')+'</div>')){
  Art.badge($('#self canvas'),p.id,p.color)
 }
 if(m.mask)$('#self .maskTime').textContent=p.name+' · '+Math.ceil(m.mask)+' sn'
 let out=''
 function act(t,k,label,i,cd=0,style=''){
  out+='<button class="'+style+'" data-act="'+t+'" '+(cd>0?'disabled':'')+'><kbd>'+k+'</kbd>'+icon(i)+(cd>0?(t==='power'&&m.mask?'Taklit · ':'')+Math.ceil(cd)+' sn':esc(label))+'</button>'
 }
 if(m.duct){
   $('#msg').textContent=''
   change('#where',icon('vent')+rooms[vents[m.duct.n]].name+' · '+Math.ceil(m.duct.ttl)+' sn')
   act('vent','V','Çık','vent',0,'on')
   change('#actions',out)
   return
 }
 const canReport=!s.effects.some(e=>e.type==='strike')&&s.bodies.some(b=>dist(p,b)<142)
 if(!m.dead){
  if(canReport)act('report','R','Bildir','report',0,'danger')
  if(bad(m)){
   act('sabotage','X','Sızıntı','bolt',s.sabCd)
   act('attack','Q','Saldır','strike',m.killCd,m.target!=null?'danger':'')
  }
  if(KN.enters(m))act('vent','V','Menfez','vent',m.ventCd,vents.some(i=>dist(p,ventAt(i))<114)?'ready':'')
  if(![2,6,11,12].includes(m.role)&&(m.role!==5||m.shot))act('power','F',m.mask?'Taklit':r[2],icons[m.role],m.mask||m.cd,(m.role===8&&!m.cd||m.near!=null&&[0,3,4,5].includes(m.role))?'on':'')
 }
 const fix=close&&s.sabotage?.id===a.id&&!m.dead
 const relay=!m.dead&&KN.relays.some(q=>dist(p,q)<98)
 const use=relay||close&&(fix||m.todo.includes(a.id)||a.id===5||a.id===15||(!a.id&&!m.dead)||m.role===11&&a.id===13&&!m.todo.length)
 act('use','E',relay?'Röle':close&&a.id===15?'Kamera':fix?'Onar':close&&!a.id?'Toplantı':close&&a.id===5&&!m.todo.includes(5)?'Sonar':'Kullan',fix?'bolt':'use',0,use?'ready':'')
 change('#actions',out)
}
function update(next){
 s=next;home.hidden=true;hud.hidden=s.phase!=='play'
 AudioKit.update(s)
 if(settings.onVoiceMix&&performance.now()-lastVoice>49){
  lastVoice=performance.now()
  settings.onVoiceMix(s.players.filter(p=>!p.bot&&p.id!==s.me.id).map(p=>({seat:p.id,participant:p.participant,gain:p.gain,pan:p.pan})))
 }
 if(phase!==s.phase){
  hide();held.clear();phase=s.phase;tools();emit('phase',{phase,code,seat:s.me.id,players:s.players.map(({id,name,bot,participant})=>({id,name,bot,participant}))})
  if(phase==='intro')intro()
  if(phase==='vote')meeting()
  if(phase==='end')end()
  if(phase==='result'){held.clear();$('#tools').hidden=true}
  else $('#tools').hidden=false
 }
 if(phase==='lobby'&&me()){if(colors[avatarID]!==me().color){avatarID=colors.indexOf(me().color);toast('Seçtiğin karakter alınmış. Yeni karakterin '+animals[avatarID]+'.')}lobby()}
 if(phase==='vote')votes()
 if(phase==='end'&&(socket||novaLink)&&host&&$('[data-act=again]')?.disabled)end()
 if($('#clock'))$('#clock').textContent=(phase==='intro'&&local?'Hemen başla · ':'')+Math.ceil(s.left)+' sn'
 if(phase==='play'){
  if(s.me.busy?.mode==='watch'){
   if(pane!=='watch')cameras()
   Art.feeds($('#feeds'),s)
  }else if(s.me.busy&&pane!=='task')puzzle(s.me.busy)
  if(!s.me.busy&&['watch','task'].includes(pane))hide()
  if(pane==='map')Art.chart($('#chart'),s)
  paintHud()
 }
}
function close(){
 if(pane==='tryout')return practice()
 if(pane==='catalog')return hide()
 if(pane==='connect')return novaLink?novaSetup():leave()
 if(pane==='task'||pane==='watch'){send({t:'cancel'});hide();return}
 if(['pause','guide','help','quick','online','map','disguise'].includes(pane)){
  hide()
  // NOVA: odaya girmeden açılan rehberden dönünce kurulum ekranı geri gelir
  if(novaLink&&!s)novaSetup()
 }
}
async function action(a){
 if(a==='power'&&s?.me.role===8)return disguise()
 if(['quick','online'].includes(a))return setup(a==='online')
 if(a==='help')return help()
 if(a==='workshop')return practice()
 if(a==='guide')return guide()
 if(a==='close')return close()
 if(a==='solo')return solo()
 if(a==='join'||a==='create'){
  readForm();const c=$('#code').value.trim().toUpperCase()
  if(a==='join'&&!/^[A-Z2-9]{6}$/.test(c))return toast('Altı karakterli oda kodunu gir.')
  return connect(a==='create',c,$('#address').value.trim())
 }
 if(a==='copy'){try{await navigator.clipboard.writeText(code);toast('Kod kopyalandı.')}catch{toast('Oda kodu · '+code)}return}
 if(a==='leave')return quit()
 if(a==='enter'&&novaLink)return enter()
 if(a==='start'&&novaLink)return send({t:'start',force:selected})
 if(a==='again'&&local){leave();setup(false);return}
 if(a==='ready'&&local){local.left=0;return}
 if(a==='map'&&phase==='play')return pane==='map'?hide():map()
 if(a==='pause'&&phase==='play')return pause()
 if(a==='audio'){AudioKit.toggle();tools();return}
 if(a==='screen'){
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Tam ekran bu ortamda kullanılamıyor.')}return
 }
 if(a==='mic'){
  if(pending)return
  pending=true
  try{micOn=await AudioKit.mic();tools();toast(micOn?'Mikrofon açık.':'Mikrofon kapalı.')}
  catch(e){toast(e.name==='Error'?e.message:'Mikrofon açılamadı. İzinleri kontrol et.')}
  finally{pending=false}
  return
 }
 send({t:a})
}
document.addEventListener('pointerdown',AudioKit.init,{once:true})
document.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(btn){AudioKit.init();AudioKit.cue('tap');if(btn.dataset.act)action(btn.dataset.act);if(btn.dataset.vote!=null)send({t:'vote',id:+btn.dataset.vote})}
 if(e.target===modal)close()
})
$('#self').onclick=pause;$('#objectives').onclick=map
const dirs={KeyS:[0,1],ArrowDown:[0,1],KeyW:[0,-1],ArrowUp:[0,-1],KeyD:[1,0],ArrowRight:[1,0],KeyA:[-1,0],ArrowLeft:[-1,0]}
const keys={KeyE:'use',Space:'use',KeyR:'report',KeyF:'power',KeyQ:'attack',KeyX:'sabotage',KeyV:'vent',KeyM:'map'}
function direction(){
 let x=0,y=0;for(const k of held){x+=dirs[k][0];y+=dirs[k][1]}
 send({t:'move',x,y})
}
addEventListener('keydown',e=>{
 if(e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
 AudioKit.init()
 if(e.code==='Escape'){if(pane)close();else if(phase==='play')pause();return}
 if(phase!=='play'||pane&&!(pane==='map'&&e.code==='KeyM'))return
 if(s.me.duct&&dirs[e.code]){
  e.preventDefault()
  const [dx,dy]=dirs[e.code];send({t:'ductStep',dir:dx||dy})
  return
 }
 if(dirs[e.code]){e.preventDefault();held.add(e.code);direction()}
 if(keys[e.code]){e.preventDefault();action(keys[e.code])}
})
addEventListener('keyup',e=>{if(held.delete(e.code))direction()})
addEventListener('blur',stop)
addEventListener('pagehide',()=>{if(!novaLink)leave()})
$('#world').onpointerdown=e=>{
 if(!pane&&phase==='play'){
  if(s.me.duct){
   if(Math.abs(e.clientX-innerWidth/2)<46&&Math.abs(e.clientY-innerHeight/2)<58)send({t:'vent'})
   else send({t:'ductStep',dir:e.clientX<innerWidth/2?-1:1})
   return
  }
  const dest=Art.ground(e.clientX,e.clientY)
  if(walk(dest))send({t:'go',...dest})
  else if(area(dest))send({t:'go',x:area(dest).x,y:area(dest).y})
 }
}
let previous=performance.now(),acc=0
function frame(now){
 const dt=Math.min(.11,(now-previous)/1000);previous=now
 if(local&&!['help','pause','guide'].includes(pane)){
  acc+=dt
  while(acc>=1/30){local.tick(1/30);acc-=1/30}
  update(local.view(player))
 }
 Art.render(s,dt,AudioKit.speaking);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
window.KorNokta={
 configure(opts={}){
  if(s||socket)throw Error('Önce oturumu kapat.')
  settings=opts;if(Number.isInteger(opts.avatar)&&colors[opts.avatar])avatarID=opts.avatar;name=String(opts.name||'Deniz').slice(0,15);size=KN.clamp(Math.round(opts.size)||8,4,12)
 },
 open(mode='solo',roomCode=''){
  if(s||socket)return
  AudioKit.init()
  if(mode==='solo')setup(false)
  else if(mode==='join'||mode==='create')connect(mode==='create',roomCode.toUpperCase(),address())
  else setup(true)
 },
 exit:leave,
 /** NOVA bağlantısı: link = {name, isHost(), input(a), leave()}. Dönen uç: görünüm, sıfırlama ve bildirim. */
 nova(link){
  novaLink=link;name=String(link.name||'Oyuncu').slice(0,15)
  try{const a=+localStorage.getItem('kornokta.avatar');if(Number.isInteger(a)&&colors[a])avatarID=a}catch{}
  home.hidden=true
  if(!s)novaSetup()
  return {
   view(v){host=novaLink.isHost();if(Number.isInteger(v?.size))size=v.size;update(v)},
   reset(note=''){
    s=null;phase='';lastLobby='';held.clear();Art.reset();hud.hidden=true;tools()
    novaSetup(note)
   },
   toast
  }
 }
}
emit('ready')
if(location.hash==='#atolye'&&!s)practice()
})()
